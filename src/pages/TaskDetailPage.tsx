import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import * as taskService from "../services/taskService";
import type { Task, TaskStatus } from "../types";

const nextStatus: Record<TaskStatus, TaskStatus> = {
  pending: "in_progress",
  in_progress: "completed",
  completed: "pending",
};

export default function TaskDetailPage() {
  const { taskId = "" } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    taskService
      .getTask(taskId)
      .then(setTask)
      .catch((requestError: unknown) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [taskId]);

  async function changeStatus() {
    if (!task) return;
    setBusy(true);
    setError("");
    try {
      setTask(await taskService.updateTaskStatus(task.id, nextStatus[task.status]));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function removeTask() {
    if (!task || !window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await taskService.deleteTask(task.id);
      navigate("/tasks", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="py-5 text-center" role="status"><span className="spinner-border text-primary" /></div>;
  }

  return (
    <section className="card form-card mx-auto">
      <div className="card-body p-4 p-md-5">
        <Link to="/tasks" className="small text-decoration-none">← Back to tasks</Link>
        {error && <div className="alert alert-danger mt-3" role="alert">{error}</div>}
        {task ? (
          <>
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mt-3">
              <div>
                <p className="eyebrow mb-1">TASK DETAILS</p>
                <h1 className="h2">{task.title}</h1>
              </div>
              <span className="badge text-bg-primary">{task.status.replace("_", " ")}</span>
            </div>
            <p className="task-detail-description my-4">{task.description}</p>
            <dl className="row">
              <dt className="col-sm-3">Due date</dt>
              <dd className="col-sm-9">{new Date(task.dueDate).toLocaleDateString()}</dd>
              <dt className="col-sm-3">Created</dt>
              <dd className="col-sm-9">{new Date(task.createdAt).toLocaleDateString()}</dd>
            </dl>
            <div className="d-flex flex-wrap gap-2">
              <Link className="btn btn-outline-secondary" to={`/tasks/${task.id}/edit`}>Edit task</Link>
              <button className="btn btn-primary" onClick={changeStatus} disabled={busy}>Move to {nextStatus[task.status].replace("_", " ")}</button>
              <button className="btn btn-outline-danger ms-sm-auto" onClick={removeTask} disabled={busy}>Delete task</button>
            </div>
          </>
        ) : !error ? <div className="alert alert-warning mt-3">Task not found.</div> : null}
      </div>
    </section>
  );
}
