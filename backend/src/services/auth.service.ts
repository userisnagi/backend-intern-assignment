import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { Role } from "@prisma/client";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import type { JwtPayload } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";

const SALT_ROUNDS = 12;

export async function register(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalized } });
  if (existing) throw new AppError(409, "Email already registered", "EMAIL_TAKEN");

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      email: normalized,
      password: passwordHash,
      role: Role.USER,
    },
    select: { id: true, email: true, role: true, createdAt: true },
  });
  return user;
}

export async function login(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user) throw new AppError(401, "Invalid credentials", "INVALID_CREDENTIALS");

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new AppError(401, "Invalid credentials", "INVALID_CREDENTIALS");

  const payload: JwtPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };
  const signOptions: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };
  const token = jwt.sign(payload, env.JWT_SECRET, signOptions);

  return {
    token,
    user: { id: user.id, email: user.email, role: user.role },
  };
}
