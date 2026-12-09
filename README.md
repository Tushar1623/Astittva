# ASTITTVA — Real Estate Advisory Platform

ASTITTVA is a luxury real estate advisory platform featuring a public property discovery experience, live market intelligence newsroom, editorial journal, and an authenticated administrative operations console.

> **Backend Roles:** **Primary Production Backend** is `backend/server.py` (Python FastAPI on Render at `https://astittva-backend.onrender.com`, serving live `https://astittva.in` traffic). **Tested Alternative Backend** is `backend/node/server.js` (Node.js Express for local dev / Hostinger Node.js hosting), verified for response-shape parity via `backend/tests/test_backend_contract.py`.

---

## 📁 Repository Structure

The codebase is organized with strict separation of concerns between frontend and backend:

```
.
├── frontend/                     # Single Source of Truth: React 19 Client Application
│   ├── public/                   # Static assets, .htaccess, sitemap.xml, robots.txt
│   ├── src/                      # React components, pages, context, data, and layouts
│   ├── scripts/                  # Build pipeline (cleanup_build_html, generate_sitemap, prerender_routes, optimize_images)
│   ├── design_guidelines.json    # UI/UX design tokens and style guide
│   ├── craco.config.js           # CRACO build & alias configuration
│   ├── tailwind.config.js        # Tailwind CSS theme settings
│   └── package.json              # Frontend client dependencies & scripts
│
├── backend/                      # Backend Services & APIs
│   ├── server.py                 # Primary Production Backend: FastAPI (Render -> https://astittva-backend.onrender.com)
│   ├── news_service.py           # RSS market news aggregation & caching engine
│   ├── crm_service.py            # Async CRM webhook forwarding & retry service
│   ├── seed_properties.py        # Sample property seed script
│   ├── tests/                    # Backend pytest & cross-backend contract suites (test_backend_contract.py)
│   ├── Dockerfile & Procfile     # Container & process definitions for Python API
│   ├── requirements.txt          # Python dependencies
│   └── node/                     # Tested Alternative Backend: Node.js Express (Local Dev & Hostinger)
│       ├── server.js             # Express API server & SPA static host (serves frontend/build)
│       ├── db.js                 # Reusable MongoDB Atlas connection pool
│       ├── scripts/              # Express API & DB connectivity tests
│       └── package.json          # Node backend dependencies
│
├── .github/workflows/ci.yml      # CI pipeline (parity check, backend API tests, frontend build)
├── docs/                         # Architecture, consolidation diff report & deployment guides
├── memory/                       # Historical PRD and project decisions
├── scripts/                      # Audits, backfills & CI parity check (check_parity.js)
├── render.yaml                   # Render Cloud deployment blueprint
└── package.json                  # Root monorepo script orchestrator
```

---

## 🚀 Quick Start Commands (from Root)

| Command | Action |
|---|---|
| `npm run start:frontend` | Launch React frontend in development mode (`localhost:3000`) |
| `npm run build:frontend` | Clean stale HTML, generate sitemap, build React bundle into `frontend/build`, and prerender routes |
| `npm start` | Launch authoritative Node.js / Express backend (`backend/node/server.js`) serving API + `frontend/build` |
| `npm run start:backend:node` | Launch Node.js / Express backend (`backend/node/server.js`) |
| `npm run test:backend:node:api`| Run verification tests against the Express API server |
| `npm run check:parity` | Verify single-source-of-truth parity (`scripts/check_parity.js`, also enforced in CI) |
| `npm run start:backend:python` | Launch FastAPI Python backend (`backend/server.py`) |
| `npm run optimize:images` | Run the WebP image optimization pipeline for `frontend/public/images` |

---

## 🔐 Environment Configuration

- **Backend**: Configure `backend/.env` (see `backend/.env.example` for MongoDB, JWT, and admin user credentials).
- **Frontend**: Configure `frontend/.env` (sets `REACT_APP_BACKEND_URL`).
