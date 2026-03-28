import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as taskService from "../services/task.service.js";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional().nullable(),
  status: z.enum(["pending", "in_progress", "done"]).optional(),
});

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(5000).optional().nullable(),
  status: z.enum(["pending", "in_progress", "done"]).optional(),
});

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const tasks = await taskService.listTasks(req.userId!, req.userRole!);
    res.json({ success: true, data: { tasks } });
  } catch (e) {
    next(e);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const id = String(req.params.id);
    const task = await taskService.getTaskById(id, req.userId!, req.userRole!);
    res.json({ success: true, data: { task } });
  } catch (e) {
    next(e);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const body = createSchema.parse(req.body);
    const task = await taskService.createTask(req.userId!, body);
    res.status(201).json({ success: true, data: { task } });
  } catch (e) {
    next(e);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const body = updateSchema.parse(req.body);
    const id = String(req.params.id);
    const task = await taskService.updateTask(id, req.userId!, req.userRole!, body);
    res.json({ success: true, data: { task } });
  } catch (e) {
    next(e);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = String(req.params.id);
    const result = await taskService.deleteTask(id, req.userId!, req.userRole!);
    res.json({ success: true, data: result });
  } catch (e) {
    next(e);
  }
}
