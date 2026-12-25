import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import * as taskService from "../services/taskService";
import type { PaginatedResult, Task, TaskStatus } from "../types";

const emptyResult: PaginatedResult<Task> = {
  items: [],
  pagination: { page: 1, limit: 8, total: 0, pages: 0 },
};

const statusLabels: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

export default function TaskListPage() {
  const [result, setResult] = useState(emptyResult);
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState({ search: "", status: "", page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    taskService
      .listTasks({ ...query, limit: emptyResult.pagination.limit })
      .then((response) => {
        if (active) setResult(response);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setQuery((current) => ({ ...current, search: searchInput.trim(), page: 1 }));
  }

  function changeStatus(status: string) {
    setLoading(true);
    setError("");
    setQuery((current) => ({ ...current, status, page: 1 }));
  }

  function changePage(page: number) {
    setLoading(true);
    setError("");
    setQuery((current) => ({ ...current, page }));
  }

  async function removeTask(task: Task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await taskService.deleteTask(task.id);
      setResult((current) => ({
        ...current,
        items: current.items.filter((item) => item.id !== task.id),
        pagination: {
          ...current.pagination,
          total: Math.max(0, current.pagination.total - 1),
        },
      }));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const completedOnPage = result.items.filter((task) => task.status === "completed").length;
  const inProgressOnPage = result.items.filter((task) => task.status === "in_progress").length;

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow mb-2">YOUR WORKSPACE</p>
          <h1>My tasks</h1>
          <p className="page-subtitle">A clear view of what needs your attention.</p>
        </div>
        <Link className="btn btn-primary page-action" to="/tasks/new">
          <span aria-hidden="true">+</span> Create task
        </Link>
      </div>

      <div className="dashboard-stat-grid">
        <article className="dashboard-stat">
          <span className="stat-icon stat-icon--blue" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M8 5h11M8 12h11M8 19h11M4 5h.01M4 12h.01M4 19h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </span>
          <div><span className="stat-label">Matching tasks</span><strong>{result.pagination.total}</strong><small>Matches current filters</small></div>
        </article>
        <article className="dashboard-stat">
          <span className="stat-icon stat-icon--green" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <div><span className="stat-label">Completed</span><strong>{completedOnPage}</strong><small>On this page</small></div>
        </article>
        <article className="dashboard-stat">
          <span className="stat-icon stat-icon--violet" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" /><path d="M12 8v4l2.5 1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <div><span className="stat-label">In progress</span><strong>{inProgressOnPage}</strong><small>On this page</small></div>
        </article>
      </div>

      {error && <div className="alert alert-danger dashboard-alert" role="alert">{error}</div>}
      <form className="filter-panel" onSubmit={applyFilters}>
        <div className="filter-panel-heading">
          <div>
            <h2>Find a task</h2>
            <p>Search your work or filter by status.</p>
          </div>
        </div>
        <div className="filter-controls">
          <div className="filter-search">
            <label className="form-label" htmlFor="task-search">Search tasks</label>
            <div className="input-with-icon">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.75" cy="8.75" r="5.75" stroke="currentColor" strokeWidth="1.5" /><path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
              <input id="task-search" className="form-control" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Title or description" />
            </div>
          </div>
          <div className="filter-status">
            <label className="form-label" htmlFor="task-status">Status</label>
            <select id="task-status" className="form-select" value={query.status} onChange={(event) => changeStatus(event.target.value)}>
              <option value="">All statuses</option>
              {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <button className="btn btn-primary filter-submit">Search tasks</button>
        </div>
      </form>

      {loading ? (
        <div className="dashboard-loading" role="status"><span className="spinner-border text-primary" /><span className="visually-hidden">Loading tasks</span></div>
      ) : result.items.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M8 5h11M8 12h11M8 19h11M4 5h.01M4 12h.01M4 19h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </span>
          <h2 className="h5">No tasks match yet</h2>
          <p>Create a task or change your search filters to see your work here.</p>
          <div><Link className="btn btn-primary" to="/tasks/new">Create your first task</Link></div>
        </div>
      ) : (
        <div className="task-grid">
          {result.items.map((task) => (
            <article className={`task-card task-card--${task.status}`} key={task.id}>
              <div className="task-card-topline">
                <span className={`task-status task-status--${task.status}`}>{statusLabels[task.status]}</span>
                <span className="task-date">
                  <svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><rect x="2.25" y="3.75" width="13.5" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" /><path d="M5.5 2v3.5M12.5 2v3.5M2.5 7h13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
                  {new Date(task.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>
              <h2>{task.title}</h2>
              <p className="task-description">{task.description}</p>
              <div className="task-card-footer">
                <Link className="task-link" to={`/tasks/${task.id}`}>
                  View details
                  <span aria-hidden="true">→</span>
                </Link>
                <div className="task-card-actions">
                  <Link className="task-action-link" to={`/tasks/${task.id}/edit`} aria-label={`Edit ${task.title}`}>Edit</Link>
                  <button className="task-action-link task-delete-link" onClick={() => removeTask(task)} aria-label={`Delete ${task.title}`}>Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {result.pagination.pages > 1 && (
        <nav className="dashboard-pagination" aria-label="Task pages">
          <span>Page {query.page} of {result.pagination.pages}</span>
          <div>
            <button className="btn btn-outline-secondary btn-sm" disabled={query.page <= 1 || loading} onClick={() => changePage(query.page - 1)}>Previous</button>
            <button className="btn btn-outline-secondary btn-sm" disabled={query.page >= result.pagination.pages || loading} onClick={() => changePage(query.page + 1)}>Next</button>
          </div>
        </nav>
      )}
    </section>
  );
}
