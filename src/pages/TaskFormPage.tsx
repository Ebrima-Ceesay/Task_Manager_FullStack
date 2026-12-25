import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import * as taskService from "../services/taskService";

export default function TaskFormPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(Boolean(taskId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!taskId) return;
    taskService
      .getTask(taskId)
      .then((task) => {
        setTitle(task.title);
        setDescription(task.description);
        setDueDate(task.dueDate.slice(0, 10));
      })
      .catch((requestError: unknown) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [taskId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const input = { title: title.trim(), description: description.trim(), dueDate };
      if (taskId) {
        await taskService.updateTask(taskId, input);
        navigate(`/tasks/${taskId}`);
      } else {
        await taskService.createTask(input);
        navigate("/tasks", { state: { notice: "Task created successfully." } });
      }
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
        <Link to="/tasks" className="small text-decoration-none">← Back to tasks</Link>
        <h1 className="h3 mt-3 mb-4">{taskId ? "Update task" : "Create a task"}</h1>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="title">Title</label>
            <input className="form-control" id="title" value={title} onChange={(event) => setTitle(event.target.value)} minLength={3} maxLength={120} required />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="description">Description</label>
            <textarea className="form-control" id="description" rows={5} value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} required />
            <div className="form-text">{description.length}/2000 characters</div>
          </div>
          <div className="mb-4">
            <label className="form-label" htmlFor="due-date">Due date</label>
            <input className="form-control" id="due-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required />
          </div>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving…</> : taskId ? "Save changes" : "Create task"}
          </button>
        </form>
      </div>
    </section>
  );
}
