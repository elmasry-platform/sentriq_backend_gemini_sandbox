# SENTRIQ Backend Remediation Execution Report (BE-01 to BE-06)

**Repository:** `elmasry-platform/sentriq_backend` (executed in isolated sandbox `sentriq_backend_gemini_sandbox`)  
**Baseline reference:** `main` @ `e8b0771` (December 5, 2026)  
**Target integration branch:** `gemini/backend-remediation-dec05`

---

## 1. Executive Summary

- **BE-01 (P0 — Complete and Secure the Evidence Worker):**
  - Preserved **Layer 1** Magic Bytes + declared MIME validation (`detectKind` in `worker/src/magic.ts` and `worker/src/run.ts`).
  - Implemented **Layer 2** malware scanning in `worker/src/scanner.ts`:
    - `ClamAvScanner`: speaks ClamAV's native TCP `zINSTREAM\0` stream protocol (4-byte big-endian chunk framing + 4-byte zero terminator), parsing `stream: OK`, `stream: <SIGNATURE> FOUND`, and `stream: <MSG> ERROR`.
    - `HttpMalwareScanner`: HTTP integration for external malware scanning services (`POST` raw bytes with optional bearer token and `x-evidence-*` metadata headers).
    - **Fail-closed guarantee**: any network error, timeout, oversized stream, or malformed response returns `{ verdict: 'error' }`. In `worker/src/run.ts`, `verdict === 'error'` increments `scanErrors` and `errors`, emits a `scanner_failed` alert, and **never** calls `api.evidence_worker_report_scan(..., p_state: 'clean')`, leaving the file unverified for retry.
    - **Quarantine flow**: `verdict === 'infected'` calls `api.evidence_worker_report_scan(..., p_state: 'infected')`, which transitions the row into `api.evidence_worker_quarantine(p_limit)` so Step 2 moves the object from `sentriq-hse-evidence` to `sentriq-hse-quarantine` via `POST /storage/v1/object/move` and records completion via `api.evidence_worker_quarantine_done`.
  - Added real in-process HTTP Storage + TCP ClamAV protocol integration tests in `worker/src/worker-integration.spec.ts`.
  - Added scheduler templates (`worker/scheduler/evidence-worker.cron`, `evidence-worker.service`, `evidence-worker.timer`) and exit-code monitoring wrapper (`scripts/run-evidence-worker-monitored.sh`) alerting on `exit 1` (`errors > 0` / `scanErrors > 0`) and `exit 2` (`config_error` / `fatal`).

- **BE-02 (P1 — Remove Dead Inspection Reopen Endpoint):**
  - Removed `POST /v1/inspections/:id/reopen` from `src/reviews/reviews.controller.ts`, `reopen()` from `src/reviews/reviews.service.ts`, and `ReopenDto` from `src/reviews/dto.ts`.
  - Removed `inspection_reopen` (`requiredGrant: 'none_called'`) from `src/db-contract.ts`, `src/db-contract.spec.ts`, `scripts/check-db-contract.mjs`, `src/pending-rpc-signatures.spec.ts`, and `test/fixtures-rpc-signatures-pending.json`.
  - Enabled all 13 RPC signature assertions in `src/pending-rpc-signatures.spec.ts` (zero skipped tests in `pending-rpc-signatures.spec.ts`).

- **BE-03 (P1 — Cover Database Migration `202612040002`):**
  - Extended `scripts/forms-published-edit-live-check.mjs` to execute the full post-edit lifecycle:
    1. Edit a published form in place (`PUT /v1/forms/:id` -> `200`).
    2. Retire the edited published form (`POST /v1/forms/:id/status` with `status: 'retired'` -> `204`).
    3. Verify editing while retired is refused (`409 form_status_transition_not_allowed`).
    4. Un-retire the form (`POST /v1/forms/:id/status` with `status: 'published'` -> `204`).
    5. Verify returned `status === 'published'`, incremented `revision`, active version snapshot consistency (`GET /v1/forms/:id/versions/:v`), and subsequent in-place edit non-regression.
  - Added automated test coverage in `src/hse-readiness.spec.ts`.

- **BE-04 (P1 — Resolve `photoRefs` and Real Evidence Ownership — Option A):**
  - Enforced Option A (Evidence ID references): restricted `FindingDto.photoRefs` in `src/inspections/dto.ts` and `toDbOp` in `src/inspections/sync.service.ts` to valid UUID strings (`@IsUUID('all', { each: true })`), rejecting arbitrary strings/filenames (`400 invalid_evidence_ref`) and duplicate UUIDs within a finding (`422 evidence_ref_duplicate`).
  - Added `verifyFindingPhotoRefs` in `InspectionSyncService.sync` (`src/inspections/sync.service.ts`) to verify every referenced `evidenceId` via `api.evidence_get_status(p_tenant_id, p_evidence_id)` with the caller's token before calling `api.inspection_sync`, rejecting cross-tenant/missing (`422 evidence_ref_invalid`), unauthorized (`403 evidence_ownership_denied`), rejected/infected (`422 evidence_ref_invalid, reason: 'evidence_rejected'`), or wrong-inspection/wrong-finding (`422 evidence_ref_invalid, reason: 'context_mismatch'`) evidence references.
  - Updated `docs/sync-start-and-finding-photos.md` and `docs/ui-contract-types.ts`.

- **BE-05 (P2 — Distributed Rate Limiting and Short-Lived Authentication Caching):**
  - Implemented `DistributedThrottlerStorage` in `src/throttle.ts` using Upstash Redis REST pipeline (`POST /pipeline` with `INCR`, `PTTL`, `PEXPIRE`) when `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set, with automatic safe fallback to in-memory `ThrottlerStorageService` when unconfigured or on Redis/network failure.
  - Enabled short-lived authentication caching by default (`DEFAULT_AUTH_CACHE_TTL_SECONDS = 30`, max `60`, `0` = off) in `src/config/env.ts` and `src/identity/identity.service.ts`, using domain-separated SHA-256 keys (`sentriq:auth:v1:<sha256>`), JWT `sub` claim binding to prevent cross-user collisions, `min(now + ttl, token.exp)` expiry clamping, and optional distributed Redis cache backing with safe fallback to `verifyRemote(token)`.

- **BE-06 (P2 — Live Verification, Performance Evidence, and Repository Cleanup):**
  - Executed static contract verification (`node scripts/check-db-contract.mjs --static`: 36/36 callable objects verified), dry-run live check (`DRY_RUN=1 node scripts/post-apply-live-check.mjs`), pagination benchmark (`node scripts/benchmark-inspection-list.mjs`), full Jest suite (`49/49` suites, `712` passed), E2E suite (`12/12` passed), and worker build (`npm run worker:build`).
  - Updated `.github/workflows/ci.yml` to include `gemini/**` branches and the static DB contract check.

---

## 2. Work Item Breakdown (BE-01 through BE-06)

| ID | Priority | Status | Root Cause | Fix Applied | Files Changed |
|---|---|---|---|---|---|
| **BE-01** | P0 | Completed | Evidence Worker only checked Magic Bytes (Layer 1), had no malware scanner (Layer 2), could not detect or quarantine infected files, and lacked scheduler/monitoring assets. | Added `ClamAvScanner` (TCP `zINSTREAM\0`) and `HttpMalwareScanner`, fail-closed handling on scanner errors, `'infected'` reporting + quarantine move to `sentriq-hse-quarantine`, in-process HTTP/TCP integration test suite, cron/systemd scheduler units, and exit-code monitor script. | `worker/src/scanner.ts`, `worker/src/config.ts`, `worker/src/run.ts`, `worker/src/main.ts`, `worker/src/worker-integration.spec.ts`, `worker/scheduler/*`, `scripts/run-evidence-worker-monitored.sh`, `worker/README.md` |
| **BE-02** | P1 | Completed | `POST /v1/inspections/:id/reopen` always returned `501 reopen_not_available`, had no DB RPC (`api.inspection_reopen`), and left a skipped test in `src/pending-rpc-signatures.spec.ts`. | Removed `POST /v1/inspections/:id/reopen`, `ReviewsService.reopen`, `ReopenDto`, and `inspection_reopen` contract/fixture entries; enabled all 13 RPC signature checks in `pending-rpc-signatures.spec.ts`. | `src/reviews/dto.ts`, `src/reviews/reviews.controller.ts`, `src/reviews/reviews.service.ts`, `src/reviews/reviews.service.spec.ts`, `src/db-contract.ts`, `src/db-contract.spec.ts`, `scripts/check-db-contract.mjs`, `src/pending-rpc-signatures.spec.ts`, `test/fixtures-rpc-signatures-pending.json`, `src/full-pipeline.http.spec.ts`, `src/backend-remediation.spec.ts`, `src/hse-readiness.spec.ts`, `scripts/post-apply-live-check.mjs` |
| **BE-03** | P1 | Completed | `scripts/forms-published-edit-live-check.mjs` tested in-place published edits (`202612040001`) but did not verify retiring and un-retiring (`202612040002`) the edited published form. | Extended `scripts/forms-published-edit-live-check.mjs` and `src/hse-readiness.spec.ts` to cover edit-in-place -> retire -> edit-refused (409) -> un-retire (`status: 'published'`) -> snapshot consistency -> post-unretire edit-in-place. | `scripts/forms-published-edit-live-check.mjs`, `src/hse-readiness.spec.ts` |
| **BE-04** | P1 | Completed | `FindingDto.photoRefs` accepted arbitrary 1..200 character strings without verifying UUID format, tenant isolation, or evidence ownership. | Enforced Option A (`@IsUUID('all', { each: true })`), duplicate detection (`422 evidence_ref_duplicate`), and pre-sync ownership/context/scan verification via `api.evidence_get_status` with the caller's token. | `src/inspections/dto.ts`, `src/inspections/sync.service.ts`, `src/inspections/dto.spec.ts`, `src/inspections/sync.service.spec.ts`, `docs/sync-start-and-finding-photos.md`, `docs/ui-contract-types.ts` |
| **BE-05** | P2 | Completed | Rate limiting was process-local only (`ThrottlerStorageService`) and `AUTH_CACHE_TTL_SECONDS` defaulted to `0`, calling Supabase Auth on every request. | Added `DistributedThrottlerStorage` (Upstash Redis REST pipeline with safe in-memory fallback) and enabled 30s default auth caching with domain-separated SHA-256 keys, JWT `sub` claim binding, `exp` clamping, and optional Redis backing. | `src/config/env.ts`, `.env.example`, `src/throttle.ts`, `src/throttle.spec.ts`, `src/identity/identity.service.ts`, `src/identity/identity.service.spec.ts`, `src/identity/auth-cache.http.spec.ts` |
| **BE-06** | P2 | Completed | Verification scripts, CI triggers, and branch/PR hygiene documentation needed consolidation. | Executed static DB contract check, dry-run live check, pagination benchmark, unit/integration/E2E suites, and updated `.github/workflows/ci.yml`. | `.github/workflows/ci.yml`, `docs/backend-remediation-execution-report.md` |

---

## 3. Evidence Worker Verification (BE-01)

- **Layer 1 (Magic Bytes) + Layer 2 (Malware Scanning)**:
  - Layer 1 reads the first 64 bytes via `storage.readHeader` and validates `detectKind(head)` against `row.mimeType`. Mismatches (e.g., an executable renamed `.jpg`) are immediately reported as `type_rejected` and deleted in Step 3 (`evidence_worker_cleanup`) without streaming the rest of the file.
  - Layer 2 streams the full object through `storage.hashAndScan`, computing the SHA-256 digest and byte length while passing the buffer to `MalwareScanner.scan`:
    - `ClamAvScanner` connects over TCP to `clamd` (`WORKER_CLAMAV_HOST:WORKER_CLAMAV_PORT`) and streams chunks using `zINSTREAM\0`.
    - `HttpMalwareScanner` POSTs the bytes to `WORKER_SCANNER_URL` (with optional `WORKER_SCANNER_TOKEN`).
- **Fail-Closed Verification**:
  - Verified in `worker/src/worker-integration.spec.ts`: when ClamAV is unreachable (closed TCP port) or when the HTTP scanner returns `503 Service Unavailable`, `runOnce` records `scanErrors: 1`, `errors: 1`, emits `alert: 'scanner_failed'`, **never** calls `api.evidence_worker_report_scan` with `clean`, and leaves the evidence record in `pending`/`pending` state for retry.
- **Quarantine Move Verification**:
  - Verified in `worker/src/worker-integration.spec.ts`: an infected JPEG containing the EICAR test signature passes Layer 1 Magic Bytes, is flagged as `verdict: 'infected', signature: 'Win.Test.EICAR_HDB-1'` by the TCP ClamAV server, is reported as `p_state: 'infected'` to `api.evidence_worker_report_scan`, and is moved in Step 2 from `sentriq-hse-evidence` to `sentriq-hse-quarantine/<key>` via `POST /storage/v1/object/move` followed by `api.evidence_worker_quarantine_done`.
- **Scheduler & Monitoring Configuration**:
  - Provided in `worker/scheduler/evidence-worker.cron`, `worker/scheduler/evidence-worker.service`, `worker/scheduler/evidence-worker.timer`, and `scripts/run-evidence-worker-monitored.sh` (runs every 2 minutes with `flock` overlap prevention and webhook/syslog alerting on `exit 1` and `exit 2`).

---

## 4. Database Contract and Live Verification (BE-02, BE-03, BE-06)

- **Executed in Isolated Sandbox**:
  - `node scripts/check-db-contract.mjs --static`:
    - Output: `Static DB contract check: 36 callable objects in src/db-contract.ts, 36 objects in scripts/check-db-contract.sql. PASS: all callable DB_CONTRACT objects are present in scripts/check-db-contract.sql.`
  - `DRY_RUN=1 node scripts/post-apply-live-check.mjs`:
    - Output: `49 checks listed` (including `POST /v1/inspections/:random/reopen (removed dead route: 404) | want 404`).
- **Requires Live Staging / TEST Database Credentials (Not Executed in Sandbox)**:
  - `DATABASE_URL=... node scripts/check-db-contract.mjs` (live `pg_catalog` check against Supabase PostgreSQL 17.6).
  - `node scripts/real-db-routes.mjs` (live authenticated read/validation routes against Staging).
  - `node scripts/isolation-check.mjs` (live two-account cross-tenant isolation check against Staging).
  - `node scripts/forms-published-edit-live-check.mjs` (live Staging execution of published edit-in-place + retire + un-retire migration `202612040002` + post-unretire edit-in-place).

---

## 5. Performance Evidence (BE-06)

- **Executed In-Memory Pagination Model (`node scripts/benchmark-inspection-list.mjs`)**:
  - Explicitly classified as `IN_MEMORY_JS_MODEL_ONLY_NOT_POSTGRESQL`.
  - Evaluates dataset scales `300`, `450`, `1012`, `5000`, `5061`, and `10000` rows in Tenant 1 (+ `500` rows in Tenant 2) across personas `authorized_tenant`, `site_scoped`, `assigned_only_mine`, and `no_grant_denied` for `limit=50` and `limit=100`, including deep cursor pages (`page 1, 2, 7, 10, 20`) and deliberate 120-row timestamp tie groups (`split_predicate_keyset` vs `single_or_keyset` vs `offset_pagination`).
  - Verified that `no_grant_denied` short-circuits after 1 RPC call (`api.can_list_inspections` -> `false`) with `0` rows examined.
- **Requires Live PostgreSQL 17.6 (`EXPLAIN (ANALYZE, BUFFERS, SETTINGS, VERBOSE)`)**:
  - Live PostgreSQL query plans and shared-buffer hit/read measurements on `api.v_inspections` under RLS (`can_access_hse`) require direct `psql` execution against the target PostgreSQL 17.6 instance.

---

## 6. Security and Rate-Limiting Verification (BE-04, BE-05)

- **BE-04 (`photoRefs` Option A — Evidence ID References)**:
  - `FindingDto.photoRefs` and `toDbOp` reject non-UUID strings (`'a.jpg'`, `'../../etc/passwd'`) with `400 Bad Request` (`code: 'invalid_evidence_ref'`) and duplicate UUIDs within a finding with `422 Unprocessable Entity` (`code: 'evidence_ref_duplicate'`) before any database call.
  - `InspectionSyncService.sync` verifies every referenced `evidenceId` via `api.evidence_get_status(p_tenant_id, p_evidence_id)` using the caller's bearer token before invoking `api.inspection_sync`:
    - Missing or cross-tenant evidence -> `422` (`code: 'evidence_ref_invalid'`).
    - Unauthorized caller (`42501` / `403`) -> `403` (`code: 'evidence_ownership_denied'`).
    - Rejected/infected evidence (`status: 'rejected'` or `scanState: 'infected' | 'type_rejected'`) -> `422` (`code: 'evidence_ref_invalid', reason: 'evidence_rejected'`).
    - Mismatched inspection or finding context (`linkedType`/`linkedId` mismatch) -> `422` (`code: 'evidence_ref_invalid', reason: 'context_mismatch'`).
- **BE-05 (Distributed Rate Limiting & Short-Lived Auth Caching)**:
  - `DistributedThrottlerStorage` shares per-IP (`300/min`) and per-token (`100/min`) counters across instances via Upstash Redis REST pipeline (`POST /pipeline` with `INCR`, `PTTL`, `PEXPIRE`) and falls back safely to in-memory `ThrottlerStorageService` if Redis is unconfigured or unreachable.
  - `IdentityService` caches verified tokens for `30` seconds by default (`AUTH_CACHE_TTL_SECONDS`, range `0..60`), clamped to the token's `exp` claim, keyed by `sentriq:auth:v1:<sha256(token)>`, bound to the JWT `sub` claim to prevent cross-user collisions, and backed by optional Upstash Redis REST with safe fallback to `verifyRemote(token)`.

---

## 7. Repository & CI Status (BE-06)

- **Draft Pull Requests (`elmasry-platform/sentriq_backend`)**:
  - **PR #5, PR #6, PR #7, PR #10**: Historical draft PRs superseded by merged PR #12, PR #13, and `main` @ `e8b0771` plus the present `BE-01..BE-06` remediation branch. Recommended action for repository owner: close Draft PRs #5, #6, #7, and #10 with a reference to the consolidated remediation branch and delete their stale head branches after merge.
- **GitHub Actions CI (`.github/workflows/ci.yml`)**:
  - Updated to trigger on `main`, `staging/**`, `instinct/**`, `gemini/**`, `feat/**`, `fix/**`, `perf/**`, and `pull_request`, and to execute `npm run lint`, `node scripts/check-db-contract.mjs --static`, `npm test -- --ci --runInBand`, `npm run test:e2e -- --ci --runInBand`, `npm run build`, `npm run worker:install`, and `npm run worker:build`.

---

## 8. Reproduction Commands

```bash
# 1. Static database contract verification (36 callable views & RPCs)
node scripts/check-db-contract.mjs --static

# 2. Dry-run post-apply route plan check (verifies reopen route expects 404)
DRY_RUN=1 node scripts/post-apply-live-check.mjs

# 3. Build backend and Evidence Worker
npm run build
npm run worker:build

# 4. Run all unit, HTTP pipeline, and in-process worker integration tests
npx jest --runInBand

# 5. Run E2E test suite
npm run test:e2e -- --runInBand

# 6. Run in-memory pagination benchmark
node scripts/benchmark-inspection-list.mjs

# 7. Run monitored Evidence Worker wrapper (requires WORKER_DATABASE_URL, SUPABASE_URL, WORKER_STORAGE_TOKEN, and WORKER_CLAMAV_HOST or WORKER_SCANNER_URL)
WORKER_APPLY=yes WORKER_CLAMAV_HOST=127.0.0.1 WORKER_CLAMAV_PORT=3310 ./scripts/run-evidence-worker-monitored.sh
```

---

## 9. Remaining Risks & Recommendations

1. **Live Staging / TEST Execution Gate**: Because the isolated sandbox does not hold live Staging/TEST credentials (`DATABASE_URL`, `AUTHOR_PASSWORD_FILE`, `APPROVER_PASSWORD_FILE`, `WORKER_STORAGE_TOKEN`), live executions of `scripts/check-db-contract.mjs`, `scripts/real-db-routes.mjs`, `scripts/isolation-check.mjs`, and `scripts/forms-published-edit-live-check.mjs` must be run by Instinct against Staging during the integration step.
2. **Production Malware Scanner Provisioning**: Before enabling `WORKER_APPLY=yes` in Staging/Production, provision a reachable ClamAV (`clamd` TCP `3310`) or HTTP malware scanner service (`WORKER_SCANNER_URL`) and configure `ALERT_WEBHOOK_URL` for `scripts/run-evidence-worker-monitored.sh`. Because the worker is fail-closed, unconfigured or unreachable scanners in `--apply` mode will safely refuse to mark pending files `clean` and will exit with code `1` (`errors > 0`).
3. **Upstash Redis Provisioning for Multi-Instance Vercel Deployments**: Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Staging/Production environment variables so `DistributedThrottlerStorage` and `IdentityService` share rate-limit counters and short-lived auth cache entries across serverless instances.
