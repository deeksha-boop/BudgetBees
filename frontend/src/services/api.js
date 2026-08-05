/**
 * src/services/api.js
 *
 * Axios instance pre-configured for the BudgetBees backend.
 * Automatically attaches the JWT and handles 401 by clearing auth state.
 */
import axios from "axios";

let BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
if (typeof window !== "undefined" && window.location.hostname !== "localhost") {
  BASE_URL = `${window.location.protocol}//${window.location.hostname}:5000/api`;
}

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor: attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("bb_token") : null;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

import { toast } from "sonner";

// ── Response interceptor: normalise errors ────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Token expired / invalid → clear auth and reload to trigger login redirect
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("bb_token");
      localStorage.removeItem("bb_user");
      window.dispatchEvent(new CustomEvent("bb:logout"));
    }
    // Unwrap the error message from the server if available
    const message =
      error.response?.data?.error ||
      error.message ||
      "An unexpected error occurred.";
    
    // Global toast error for better UX
    if (error.response?.status !== 401) {
      toast.error(message);
    }
    
    return Promise.reject(new Error(message));
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login:    (data) => api.post("/auth/login", data),
};

// ── User ──────────────────────────────────────────────────────────────────────
export const userAPI = {
  getProfile:    () =>       api.get("/user/profile"),
  updateProfile: (data) =>   api.put("/user/profile", data),
};

// ── Progress ──────────────────────────────────────────────────────────────────
export const progressAPI = {
  get:    ()       => api.get("/progress"),
  update: (data)   => api.put("/progress", data),
};

// ── Badges ────────────────────────────────────────────────────────────────────
export const badgeAPI = {
  getAll: ()           => api.get("/badges"),
  unlock: (badgeId)    => api.post("/badges/unlock", { badgeId }),
};

// ── Games ─────────────────────────────────────────────────────────────────────
export const gameAPI = {
  survival: {
    start:  ()                         => api.post("/game/survival/start"),
    choice: (sessionId, choiceId)      => api.post("/game/survival/choice", { sessionId, choiceId }),
  },
  life: {
    start:  ()                         => api.post("/game/life/start"),
    choice: (sessionId, choiceId)      => api.post("/game/life/choice", { sessionId, choiceId }),
  },
  invest: {
    calculate: (params)                => api.post("/game/invest/calculate", params),
  },
};

export default api;
