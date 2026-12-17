# MVP scope

This file records exactly what is in this repository, what came from where, and what was left out.

## Sources

| Part | Repository | Branch | Commit | Commit subject |
|---|---|---|---|---|
| `frontend/` | `elmasry-platform/sentriq_ui_prod` | `main` | `efeea67816ad9559377d90a3485a4364bf527e6d` | fix(builder): save and validate with the body the routes take (#54) |
| `backend/` | `elmasry-platform/sentriq_backend` | `main` | `24e6a24dd98c81a9ee4f0bc3fa3af5ac9d8f24a5` | fix(platform): hand back the invitation token, and never send a non-uuid idempotency key (#40) |
| `database/` | `elmasry-platform/sentriq` | `main` | `cdde8c19188a99585e497c04ac574ca1eddb7f68` | feat(platform): the portfolio and roster RPCs return the contract's columns (#63) |

Every kept file is byte for byte what those commits contain. No runtime file was rewritten, merged or hand-edited. The only files that are not from those commits are this file, the root `README.md`, the root `package.json`, the root `.env.example`, the root `.gitignore`, `frontend/.env.example`, `database/README.md`, and the `prototype/` app, which is this repository's own.

## What the 17 Dec sync changed

| Part | Change |
|---|---|
| `frontend/` | The `/portal` screens were replaced by the journey app: `/signin`, `/invite/accept`, `/company/*`, `/hse/*`, `/platform/*`. 114 files added, 60 deleted, 16 updated, 2 renamed. |
| `backend/` | New modules `access`, `catalog`, `library`, `platform`, `structure`, the journey controllers and services for forms, inspections, reports, `/v1/me`, and the shared `common/` set (api-error, capability guard, client request id, db errors, keyset, tenant). 61 files added, 32 updated. The DB contract grew from 54 to 104 callable objects. |
| `database/` | 55 migrations added (`202612150001` to `202612150058`), 123 to 178. No migration was edited; the order is the source order. |

Migration `202612150059` is not here: it lives on the open pull request `elmasry-platform/sentriq#64` and is not on `main` yet. The next sync picks it up once it merges.

## Structure

```
README.md
docs/MVP.md
frontend/        Next.js 16 app, static export, 35 routes
backend/         NestJS API, the evidence worker, and the unit and e2e suites
database/        supabase/config.toml, supabase/README.md, supabase/migrations/ (178 files)
prototype/       UX prototype app (this repository only)
```

`database/supabase/` keeps the layout the Supabase CLI expects, so `supabase start` and `supabase db reset` work from `database/`.

## How the core flow maps to the tree

| Step | Portal | API | Database |
|---|---|---|---|
| Sign in, accept invitation | `app/signin`, `app/invite/accept`, `lib/portal/accept-flow.ts`, `lib/portal/invite-token.ts` | `v1/me/capabilities`, `v1/me`, `v1/authorize` | `private.before_user_created_hook`, invitation migrations, `202612150006`, `202612150059` (pending, PR 64) |
| Company setup and access | `app/company/*` | `v1/me/capabilities`, `v1/authorize`, `v1/access`, `v1/people`, `v1/sites`, `v1/org-units`, `v1/engagements` | `core.*`, `iam.*`, `202612150001` to `202612150008`, `202612150025` |
| Form templates | `app/hse/forms`, `app/hse/forms/builder`, `lib/sentriq/journey/*` | `v1/forms`, the journey form routes | `hse.form_*`, `202612150009`, `202612150010`, `202612150048` to `202612150050`, `202612150056` |
| Inspections and review | `app/hse/inspections/*` | `v1/inspections`, the journey inspection routes | `hse.inspection_*`, `202612150011`, `202612150027` |
| Findings and actions | `app/hse/findings`, `app/hse/actions` | `v1/findings`, `v1/actions` | `202612150012`, `202612150013`, `202612150019` |
| Evidence | upload and confirm in the inspection runner | `v1/evidence` | `202611250056`, `202611250085`, `202611250086`, `202612050001` |
| Dashboard and reports | `app/hse/overview`, `app/hse/reports` | `v1/dashboard`, `v1/reports` | `202612050006`, `202612050007`, `202612150015`, `202612150029` |
| Platform operator | `app/platform/*` | `v1/platform` | `202612150018`, `202612150022`, `202612150057`, `202612150058` |

## What was removed, and why

### frontend (16 files removed, 209 kept)

| Group | Count | Why |
|---|---|---|
| `.github/` (CI, staging deploy, dependabot) | 3 | Bound to the source repository, its staging secrets and the Cloudflare project. A copy here would fail on every push. |
| `.serena/`, `.agents/` | 8 | Editor and agent metadata for the source repository. |
| `tests-e2e/` | 2 | Playwright journeys against staging, needing `E2E_*` secrets and a signed-in account. |
| `scripts/serve-out.mjs`, `scripts/lang-walk.py` | 2 | Helpers for the removed journeys and for a one-off language walk. |
| `CONTRIBUTORS.md` | 1 | Contributor list of the source repository. |

Kept: every route, component, `lib/` module, the unit tests they cover, `docs/`, `public/`, the build config and `scripts/copy-gap.mjs`, `scripts/gen-copy.mjs`, `scripts/gen-copy-prototype.mjs`.

### backend (30 files removed, 200 kept)

| Group | Count | Why |
|---|---|---|
| `.github/workflows/ci.yml` | 1 | Runs against the source repository layout and secrets. |
| `.serena/` | 7 | Editor and agent metadata. |
| `docs/` (handoffs, plans, role audit, remediation reports, journey notes, `ui-contract-types.ts`) | 16 | Process records of finished work. `docs/api-contract-forms.md` is kept because `src/db-error-coverage.spec.ts` reads it. |
| `scripts/` live-database harnesses: benchmark, catalogue snapshot, published-edit live check, isolation check, post-apply check, real-db routes | 6 | Each one needs a live database and credentials. |

Kept: all of `src/`, `api/`, `worker/`, `test/`, `scripts/check-db-contract.mjs`, `scripts/check-db-contract.sql`, `scripts/seed-demo-findings.sql`, `.env.example`, `vercel.json`.

### database (nothing removed; the source additions that are not copied are listed here)

| Group | Count | Why |
|---|---|---|
| `supabase/rollbacks/` for the new migrations | 55 | Reverse scripts for migrations that are applied forward. The earlier 61 rollbacks stay out for the same reason. |
| `supabase/tests/` (pgTAP) | 91 in the source | Test suite, needs a live stack and `pgTAP`. Not part of running the product. |
| `supabase/proposals/`, `supabase/rollouts/`, `supabase/e2e/`, `supabase/golden/`, `supabase/catalog/`, `RELEASE_RUNBOOK_045_053.md`, root reports, `ADR/`, `docs/`, `scripts/` | as in the source | Review proposals, rollout notes, catalog snapshots, live-database harnesses and audit reports. They describe history, not the running schema. |

Kept: `supabase/config.toml`, `supabase/README.md` and all 178 migrations in their original order. The migration chain was not shortened: it is forward-only, and later migrations depend on earlier ones.

All removed files still exist in the source repositories at the commits above.

## What could not be taken from main

These existed only in this sandbox repository and are **not** in the three `main` branches, so they are not in the tree:

- `worker/src/scanner.ts` and `worker/src/worker-integration.spec.ts` (malware scanner work)
- `worker/scheduler/evidence-worker.{cron,service,timer}` and `scripts/run-evidence-worker-monitored.sh`
- `docs/backend-remediation-execution-report.md`
- The sandbox-only edits to `src/throttle.ts`, `src/identity/identity.service.ts`, `src/supabase/postgrest.service.ts`, `src/inspections/sync.service.ts` and their specs, and the extra `.github/workflows/ci.yml` steps

Nothing was destroyed: this repository's history is intact. Those files are recoverable from commit `ae8b186e2fb16c2d20bc761745f4aabcf0c65801` and from branch `snapshot/pre-sync-c7675b9`. The backend in this tree is `sentriq_backend` `main` as it stands, without those sandbox changes.

The 14 Dec tree also carried a standalone-output build and lenient environment check in `frontend/next.config.mjs`, and a defensive session hook in `frontend/lib/portal/session.ts`. Both belonged to the old `/portal` screens, which no longer exist in the source, so this sync takes the source `next.config.mjs` as it is (static export) and the source session code.

## Verification run on this tree

Run on 17 Dec 2026, Node 22.24, pnpm 12.3.4:

- `backend`: `npm ci`, `npm run lint`, `npm run build` clean. `npm test` 1038 passed, 5 skipped, 1 suite skipped. `npm run test:e2e` 12 passed. `node scripts/check-db-contract.mjs --static` passes, 104 callable objects.
- `frontend`: `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test` (223 passed, 1 skipped), `pnpm build` with placeholder `NEXT_PUBLIC_*` values, 35 routes prerendered.
- `database`: not applied, because this machine has no Docker and no Supabase CLI. Static check instead: all 104 objects in `backend/src/db-contract.ts` are created somewhere in the 178 migrations, and the migration order is unchanged from the source.

Not verified anywhere yet: a full local run (database, API and portal together) and a sign-in with real data.

## Known gaps

- No seed users or demo tenant. The database starts empty, and `backend/scripts/seed-demo-findings.sql` only adds findings.
- `backend/worker` (evidence scan, quarantine, cleanup) needs its own database role and a storage token. Its README lists what is still unproven.
- No CI. The commands in the root README are the checks.
- The database here has no deploy pipeline, so nothing applies these migrations on push. The source repository's ledger is untouched by this repository.
- `frontend/.env.example` is this repository's own, added so the portal can be started without hunting for the three public values.
