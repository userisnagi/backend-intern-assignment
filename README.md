# Tasks API — Backend Intern Assignment

**REST API** (Node.js, Express, TypeScript, Prisma, **PostgreSQL**) with **JWT authentication**, **role-based access** (`USER` / `ADMIN`), and **Task CRUD**. Includes a **React (Vite)** UI, **Swagger** docs, a **Postman** collection, optional **Docker** deployment, and structured **logging**.

This repo matches the assignment: auth + hashing, RBAC, versioned API, validation & error handling, DB schema, documentation, basic frontend, and a short scalability note (see below).

---

## What’s included

| Requirement | Implementation |
|-------------|----------------|
| Register / login, bcrypt, JWT | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me` |
| User vs admin | `USER` sees own tasks; `ADMIN` sees all tasks + `GET /api/v1/users` |
| CRUD on a resource | **Tasks** — list, get, create, update, delete |
| API versioning, errors, validation | Prefix `/api/v1`; Zod + consistent JSON errors; appropriate HTTP status codes |
| Docs | **Swagger UI** at `/api/v1/docs` · **Postman** in `postman/` |
| Database | PostgreSQL schema in `backend/prisma/schema.prisma` + migrations |
| Frontend | React: register, login, JWT dashboard, task CRUD, success/error messages |
| Security / structure | Bearer JWT, Helmet, rate limit, CORS, modular `routes` / `controllers` / `services` |
| Optional | Docker Compose (Postgres + API + nginx UI), Redis profile (unused by app code) |

---

## Repository layout

```
backend-intern-assignment/
├── backend/                 # API (Express, Prisma)
├── frontend/                # React + Vite
├── postman/                 # Postman collection
├── docker-compose.yml
└── README.md
```

---

## Prerequisites

- **Node.js 20+**
- **Docker** (recommended for PostgreSQL, or use Docker for the full stack below)

---

## Setup (local dev)

### 1. PostgreSQL

```bash
docker compose up -d postgres
```

Database URL for local tools: `localhost:5433` (see `backend/.env.example`).

### 2. Backend

```bash
cd backend
cp .env.example .env          # Windows: copy .env.example .env
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

- API: http://localhost:4000  
- Swagger: http://localhost:4000/api/v1/docs  

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

- UI: http://localhost:5173 (dev server proxies `/api` → backend)

### Seeded demo users

| Email | Password | Role |
|--------|----------|------|
| `admin@example.com` | `Admin123!` | ADMIN |
| `user@example.com` | `User123!` | USER |

---

## Full stack with Docker (optional)

```bash
docker compose up --build -d
docker compose exec api npm run db:seed
```

| | URL |
|--|-----|
| Web UI (nginx + React) | http://localhost:8080 |
| API | http://localhost:4000 |
| Swagger | http://localhost:4000/api/v1/docs |

Postgres on host: `localhost:5433`. Optional Redis: `docker compose --profile optional up -d`.

---

## API (`/api/v1`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/health` | No |
| POST | `/auth/register` | No |
| POST | `/auth/login` | No |
| GET | `/auth/me` | Yes |
| GET | `/users` | Admin |
| GET, POST | `/tasks` | Yes |
| GET, PATCH, DELETE | `/tasks/:id` | Yes |

**Postman:** import `postman/Tasks-API-v1.postman_collection.json`. Set `baseUrl` (e.g. `http://localhost:4000`). Run **POST Login** to save `token`; **GET Tasks** / **POST Task** set `taskId`.

---

## Scalability (short note)

- **Stateless API + JWT** — horizontal scaling behind a load balancer; share `JWT_SECRET` and the database across instances.
- **PostgreSQL** — read replicas and connection pooling (e.g. PgBouncer) as load grows.
- **Caching** — Redis (optional in Compose) for read-heavy or aggregated data with clear TTL/invalidation.
- **Queues** — offload long work to workers (BullMQ, SQS, etc.) separate from HTTP.
- **Modular monolith** — add new domains under `backend/src/routes/v1/`; split to microservices only when scaling or team boundaries require it.

---

## Upload to GitHub

1. Create an **empty** repository on GitHub (no auto-generated README if you already have one here).
2. From this folder:

```bash
git init
git add .
git commit -m "feat: tasks API with JWT, RBAC, React UI, Swagger, Postman"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

3. **Do not commit secrets.** This repo ignores `.env`; always start from `backend/.env.example`.

---

## License

MIT — portfolio / assignment use.
