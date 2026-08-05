/**
 * src/context/AuthContext.jsx
 *
 * Provides auth state (user, token) and actions (login, register, logout)
 * to the entire React tree via context.
 */
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { authAPI, userAPI } from "@/services/api";

export const AuthContext = createContext(null);

const TOKEN_KEY = "bb_token";
const USER_KEY  = "bb_user";

function readStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(readStoredUser);
  const [token,   setToken]   = useState(() => typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const isAuthenticated = Boolean(token && user);

  // Persist to localStorage whenever they change
  useEffect(() => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else       localStorage.removeItem(TOKEN_KEY);
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else      localStorage.removeItem(USER_KEY);
  }, [user]);

  // Listen for forced logout (401 from interceptor)
  useEffect(() => {
    const handle = () => { setUser(null); setToken(null); };
    window.addEventListener("bb:logout", handle);
    return () => window.removeEventListener("bb:logout", handle);
  }, []);

  // On mount, re-validate the stored token by fetching the profile
  useEffect(() => {
    if (!token) return;
    userAPI.getProfile()
      .then(({ data }) => setUser(data.user))
      .catch(() => { setUser(null); setToken(null); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const register = useCallback(async ({ name, email, password }) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await authAPI.register({ name, email, password });
      setToken(data.token);
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await authAPI.login({ email, password });
      setToken(data.token);
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await userAPI.getProfile();
      setUser(data.user);
    } catch {
      // swallow — token may have just expired; interceptor fires logout
    }
  }, []);

  const value = useMemo(
    () => ({ user, token, isAuthenticated, loading, error, register, login, logout, refreshUser }),
    [user, token, isAuthenticated, loading, error, register, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
