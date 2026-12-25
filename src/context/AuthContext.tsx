import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as authService from "../services/authService";
import { AuthContext, type Session } from "./auth-context";

const SESSION_KEY = "taskmanager.session";

function readSession(): Session | null {
  try {
    const serialized = localStorage.getItem(SESSION_KEY);
    if (!serialized) return null;
    const session = JSON.parse(serialized) as Session;
    const payload = session.token.split(".")[1];
    if (!payload || !session.user?.role) throw new Error("Invalid saved session");
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const decoded = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof decoded.exp !== "number" || decoded.exp * 1000 <= Date.now()) {
      throw new Error("Saved session has expired");
    }
    return session;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession);

  const signOut = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await authService.login({ email, password });
    const nextSession = { token: result.token, user: result.user };
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  }, []);

  useEffect(() => {
    window.addEventListener("auth:expired", signOut);
    return () => window.removeEventListener("auth:expired", signOut);
  }, [signOut]);

  const value = useMemo(() => ({ session, signIn, signOut }), [session, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
