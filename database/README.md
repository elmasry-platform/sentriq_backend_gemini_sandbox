# SENTRIQ database

The PostgreSQL and Supabase foundation of SENTRIQ: tenant isolation, platform authority, functional RBAC, commercial entitlements, audit, and the HSE workflows. Taken from `elmasry-platform/sentriq` `main` at `d8eba18109fe963a5b91028e33f3cad75f680f63`.

```
supabase/config.toml    project config: exposed schemas, auth hook, seed off
supabase/migrations/    123 forward-only migrations, applied in filename order
supabase/README.md      schema, authority model, commercial rules
```

## Run it locally

```bash
supabase start
supabase db reset
```

`supabase db reset` creates the local database and applies every migration in order. The migrations expect the full Supabase stack (auth schema, storage, the `anon`, `authenticated` and `service_role` roles) and a Postgres 15 image, which `supabase start` provides. One migration creates the `pgtap` extension; the Supabase local image ships it.

## Changing the schema

Migrations are forward-only: add a new file with a later timestamp, never edit an applied one. Every `api.*` view and function the API calls is listed in `backend/src/db-contract.ts` and checked by `backend/scripts/check-db-contract.mjs`.

## Not in this tree

The design and audit documents of the source repository (`ADR/`, `DOMAIN_CATALOG.md`, `TARGET_DATA_MODEL.md`, `DATABASE_COMPATIBILITY.md`, `SCHEMA_COVERAGE_AUDIT.md`, `SECURITY_REVIEW.md`), the pgTAP suites, the rollback scripts and the live-verification scripts are left out of the MVP. Read them from `elmasry-platform/sentriq` at the commit above.
