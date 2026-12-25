import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import * as userService from "../services/userService";
import type { UserRole, UserStatus } from "../types";

export default function UserFormPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [status, setStatus] = useState<UserStatus>("active");
  const [loading, setLoading] = useState(Boolean(userId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;
    userService
      .getUser(userId)
      .then((user) => {
        setName(user.name);
        setEmail(user.email);
        setRole(user.role);
        setStatus(user.status);
      })
      .catch((requestError: unknown) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [userId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (userId) {
        await userService.updateUser(userId, { name: name.trim(), email: email.trim(), role, status });
      } else {
        await userService.createUser({ name: name.trim(), email: email.trim(), password, role, status });
      }
      navigate("/admin/users");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="py-5 text-center" role="status"><span className="spinner-border text-primary" /></div>;
  }

  return (
    <section className="card form-card mx-auto">
      <div className="card-body p-4 p-md-5">
        <Link to="/admin/users" className="small text-decoration-none">← Back to users</Link>
        <h1 className="h3 mt-3 mb-4">{userId ? "Edit user" : "Create user"}</h1>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3"><label className="form-label" htmlFor="name">Name</label><input className="form-control" id="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required /></div>
          <div className="mb-3"><label className="form-label" htmlFor="email">Email</label><input className="form-control" id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
          {!userId && <div className="mb-3"><label className="form-label" htmlFor="password">Temporary password</label><input className="form-control" id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required /></div>}
          <div className="row g-3 mb-4">
            <div className="col-sm-6"><label className="form-label" htmlFor="role">Role</label><select className="form-select" id="role" value={role} onChange={(event) => setRole(event.target.value as UserRole)}><option value="user">User</option><option value="admin">Admin</option></select></div>
            <div className="col-sm-6"><label className="form-label" htmlFor="status">Status</label><select className="form-select" id="status" value={status} onChange={(event) => setStatus(event.target.value as UserStatus)}><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
          </div>
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : userId ? "Save changes" : "Create user"}</button>
        </form>
      </div>
    </section>
  );
}
