const TOKEN_KEY = "tasks_api_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

type ApiError = { success: false; error: { code?: string; message: string; details?: unknown } };

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body && typeof options.body === "string") {
    headers.set("Content-Type", "application/json");
  }
  if (options.auth !== false) {
    const t = getToken();
    if (t) headers.set("Authorization", `Bearer ${t}`);
  }

  const res = await fetch(path, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T | ApiError;

  if (!res.ok) {
    const err = data as ApiError;
    const message =
      err && typeof err === "object" && "error" in err && err.error?.message
        ? err.error.message
        : res.statusText || "Request failed";
    throw new Error(message);
  }

  return data as T;
}

export type User = { id: string; email: string; role: "USER" | "ADMIN" };

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  user?: { id: string; email: string };
};

export const api = {
  register: (email: string, password: string) =>
    request<{ success: true; data: { user: User } }>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      auth: false,
    }),

  login: (email: string, password: string) =>
    request<{ success: true; data: { token: string; user: User } }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      auth: false,
    }),

  me: () => request<{ success: true; data: { user: User } }>("/api/v1/auth/me"),

  tasks: {
    list: () =>
      request<{ success: true; data: { tasks: Task[] } }>("/api/v1/tasks"),
    get: (id: string) =>
      request<{ success: true; data: { task: Task } }>(`/api/v1/tasks/${id}`),
    create: (body: { title: string; description?: string; status?: string }) =>
      request<{ success: true; data: { task: Task } }>("/api/v1/tasks", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    update: (id: string, body: Partial<{ title: string; description: string | null; status: string }>) =>
      request<{ success: true; data: { task: Task } }>(`/api/v1/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    remove: (id: string) =>
      request<{ success: true; data: { deleted: boolean } }>(`/api/v1/tasks/${id}`, {
        method: "DELETE",
      }),
  },
};
