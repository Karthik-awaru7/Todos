import React, { useMemo, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const inputRef = useRef(null);

  const visible = useMemo(() => {
    switch (filter) {
      case "open":
        return todos.filter((t) => !t.completed);
      case "done":
        return todos.filter((t) => t.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const API = "https://jsonplaceholder.typicode.com/todos";

  async function fetchTodos(limit = 10) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}?_limit=${limit}`);
      if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
      const data = await res.json();
      const cleaned = data.map(({ id, title, completed }) => ({ id, title, completed }));
      setTodos(cleaned);
    } catch (e) {
      setError(e.message || "Something went wrong fetching todos");
    } finally {
      setLoading(false);
    }
  }

  async function createTodo(title) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, completed: false }),
      });
      if (!res.ok) throw new Error(`Failed to create: ${res.status}`);
      const data = await res.json();
      const newTodo = { id: data.id ?? Date.now(), title, completed: false };
      setTodos((prev) => [newTodo, ...prev]);
    } catch (e) {
      setError(e.message || "Failed to create todo");
    } finally {
      setLoading(false);
    }
  }

  async function updateTodo(id, patch) {
    setError("");
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error(`Failed to update: ${res.status}`);
    } catch (e) {
      setError(e.message || "Failed to update todo");
    }
  }

  async function deleteTodo(id) {
    setError("");
    const prev = todos;
    setTodos((p) => p.filter((t) => t.id !== id));
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
    } catch (e) {
      setError(e.message || "Failed to delete todo");
      setTodos(prev);
    }
  }

  function handleAdd(e) {
    e.preventDefault();
    const value = inputRef.current?.value?.trim();
    if (!value) return;
    createTodo(value);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleToggle(t) {
    updateTodo(t.id, { completed: !t.completed });
  }

  function handleInlineEdit(id, title) {
    const newTitle = window.prompt("Edit todo title:", title);
    if (newTitle == null) return;
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    updateTodo(id, { title: trimmed });
  }

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{
        background:
          "linear-gradient(135deg, #ff9a9e 0%, #fad0c4 25%, #fad0c4 50%, #fbc2eb 75%, #a18cd1 100%)",
        backgroundAttachment: "fixed",
        padding: "30px",
      }}
    >
      <div
        className="card shadow-lg border-0 rounded-4"
        style={{
          maxWidth: "650px",
          width: "100%",
          backgroundColor: "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.3)",
        }}
      >
        {/* Header */}
        <div
          className="card-header d-flex justify-content-between align-items-center text-white rounded-top-4 shadow"
          style={{ background: "linear-gradient(90deg, #47a7d6, #ff99ac, #ec683c)" }}
        >
          <h3 className="m-0 fw-bold">🌟 Everyday Todos App</h3>
          <div>
            <button
              onClick={() => fetchTodos(10)}
              className="btn btn-light shadow-sm me-2 fw-semibold"
              disabled={loading}
            >
              {loading ? "⏳ Loading…" : "📥 Load Todos"}
            </button>
            <a
              href="https://jsonplaceholder.typicode.com/"
              target="_blank"
              rel="noreferrer"
              className="btn btn-dark fw-semibold shadow-sm"
            >
              API Docs
            </a>
          </div>
        </div>

        {/* Body */}
        <div className="card-body p-4" style={{ backgroundColor: "#fff9f9" }}>
          {error && (
            <div className="alert alert-danger fw-semibold text-center shadow-sm">
              {error}
            </div>
          )}

          {/* Add Todo */}
          <form onSubmit={handleAdd} className="input-group mb-4 shadow-sm">
            <input
              ref={inputRef}
              type="text"
              placeholder="✍️ Add a new todo…"
              className="form-control border-2"
              style={{ borderRadius: "8px 0 0 8px" }}
            />
            <button
              className="btn btn-success fw-bold"
              type="submit"
              style={{ borderRadius: "0 8px 8px 0" }}
            >
              ➕ Add
            </button>
          </form>

          {/* Filters */}
          <div className="d-flex mb-3">
            {[
              { key: "all", label: "All" },
              { key: "open", label: "Open" },
              { key: "done", label: "Done" },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`btn fw-semibold me-2 shadow-sm ${
                  filter === f.key ? "btn-primary" : "btn-outline-primary"
                }`}
              >
                {f.label}
              </button>
            ))}
            <span className="ms-auto text-secondary small align-self-center fw-semibold">
              {visible.length} shown / {todos.length} total
            </span>
          </div>

          {/* Todo List */}
          <ul className="list-group shadow-sm">
            {visible.map((t) => (
              <li
                key={t.id}
                className="list-group-item d-flex align-items-center justify-content-between rounded-2 mb-2 shadow-sm"
                style={{
                  backgroundColor: t.completed ? "#eafaf1" : "#fff",
                  borderLeft: t.completed
                    ? "5px solid #28a745"
                    : "5px solid #007bff",
                  transition: "transform 0.2s ease-in-out",
                }}
              >
                <div className="form-check d-flex align-items-center">
                  <input
                    className="form-check-input me-3"
                    type="checkbox"
                    checked={!!t.completed}
                    onChange={() => handleToggle(t)}
                  />
                  <span
                    onClick={() => handleInlineEdit(t.id, t.title)}
                    style={{
                      textDecoration: t.completed ? "line-through" : "none",
                      color: t.completed ? "#888" : "#000",
                      cursor: "pointer",
                      fontWeight: "500",
                      fontSize: "1rem",
                    }}
                  >
                    {t.title}
                  </span>
                </div>
                <div className="d-flex gap-2">
                  <button
                    onClick={() => handleInlineEdit(t.id, t.title)}
                    className="btn btn-sm btn-warning shadow-sm"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => deleteTodo(t.id)}
                    className="btn btn-sm btn-danger shadow-sm"
                  >
                    🗑 Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* Empty State */}
          {todos.length === 0 && (
            <div className="text-center text-muted mt-4">
              <h5 className="fw-bold">✨ No todos yet</h5>
              <p className="small">
                Click <strong>📥 Load Todos</strong> to fetch tasks.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="card-footer text-center text-muted small rounded-bottom-4"
          style={{ backgroundColor: "#f8f9fa" }}
        >
          <p className="m-0">
            ⚡ Changes are optimistic; JSONPlaceholder doesn't persist updates.
          </p>
        </div>
      </div>
    </div>
  );
}

