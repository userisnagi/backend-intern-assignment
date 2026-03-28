import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type Task } from "../api";
import { useAuth } from "../AuthContext";

const STATUSES = ["pending", "in_progress", "done"] as const;

export default function DashboardPage() {
  const { user, logout, refresh } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("pending");

  const [editing, setEditing] = useState<Task | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const r = await api.tasks.list();
      setTasks(r.data.tasks);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    try {
      await api.tasks.create({ title, description: description || undefined, status });
      setTitle("");
      setDescription("");
      setStatus("pending");
      setBanner("Task created.");
      await load();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    }
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBanner(null);
    try {
      await api.tasks.update(editing.id, {
        title: editing.title,
        description: editing.description,
        status: editing.status,
      });
      setEditing(null);
      setBanner("Task updated.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  }

  async function removeTask(id: string) {
    if (!confirm("Delete this task?")) return;
    setBanner(null);
    try {
      await api.tasks.remove(id);
      setBanner("Task deleted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <div className="layout">
      <div className="nav">
        <span className="nav-brand">Dashboard</span>
        <div className="row">
          <span className="badge badge-user">{user?.email}</span>
          <span className={user?.role === "ADMIN" ? "badge badge-admin" : "badge badge-user"}>
            {user?.role}
          </span>
          <button type="button" className="btn btn-ghost" onClick={() => logout()}>
            Log out
          </button>
        </div>
      </div>

      <p style={{ color: "var(--muted)", marginTop: 0 }}>
        API docs:{" "}
        <a href="/api/v1/docs" target="_blank" rel="noreferrer">
          Swagger UI
        </a>
        {" · "}
        <Link to="/login">Switch user</Link>
      </p>

      {banner && <div className="msg msg-success">{banner}</div>}
      {error && <div className="msg msg-error">{error}</div>}

      <div className="card">
        <h1>New task</h1>
        <form onSubmit={createTask}>
          <div className="field">
            <label htmlFor="t-title">Title</label>
            <input
              id="t-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={200}
            />
          </div>
          <div className="field">
            <label htmlFor="t-desc">Description</label>
            <textarea id="t-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="t-status">Status</label>
            <select id="t-status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary">
            Add task
          </button>
        </form>
      </div>

      <div className="card">
        <h1>Your tasks {user?.role === "ADMIN" ? "(all users — admin)" : ""}</h1>
        {loading && <p style={{ color: "var(--muted)" }}>Loading…</p>}
        {!loading && tasks.length === 0 && (
          <p style={{ color: "var(--muted)" }}>No tasks yet. Create one above.</p>
        )}
        {tasks.map((t) => (
          <div key={t.id} className="task-item">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h3>{t.title}</h3>
              <span className="badge badge-user">{t.status.replace("_", " ")}</span>
            </div>
            {t.description && <p style={{ margin: "0.5rem 0" }}>{t.description}</p>}
            {t.user && (
              <p className="task-meta">
                Owner: {t.user.email}
              </p>
            )}
            <p className="task-meta">
              Updated {new Date(t.updatedAt).toLocaleString()}
            </p>
            <div className="row" style={{ marginTop: "0.75rem" }}>
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(t)}>
                Edit
              </button>
              <button type="button" className="btn btn-danger" onClick={() => void removeTask(t.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div
          role="dialog"
          aria-modal
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            zIndex: 50,
          }}
        >
          <div className="card" style={{ width: "100%", maxWidth: 480 }}>
            <h1>Edit task</h1>
            <form onSubmit={saveEdit}>
              <div className="field">
                <label htmlFor="e-title">Title</label>
                <input
                  id="e-title"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="e-desc">Description</label>
                <textarea
                  id="e-desc"
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value || null })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="e-status">Status</label>
                <select
                  id="e-status"
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div className="row">
                <button type="submit" className="btn btn-primary">
                  Save
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
