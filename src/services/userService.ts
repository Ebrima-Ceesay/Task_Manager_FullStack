import apiClient from "../api/client";
import type { PaginatedResult, User, UserRole, UserStatus } from "../types";

export interface UserQuery {
  page: number;
  limit: number;
  search: string;
  role: string;
  status: string;
}

export interface NewUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
}

export interface UserUpdate {
  name?: string;
  email?: string;
  role?: UserRole;
  status?: UserStatus;
}

export async function listUsers(
  query: UserQuery,
): Promise<PaginatedResult<User>> {
  const { data } = await apiClient.get<PaginatedResult<User>>("/users", {
    params: query,
  });
  return data;
}

export async function getUser(id: string): Promise<User> {
  const { data } = await apiClient.get<{ user: User }>(`/users/${id}`);
  return data.user;
}

export async function createUser(input: NewUser): Promise<User> {
  const { data } = await apiClient.post<{ user: User }>("/users", input);
  return data.user;
}

export async function updateUser(
  id: string,
  input: UserUpdate,
): Promise<User> {
  const { data } = await apiClient.patch<{ user: User }>(`/users/${id}`, input);
  return data.user;
}

export async function deleteUser(id: string): Promise<void> {
  await apiClient.delete(`/users/${id}`);
}
