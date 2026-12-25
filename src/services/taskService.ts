import apiClient from "../api/client";
import type { PaginatedResult, Task, TaskStatus } from "../types";

export interface TaskInput {
  title: string;
  description: string;
  dueDate: string;
}

export interface TaskQuery {
  page: number;
  limit: number;
  search: string;
  status: string;
}

export async function listTasks(
  query: TaskQuery,
): Promise<PaginatedResult<Task>> {
  const { data } = await apiClient.get<PaginatedResult<Task>>("/tasks", {
    params: query,
  });
  return data;
}

export async function getTask(id: string): Promise<Task> {
  const { data } = await apiClient.get<{ task: Task }>(`/tasks/${id}`);
  return data.task;
}

export async function createTask(input: TaskInput): Promise<Task> {
  const { data } = await apiClient.post<{ task: Task }>("/tasks", input);
  return data.task;
}

export async function updateTask(
  id: string,
  input: Partial<TaskInput>,
): Promise<Task> {
  const { data } = await apiClient.put<{ task: Task }>(`/tasks/${id}`, input);
  return data.task;
}

export async function updateTaskStatus(
  id: string,
  status: TaskStatus,
): Promise<Task> {
  const { data } = await apiClient.patch<{ task: Task }>(
    `/tasks/${id}/status`,
    { status },
  );
  return data.task;
}

export async function deleteTask(id: string): Promise<void> {
  await apiClient.delete(`/tasks/${id}`);
}
