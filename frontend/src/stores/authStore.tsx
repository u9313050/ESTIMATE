import { createContext, PropsWithChildren, useContext, useMemo, useState } from "react";
import type { LoginUser } from "../services/authService";

type AuthContextValue = {
  user: LoginUser | null;
  isAuthenticated: boolean;
  signIn: (user: LoginUser) => void;
  signOut: () => void;
};

const STORAGE_KEY = "estimate-manager-user";
const AuthContext = createContext<AuthContextValue | null>(null);

function getStoredUser(): LoginUser | null {
  const value = window.localStorage.getItem(STORAGE_KEY);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as LoginUser;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<LoginUser | null>(() => getStoredUser());

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user?.token),
      signIn: (nextUser) => {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
        setUser(nextUser);
      },
      signOut: () => {
        window.localStorage.removeItem(STORAGE_KEY);
        setUser(null);
      }
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
