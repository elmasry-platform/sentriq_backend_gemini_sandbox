# MVP scope

This file records exactly what is in this repository, what came from where, and what was left out.

## Sources

| Part | Repository | Branch | Commit | Commit subject |
|---|---|---|---|---|
| `frontend/` | `elmasry-platform/sentriq_ui_prod` | `main` | `8ad71616efbe49f1ebb6908bd51d67b3785d76f9` | Merge pull request #31 from elmasry-platform/feat/findings-and-actions-ui |
| `backend/` | `elmasry-platform/sentriq_backend` | `main` | `019fea8018a75beb57ab6c842bd0522d6172dcaf` | Merge pull request #22 from elmasry-platform/feat/findings-and-actions |
| `database/` | `elmasry-platform/sentriq` | `main` | `d8eba18109fe963a5b91028e33f3cad75f680f63` | Merge pull request #45 from elmasry-platform/feat/findings-derivation-and-action-api |

Every kept file is byte for byte what those commits contain. No runtime file was rewritten, merged or hand-edited. The only new files are this file, the root `README.md`, the root `.gitignore`, `database/README.md` and `frontend/.env.example`.

## Structure

```
README.md
docs/MVP.md
frontend/        Next.js 16 app, static export, all portal routes
backend/         NestJS API, 12 controllers, plus the evidence worker
database/        supabase/config.toml, supabase/README.md, supabase/migrations/ (123 files)
```

`database/supabase/` keeps the layout the Supabase CLI expects, so `supabase start` and `supabase db reset` work from `database/`.

## How the core flow maps to the tree

| Step | Portal | API | Database |
|---|---|---|---|
| Sign in, accept invitation | `app/portal/login`, `app/portal/accept`, `lib/portal/accept-flow.ts` | `v1/me/capabilities`, `v1/authorize` | `private.before_user_created_hook`, invitation migrations 041 to 044 |
| Company setup and access | `app/portal/owner`, `subowner`, `admin` | `v1/me/capabilities`, `v1/rpc/*` | `iam.*`, platform migrations 025 to 055 |
| Form templates | `app/portal/forms`, `lib/forms/*` | `v1/forms` | `hse.form_*`, migrations 058 to 060, 064, 099, 202612040001 to 002 |
| Inspections and review | `app/portal/inspections`, `lib/inspections/*` | `v1/inspections`, `v1/inspections/sync`, `v1/inspections/:id/review` | `hse.inspection_*`, migrations 061 to 062, 072 to 078, 087, 100 to 101 |
| Findings and actions | `app/portal/findings`, `app/portal/actions`, `lib/portal/actions-gate.ts` | `v1/findings`, `v1/actions` | migrations 067, 202612050004 to 005 |
| Evidence | upload and confirm in the inspection flow | `v1/evidence` | migrations 046, 056, 068, 085 to 086, 089 to 090, 202612050001 |
| Dashboard and reports | `app/portal/dashboard`, `app/portal/reports` | `v1/dashboard`, `v1/reports` | migrations 202612050006 to 007 |
| Scheduling | inspection scheduling screens | `v1/schedules` | migration 069, 088 |

## What was removed, and why

### frontend (16 files removed, 155 kept)

| Group | Count | Why |
|---|---|---|
| `.github/` (CI, staging deploy, dependabot) | 3 | Bound to the old repository, its staging secrets and the Cloudflare project. A copy here would fail on every push. |
| `.serena/`, `.agents/` | 8 | Editor and agent metadata for the old repository. |
| `tests-e2e/` | 2 | Playwright journeys against staging, needing `E2E_*` secrets and a signed-in account. |
| `scripts/serve-out.mjs`, `scripts/lang-walk.py` | 2 | Helpers for the removed journeys and for a one-off language walk. |
| `CONTRIBUTORS.md` | 1 | Contributor list of the old repository. |

Kept: every route, component, `lib/` module, the unit tests they cover, `docs/` (operator MFA recovery, operational overview), `public/`, and the build config.

### backend (26 files removed, 139 kept)

| Group | Count | Why |
|---|---|---|
| `.github/workflows/ci.yml` | 1 | Runs against the old repository layout and secrets. |
| `.serena/` | 7 | Editor and agent metadata. |
| `docs/` (handoffs, plans, role audit, remediation reports) | 13 | Process records of finished work. `docs/api-contract-forms.md` is kept because `src/db-error-coverage.spec.ts` reads it. |
| `scripts/` live-database harnesses: benchmark, published-edit live check, isolation check, post-apply check, real-db routes | 5 | Each one needs a live database and credentials. |

Kept: all of `src/`, `api/`, `worker/`, `test/`, `scripts/check-db-contract.mjs`, `scripts/check-db-contract.sql`, `scripts/seed-demo-findings.sql`, `.env.example`, `vercel.json`.

### database (225 files removed, 125 kept)

| Group | Count | Why |
|---|---|---|
| `supabase/rollbacks/` | 61 | Reverse scripts for migrations that are already applied forward. |
| `supabase/tests/` (pgTAP) | 81 | Test suite, needs a live stack and `pgTAP`. Not part of running the product. |
| `supabase/proposals/`, `supabase/rollouts/`, `supabase/e2e/`, `supabase/golden/` | 9 | Review proposals, rollout notes, an e2e shell suite and golden catalog snapshots. |
| `supabase/RELEASE_RUNBOOK_045_053.md` | 1 | Release runbook for a past range. |
| `scripts/` | 47 | PowerShell and bash harnesses for live-database verification, plus the local Postgres bootstrap. |
| `.github/` | 2 | Old repository CI. |
| Root reports and roadmaps (`SECURITY_REVIEW.md`, `REMEDIATION_*.md`, `SCHEMA_COVERAGE_AUDIT.md`, `DATABASE_COMPATIBILITY.md`, `TARGET_DATA_MODEL.md`, `DOMAIN_CATALOG.md`, `VERIFICATION_MATRIX.md`, `IMPLEMENTATION_REPORT.md`, `IAM_CONTRACT_IMPLEMENTATION.md`, `ARCHITECTURE_DECISIONS_REQUIRED.md`, `DATABASE_EVOLUTION_ROADMAP.md`), `ADR/` (3), `docs/` (7), `.gitignore` | 23 | Audit reports, roadmaps and design notes. They describe history, not the running schema. |
| Root `README.md` | 1 | Replaced by `database/README.md`, which points at the source repository for these documents. |

Kept: `supabase/config.toml`, `supabase/README.md` (the schema and authority model), and all 123 migrations in their original order. The migration chain was not shortened: it is forward-only, and later migrations depend on earlier ones.

All removed files still exist in the source repositories at the commits above.

## What could not be taken from main

These existed only in this sandbox repository and are **not** in the three `main` branches, so they are not in the tree now:

- `worker/src/scanner.ts` and `worker/src/worker-integration.spec.ts` (malware scanner work)
- `worker/scheduler/evidence-worker.{cron,service,timer}` and `scripts/run-evidence-worker-monitored.sh`
- `docs/backend-remediation-execution-report.md`
- The sandbox-only edits to `src/throttle.ts`, `src/identity/identity.service.ts`, `src/supabase/postgrest.service.ts`, `src/inspections/sync.service.ts` and their specs, and the extra `.github/workflows/ci.yml` steps

Nothing was destroyed: this repository's history is intact. The previous tree is at commit `ae8b186e2fb16c2d20bc761745f4aabcf0c65801` and on branch `snapshot/pre-sync-c7675b9`. Recover a file with `git show ae8b186:worker/src/scanner.ts`. The repository has no pull requests, so there is no open review to preserve.

The backend in this tree is therefore `sentriq_backend` `main` as it stands, without those sandbox changes.

## Verification run on this tree

Run on 14 Dec 2026, Node 22.24, pnpm 12.3.4:

- `backend`: `npm ci`, `npm run lint`, `npm run build` all clean. `npm test` 771 passed, 5 skipped, 1 suite skipped. `npm run test:e2e` 12 passed. `node scripts/check-db-contract.mjs --static` passes, 54 callable objects.
- `frontend`: `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test` (223 passed, 1 skipped), `pnpm build` with placeholder `NEXT_PUBLIC_*` values, 21 routes prerendered.
- `database`: not applied, because this machine has no Docker and no Supabase CLI. Static check instead: all 54 objects in `backend/src/db-contract.ts` are defined in the 123 migrations, and the first to last migration order is unchanged from the source.

Not verified anywhere yet: a full local run (database, API and portal together) and a sign-in with real data.

## Known gaps

- No seed users or demo tenant. The database starts empty, and `backend/scripts/seed-demo-findings.sql` only adds findings.
- `backend/worker` (evidence scan, quarantine, cleanup) needs its own database role and a storage token. Its README lists what is still unproven.
- No CI. The commands in the root README are the checks.
- `frontend/.env.example` is new, added so the portal can be started without hunting for the three public values.
