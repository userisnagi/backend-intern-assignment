import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "../../swagger.js";
import { authenticate, requireRole } from "../../middleware/auth.js";
import { Role } from "@prisma/client";
import * as authController from "../../controllers/auth.controller.js";
import * as taskController from "../../controllers/task.controller.js";
import * as userController from "../../controllers/user.controller.js";

export const v1Router = Router();

v1Router.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: "Tasks API v1" }));

v1Router.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", version: "v1" } });
});

v1Router.post("/auth/register", authController.register);
v1Router.post("/auth/login", authController.login);
v1Router.get("/auth/me", authenticate, authController.me);

v1Router.get("/users", authenticate, requireRole(Role.ADMIN), userController.listUsers);

v1Router.get("/tasks", authenticate, taskController.list);
v1Router.get("/tasks/:id", authenticate, taskController.getOne);
v1Router.post("/tasks", authenticate, taskController.create);
v1Router.patch("/tasks/:id", authenticate, taskController.update);
v1Router.delete("/tasks/:id", authenticate, taskController.remove);
