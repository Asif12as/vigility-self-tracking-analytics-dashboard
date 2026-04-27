import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [bootstrapped, setBootstrapped] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.me();
        if (!cancelled) setUser(data.user);
      } catch {
      } finally {
        if (!cancelled) setBootstrapped(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async ({ username, password }) => {
    setAuthLoading(true);
    try {
      const data = await api.login({ username, password });
      setUser(data.user);
      return data.user;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const register = useCallback(async ({ username, password, age, gender }) => {
    setAuthLoading(true);
    try {
      const data = await api.register({ username, password, age, gender });
      setUser(data.user);
      return data.user;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthLoading(true);
    try {
      await api.logout();
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({ user, setUser, authLoading, bootstrapped, login, register, logout }),
    [user, authLoading, bootstrapped, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
