import apiClient from "../api/client";
import type { User } from "../types";

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export async function login(credentials: Credentials): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", credentials);
  return data;
}

export async function register(details: Registration): Promise<User> {
  const { data } = await apiClient.post<{ user: User }>("/auth/register", details);
  return data.user;
}
