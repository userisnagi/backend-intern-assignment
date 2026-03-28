import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma.js";

/** Admin-only: list users (demonstrates RBAC). */
export async function listUsers(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, email: true, role: true, createdAt: true },
    });
    res.json({ success: true, data: { users } });
  } catch (e) {
    next(e);
  }
}
