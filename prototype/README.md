# SENTRIQ UX Redesign Interactive Prototype

This directory contains an isolated, fully interactive, responsive Next.js prototype implementing the **SENTRIQ UX Redesign Blueprint**. It runs entirely on synthetic in-browser sample data (`localStorage`-backed with a one-click reset) and does **not** modify or connect to any existing SENTRIQ backend, Supabase database, staging environment, or production deployment.

## How to Run Locally

From the repository root:

```bash
npm run dev
```

Or targeting the prototype workspace directly:

```bash
npm run dev --workspace=sentriq-ux-prototype
```

The app starts on `http://localhost:3000` and redirects to `/preview/company/home`.

To run unit tests for pure business rules:

```bash
npx --yes tsx --test prototype/lib/rules.test.ts
```

To build for production verification:

```bash
npm run build --workspace=sentriq-ux-prototype
```

## Connected Customer Demo Journey

1. **Company Home (`/preview/company/home`)** — Setup readiness, empty-site preview toggle, HSE operational snapshot, attention required, recent activity.
2. **Operational Structure (`/preview/company/structure/sites`, `org-units`, `people`, `engagements`)** — Add Site (human-readable names, zero UUID inputs), many-to-many Site ↔ Org Unit links, separate Person Identity vs Engagements (contractor validation & max 1 active Primary Engagement).
3. **Forms Library (`/preview/hse/library`)** — 5 Gulf/workplace starter templates with non-OSHA governance disclaimer, Preview, and Copy to My Company (independent company draft copy).
4. **Company Forms & Basic Builder (`/preview/hse/forms`, `/preview/hse/forms/[formId]/builder`)** — Basic Builder default with Advanced Settings tab, Live Runner Preview, and Draft → Review → Publish lifecycle.
5. **Inspections & Field Runner (`/preview/hse/inspections`, `/new`, `/[inspectionId]`)** — Start Inspection from Published form + human-readable Site, answer questions, attach simulated photo evidence, flag unsafe answers, submit with confirmation modal, and review automatic Derived Findings.
6. **Findings (`/preview/hse/findings`, `/[findingId]`)** — Structured 7-question detail page + Create Corrective Action modal.
7. **Corrective Actions (`/preview/hse/actions`, `/[actionId]`)** — `Open → In Progress → Closure Requested → Closed` stepper, work updates, full audit history, mandatory return reason (>= 5 chars), role-gated closure verification, and stale revision conflict simulation.
8. **HSE Overview & Reports (`/preview/hse/overview`, `/preview/hse/reports`)** — Live KPI counts, priority work, status/priority breakdowns, and client-side CSV export.
9. **Company Governance (`/preview/company/access`, `/preview/company/entitlements`)** — Inherited / Allowed / Denied 3-state permissions with Explicit Deny > Allow precedence and Company Subscriptions vs Personal Exceptions.
10. **Platform Administration (`/preview/platform/*`)** — Separate governance space for Owner & Subowner (Companies, configurable Module Grants, Owner-only Subowner management, Invitations, and explicit entry into any Company Workspace).

## Evaluation Personas (Switchable in Prototype Bar)

- **Platform Owner** — Full platform governance, including adding/deactivating Subowners and switching across tenants (`Northstar Manufacturing` & `Al-Jazira Logistics`).
- **Platform Subowner** — Platform governance with read-only Operator management.
- **Company Superadmin (`Ahmed Hassan`)** — Full company setup, user lifecycle management, forms publishing, inspections, findings, actions, and closure.
- **Company Admin (`Mariam Ali`)** — Operational setup and HSE management (cannot activate/suspend company users).
- **Employee / Inspector (`Nour Samir`)** — Field inspection execution, evidence attachment, and submission.
- **Action Assignee (`Omar Khaled`)** — Start work, post updates, and request closure on assigned actions (cannot self-close).
- **HSE Closure Reviewer (`Layla Mansour`)** — Review submitted inspections and verify/close or return closure-requested actions.

## Bilingual Support

Toggle **English (LTR)** and **العربية (RTL)** anytime from the top bar. Switching dynamically updates `<html lang>` and `<html dir>` and adapts directional icons, spacing, and typography (`IBM Plex Sans` + `IBM Plex Sans Arabic`).
