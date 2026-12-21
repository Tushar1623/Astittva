import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api, {
  clearSessionTokens,
  extractApiErrorMessage,
  getStoredRefreshToken,
  hasStoredSession,
  isLocalBackend,
  isTransientBackendError,
  isWakeInProgress,
  refreshAuthSession,
  setSessionTokens,
  wakeBackend,
} from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = checking, false = logged out, object = logged in
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const clearTokens = useCallback(() => {
    clearSessionTokens();
  }, []);

  const refresh = useCallback(async () => {
    setAuthError(null);
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
      return true;
    } catch (err) {
      let currentErr = err;
      if (isTransientBackendError(currentErr) && !isLocalBackend()) {
        try {
          const wake = await wakeBackend({ maxWaitMs: 60000 });
          if (wake.ready) {
            const { data } = await api.get("/auth/me");
            setUser(data);
            return true;
          }
        } catch (retryErr) {
          currentErr = retryErr;
        }
      }

      const status = currentErr?.response?.status;
      if (status === 401 && (getStoredRefreshToken() || hasStoredSession())) {
        try {
          const refreshRes = await refreshAuthSession();
          if (refreshRes?.data?.access_token || refreshRes?.data?.refresh_token) {
            setSessionTokens(refreshRes.data);
          }
          const { data } = await api.get("/auth/me");
          setUser(data);
          return true;
        } catch (refreshErr) {
          currentErr = refreshErr;
        }
      }

      const finalStatus = currentErr?.response?.status;
      if (finalStatus === 401 || finalStatus === 403 || !isTransientBackendError(currentErr)) {
        clearSessionTokens();
        setAuthError(null);
      } else if (hasStoredSession()) {
        setAuthError(
          extractApiErrorMessage(
            currentErr,
            "Advisory server is waking up. Please retry your connection."
          )
        );
      }
      setUser(false);
      return false;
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
      const hasToken = hasStoredSession();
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
      clearSessionTokens();
      setAuthError(null);
      setUser(false);
    };
    window.addEventListener("astitva:auth-expired", onExpired);
    return () => window.removeEventListener("astitva:auth-expired", onExpired);
  }, [refresh]);

  const login = async (email, password, { onStatus } = {}) => {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPassword = String(password || "");
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (!cleanPassword) {
      return { ok: false, error: "Please enter your password." };
    }
    const payload = { email: cleanEmail, password: cleanPassword };

    const performLogin = () => api.post("/auth/login", payload);

    try {
      if (!isLocalBackend() && isWakeInProgress()) {
        onStatus?.("Connecting to advisory server… please wait.");
        await wakeBackend({ maxWaitMs: 75000, onProgress: onStatus }).catch(() => {});
      }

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

      setAuthError(null);
      setSessionTokens(data);
      setUser(data.user);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: extractApiErrorMessage(e, "Unable to sign in right now. Please try again.") };
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.warn("Auth logout error:", err);
    } finally {
      clearTokens();
      setAuthError(null);
      setUser(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, authError, clearTokens, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
