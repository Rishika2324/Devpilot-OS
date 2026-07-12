# DevPilot OS — Enterprise Developer Workspace

A production-grade, full-stack developer workspace built with the MERN stack.
**No paid AI APIs. Runs fully offline** (except deployment). Every feature is powered
by real JavaScript logic, database queries, search, filters, and analytics.

> **Status:** Actively built in phases. Each phase is fully runnable before the next begins.
> See [Roadmap](#roadmap).

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React (Vite), Tailwind CSS, React Router, React Hook Form, Chart.js, Framer Motion |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JWT, Multer, Socket.io |
| **Architecture** | MVC + Service Layer, modular, middleware pipeline, centralized error handling |
| **Security** | JWT, bcrypt hashing, Helmet, CORS, rate limiting, input validation |
| **DevOps** | Docker, GitHub Actions, Render (API), Vercel (client) |

---

## Architecture

```
DevPilot-OS/
├── server/                 # Express API (MVC + service layer)
│   └── src/
│       ├── config/         # env, db connection, logger
│       ├── models/         # Mongoose schemas
│       ├── controllers/    # HTTP layer (thin)
│       ├── services/       # Business logic (reusable)
│       ├── routes/         # Route definitions
│       ├── middlewares/    # auth, error, validation, rate-limit
│       ├── validations/    # request schema validation
│       ├── utils/          # ApiError, ApiResponse, asyncHandler, tokens
│       ├── app.js          # Express app wiring
│       └── server.js       # Entry point (starts HTTP + DB)
└── client/                 # React (Vite) SPA
    └── src/
        ├── components/     # Reusable UI
        ├── pages/          # Route pages
        ├── layouts/        # App shell (sidebar, navbar)
        ├── context/        # Auth + Theme providers
        ├── services/       # API client (axios)
        └── hooks/          # Custom hooks
```

**Request flow:** `Route → Middleware (auth/validate) → Controller → Service → Model → MongoDB`

---

## Getting Started

### Prerequisites
- Node.js 18+ (tested on 22)
- MongoDB 6+ running locally (`mongodb://127.0.0.1:27017`)

### 1. Backend
```bash
cd server
cp .env.example .env      # then edit values
npm install
npm run dev               # starts API on http://localhost:5000
```

### 2. Frontend
```bash
cd client
npm install
npm run dev               # starts SPA on http://localhost:5173
```

---

## Roadmap

- [x] **Phase 1 — Foundation:** Monorepo, backend architecture, Auth (register/login/JWT/roles), frontend shell, theming
- [x] **Phase 2 — Project Management + Kanban:** Projects, tasks, drag-and-drop board, access control
- [x] **Phase 3 — Bug Tracker:** sequential refs, uploads, comments, filters, search, pagination, stats
- [x] **Phase 4 — Developer Toolbox:** 11 offline tools (JSON/JWT/UUID/password/regex/cron/timestamp/color/markdown/Base64/hash)
- [ ] Phase 5 — Notes, SQL / API / Salesforce libraries
- [ ] Phase 6 — Reports, Notifications (Socket.io), Admin, Global Search, Profile

---

## API Overview (Phase 1)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | — | Create account |
| POST | `/api/v1/auth/login` | — | Login, returns JWT |
| GET  | `/api/v1/auth/me` | ✓ | Current user profile |
| POST | `/api/v1/auth/change-password` | ✓ | Change password |
| GET  | `/api/v1/health` | — | Health check |

---

## License
MIT
