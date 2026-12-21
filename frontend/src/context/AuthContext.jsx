import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api, {
  extractApiErrorMessage,
  isLocalBackend,
  isTransientBackendError,
  wakeBackend,
} from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = checking, false = logged out, object = logged in
  const [loading, setLoading] = useState(true);

  const clearTokens = () => {
    try {
      localStorage.removeItem("astitva_token");
      localStorage.removeItem("astitva_refresh_token");
      localStorage.removeItem("astitva_has_session");
    } catch {}
  };

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch (err) {
      let currentErr = err;
      if (isTransientBackendError(currentErr) && !isLocalBackend()) {
        try {
          const wake = await wakeBackend({ maxWaitMs: 60000 });
          if (wake.ready) {
            const { data } = await api.get("/auth/me");
            setUser(data);
            return;
          }
        } catch (retryErr) {
          currentErr = retryErr;
        }
      }

      const status = currentErr?.response?.status;
      if (status === 401) {
        let storedRefresh = null;
        let hasSession = false;
        try {
          storedRefresh = localStorage.getItem("astitva_refresh_token");
          hasSession = Boolean(localStorage.getItem("astitva_has_session"));
        } catch {}

        if (storedRefresh || hasSession) {
          try {
            const refreshRes = await api.post(
              "/auth/refresh",
              storedRefresh ? { refresh_token: storedRefresh } : {}
            );
            if (refreshRes?.data?.access_token) {
              try {
                localStorage.setItem("astitva_token", refreshRes.data.access_token);
                localStorage.setItem("astitva_has_session", "1");
              } catch {}
            }
            const { data } = await api.get("/auth/me");
            setUser(data);
            return;
          } catch (refreshErr) {
            currentErr = refreshErr;
          }
        }
      }

      const finalStatus = currentErr?.response?.status;
      if (finalStatus === 401 || finalStatus === 403 || !isTransientBackendError(currentErr)) {
        clearTokens();
      }
      setUser(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let shouldCheckSession = false;
    let isLoginRoute = false;
    try {
      const pathname = typeof window !== "undefined" ? window.location.pathname : "";
      isLoginRoute = pathname === "/admin/login" || pathname === "/admin/login/";
      const hasToken = Boolean(
        localStorage.getItem("astitva_token") || localStorage.getItem("astitva_has_session")
      );
      const isProtectedAdminRoute =
        pathname.startsWith("/admin") &&
        !isLoginRoute &&
        !pathname.startsWith("/admin/bridge");
      shouldCheckSession = hasToken || isProtectedAdminRoute;
    } catch {}

    if (shouldCheckSession) {
      refresh();
    } else {
      if (isLoginRoute && !isLocalBackend()) {
        // Pre-warm remote backend (e.g. Render free tier) without triggering /auth/me 401 noise
        wakeBackend({ maxWaitMs: 35000 }).catch(() => {});
      }
      setUser(false);
      setLoading(false);
    }

    const onExpired = () => {
      clearTokens();
      setUser(false);
    };
    window.addEventListener("astitva:auth-expired", onExpired);
    return () => window.removeEventListener("astitva:auth-expired", onExpired);
  }, [refresh]);

  const login = async (email, password, { onStatus } = {}) => {
    const cleanEmail = String(email || "").trim();
    const cleanPassword = String(password || "");
    const payload = { email: cleanEmail, password: cleanPassword };

    const performLogin = () => api.post("/auth/login", payload);

    try {
      let response;
      try {
        response = await performLogin();
      } catch (firstErr) {
        if (!isTransientBackendError(firstErr)) {
          throw firstErr;
        }

        if (isLocalBackend()) {
          const wake = await wakeBackend({ maxWaitMs: 4000 });
          if (!wake.ready) throw firstErr;
          response = await performLogin();
        } else {
          onStatus?.("Waking up advisory server… this can take up to a minute on first visit.");
          const wake = await wakeBackend({ maxWaitMs: 75000, onProgress: onStatus });
          if (!wake.ready) throw firstErr;

          onStatus?.("Signing in to Advisory Console…");
          try {
            response = await performLogin();
          } catch (secondErr) {
            if (!isTransientBackendError(secondErr)) {
              throw secondErr;
            }
            // Brief settle delay if backend worker is still finishing DB initialization right after /healthz
            await new Promise((r) => setTimeout(r, 1500));
            response = await performLogin();
          }
        }
      }

      const data = response?.data;
      if (!data || typeof data !== "object" || !data.user) {
        throw new Error("Unexpected response from authentication server.");
      }

      try {
        localStorage.setItem("astitva_has_session", "1");
        if (data.access_token) localStorage.setItem("astitva_token", data.access_token);
        if (data.refresh_token) localStorage.setItem("astitva_refresh_token", data.refresh_token);
      } catch {}
      setUser(data.user);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: extractApiErrorMessage(e, "Login failed. Please try again.") };
    }
  };

  const logout = async () => {
    try { await api.post("/auth/logout"); } catch (err) { console.warn("Auth logout error:", err); }
    clearTokens();
    setUser(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
