# SENTRIQ

One repository with the three parts of SENTRIQ (portal, API, database), taken from the three `main` branches and put together so the product runs end to end.

| Part | Directory | Source repository | `main` commit | Date |
|---|---|---|---|---|
| Portal (Next.js) | `frontend/` | `elmasry-platform/sentriq_ui_prod` | `efeea67816ad9559377d90a3485a4364bf527e6d` | 17 Dec 2026 |
| API (NestJS) | `backend/` | `elmasry-platform/sentriq_backend` | `24e6a24dd98c81a9ee4f0bc3fa3af5ac9d8f24a5` | 17 Dec 2026 |
| Database (Supabase) | `database/` | `elmasry-platform/sentriq` | `cdde8c19188a99585e497c04ac574ca1eddb7f68` | 17 Dec 2026 |

Every file is a copy of those commits. Nothing was rewritten. Build and QA scaffolding is left out, listed file by file in [docs/MVP.md](docs/MVP.md).

This tree replaces the 14 Dec one. Between the two, the portal was rebuilt as the journey app (`/signin`, `/invite/accept`, `/company`, `/hse`, `/platform` in place of the old `/portal` screens), the API gained the journey endpoints, `/v1/me` and the access, catalog, library, platform and structure modules, and the database went from 123 to 178 migrations.

## Screens

- Public home `/`
- Sign in `/signin`, invitation acceptance `/invite/accept`
- Company: home, people, sites, org units, engagements, access, entitlements (`/company/...`)
- HSE: overview, forms and the form builder, inspections (list, new, detail, runner), library, findings, actions, hazards and risk, incidents, reports (`/hse/...`)
- Platform operator: overview, companies, invitations, operators, access (`/platform/...`)

35 routes, all prerendered as static content in the export.

## Run it locally

Needs Node 22, npm, pnpm 12, Docker and the Supabase CLI.

### 1. Database

```bash
cd database
supabase start
supabase db reset
```

`supabase db reset` applies the 178 migrations in filename order. `supabase status` prints the local API URL and the anon key used below. The migrations need the Supabase stack (auth, storage, extensions), not a plain Postgres.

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

Open http://localhost:3000/signin. The API allows the browser origin `http://localhost:3000` in development (`backend/src/cors.ts`); any other origin has to be listed in `CORS_ALLOWED_ORIGINS`.

`backend/` and `frontend/` keep their own lockfiles, and the root `package.json` only claims `prototype` as an npm workspace, so the two commands above install what they say. (`prototype/` is this repository's own UX prototype, not part of the three `main` branches; run it with `npm run dev` at the root.)

## Checks

All of these were run against this tree on 17 Dec 2026, Node 22.24, pnpm 12.3.4:

| Part | Command | Result |
|---|---|---|
| API | `npm run lint` | clean |
| API | `npm run build` | clean |
| API | `npm test` | 1038 passed, 5 skipped |
| API | `npm run test:e2e` | 12 passed |
| API | `node scripts/check-db-contract.mjs --static` | pass, 104 objects |
| Portal | `pnpm typecheck` | clean |
| Portal | `pnpm test` | 223 passed, 1 skipped |
| Portal | `pnpm build` | 35 routes prerendered |

The database was not applied here: this machine has no Docker and no Supabase CLI. The migration chain was checked statically instead: all 104 objects in `backend/src/db-contract.ts` are created by `database/supabase/migrations`, and the migration order is unchanged from the source repository.

## Out of scope

No deploy pipeline, no CI workflow, no staging e2e journey, no seed users, no evidence worker run. `backend/worker` (the evidence scan and cleanup program) is in the tree but needs its own database role and storage token before it can run. Details in [docs/MVP.md](docs/MVP.md).
