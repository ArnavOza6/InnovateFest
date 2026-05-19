# InnovateFest 2025 — Hackathon Portal

A full-stack hackathon registration and management portal built with React + Express + SQLite.

---

## Tech Stack & Architecture

| Layer     | Choice              | Rationale                                                                                                  |
|-----------|---------------------|------------------------------------------------------------------------------------------------------------|
| Frontend  | React 18 + Vite     | Component model suits a multi-page SPA; Vite's HMR makes iteration fast                                   |
| Styling   | Tailwind CSS v3     | Utility-first keeps styles co-located with markup; responsive breakpoints are first-class                  |
| Routing   | React Router v6     | Declarative client-side routing; supports nested routes for future dashboard expansion                     |
| Backend   | Node.js + Express   | Minimal overhead, huge ecosystem, simple middleware model fits the scope                                   |
| ORM/DB    | Knex + sqlite3      | Knex query builder over the sqlite3 driver — zero config, no separate server process, ACID transactions, and SQL dialect portability if migrating to Postgres later |
| Validation| express-validator   | Composable rule chains; keeps validation co-located with route definitions                                 |
| Logging   | Custom middleware   | Writes timestamped lines to both stdout and `server/data/requests.log`                                     |

**Architecture**: Classic client-server separation. In development, Vite proxies `/api` requests to the Express server on port 5000. In production, a reverse proxy (nginx) would serve the built static files and forward API calls.

```
browser  ─→  React SPA (Vite :5173 / built static)
               │  /api/*  proxied to ↓
             Express (:5000)
               │
             SQLite (server/data/innovatefest.db)
```

---

## API Documentation

All endpoints are prefixed with `/api`.

### POST `/api/register`
Register a new participant.

**Request body:**
```json
{
  "full_name":  "Jane Doe",
  "email":      "jane@example.com",
  "college":    "MIT",
  "year":       2,
  "skills":     ["Web Development", "AI/ML"],
  "motivation": "I want to build a tool that helps..."
}
```

**Responses:**
| Status | Body |
|--------|------|
| `201`  | `{ message, registration: {...} }` |
| `409`  | `{ error: "This email is already registered." }` |
| `422`  | `{ error: "Validation failed", details: [...] }` |

---

### GET `/api/registrations`
Paginated list of registrations (admin use).

**Query params:**

| Param          | Type    | Default      | Description                              |
|----------------|---------|--------------|------------------------------------------|
| `search`       | string  | `""`         | Searches name, college, skills           |
| `sortBy`       | string  | `created_at` | `created_at`, `year`, `full_name`, `college` |
| `order`        | string  | `desc`       | `asc` or `desc`                          |
| `page`         | integer | `1`          | Page number                              |
| `limit`        | integer | `20`         | Items per page (max 100)                 |
| `status`       | string  | `all`        | `all`, `pending`, `approved`, `rejected` |

**Response:**
```json
{
  "total": 142,
  "page": 1,
  "limit": 20,
  "pages": 8,
  "registrations": [{ "id": 1, "full_name": "...", ... }]
}
```

---

### GET `/api/registrations/:id`
Fetch a single registration by ID.

| Status | Body |
|--------|------|
| `200`  | Registration object |
| `404`  | `{ error: "Registration not found." }` |

---

### PATCH `/api/registrations/:id/status`
Update status of a registration.

**Request body:** `{ "status": "approved" | "pending" | "rejected" }`

| Status | Body |
|--------|------|
| `200`  | Updated registration object |
| `404`  | `{ error: "Registration not found." }` |

---

### DELETE `/api/registrations/:id`
Delete a registration.

| Status | Body |
|--------|------|
| `200`  | `{ message: "Registration deleted." }` |
| `404`  | `{ error: "Registration not found." }` |

---

### GET `/api/stats`
Aggregate stats for the dashboard.

```json
{
  "total": 142,
  "byStatus": [{ "status": "pending", "n": 98 }, ...],
  "byYear":   [{ "year": 1, "n": 30 }, ...],
  "recent":   [{ ... }]
}
```

---

### POST `/api/admin/login`
Admin authentication.

**Request body:** `{ "password": "..." }`

| Status | Body |
|--------|------|
| `200`  | `{ token: "base64-encoded-token" }` |
| `401`  | `{ error: "Invalid password." }` |

---

## Database Schema & Scalability

### Schema (`registrations` table)

```sql
CREATE TABLE registrations (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name  TEXT    NOT NULL,
  email      TEXT    NOT NULL UNIQUE,         -- duplicate prevention
  college    TEXT    NOT NULL,
  year       INTEGER NOT NULL CHECK(year BETWEEN 1 AND 5),
  skills     TEXT    NOT NULL,                -- JSON array stored as string
  motivation TEXT    NOT NULL,
  status     TEXT    NOT NULL DEFAULT 'pending'
             CHECK(status IN ('pending','approved','rejected')),
  created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX idx_reg_email      ON registrations(email);
CREATE INDEX idx_reg_college    ON registrations(college);
CREATE INDEX idx_reg_created_at ON registrations(created_at);
CREATE INDEX idx_reg_status     ON registrations(status);
```

**Why SQLite?**  
For a hackathon registration system expected to handle hundreds to low thousands of concurrent reads, SQLite in WAL mode is more than sufficient. It eliminates infra complexity (no separate DB server), is ACID-compliant, and ships a single file that is easy to back up and inspect.

**Why not NoSQL?**  
The data is highly structured and relational. A document store would add flexibility we don't need and lose the schema enforcement and unique constraint that prevents duplicate emails at the DB level.

### Scaling to Thousands of Registrations / Multiple Concurrent Admins

| Concern | Current approach | At scale |
|---------|-----------------|----------|
| **Database** | SQLite (file) | Migrate to **PostgreSQL** — same SQL, better concurrency, connection pooling via pgBouncer |
| **Duplicate check** | `UNIQUE` index on `email` | Still works in Postgres; add a partial index for case-insensitive email with `LOWER(email)` |
| **Skills storage** | JSON string in TEXT | Move to a normalized `registration_skills` junction table; add a `skills` lookup table |
| **Admin concurrency** | Simple token | JWT with short expiry + refresh token stored in an `admin_sessions` table |
| **Search** | `LIKE %...%` (full scan) | Add `pg_trgm` trigram index in Postgres or Elasticsearch for full-text search |
| **API throughput** | Single Express process | Cluster mode (`pm2`), or containerize behind a load balancer |
| **Rate limiting** | None | `express-rate-limit` middleware keyed by IP |
| **Analytics** | Per-request aggregation | Materialized views / read replica for dashboard queries |

---

## Setup Instructions

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### 1. Clone & install

```bash
git clone <repo-url>
cd InnovateFest

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure environment

```bash
# In /server, copy and edit the env file
cp .env.example .env
```

Edit `server/.env`:
```
PORT=5000
ADMIN_SECRET=your_admin_password_here
NODE_ENV=development
```

### 3. Run the development servers

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd server
npm run dev       # uses nodemon for hot-reload
# OR
npm start         # plain node
```
Server runs at `http://localhost:5000`

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```
App runs at `http://localhost:5173`

The Vite dev server proxies `/api/*` requests to `:5000` automatically — no CORS issues.

### 4. Access the app

| Route      | Description                                 |
|------------|---------------------------------------------|
| `/`        | Landing page                                |
| `/register`| Registration form                           |
| `/admin`   | Admin dashboard (password: value in `.env`) |

### 5. Build for production

```bash
cd client && npm run build
# Serve /client/dist with any static file server or via Express
```

---

## Project Structure

```
InnovateFest/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── About.jsx
│   │   │   ├── Schedule.jsx
│   │   │   ├── FAQ.jsx
│   │   │   └── Footer.jsx
│   │   ├── pages/           # Route-level page components
│   │   │   ├── Home.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Admin.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
└── server/                  # Express API
    ├── src/
    │   ├── routes/
    │   │   └── registrations.js   # All API route handlers
    │   ├── middleware/
    │   │   └── logger.js          # Request logging
    │   ├── db/
    │   │   └── database.js        # SQLite setup & schema
    │   └── app.js                 # Express app entry point
    ├── data/                      # SQLite DB + log files (gitignored)
    ├── .env                       # Local env vars (gitignored)
    ├── .env.example
    └── package.json
```
