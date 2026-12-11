# Astittva Monorepo Consolidation & Diff Report

**Date:** 09 December 2026  
**Scope:** Elimination of duplicate `api/` backend copy (consolidating onto `backend/node/`) and duplicate `web/` frontend mirror (consolidating onto `frontend/`).

---

## 1. Backend Consolidation: `api/` vs `backend/node/`

**Authoritative Source:** `backend/node/` (`backend/node/server.js` + `backend/node/db.js`)  
**Removed Duplicate:** `api/` (`api/server.js` + `api/db.js`)

### Diff Summary: `backend/node/db.js` (161 lines) vs `api/db.js` (156 lines)
- **Unique to `backend/node/db.js`:**
  - Configures explicit DNS fallback (`dns.setServers(["8.8.8.8", "1.1.1.1"])`) for reliable `mongodb+srv://` resolution across local/Windows and Hostinger Node environments.
  - Loads `.env` from `backend/node/.env`, `backend/.env`, and root `.env` (`..` and `../..`).
- **Unique to `api/db.js`:**
  - Only looked for `backend/.env` relative to `api/` (`path.join(__dirname, "backend", ".env")`). Nothing functional or unique existed in `api/db.js`.

### Diff Summary: `backend/node/server.js` (4,350 lines) vs `api/server.js` (4,237 lines)
- **Unique to `backend/node/server.js` (newer/authoritative features missing or older in `api/server.js`):**
  - Canonical `https://astittva.in` 301 redirect middleware for `www.astittva.in` and `http://` forwarded requests.
  - Image sanitization improvements in `serializeProperty()` (`featured_image` deduplication) and `cleanBlogImage()` (filtering legacy broken `astitva-realestate` storage keys in blog serializers).
  - Live candidate application counts aggregation (`attachLiveApplicationCounts()`) for recruitment dashboard and job listings.
  - Location hub sitemap entries (`/locations/em-bypass`, `/locations/new-alipore`, `/locations/new-town-rajarhat`) and `locations` in `VALID_APP_ROUTE_REGEX`.
  - Flexible `cleanEmail` handling in auth/lead normalization and recruitment `$or` query filters (`ObjectId` + string + `jobSlug`).
- **Unique to `api/server.js`:**
  - Zero unique features. The 13 differing lines in `api/server.js` were strictly older versions of the exact lines superseded by `backend/node/server.js` (e.g. missing `cleanBlogImage()`, missing `attachLiveApplicationCounts()`, missing `locations` in `VALID_APP_ROUTE_REGEX`, and older `jobId` query assignment).

**Conclusion:** Nothing in `api/` was unique or ahead of `backend/node/`. Deleting `api/` removes drift with zero behavioral loss.

---

## 2. Frontend Consolidation: `web/` vs `frontend/`

**Authoritative Source:** `frontend/`  
**Removed Duplicate:** `web/`

### Diff Summary: `frontend/` vs `web/`
- **Only in `frontend/` (8 files):** `.env`, `design_guidelines.json`, `public/404.html`, `public/og-image.png`, social preview images, `public/images/brand-logo.png`, and `src/components/NewWebsiteSection.jsx`.
- **Only in `web/` (59 files):** 46 unused Shadcn UI primitives (`src/components/ui/*`), `src/hooks/use-toast.js`, `src/lib/utils.js`, `src/App.css`, `components.json`, `README.md`, `plugins/health-check/*`, `SkipLink.jsx`, `AdminPageHeader.jsx`, and `constants/testIds*` (none imported by the active `frontend/` build).
- **Drifted files:** 11 files had drifted between `frontend/` and `web/` (e.g. `frontend/src/pages/calculators/CalculatorDetailPage.jsx` at 787 lines included SEO metadata upgrades missing in `web/`'s 737-line copy; `frontend/package.json` cleanly excluded unused Radix/Emergent packages).
- **Deploy & Build Alignment:** Root `package.json` (`build:frontend`, `start:frontend`) and `backend/node/server.js` (`frontend/build` static serving) already point exclusively to `frontend/`.

**Conclusion:** Removing `web/` establishes `frontend/` as the single frontend source tree and eliminates mirror drift.

