# learning-user-management

A basic **NestJS + TypeScript** backend server template.

## Requirements

- Node.js >= 18
- npm

## Setup

```bash
npm install
cp .env.example .env

# 1. Start Postgres (Docker)
npm run db:up

# 2. Create tables from the Prisma schema
npm run prisma:migrate       # applies migrations + generates the client

# 3. (optional) seed demo users
npm run prisma:seed
```

> Postgres runs on host port **5435** (to avoid clashing with other local
> Postgres instances) — see `docker-compose.yml`. If you use your own
> database, just change `DATABASE_URL` in `.env`.

## Running

```bash
npm run start:dev     # watch mode (development)
npm run start         # normal
npm run build && npm run start:prod   # production
```

Server starts on `http://localhost:3000/api` (all routes are prefixed with `/api`).

## Available endpoints

| Method | Path             | Description           |
| ------ | ---------------- | --------------------- |
| GET    | `/api`           | Hello message         |
| GET    | `/api/health`    | Health check + uptime |
| GET    | `/api/users`     | List users            |
| POST   | `/api/users`     | Create user           |
| GET    | `/api/users/:id` | Get one user          |
| PATCH  | `/api/users/:id` | Update user           |
| DELETE | `/api/users/:id` | Delete user           |

Refresh tokens (per-user; supports `?userId=` filter and soft-revoke):

| Method | Path                             | Description                  |
| ------ | -------------------------------- | ---------------------------- |
| GET    | `/api/refresh-tokens`            | List tokens (`?userId=` opt) |
| POST   | `/api/refresh-tokens`            | Create a token               |
| GET    | `/api/refresh-tokens/:id`        | Get one token                |
| PATCH  | `/api/refresh-tokens/:id`        | Update a token               |
| PATCH  | `/api/refresh-tokens/:id/revoke` | Soft-revoke (sets revokedAt) |
| DELETE | `/api/refresh-tokens/:id`        | Delete a token               |

```bash
curl -X POST http://localhost:3000/api/refresh-tokens \
  -H 'Content-Type: application/json' \
  -d '{"token":"<opaque-token-min-16-chars>","userId":"<USER_UUID>","expiresAt":"2027-01-01T00:00:00.000Z"}'
```

Roles:

| Method | Path             | Description  |
| ------ | ---------------- | ------------ |
| GET    | `/api/roles`     | List roles   |
| POST   | `/api/roles`     | Create role  |
| GET    | `/api/roles/:id` | Get one role |
| PATCH  | `/api/roles/:id` | Update role  |
| DELETE | `/api/roles/:id` | Delete role  |

Resource types & actions (building blocks for structured permissions):

Both expose full CRUD:

- `/api/resource-types` — resource types (user, invoice, document, ...)
- `/api/actions` — actions (create, read, update, delete, approve, ...)

A permission can now be **structured** — pass `resourceTypeId` + `actionId` when
creating one, and the response embeds the linked `resourceType` and `action`:

```bash
curl -X POST http://localhost:3000/api/permissions \
  -H 'Content-Type: application/json' \
  -d '{"name":"invoice.approve","resourceTypeId":"<RT_UUID>","actionId":"<ACTION_UUID>"}'
```

Permissions:

| Method | Path                   | Description        |
| ------ | ---------------------- | ------------------ |
| GET    | `/api/permissions`     | List permissions   |
| POST   | `/api/permissions`     | Create permission  |
| GET    | `/api/permissions/:id` | Get one permission |
| PATCH  | `/api/permissions/:id` | Update permission  |
| DELETE | `/api/permissions/:id` | Delete permission  |

Policies (carry an `effect` of `allow`/`deny` and an optional JSON `document`):

| Method | Path                | Description      |
| ------ | ------------------- | ---------------- |
| GET    | `/api/policies`     | List policies    |
| POST   | `/api/policies`     | Create policy    |
| GET    | `/api/policies/:id` | Get one policy   |
| PATCH  | `/api/policies/:id` | Update policy    |
| DELETE | `/api/policies/:id` | Delete policy    |

User ↔ Role assignments (many-to-many):

| Method | Path                           | Description                             |
| ------ | ------------------------------ | --------------------------------------- |
| GET    | `/api/user-roles`              | List all assignments (with user + role) |
| POST   | `/api/user-roles`              | Assign a role to a user                 |
| GET    | `/api/user-roles/user/:userId` | List roles for a given user             |
| GET    | `/api/user-roles/:id`          | Get one assignment                      |
| PATCH  | `/api/user-roles/:id`          | Update an assignment                    |
| DELETE | `/api/user-roles/:id`          | Remove an assignment                    |

Role ↔ Permission assignments (many-to-many):

| Method | Path                                 | Description                           |
| ------ | ------------------------------------ | ------------------------------------- |
| GET    | `/api/role-permissions`              | List all grants (role + permission)   |
| POST   | `/api/role-permissions`              | Grant a permission to a role          |
| GET    | `/api/role-permissions/role/:roleId` | List permissions for a given role     |
| GET    | `/api/role-permissions/:id`          | Get one grant                         |
| PATCH  | `/api/role-permissions/:id`          | Update a grant                        |
| DELETE | `/api/role-permissions/:id`          | Remove a grant                        |

Role ↔ Policy attachments (many-to-many):

| Method | Path                                 | Description                       |
| ------ | ------------------------------------ | --------------------------------- |
| GET    | `/api/role-policies`                 | List all attachments              |
| POST   | `/api/role-policies`                 | Attach a policy to a role         |
| GET    | `/api/role-policies/role/:roleId`    | List policies for a given role    |
| GET    | `/api/role-policies/:id`             | Get one attachment                |
| PATCH  | `/api/role-policies/:id`             | Update an attachment              |
| DELETE | `/api/role-policies/:id`             | Remove an attachment              |

Grant a permission to a role:

```bash
curl -X POST http://localhost:3000/api/role-permissions \
  -H 'Content-Type: application/json' \
  -d '{"roleId":"<ROLE_UUID>","permissionId":"<PERMISSION_UUID>"}'
```

Direct-to-user grants & attributes (RBAC overrides + ABAC inputs) — full CRUD:

- `/api/user-attributes` — ABAC subject attributes (key/value); `?userId=` filter and `GET /user/:userId/map` for a flat `{ key: value }` object
- `/api/user-permissions` — grant a permission directly to a user, or override with `effect: "deny"`; `?userId=` filter
- `/api/user-policies` — attach a policy straight to a user (bypassing roles); `?userId=` filter

Audit logs (append-only history; supports query filters):

| Method | Path                  | Description                        |
| ------ | --------------------- | ---------------------------------- |
| GET    | `/api/audit-logs`     | List logs (filterable, see below)  |
| POST   | `/api/audit-logs`     | Create a log entry                 |
| GET    | `/api/audit-logs/:id` | Get one log                        |
| PATCH  | `/api/audit-logs/:id` | Update a log                       |
| DELETE | `/api/audit-logs/:id` | Delete a log                       |

Supported `GET` query filters: `action`, `entityType`, `entityId`, `userId`.

```bash
curl -X POST http://localhost:3000/api/audit-logs \
  -H 'Content-Type: application/json' \
  -d '{"action":"user.created","entityType":"User","entityId":"u-123","userId":"admin","metadata":{"ip":"127.0.0.1"}}'

# filter
curl "http://localhost:3000/api/audit-logs?entityType=User"
```

Assign a role to a user (many-to-many):

```bash
curl -X POST http://localhost:3000/api/user-roles \
  -H 'Content-Type: application/json' \
  -d '{"userId":"<USER_UUID>","roleId":"<ROLE_UUID>"}'
```

Create a user:

```bash
curl -X POST http://localhost:3000/api/users \
  -H 'Content-Type: application/json' \
  -d '{"email":"carol@example.com","name":"Carol"}'
```

## Project structure

```text
prisma/
├── schema.prisma            # DB schema (User model)
├── seed.ts                  # Demo seed data
└── migrations/              # Generated SQL migrations
src/
├── main.ts                  # Entry point, bootstrap, global pipes
├── app.module.ts            # Root module
├── prisma/
│   ├── prisma.module.ts     # Global module exposing PrismaService
│   └── prisma.service.ts    # PrismaClient wired to Nest lifecycle
├── common/
│   └── filters/             # PrismaExceptionFilter (P2002 → 409, etc.)
├── users/                   # Example CRUD feature on Postgres
│   ├── users.module.ts
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── dto/
├── refresh-tokens/          # Per-user refresh tokens (CRUD + revoke)
│   ├── refresh-tokens.module.ts
│   ├── refresh-tokens.controller.ts
│   ├── refresh-tokens.service.ts
│   └── dto/
├── roles/                   # Roles CRUD feature on Postgres
│   ├── roles.module.ts
│   ├── roles.controller.ts
│   ├── roles.service.ts
│   └── dto/
├── permissions/             # Permissions CRUD feature on Postgres
│   ├── permissions.module.ts
│   ├── permissions.controller.ts
│   ├── permissions.service.ts
│   └── dto/
├── resource-types/          # Resource types CRUD (e.g. user, project, doc)
│   └── ...
├── actions/                 # Action vocabulary CRUD (create, read, approve)
│   └── ...
├── user-attributes/         # ABAC subject attributes (key/value) CRUD
│   └── ...
├── user-permissions/        # Direct user→permission grants/overrides CRUD
│   └── ...
├── user-policies/           # Direct user→policy attachments CRUD
│   └── ...
├── policies/                # Policies CRUD (effect + JSON document)
│   ├── policies.module.ts
│   ├── policies.controller.ts
│   ├── policies.service.ts
│   └── dto/
├── user-roles/              # Many-to-many User↔Role assignments (CRUD)
│   ├── user-roles.module.ts
│   ├── user-roles.controller.ts
│   ├── user-roles.service.ts
│   └── dto/
├── role-permissions/        # Many-to-many Role↔Permission grants (CRUD)
│   ├── role-permissions.module.ts
│   ├── role-permissions.controller.ts
│   ├── role-permissions.service.ts
│   └── dto/
├── role-policies/           # Many-to-many Role↔Policy attachments (CRUD)
│   ├── role-policies.module.ts
│   ├── role-policies.controller.ts
│   ├── role-policies.service.ts
│   └── dto/
├── audit-logs/              # Append-only audit log (CRUD + filters)
│   ├── audit-logs.module.ts
│   ├── audit-logs.controller.ts
│   ├── audit-logs.service.ts
│   └── dto/
└── health/
    ├── health.module.ts
    └── health.controller.ts
```

## What's included

- **PostgreSQL** via Docker Compose (`docker-compose.yml`)
- **Prisma ORM** (v6) with a `User` model and migrations
- **Prisma Studio** — visual DB browser
- `PrismaModule` / `PrismaService` connected to Nest's lifecycle hooks
- Example `users` and `roles` CRUD features backed by Postgres
- `user_roles` join table modelling a **many-to-many** User ↔ Role relation
- `@nestjs/config` for environment variables (`.env`)
- Global `ValidationPipe` with `class-validator` / `class-transformer`
- `/api` global route prefix + a sample `health` module

## Database & Prisma

```bash
npm run db:up            # start Postgres (docker compose up -d)
npm run db:down          # stop Postgres
npm run prisma:migrate   # create/apply a migration in dev
npm run prisma:deploy    # apply migrations in prod/CI
npm run prisma:generate  # regenerate the Prisma client
npm run prisma:seed      # seed demo users
npm run prisma:studio    # open Prisma Studio at http://localhost:5555
```

After editing `prisma/schema.prisma`, run `npm run prisma:migrate` to update the
database and regenerate the typed client.

## Scripts

- `npm run start:dev` — run with hot reload
- `npm run build` — compile to `dist/`
- `npm run lint` — lint and fix
- `npm run format` — format with Prettier
- `npm test` — run unit tests

## Next steps

Generate more features with the Nest CLI:

```bash
npx nest generate resource posts
```
