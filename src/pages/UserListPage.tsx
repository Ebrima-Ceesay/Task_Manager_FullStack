import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import ProfileAvatar from "../components/ProfileAvatar";
import { useAuth } from "../context/useAuth";
import * as userService from "../services/userService";
import type { PaginatedResult, User } from "../types";

const emptyResult: PaginatedResult<User> = {
  items: [],
  pagination: { page: 1, limit: 10, total: 0, pages: 0 },
};

export default function UserListPage() {
  const { session } = useAuth();
  const [result, setResult] = useState(emptyResult);
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState({ search: "", role: "", status: "", page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    userService
      .listUsers({ ...query, limit: emptyResult.pagination.limit })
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

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setQuery((current) => ({ ...current, search: searchInput.trim(), page: 1 }));
  }

  function updateFilter(key: "role" | "status", value: string) {
    setLoading(true);
    setError("");
    setQuery((current) => ({ ...current, [key]: value, page: 1 }));
  }

  function changePage(page: number) {
    setLoading(true);
    setError("");
    setQuery((current) => ({ ...current, page }));
  }

  async function changeStatus(user: User) {
    const status = user.status === "active" ? "inactive" : "active";
    try {
      const updated = await userService.updateUser(user.id, { status });
      setResult((current) => ({
        ...current,
        items: current.items.map((item) => item.id === updated.id ? updated : item),
      }));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function removeUser(user: User) {
    if (!window.confirm(`Delete ${user.name} and their tasks?`)) return;
    try {
      await userService.deleteUser(user.id);
      setResult((current) => ({
        ...current,
        items: current.items.filter((item) => item.id !== user.id),
        pagination: { ...current.pagination, total: Math.max(0, current.pagination.total - 1) },
      }));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const activeOnPage = result.items.filter((user) => user.status === "active").length;
  const inactiveOnPage = result.items.length - activeOnPage;

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow mb-2">ADMINISTRATION</p>
          <h1>User directory</h1>
          <p className="page-subtitle">Manage access and keep your workspace in order.</p>
        </div>
        <Link className="btn btn-primary page-action" to="/admin/users/new">
          <span aria-hidden="true">+</span> Add user
        </Link>
      </div>

      <div className="dashboard-stat-grid">
        <article className="dashboard-stat">
          <span className="stat-icon stat-icon--blue" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m14-11a3 3 0 0 1 0 6m2 5v-1.5a3.5 3.5 0 0 0-2.5-3.36M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <div><span className="stat-label">Matching users</span><strong>{result.pagination.total}</strong><small>Matches current filters</small></div>
        </article>
        <article className="dashboard-stat">
          <span className="stat-icon stat-icon--green" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <div><span className="stat-label">Active</span><strong>{activeOnPage}</strong><small>On this page</small></div>
        </article>
        <article className="dashboard-stat">
          <span className="stat-icon stat-icon--amber" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" /><path d="M9 12h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </span>
          <div><span className="stat-label">Inactive</span><strong>{inactiveOnPage}</strong><small>On this page</small></div>
        </article>
      </div>

      {error && <div className="alert alert-danger dashboard-alert" role="alert">{error}</div>}
      <form className="filter-panel" onSubmit={applySearch}>
        <div className="filter-panel-heading">
          <div>
            <h2>Manage users</h2>
            <p>Search the directory and narrow results by role or status.</p>
          </div>
        </div>
        <div className="filter-controls filter-controls--users">
          <div className="filter-search">
            <label className="form-label" htmlFor="user-search">Search users</label>
            <div className="input-with-icon">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.75" cy="8.75" r="5.75" stroke="currentColor" strokeWidth="1.5" /><path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
              <input className="form-control" id="user-search" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Name or email" />
            </div>
          </div>
          <div className="filter-select">
            <label className="form-label" htmlFor="role-filter">Role</label>
            <select id="role-filter" className="form-select" value={query.role} onChange={(event) => updateFilter("role", event.target.value)}>
              <option value="">All roles</option><option value="admin">Admin</option><option value="user">User</option>
            </select>
          </div>
          <div className="filter-select">
            <label className="form-label" htmlFor="status-filter">Status</label>
            <select id="status-filter" className="form-select" value={query.status} onChange={(event) => updateFilter("status", event.target.value)}>
              <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
            </select>
          </div>
          <button className="btn btn-primary filter-submit">Apply filters</button>
        </div>
      </form>

      {loading ? (
        <div className="dashboard-loading" role="status"><span className="spinner-border text-primary" /><span className="visually-hidden">Loading users</span></div>
      ) : result.items.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m14-11a3 3 0 0 1 0 6m2 5v-1.5a3.5 3.5 0 0 0-2.5-3.36M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <h2>No users found</h2>
          <p>Try different filters or add a user to your workspace.</p>
          <div><Link className="btn btn-primary" to="/admin/users/new">Add a user</Link></div>
        </div>
      ) : (
        <div className="user-table-shell">
          <div className="table-heading">
            <div><h2>Workspace members</h2><p>{result.pagination.total} people registered</p></div>
            <span className="table-count">{result.items.length} shown</span>
          </div>
          <div className="table-responsive">
            <table className="table user-table align-middle mb-0">
              <thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col" className="text-end">Actions</th></tr></thead>
            <tbody>
              {result.items.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="user-table-identity">
                      <ProfileAvatar name={user.name} size="compact" />
                      <span>{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td><span className={`role-pill role-pill--${user.role}`}>{user.role}</span></td>
                  <td><span className={`status-pill status-pill--${user.status}`}>{user.status}</span></td>
                  <td>
                    <div className="user-table-actions">
                      <Link className="btn btn-sm btn-outline-secondary" to={`/admin/users/${user.id}/edit`}>Edit</Link>
                      <button className="btn btn-sm btn-outline-primary" onClick={() => changeStatus(user)} disabled={user.id === session?.user.id}>{user.status === "active" ? "Deactivate" : "Activate"}</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => removeUser(user)} disabled={user.id === session?.user.id}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </div>
      )}

      {result.pagination.pages > 1 && (
        <nav className="dashboard-pagination" aria-label="User pages">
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
