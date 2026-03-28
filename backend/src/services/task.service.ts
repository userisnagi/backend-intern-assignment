import { Role } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../middleware/errorHandler.js";

export async function listTasks(userId: string, role: Role) {
  if (role === Role.ADMIN) {
    return prisma.task.findMany({
      orderBy: { updatedAt: "desc" },
      include: { user: { select: { id: true, email: true } } },
    });
  }
  return prisma.task.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getTaskById(id: string, userId: string, role: Role) {
  const task = await prisma.task.findUnique({
    where: { id },
    include: role === Role.ADMIN ? { user: { select: { id: true, email: true } } } : undefined,
  });
  if (!task) throw new AppError(404, "Task not found", "NOT_FOUND");
  if (role !== Role.ADMIN && task.userId !== userId) {
    throw new AppError(403, "Forbidden", "FORBIDDEN");
  }
  return task;
}

export async function createTask(
  userId: string,
  data: { title: string; description?: string | null; status?: string }
) {
  return prisma.task.create({
    data: {
      title: data.title.trim(),
      description: data.description?.trim() ?? null,
      status: data.status?.trim() ?? "pending",
      userId,
    },
  });
}

export async function updateTask(
  id: string,
  userId: string,
  role: Role,
  data: { title?: string; description?: string | null; status?: string }
) {
  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) throw new AppError(404, "Task not found", "NOT_FOUND");
  if (role !== Role.ADMIN && existing.userId !== userId) {
    throw new AppError(403, "Forbidden", "FORBIDDEN");
  }

  return prisma.task.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title.trim() }),
      ...(data.description !== undefined && { description: data.description?.trim() ?? null }),
      ...(data.status !== undefined && { status: data.status.trim() }),
    },
  });
}

export async function deleteTask(id: string, userId: string, role: Role) {
  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) throw new AppError(404, "Task not found", "NOT_FOUND");
  if (role !== Role.ADMIN && existing.userId !== userId) {
    throw new AppError(403, "Forbidden", "FORBIDDEN");
  }
  await prisma.task.delete({ where: { id } });
  return { deleted: true };
}
