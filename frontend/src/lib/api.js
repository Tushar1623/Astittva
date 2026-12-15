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
  }
  if (RAW_BACKEND_URL && RAW_BACKEND_URL.trim() !== "") {
    const cleanUrl = RAW_BACKEND_URL.trim().replace(/\/+$/, "");
    return cleanUrl.endsWith("/api") ? cleanUrl : `${cleanUrl}/api`;
  }
  // When served by Express or local development dev-server proxy, route to /api on the current origin
  return "/api";
}

export const API = getBaseURL();

const api = axios.create({
  baseURL: API,
  withCredentials: true,
  timeout: 60000, // 60s timeout handles Render free-tier cold starts
});

// Attach Bearer token from localStorage when present (for cross-origin production APIs)
api.interceptors.request.use((config) => {
  try {
    const token =
      typeof window !== "undefined" ? window.localStorage.getItem("astitva_token") : null;
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access errors in restricted/incognito contexts
  }
  return config;
});

let refreshPromise = null;

// Reject HTML fallback responses & auto-refresh expired Bearer tokens on 401
api.interceptors.response.use(
  (response) => {
    if (
      typeof response.data === "string" &&
      (response.data.trim().startsWith("<!DOCTYPE") || response.data.trim().startsWith("<html"))
    ) {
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
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const reqUrl = String(originalRequest?.url || "");

    const isAuthEndpoint =
      reqUrl.includes("/auth/login") ||
      reqUrl.includes("/auth/refresh") ||
      reqUrl.includes("/auth/logout") ||
      reqUrl.includes("/auth/me");

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          let storedRefresh = null;
          try {
            storedRefresh =
              typeof window !== "undefined"
                ? window.localStorage.getItem("astitva_refresh_token")
                : null;
          } catch {}
          refreshPromise = axios
            .post(
              `${API}/auth/refresh`,
              storedRefresh ? { refresh_token: storedRefresh } : {},
              { withCredentials: true, timeout: 60000 }
            )
            .finally(() => {
              refreshPromise = null;
            });
        }

        const { data } = await refreshPromise;
        if (data?.access_token) {
          try {
            window.localStorage.setItem("astitva_token", data.access_token);
          } catch {}
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
          return api(originalRequest);
        }
      } catch {
        try {
          window.localStorage.removeItem("astitva_token");
          window.localStorage.removeItem("astitva_refresh_token");
        } catch {}
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("astitva:auth-expired"));
        }
      }
    }

    return Promise.reject(error);
  }
);

export function formatApiErrorDetail(detail) {
  if (detail == null) return "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e))).filter(Boolean).join(" ");
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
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

export function driveImageUrl(url, width = 1000) {
  const id = getGoogleDriveFileId(url);
  if (!id) return "";

  // Direct high-resolution Google CDN image URL
  // lh3.googleusercontent.com avoids 302 redirects, cookie dependencies, and Drive rate limits
  return `https://lh3.googleusercontent.com/d/${id}=w${width || 1000}`;
}

export function driveDirectFallbackUrl(url, width = 1000) {
  const id = getGoogleDriveFileId(url);
  if (!id) return "";
  return `https://drive.google.com/thumbnail?id=${id}&sz=w${width || 1000}`;
}

export function driveProxyUrl(url, width = 1000) {
  const id = getGoogleDriveFileId(url);
  if (!id) return "";
  return `${API}/images/thumbnail?id=${encodeURIComponent(id)}&w=${width || 1000}`;
}

export function fileUrl(path, width = 1000) {
  if (!path || typeof path !== "string") return "";

  const clean = path.trim();
  const driveId = getGoogleDriveFileId(clean);
  if (driveId) {
    return driveImageUrl(clean, width);
  }

  // If already an absolute http/https URL, preserve it
  if (clean.startsWith("http://") || clean.startsWith("https://")) {
    return clean;
  }

  // If local static asset from public/ (e.g. /images/...) or /uploads/
  if (clean.startsWith("/images/") || clean.startsWith("/static/") || clean.startsWith("/uploads/") || clean.startsWith("/favicon")) {
    return clean;
  }

  // Do NOT request legacy dead storage paths ("astitva-realestate/properties/...")
  return "";
}

export default api;
