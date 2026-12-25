import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { register } from "../services/authService";

export default function RegisterPage() {
  const { session } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (session) {
    return <Navigate to={session.user.role === "admin" ? "/admin/users" : "/tasks"} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await register({ name, email, password });
      setSuccess("Account created. You can now sign in.");
      setTimeout(() => navigate("/login"), 900);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="card auth-card shadow-sm">
        <div className="card-body p-4 p-md-5">
          <p className="eyebrow mb-2">TASKMANAGER</p>
          <h1 className="h3 mb-2">Create your account</h1>
          <p className="text-secondary mb-4">Start tracking your tasks today.</p>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          {success && <div className="alert alert-success" role="status">{success}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="name">Full name</label>
              <input className="form-control" id="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="email">Email</label>
              <input className="form-control" id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </div>
            <div className="mb-4">
              <label className="form-label" htmlFor="password">Password</label>
              <input className="form-control" id="password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
              <div className="form-text">Use at least 8 characters.</div>
            </div>
            <button className="btn btn-primary w-100" disabled={loading}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2" />Creating account…</> : "Create account"}
            </button>
          </form>
          <p className="text-center mt-4 mb-0">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
