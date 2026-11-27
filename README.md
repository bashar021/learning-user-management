# learning-user-management

A learning monorepo for a user-management system with RBAC + ABAC.

```text
learning-user-management/
├── backend/     # NestJS + TypeScript + Prisma + PostgreSQL API
└── frontend/    # React (JavaScript) app, scaffolded with Vite
```

## Backend

NestJS API with Prisma/PostgreSQL. See [backend/README.md](backend/README.md)
for full details, endpoints, and the data model.

```bash
cd backend
npm install
cp .env.example .env
npm run db:up            # start Postgres (Docker)
npm run prisma:migrate   # create tables
npm run start:dev        # API on http://localhost:3000/api
```

## Frontend

React app (plain JavaScript, no TypeScript) built with Vite.

```bash
cd frontend
npm install
npm run dev              # dev server on http://localhost:5173
```

## Notes

- The backend is fully self-contained inside `backend/` (its own
  `package.json`, Prisma schema, Docker Compose, and env files).
- The frontend is a fresh Vite + React starter; wire it to the backend API
  (`http://localhost:3000/api`) as you build features.
