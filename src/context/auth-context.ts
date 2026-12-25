import { createContext } from "react";
import type { User } from "../types";

export interface Session {
  token: string;
  user: User;
}

export interface AuthContextValue {
  session: Session | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
}

// Shared session state for the provider and the useAuth hook.
export const AuthContext = createContext<AuthContextValue | null>(null);
