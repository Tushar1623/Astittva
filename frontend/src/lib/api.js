import axios from "axios";

const RAW_BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "";

function getBaseURL() {
  if (typeof window !== "undefined" && window.location) {
    const host = window.location.hostname;
    // When served in production on astittva.in or any external host,
    // connect directly to the live Render production backend API
    if (host.includes("astittva.in") || (host && host !== "localhost" && host !== "127.0.0.1")) {
      return "https://astittva-backend.onrender.com/api";
    }
    if (RAW_BACKEND_URL && RAW_BACKEND_URL.trim() !== "") {
      const cleanUrl = RAW_BACKEND_URL.trim().replace(/\/+$/, "");
      try {
        const parsed = new URL(cleanUrl);
        if (
          (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") &&
          (host === "localhost" || host === "127.0.0.1") &&
          parsed.hostname !== host
        ) {
          parsed.hostname = host;
        }
        const normalized = parsed.toString().replace(/\/+$/, "");
        return normalized.endsWith("/api") ? normalized : `${normalized}/api`;
      } catch {
        return cleanUrl.endsWith("/api") ? cleanUrl : `${cleanUrl}/api`;
      }
    }
  }
  if (RAW_BACKEND_URL && RAW_BACKEND_URL.trim() !== "") {
    const cleanUrl = RAW_BACKEND_URL.trim().replace(/\/+$/, "");
    return cleanUrl.endsWith("/api") ? cleanUrl : `${cleanUrl}/api`;
  }
  // When served by Express or local development dev-server proxy, route to /api on the current origin
  return "/api";
}

export const API = getBaseURL();

export function getHealthUrl() {
  if (API.endsWith("/api")) {
    const base = API.slice(0, -4);
    return base ? `${base}/healthz` : "/healthz";
  }
  return "/healthz";
}

export function isLocalBackend() {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(API);
}

const AUTH_TOKEN_KEY = "astitva_token";
const AUTH_REFRESH_KEY = "astitva_refresh_token";
const AUTH_SESSION_KEY = "astitva_has_session";

let memoryAccessToken = null;
let memoryRefreshToken = null;
let memoryHasSession = false;

function safeStorageGet(key) {
  try {
    return typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Fallback to in-memory store when storage is restricted
  }
}

function safeStorageRemove(key) {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function getStoredAccessToken() {
  return memoryAccessToken || safeStorageGet(AUTH_TOKEN_KEY);
}

export function getStoredRefreshToken() {
  return memoryRefreshToken || safeStorageGet(AUTH_REFRESH_KEY);
}

export function hasStoredSession() {
  return Boolean(
    memoryHasSession ||
      memoryAccessToken ||
      memoryRefreshToken ||
      safeStorageGet(AUTH_TOKEN_KEY) ||
      safeStorageGet(AUTH_REFRESH_KEY) ||
      safeStorageGet(AUTH_SESSION_KEY)
  );
}

export function setSessionTokens({ access_token, refresh_token } = {}) {
  memoryHasSession = true;
  safeStorageSet(AUTH_SESSION_KEY, "1");
  if (access_token) {
    memoryAccessToken = access_token;
    safeStorageSet(AUTH_TOKEN_KEY, access_token);
  }
  if (refresh_token) {
    memoryRefreshToken = refresh_token;
    safeStorageSet(AUTH_REFRESH_KEY, refresh_token);
  }
}

export function clearSessionTokens() {
  memoryAccessToken = null;
  memoryRefreshToken = null;
  memoryHasSession = false;
  safeStorageRemove(AUTH_TOKEN_KEY);
  safeStorageRemove(AUTH_REFRESH_KEY);
  safeStorageRemove(AUTH_SESSION_KEY);
}

function isHtmlPayload(data) {
  if (typeof data !== "string") return false;
  const trimmed = data.trim().toLowerCase();
  return trimmed.startsWith("<!doctype") || trimmed.startsWith("<html");
}

export function isTransientBackendError(err) {
  if (!err) return false;
  if (!err.response) return true; // Network error, timeout, or CORS-blocked 502/503/500 during cold boot
  const status = err.response.status;
  if (status === 408 || (status >= 502 && status <= 524)) return true;
  if (status === 429) {
    const detail = typeof err.response.data?.detail === "string" ? err.response.data.detail : "";
    const isAppLockout = /too many failed attempts/i.test(detail);
    if (!isAppLockout) return true; // Proxy/CDN cold-wake rate limit
  }
  if (isHtmlPayload(err.response.data)) return true;
  return false;
}

let wakePromise = null;

export function isWakeInProgress() {
  return Boolean(wakePromise);
}

/**
 * Wake a sleeping backend (e.g. Render free-tier cold start) via /healthz.
 * Deduplicates concurrent callers and fails fast on localhost.
 */
export function wakeBackend({ maxWaitMs = 75000, onProgress } = {}) {
  if (wakePromise) return wakePromise;

  wakePromise = (async () => {
    const healthUrl = getHealthUrl();
    const local = isLocalBackend();
    const effectiveWait = local ? Math.min(maxWaitMs, 4000) : maxWaitMs;
    const deadline = Date.now() + effectiveWait;
    let attempt = 0;
    let lastError = null;

    while (Date.now() < deadline) {
      attempt += 1;
      if (attempt > 1 && onProgress) {
        onProgress("Waking up advisory server… this may take up to a minute on first visit.");
      }
      try {
        const res = await axios.get(healthUrl, {
          timeout: local ? 3500 : 25000,
          withCredentials: false,
        });
        if (res.status >= 200 && res.status < 300 && !isHtmlPayload(res.data)) {
          return { ready: true, data: res.data };
        }
      } catch (err) {
        lastError = err;
        // On localhost, connection refused fails immediately instead of looping
        if (local) break;
      }
      const remaining = deadline - Date.now();
      if (remaining <= 0) break;
      await new Promise((r) => setTimeout(r, Math.min(2000, remaining)));
    }

    return { ready: false, error: lastError };
  })().finally(() => {
    wakePromise = null;
  });

  return wakePromise;
}

const api = axios.create({
  baseURL: API,
  withCredentials: true,
  timeout: 60000, // 60s timeout handles Render free-tier cold starts
});

// Attach Bearer token from memory/localStorage when present (for cross-origin production APIs)
api.interceptors.request.use((config) => {
  const token = getStoredAccessToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

export async function refreshAuthSession() {
  if (!refreshPromise) {
    const storedRefresh = getStoredRefreshToken();
    refreshPromise = axios
      .post(
        `${API}/auth/refresh`,
        storedRefresh ? { refresh_token: storedRefresh } : {},
        { withCredentials: true, timeout: 60000 }
      )
      .then((res) => {
        if (res?.data?.access_token || res?.data?.refresh_token) {
          setSessionTokens(res.data);
        }
        return res;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Reject HTML fallback responses & auto-refresh expired Bearer tokens on 401
api.interceptors.response.use(
  (response) => {
    if (isHtmlPayload(response.data)) {
      return Promise.reject({
        response: {
          status: 502,
          data: { detail: "Backend API service unreachable. Please try again shortly." },
        },
        message: "Received HTML document instead of JSON API response",
      });
    }
    return response;
  },
  async (error) => {
    if (error?.response && isHtmlPayload(error.response.data)) {
      error.response.data = {
        detail: "Advisory server is starting up or temporarily unreachable. Please try again shortly.",
      };
    }

    const originalRequest = error?.config;
    const status = error?.response?.status;
    const reqUrl = String(originalRequest?.url || "");
    const method = String(originalRequest?.method || "get").toLowerCase();

    const isAuthEndpoint =
      reqUrl.includes("/auth/login") ||
      reqUrl.includes("/auth/refresh") ||
      reqUrl.includes("/auth/logout") ||
      reqUrl.includes("/auth/me");

    if (
      method === "get" &&
      originalRequest &&
      !originalRequest._coldRetried &&
      !reqUrl.includes("/auth/me") &&
      !isLocalBackend() &&
      isTransientBackendError(error)
    ) {
      originalRequest._coldRetried = true;
      const wake = await wakeBackend({ maxWaitMs: 65000 });
      if (wake.ready) {
        return api(originalRequest);
      }
    }

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      try {
        const { data } = await refreshAuthSession();
        if (data?.access_token) {
          setSessionTokens(data);
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
          return api(originalRequest);
        }
      } catch (refreshErr) {
        const refreshStatus = refreshErr?.response?.status;
        if (refreshStatus === 401 || refreshStatus === 403) {
          clearSessionTokens();
          if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("astitva:auth-expired"));
          }
        }
      }
    }

    return Promise.reject(error);
  }
);

export function formatApiErrorDetail(detail) {
  if (detail == null) return "";
  if (typeof detail === "string") {
    if (/not a valid email address/i.test(detail)) {
      return "Please enter a valid email address.";
    }
    return detail.trim();
  }
  if (Array.isArray(detail)) {
    const msgs = detail
      .map((e) => {
        if (!e) return "";
        const raw = typeof e.msg === "string" ? e.msg : JSON.stringify(e);
        if (/not a valid email address/i.test(raw)) return "Please enter a valid email address.";
        return raw;
      })
      .filter(Boolean);
    return msgs.join(" ");
  }
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}

export function extractApiErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (!err) return fallback;

  const data = err.response?.data;
  if (data && typeof data === "object" && !Array.isArray(data)) {
    if (data.detail != null) {
      const formatted = formatApiErrorDetail(data.detail);
      if (formatted) return formatted;
    }
    if (typeof data.error === "string" && data.error.trim()) return data.error.trim();
    if (typeof data.message === "string" && data.message.trim()) return data.message.trim();
  }

  if (isHtmlPayload(data)) {
    return "Advisory server is starting up or temporarily unreachable. Please try again shortly.";
  }

  const status = err.response?.status;
  if (typeof data === "string" && data.trim()) {
    if (status === 429 && !/failed attempts/i.test(data)) {
      return "Advisory server is warming up. Please wait a moment and try again.";
    }
    if (data.trim().length < 220) {
      return data.trim();
    }
  }

  if (status === 400) return "Please check your inputs and try again.";
  if (status === 401) return "Invalid credentials.";
  if (status === 403) return "Access denied.";
  if (status === 404) return "Requested backend endpoint was not found.";
  if (status === 422) return "Please verify your email address and password format.";
  if (status === 429) return "Too many failed attempts. Please try again later.";
  if (status === 502 || status === 503 || status === 504) {
    return "Advisory server is starting up or temporarily unavailable. Please try again in a few seconds.";
  }
  if (status && status >= 500) {
    return "Server encountered an unexpected error. Please try again.";
  }

  if (!err.response) {
    if (err.code === "ECONNABORTED" || /timeout/i.test(err.message || "")) {
      return "Server took too long to respond while waking up. Please try again.";
    }
    if (isLocalBackend()) {
      return `Unable to reach local backend server (${API}). Please ensure the backend is running.`;
    }
    return "Unable to reach the advisory server. It may still be starting up — please try again in a moment.";
  }

  return err.message || fallback;
}

export function getGoogleDriveFileId(url) {
  if (!url || typeof url !== "string") return null;
  const clean = url.trim();

  // 1. Matches drive.google.com/file/d/<id> (Drive IDs are at least 20 chars)
  const fileMatch = clean.match(/\/file\/d\/([a-zA-Z0-9_-]{20,})/);
  if (fileMatch) return fileMatch[1];

  // 2. Matches googleusercontent.com/d/<id> or /d/<id> (Drive IDs are at least 20 chars)
  const dMatch = clean.match(/\/d\/([a-zA-Z0-9_-]{20,})/);
  if (dMatch) return dMatch[1];

  // 3. Matches query param ?id=<id> or &id=<id> (Drive IDs are at least 20 chars)
  const idParamMatch = clean.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
  if (idParamMatch) return idParamMatch[1];

  // 4. Raw Google Drive file ID (20 to 50 alphanumeric characters with underscores/dashes)
  if (/^[a-zA-Z0-9_-]{20,50}$/.test(clean)) {
    return clean;
  }

  return null;
}

export function isGoogleDriveImage(url) {
  return Boolean(getGoogleDriveFileId(url));
}

export function driveImageUrl(url, width = 800) {
  const id = getGoogleDriveFileId(url);
  if (!id) return "";

  // Direct high-resolution Google CDN lossy WebP URL (`-rw-lo` compresses both JPEG and PNG originals cleanly to ~30KB cards)
  return `https://lh3.googleusercontent.com/d/${id}=w${width || 800}-rw-lo`;
}

export function driveDirectFallbackUrl(url, width = 800) {
  const id = getGoogleDriveFileId(url);
  if (!id) return "";
  return `https://drive.google.com/thumbnail?id=${id}&sz=w${width || 800}`;
}

export function driveProxyUrl(url, width = 800) {
  const id = getGoogleDriveFileId(url);
  if (!id) return "";
  return `${API}/images/thumbnail?id=${encodeURIComponent(id)}&w=${width || 800}`;
}

/**
 * Read-only render-time image URL optimizer (never writes to DB).
 * Injects WebP / resize transformations for Google Drive/CDN, Cloudinary, and ImageKit,
 * while preserving `/uploads/` and local image paths safely.
 */
export function optimizeImageUrl(url, { width = 800, quality = "auto:good" } = {}) {
  if (!url || typeof url !== "string") return "";
  let clean = url.trim();
  if (!clean) return "";

  // Upgrade HTTP -> HTTPS on external URLs
  if (clean.startsWith("http://")) {
    clean = clean.replace(/^http:\/\//i, "https://");
  }

  // 1. Google Drive / Google User Content CDN -> lossy WebP (`-rw-lo`) sized to requested width
  if (isGoogleDriveImage(clean)) {
    return driveImageUrl(clean, width);
  }
  if (/^https:\/\/lh\d+\.googleusercontent\.com\//i.test(clean)) {
    return clean.replace(/=[a-z0-9-]+$/i, "") + `=w${width || 800}-rw-lo`;
  }

  // 2. Cloudinary -> inject f_auto,q_auto:good,w_<width>,c_limit after /upload/
  if (/res\.cloudinary\.com\/[^/]+\/image\/upload\//i.test(clean)) {
    if (!/\/upload\/[^/]*(?:f_auto|w_\d+)/i.test(clean)) {
      return clean.replace(/(\/image\/upload\/)/i, `$1f_auto,q_${quality},w_${width},c_limit/`);
    }
    return clean;
  }

  // 3. ImageKit -> append WebP + resize transform
  if (/ik\.imagekit\.io\//i.test(clean)) {
    if (!/[?&]tr=/.test(clean)) {
      const sep = clean.includes("?") ? "&" : "?";
      return `${clean}${sep}tr=f-webp,q-80,w-${width}`;
    }
    return clean;
  }

  // 4. Local optimized WebP assets or uploads/external static URLs
  return clean;
}

export function fileUrl(path, width = 800) {
  if (!path || typeof path !== "string") return "";

  const clean = path.trim();
  const driveId = getGoogleDriveFileId(clean);
  if (driveId) {
    return driveImageUrl(clean, width);
  }

  // If already an external http/https URL, optimize where supported
  if (clean.startsWith("http://") || clean.startsWith("https://")) {
    return optimizeImageUrl(clean, { width });
  }

  // If local static asset from public/ (e.g. /images/...) or /uploads/
  if (clean.startsWith("/images/") || clean.startsWith("/static/") || clean.startsWith("/uploads/") || clean.startsWith("/favicon")) {
    return clean;
  }

  // Do NOT request legacy dead storage paths ("astitva-realestate/properties/...")
  return "";
}

export default api;
