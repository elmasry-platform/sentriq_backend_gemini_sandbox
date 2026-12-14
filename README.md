# SENTRIQ MVP

One repository with the three parts of SENTRIQ (portal, API, database), taken from the three `main` branches and put together so the product runs end to end.

| Part | Directory | Source repository | `main` commit |
|---|---|---|---|
| Portal (Next.js) | `frontend/` | `elmasry-platform/sentriq_ui_prod` | `8ad71616efbe49f1ebb6908bd51d67b3785d76f9` (13 Dec 2026) |
| API (NestJS) | `backend/` | `elmasry-platform/sentriq_backend` | `019fea8018a75beb57ab6c842bd0522d6172dcaf` (13 Dec 2026) |
| Database (Supabase) | `database/` | `elmasry-platform/sentriq` | `d8eba18109fe963a5b91028e33f3cad75f680f63` (11 Dec 2026) |

Every file is a copy of those commits. Nothing was rewritten. The only difference is that build and QA scaffolding was left out, listed file by file in [docs/MVP.md](docs/MVP.md).

## What the MVP covers

The HSE core flow, end to end:

1. Sign in with Supabase Auth (`/portal/login`) and accept an invitation (`/portal/accept`).
2. Company setup: owner, subowner, admin, invitations, access (`/portal/owner`, `/portal/subowner`, `/portal/admin`).
3. Form templates: build, publish, version, retire (`/portal/forms`).
4. Inspections: schedule, start, sync answers, submit, review, reassign (`/portal/inspections`).
5. Findings and actions: derived findings, assignment, close (`/portal/findings`, `/portal/actions`).
6. Evidence: upload intent, confirm, download (`/v1/evidence`).
7. Dashboard and reports with CSV export (`/portal/dashboard`, `/portal/reports`).
8. Platform operator screens (`/portal/superadmin`).

## Run it locally

Needs Node 22, npm, pnpm 12, Docker and the Supabase CLI.

### 1. Database

```bash
cd database
supabase start
supabase db reset
```

`supabase db reset` applies the 123 migrations in filename order. `supabase status` prints the local API URL and the anon key used below. The migrations need the Supabase stack (auth, storage, extensions), not a plain Postgres.

### 2. API

```bash
cd backend
npm ci
cp .env.example .env     # SUPABASE_URL and SUPABASE_ANON_KEY from `supabase status`, PORT=3001
npm run build
npm start
curl http://localhost:3001/health
```

### 3. Portal

```bash
cd frontend
pnpm install --frozen-lockfile
cp .env.example .env.local   # the three NEXT_PUBLIC_* values, NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
pnpm dev
```

Open http://localhost:3000/portal/login. The API allows the browser origin `http://localhost:3000` in development (`backend/src/cors.ts`); any other origin has to be listed in `CORS_ALLOWED_ORIGINS`.

## Checks

All of these were run against this tree:

| Part | Command | Result |
|---|---|---|
| API | `npm run lint` | clean |
| API | `npm run build` | clean |
| API | `npm test` | 771 passed, 5 skipped |
| API | `npm run test:e2e` | 12 passed |
| API | `node scripts/check-db-contract.mjs --static` | pass, 54 objects |
| Portal | `pnpm typecheck` | clean |
| Portal | `pnpm test` | 223 passed, 1 skipped |
| Portal | `pnpm build` | 21 routes prerendered |

The database was not applied here: this machine has no Docker and no Supabase CLI. The migration chain was checked statically instead: all 54 objects in `backend/src/db-contract.ts` exist in `database/supabase/migrations`.

## Out of scope

No deploy pipeline, no CI workflow, no staging e2e journey, no seed users, no evidence worker run. `backend/worker` (the evidence scan and cleanup program) is in the tree but needs its own database role and storage token before it can run. Details in [docs/MVP.md](docs/MVP.md).
