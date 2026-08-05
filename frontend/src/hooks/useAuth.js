/**
 * src/hooks/useAuth.js
 *
 * Convenience hook — import this instead of useContext(AuthContext) directly.
 *
 *   const { user, login, logout, isAuthenticated, loading, error } = useAuth();
 */
import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an <AuthProvider>. Wrap your app root.");
  }
  return ctx;
}
