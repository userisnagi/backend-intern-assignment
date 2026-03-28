import swaggerJSDoc from "swagger-jsdoc";
import { env } from "./config/env.js";

const servers =
  env.NODE_ENV === "production"
    ? [{ url: "https://api.example.com", description: "Production" }]
    : [{ url: `http://localhost:${env.PORT}`, description: "Local" }];

const paths = {
  "/api/v1/health": {
    get: {
      tags: ["Health"],
      summary: "Liveness check",
      security: [],
      responses: {
        "200": {
          description: "OK",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  success: { type: "boolean" },
                  data: { type: "object" },
                },
              },
            },
          },
        },
      },
    },
  },
  "/api/v1/auth/register": {
    post: {
      tags: ["Auth"],
      summary: "Register a new user (role USER)",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/RegisterRequest" },
          },
        },
      },
      responses: {
        "201": { description: "Created" },
        "400": { description: "Validation error" },
        "409": { description: "Email already registered" },
      },
    },
  },
  "/api/v1/auth/login": {
    post: {
      tags: ["Auth"],
      summary: "Login and receive JWT",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/LoginRequest" },
          },
        },
      },
      responses: {
        "200": { description: "JWT returned" },
        "401": { description: "Invalid credentials" },
      },
    },
  },
  "/api/v1/auth/me": {
    get: {
      tags: ["Auth"],
      summary: "Current user from JWT",
      responses: {
        "200": { description: "User profile" },
        "401": { description: "Unauthorized" },
      },
    },
  },
  "/api/v1/users": {
    get: {
      tags: ["Users"],
      summary: "List all users (ADMIN only)",
      responses: {
        "200": { description: "User list" },
        "403": { description: "Forbidden" },
      },
    },
  },
  "/api/v1/tasks": {
    get: {
      tags: ["Tasks"],
      summary: "List tasks (own tasks; admin sees all)",
      responses: {
        "200": { description: "Task list" },
        "401": { description: "Unauthorized" },
      },
    },
    post: {
      tags: ["Tasks"],
      summary: "Create task",
      requestBody: {
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/TaskInput" },
          },
        },
      },
      responses: {
        "201": { description: "Created" },
        "401": { description: "Unauthorized" },
      },
    },
  },
  "/api/v1/tasks/{id}": {
    get: {
      tags: ["Tasks"],
      summary: "Get task by id",
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      responses: {
        "200": { description: "Task" },
        "404": { description: "Not found" },
      },
    },
    patch: {
      tags: ["Tasks"],
      summary: "Update task",
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      requestBody: {
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/TaskPatch" },
          },
        },
      },
      responses: {
        "200": { description: "Updated" },
        "403": { description: "Forbidden" },
        "404": { description: "Not found" },
      },
    },
    delete: {
      tags: ["Tasks"],
      summary: "Delete task",
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      responses: {
        "200": { description: "Deleted" },
        "403": { description: "Forbidden" },
        "404": { description: "Not found" },
      },
    },
  },
};

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Tasks API",
      version: "1.0.0",
      description:
        "REST API with JWT auth, RBAC (USER / ADMIN), and Task CRUD. Click **Authorize** and enter `Bearer <your_token>` after login.",
    },
    servers,
    tags: [
      { name: "Health", description: "Service health" },
      { name: "Auth", description: "Registration and JWT login" },
      { name: "Users", description: "Admin-only user listing" },
      { name: "Tasks", description: "Task CRUD" },
    ],
    paths,
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        RegisterRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string", minLength: 8 },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string" },
            password: { type: "string" },
          },
        },
        TaskInput: {
          type: "object",
          required: ["title"],
          properties: {
            title: { type: "string" },
            description: { type: "string", nullable: true },
            status: { type: "string", enum: ["pending", "in_progress", "done"] },
          },
        },
        TaskPatch: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string", nullable: true },
            status: { type: "string", enum: ["pending", "in_progress", "done"] },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            error: {
              type: "object",
              properties: {
                code: { type: "string" },
                message: { type: "string" },
              },
            },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: [],
});
