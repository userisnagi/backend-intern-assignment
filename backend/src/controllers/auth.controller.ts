import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as authService from "../services/auth.service.js";

const registerSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const body = registerSchema.parse(req.body);
    const user = await authService.register(body.email, body.password);
    res.status(201).json({ success: true, data: { user } });
  } catch (e) {
    next(e);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const body = loginSchema.parse(req.body);
    const result = await authService.login(body.email, body.password);
    res.json({ success: true, data: result });
  } catch (e) {
    next(e);
  }
}

export async function me(req: Request, res: Response) {
  res.json({
    success: true,
    data: {
      user: {
        id: req.userId,
        email: req.userEmail,
        role: req.userRole,
      },
    },
  });
}
