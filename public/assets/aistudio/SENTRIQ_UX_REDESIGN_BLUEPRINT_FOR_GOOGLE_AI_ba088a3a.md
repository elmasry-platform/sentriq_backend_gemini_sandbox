# SENTRIQ — UX Redesign Blueprint & Interactive Sandbox Prototype Brief

**Document type:** Product / UX / UI implementation brief  
**Prepared:** 14 December 2026  
**Product:** SENTRIQ — HSE Management Platform  
**Target:** Google AI coding agent / Google AI Studio / sandbox-based app builder  
**Prototype status:** Independent design prototype only — not production software

---

# PART 1 — EXECUTION INSTRUCTIONS FOR THE AI BUILDER

## 1. Your assignment

Act as a senior enterprise SaaS product designer, senior UX architect, senior HSE product specialist, and senior frontend engineer.

Build a **high-fidelity, interactive SENTRIQ UX redesign prototype in your own sandbox**. The purpose is to demonstrate a substantially better customer experience after a customer meeting exposed serious usability and product-flow problems in the current interface.

Do not merely restyle the existing pages. Re-think the information architecture, navigation, screen hierarchy, workflows, and interaction patterns while preserving SENTRIQ's actual product rules and visual identity.

The prototype must allow a reviewer to switch between roles, navigate the main experiences, and complete a realistic end-to-end HSE workflow using clearly labeled sample data.

## 2. Strict sandbox and safety boundary

This task is **prototype-only**.

- Work only inside your own sandbox/workspace.
- Do not edit, push, create branches in, or open pull requests against any SENTRIQ GitHub repository.
- Do not connect to or modify the real Supabase database.
- Do not call the real staging or production backend.
- Do not deploy to Cloudflare, Vercel, or any production/staging host.
- Do not request, expose, or store real credentials, access tokens, API keys, customer records, or employee data.
- Use local mock data and local state for interactions.
- Clearly label prototype-only behavior and sample records. Never present mock actions as persisted production data.
- Do not invent a backend endpoint, database table, or permission contract and describe it as existing.
- Do not silently remove existing business rules to make a screen easier to build.

At the end, provide the sandbox URL/preview, the source files, a short README explaining how to run it, and a concise list of assumptions or items that still require product-owner confirmation.

## 3. Expected deliverable

Create a polished, responsive, interactive web application prototype containing at least:

1. A distinct **Platform Administration** experience for SENTRIQ Owner / Subowner.
2. A distinct **Company Workspace** for a customer company.
3. A focused **HSE Workspace** with its own navigation and operational overview.
4. Company operational-structure screens for Sites, Organizational Units, People, and Engagements.
5. A public/template library experience with the five initial HSE templates described in this brief.
6. Forms Builder with a simple default mode and an optional advanced mode.
7. Inspections register, start-inspection flow, and inspection runner.
8. Findings register and finding detail.
9. Corrective Actions register and action detail/history.
10. HSE reports.
11. Role switching and permission-aware UI states.
12. English and Arabic language switching, including correct RTL layout.

All major navigation links and key buttons must work in the prototype. Use realistic local mock data. A beautiful but static collection of screenshots is not sufficient.

## 4. Implementation approach

Before coding:

1. Read this entire brief.
2. Inspect any SENTRIQ logo, screenshots, styles, or source files explicitly made available to you. Use the actual SENTRIQ visual identity; do not invent a replacement brand.
3. Produce a concise screen map and component plan.
4. Build the main customer journey first, then the platform-owner views and advanced administration views.
5. Validate the complete journey in English and Arabic and at desktop/tablet/mobile widths.

If the existing source repository is not available inside your sandbox, do not pretend to have inspected it. Use the brand guidance below and make the logo lockup easy to replace with the official asset later.

---

# PART 2 — PRODUCT CONTEXT AND CURRENT BASELINE

## 5. What SENTRIQ is

SENTRIQ is an enterprise HSE/QHSSE management SaaS platform designed to help organizations manage people and operational structure, build and use safety forms, conduct inspections, record findings, assign corrective actions, monitor performance, and later expand into broader risk and incident-management capabilities.

It is intended to become a serious operational product, not a generic admin dashboard, a collection of unrelated CRUD pages, or an AI-themed landing page.

The core customer promise is:

> SENTRIQ guides a company from preparing its operational structure, to conducting a safety inspection, to identifying a problem, assigning corrective work, verifying closure, and giving management reliable visibility of the result.

## 6. Existing implementation baseline

The latest reviewed frontend source was:

- Repository: `elmasry-platform/sentriq_ui_prod`
- Branch: `main`
- Reviewed commit: `8ad71616efbe49f1ebb6908bd51d67b3785d76f9` (`8ad7161`)
- Staging deployment workflow: successful for that commit.

Related repositories at the time of the review:

- Backend main: `elmasry-platform/sentriq_backend` — `019fea8018a75beb57ab6c842bd0522d6172dcaf` (`019fea8`).
- Database main: `elmasry-platform/sentriq` — `d8eba18109fe963a5b91028e33f3cad75f680f63` (`d8eba18`).

**Important verification note:** the latest Vercel backend deployment record available during the review was created from the CLI and did not expose a Git commit SHA. Therefore exact deployed-backend/source parity was not proven. The sandbox prototype must not assume that the live backend is identical to the latest backend main commit.

## 7. Existing capabilities discovered in the frontend source

The current application already contains real UI and implementation work for:

- Authentication and session handling through Supabase Auth.
- Platform Owner and Subowner areas.
- Company Superadmin, Admin, and Employee areas.
- Company membership and access-management screens.
- Module/feature entitlement views.
- Forms register and a fairly advanced Form Builder.
- Inspections register, inspection start flow, runner, review, and history-related screens.
- Findings register and the ability to create a corrective action from a finding.
- Corrective Actions register, assignment, status transitions, comments, and history.
- Dashboard and findings/actions reports.
- English/Arabic copy and RTL support in multiple areas.
- Permission checks that call the authorization service for important actions.

Do not discard these capabilities. The redesign should make them easier to discover, understand, and use.

## 8. Known gaps and UX issues in the reviewed baseline

The review identified the following issues or gaps. Treat them as design constraints to address, not as permission to invent production functionality:

### 8.1 Navigation and entry experience

- A company Superadmin currently lands in People rather than a useful company/HSE home.
- Admin and Employee roles also land on access-oriented pages rather than an operational starting point.
- Company administration and HSE operations are crowded into one long sidebar.
- Platform Administration and Company/HSE operation need a clearer separation.
- The user needs to understand where they are, which company they are operating in, and what to do next.

### 8.2 Operational structure

- The first implementation priority is company and people isolation plus a usable operational structure.
- The reviewed frontend has People and membership/access views, but a complete operational-structure experience is not present.
- Inspections require a valid Site. The existing inspection start experience can fall back to asking for a Site ID as text when it cannot load usable Site choices. Asking normal users to enter a UUID is unacceptable UX.
- There is no verified complete Site administration flow in the reviewed UI.
- Do not imply that Sites, Org Units, or Engagement management can already be persisted through the current production API. Design the intended interface with local mock behavior only.

### 8.3 Forms Builder and evidence

- The Form Builder has meaningful capabilities, but it exposes considerable complexity.
- Photo/file selection is not equivalent to secure evidence storage. The existing builder source explicitly describes local selection/preview only and says no secure upload/storage service is connected there.
- Repeating-group behavior is described as preview-only in the builder.
- The redesign must clearly distinguish a local preview from a saved, uploaded, securely stored record.

### 8.4 Template Library

- The existing Forms page is primarily a company forms register with search/status filters and a create-form action.
- A polished public/template library experience, where a company can discover a ready-made template and copy it into its own library without affecting the original, is not present in the reviewed UI.

### 8.5 Findings and Corrective Actions

- Findings and Corrective Actions screens exist and are connected to backend functions in the reviewed code.
- The current registers rely heavily on tables and small filters/actions.
- Finding detail should better explain the source inspection, question/answer, evidence, location, risk/priority, and next action.
- Corrective action detail should make ownership, due dates, progress, discussion, and verification history much easier to understand.

### 8.6 Visual design and usability

- The existing CSS uses a compact enterprise-admin visual style. Several key text sizes are small (for example, base body text is 14px, sidebar links 13px, and buttons around 12px in the inspected stylesheet).
- The redesign needs stronger hierarchy, larger readable typography, better spacing, more obvious actions, and a simpler experience for operational users.
- Do not solve this by adding decorative cards, bright gradients, excessive charts, or more content.

### 8.7 End-to-end proof

- Unit/static/build checks are not proof that the complete customer workflow works against a real deployed environment.
- The live read-only Findings/Actions journey had been reported as successful against staging and TEST data, including tenant-isolation checks.
- The write journey remained blocked on a missing Site fixture and missing E2E secrets at the time of the report.
- The sandbox prototype must clearly present its own interactions as mock/simulated. Do not claim production E2E verification.

---

# PART 3 — PRODUCT OWNER DECISIONS THAT MUST BE PRESERVED

## 9. Product execution priorities

The implementation order agreed by the product owner is:

1. **Company and people tenant isolation + operational structure** — Sites, Organizational Units, and minimum People/Workforce/Engagement functionality required by HSE. This is not a request to build a full HR system.
2. **Complete Forms & Inspections.**
3. **Complete Corrective Actions.**
4. **Hazards & Risk.**
5. **Incident Management last.**

Do not reorder this roadmap. Do not let Incident Management or broad HR capabilities distract from the first three operational priorities.

## 10. Multi-tenant and role model

The prototype must demonstrate the following conceptual roles:

### Platform Owner

- Platform-wide authority over tenants/companies, domains/platform configuration, platform operators, and company-level access/entitlements.
- Can create a company and invite its initial Company Superadmin.
- Can grant, restrict, or scope company modules/features and platform-level exceptions.
- Owns platform governance decisions.

### Platform Subowner

- Has broad platform operational access comparable to the Owner for allowed platform tasks.
- Only the Owner can add or deactivate a Subowner.
- Must not be visually confused with a Company Superadmin.

### Company Superadmin

- Acts as the main company administrator.
- Sees only their own company's data and operations.
- Has the default company-level authority for the company's enabled modules, subject to Owner/platform restrictions and explicit scoped decisions.
- Manages company People, delegated permissions, and company operational setup within the allowed envelope.

### Company Admin

- Has only the capabilities delegated to them by the Company Superadmin or higher authority.
- Must not be able to open, close, activate, or deactivate company users unless an explicitly authorized capability exists. Do not invent this capability.
- Can manage only the delegated portions of the company workspace.

### Employee

- Sees only assigned/enabled work and the records permitted by their access decisions and scopes.
- Must not see administration or company-wide information by default.

## 11. Tenant isolation and authorization rules

These are foundational constraints, not optional UI preferences:

- A company must never see another company's people, sites, inspections, findings, actions, files, reports, or IDs through the UI.
- The backend/database remains the authority for tenant isolation and authorization. The UI only presents available actions and handles server denials gracefully.
- A hidden button is not a security boundary. All write actions must still be server-authorized in the real system.
- Permissions can be constrained by company, site, organizational unit, or task as appropriate to the permission model.
- A task-level deny must not be visually represented as a granted action because a broader site or company-level rule exists.
- Explicit Deny must be respected. Do not show an enabled action when the effective decision is Deny or unknown.
- Show clear access states: inherited/default, explicitly allowed, denied/restricted, expired, or unavailable due to subscription.
- Do not leak internal IDs as user-facing labels. Show human-readable names, with IDs available only in controlled technical/detail views.

## 12. Sites, Organizational Units, and Engagement rules

Use these agreed structural relationships when designing the setup flow:

- A Site can be linked to multiple Organizational Units, and an Organizational Unit can be associated with multiple Sites (many-to-many relationship).
- A worker can have multiple Engagements.
- A worker may have zero or one Primary Engagement; if set, there can be only one Primary Engagement at a time.
- Engagement types include: `direct_employee`, `contractor_worker`, `temporary_worker`, `consultant`, `intern`, and `seconded`.
- A contractor company is required for `contractor_worker` engagements.
- Internal Supervisor is conditional where appropriate.
- Internal Supervisor access is `assigned_read` for assigned engagements.
- Internal Supervisor write access is `notes_only`.
- Do not turn this into a full HR/payroll/recruitment product.

## 13. Module and feature subscriptions

- A company may have HSE enabled without having other modules such as Copilot.
- The platform Owner can manage company-level availability and scoped exceptions.
- A company-level entitlement and a personal exception are not the same thing; the UI must make that distinction understandable.
- A Company Superadmin should see the modules/features available to their own company and understand why something is unavailable.
- Entitlement changes, delegation, expiry, and revocation require clear impact and confirmation UI in a real implementation.
- Some default grants were previously discussed as free for one year and adjustable at runtime. Show a neutral configurable duration field in the prototype rather than hard-coding a commercial policy as universal.

## 14. Forms & Inspections behavior

- Forms are reusable templates with versioned definitions.
- A company must be able to copy a public template into its own library and then customize its company copy without changing the source template.
- Publishing/retiring/versioning and review steps matter; do not collapse them into a single Save button.
- Inspections are performed against published templates and a real permitted Site.
- An inspection submission can derive Findings automatically from flagged answers according to the configured derivation logic.
- A user should understand which answer caused a Finding.
- Evidence/photos must be represented as evidence records with a clear upload/processing/saved state. In the sandbox they are simulated only.

## 15. Corrective Actions lifecycle

Use this lifecycle in the prototype:

`Open → In Progress → Closure Requested → Closed`

- The action owner/assignee works on the action and may move it through their permitted work states.
- A reviewer with the relevant close/review capability decides whether to close it.
- The reviewer may return it to work when closure is not acceptable.
- Assignment, priority, due dates, comments, status changes, actor names, timestamps, and revision/history are meaningful business data.
- Do not make every user an action manager. Show actions according to effective authorization.
- A stale revision/conflict should result in a clear explanation and refresh/reload path rather than a silent overwrite.

## 16. Initial public HSE template set

The first proposed template set discussed by the product owner is:

1. Forklift Pre-Use Inspection.
2. Compressed Gas Cylinders Inspection.
3. Flammable Liquids Storage Inspection.
4. Hand & Power Tools Inspection.
5. Chemical Hazard Communication Inspection.

The source material previously discussed was an Arabic training-course PDF from Gulf Academy referring to OSHA-related material. It is **not an official OSHA publication**. These are proposed SENTRIQ templates, not a claim of OSHA certification or automatic legal compliance. Content requires competent HSE review and applicable local-law review before operational release.

The sandbox should show these five as initial library examples with clear category, short purpose, typical users, and an obvious **Preview** / **Copy to My Company** action. Use sample inspection questions that are clearly marked as illustrative and require technical validation. Do not quote the source PDF extensively or claim clauses that have not been verified.

---

# PART 4 — NEW INFORMATION ARCHITECTURE

## 17. Three distinct product spaces

The redesign must separate three experiences. They can share design components and brand identity, but must not be one undifferentiated sidebar.

### A. Platform Administration

For Owner and Subowner only.

Primary destinations:

- Platform Overview.
- Companies.
- Platform Operators.
- Platform Invitations.
- Company Modules & Entitlements.
- Platform Access / Governance.

Purpose: operate the SaaS platform and its tenants. It is not where a company performs its daily HSE work.

### B. Company Workspace

For Company Superadmin and delegated Company Admin roles.

Primary destinations:

- Company Home.
- Operational Structure.
  - Sites.
  - Organizational Units.
  - People.
  - Engagements.
- Company Access.
- Invitations (only where allowed).
- Module Availability / Entitlements (read-only or management according to actual authority).
- HSE Workspace entry.

Purpose: prepare and manage the company context in which HSE operations happen.

### C. HSE Workspace

For company users with relevant HSE access.

Primary destinations:

- HSE Overview.
- Forms Library.
- My Forms / Company Forms.
- Inspections.
- Findings.
- Corrective Actions.
- Reports.
- Hazards & Risk (future phase; visibly marked planned/disabled in this prototype if shown).
- Incident Management (future phase; visibly marked planned/disabled in this prototype if shown).

Purpose: complete operational HSE work. Do not put Company Invitations, platform operators, subscription administration, or detailed permission governance in the HSE primary navigation.

## 18. Navigation behavior

- Make the current space obvious using a clear workspace title and breadcrumb.
- Provide a clear transition between Company Workspace and HSE Workspace.
- Platform Owner/Subowner gets a clear route back to Platform Administration when viewing a company, without mixing platform controls into the company's HSE navigation.
- Company switcher appears only when the signed-in identity has multiple active company memberships/contexts.
- Switching company must visibly update company context and all displayed data.
- Active navigation state must be obvious.
- Keep the primary navigation short and grouped. Avoid a 10-item flat menu.
- Use a mobile navigation drawer with clear open/close behavior.

---

# PART 5 — SCREEN-BY-SCREEN UX REQUIREMENTS

## 19. Authentication and role-aware entry

### Purpose

After authentication, take each user to a useful starting point for their role, not an arbitrary settings page.

### Expected behavior

- Platform Owner → Platform Overview.
- Platform Subowner → Platform Overview / permitted platform work.
- Company Superadmin → Company Home, with a prominent HSE workspace entry and setup/readiness status.
- Company Admin → Company operational home or permitted assigned work, not a page that exposes controls they cannot use.
- Employee → My Work / assigned work summary, or a clear personal landing page showing their permitted HSE work. Do not present My Assigned Work as an existing production API feature; this is a prototype experience for the future workflow and must be marked simulated.

### Required UI

- Calm, trustworthy sign-in screen.
- Clear loading and session restoration states.
- Clear expired-session / sign-in-again state.
- Avoid blank pages and unexplained long spinners.
- Never show a fake role picker as real authorization. A role switcher may exist in the prototype toolbar for reviewers and must be labeled **Prototype Preview — Switch Role**.

## 20. Company Home

This is the first meaningful screen for a company administrator.

### Layout

Top area:

- Company name and current site/operational context.
- A short, human-readable welcome line.
- One primary call to action based on readiness (for example: **Complete company setup** or **Open HSE Workspace**).

Main area:

1. **Setup readiness** — Sites, Organizational Units, People, Engagements.
2. **HSE operational snapshot** — open inspections, recent findings, open/overdue corrective actions. Use clearly labeled sample data.
3. **Attention required** — only the most important exceptions, not a wall of cards.
4. **Recent activity** — concise and scannable.

### Empty state

A new company with no Site must not be shown a dead-end Inspection form. Guide the Superadmin to create the first Site in Operational Structure, then return to inspection setup.

### Primary user question answered

“What is the status of my company setup, and what should I do next?”

## 21. Operational Structure

Build a coherent setup area, preferably with a structure landing page and tabs/sub-navigation for Sites, Organizational Units, People, and Engagements.

### 21.1 Sites

Site list should show:

- Site name.
- Site code/reference if available.
- Status.
- Linked Organizational Units.
- Assigned/accessible people count where meaningful.
- A clear **Add Site** action.

Site create/edit experience should ask for human-readable information first. Never ask an ordinary user to paste a UUID.

The prototype can simulate site creation and linking with local data. Clearly mark this persistence as simulated.

### 21.2 Organizational Units

Show an understandable company structure (for example, departments/units) and the Sites connected to each unit. Respect many-to-many Site↔Org Unit relationships.

Do not assume a strict tree if the model permits more than one relationship. Use a clean table or relationship panel with multi-select linking.

### 21.3 People

People list should prioritize:

- Display name.
- Company role/level.
- Status.
- Primary organizational context or engagement.
- Sites/scopes where helpful.
- Clear actions that the current user is authorized to perform.

Separate person identity from the person's engagements. Do not duplicate one person just because they have multiple work relationships.

### 21.4 Engagements

An Engagement represents a work relationship/assignment, not another person record.

Show:

- Worker/person.
- Engagement type.
- Start/end dates when applicable.
- Contractor company when required.
- Primary status (optional, max one primary engagement per worker).
- Assigned Site / Org Unit context where applicable.
- Internal Supervisor when applicable.

Use the agreed engagement types and constraints from Section 12.

## 22. HSE Workspace Overview

This is the daily operational home for HSE users and managers.

### Main objective

Show what requires attention and provide the shortest path to the next action.

### Recommended layout

**Header:** HSE Overview, selected company, date range if relevant, and one primary action such as **Start Inspection** (only if permitted and a published template + accessible Site exist).

**Priority work area:**

- Inspections needing completion or review.
- Open/high-priority Findings.
- Corrective Actions nearing due date or overdue.
- Items awaiting closure review.

**Performance area:**

- Inspections by status.
- Findings by priority/site.
- Corrective Actions by status.
- A concise recent activity list.

Do not put decorative trend lines or invented percentage changes without valid sample data. If using prototype data, mark it **Sample data**.

The dashboard should not overwhelm users with eight or ten large KPI cards. Prefer a small set of strong metrics and actionable lists.

## 23. Forms Library

### Main objective

Help an HSE user select a suitable, trusted starting template without having to build everything from scratch.

### Library categories

- Equipment Inspections.
- Chemical Safety.
- Storage & Handling.
- Work at Height / Access Equipment.
- Work Activities / Permits (only where the template actually supports it).

### Template card/content

Each template should show:

- Template name.
- Short purpose (one sentence).
- Category.
- Template language(s).
- Version or review date if sample metadata is used.
- Intended use/context.
- **Preview** action.
- **Copy to My Company** action.

### Five initial example templates

1. Forklift Pre-Use Inspection.
2. Compressed Gas Cylinders Inspection.
3. Flammable Liquids Storage Inspection.
4. Hand & Power Tools Inspection.
5. Chemical Hazard Communication Inspection.

### Copy behavior

When the user copies a template:

- Show a confirmation that a company-owned copy will be created.
- The company copy becomes independently editable.
- Editing the company copy must not alter the original public template.
- Show the destination company library clearly.

For this sandbox, the copy operation can update local mock state. Label it simulated.

## 24. Forms Builder — Basic first, Advanced when needed

### Problem to solve

The current builder contains many capabilities but is cognitively heavy for an ordinary HSE user.

### New experience

Default to **Basic Builder**.

The Basic Builder should support:

- Form title (English and Arabic).
- Category.
- Sections.
- Common question types (text, number, yes/no, single choice, multiple choice, date, photo/evidence placeholder).
- Required/optional setting.
- Finding flag / finding trigger where appropriate.
- Simple preview.
- Save draft.
- Submit for review / publish according to permission and workflow state.

Provide a clear **Advanced Settings** entry for:

- Conditional logic.
- Scoring and formulas.
- Repeating groups.
- Complex field configuration.
- Review stages.
- Version comparison and advanced options.

Do not overwhelm the first-time user with every advanced property at once.

### Important behavior

- Always distinguish Save Draft, Submit for Review, Publish, Retire, and Clone.
- Show unsaved changes.
- Show validation errors next to the relevant field.
- Show why a user cannot publish if they lack permission or the form is incomplete.
- Preview must resemble the real inspection runner.
- Evidence preview is not secure upload. In the sandbox, show an explicit **Demo upload only — not stored** state unless implementing a local-only fake flow with a clear label.

## 25. Inspections Register

### Purpose

Help users see the inspections they are allowed to access and quickly understand what needs to happen next.

### Filters

- Status.
- Site.
- Template.
- Inspector/owner when authorized.
- Search.
- Date range if useful.

### Columns or list fields

- Inspection title.
- Template.
- Site name (never raw UUID).
- Inspector.
- Status.
- Review stage if applicable.
- Last updated/submitted date.
- Next action.

Prefer a clean data table on desktop and well-designed stacked/list rows on mobile. Do not squeeze seven tiny columns onto a phone.

### Start inspection flow

1. Choose a published template.
2. Choose an accessible Site using its human-readable name.
3. Add an optional inspection title/reference.
4. Confirm inspector/context.
5. Start inspection.

If no Site is configured or assigned, show an explicit guidance panel:

> No accessible Site is available yet. Ask your Company Superadmin to add a Site or grant your Site access.

For a user who has permission to manage Sites, provide a direct link to Operational Structure. Never display a free-text Site UUID field as the normal fallback.

## 26. Inspection Runner

This is one of the most important product screens. It must feel like a real field-work tool, not an admin form.

### Runner structure

- Clear inspection title, template, Site, and status.
- Progress indicator (for example, Section 2 of 5; percentage only if calculated correctly).
- Section navigation/outline.
- One focused question at a time or a well-spaced question group, depending on field type.
- Large controls suitable for touch/tablet use.
- Clear required marker and helper text.
- Save Draft and Submit Inspection actions.
- A confirmation step before final submission.

### Evidence interaction

For the prototype:

- Allow selecting a local sample image/file or use a sample evidence preview.
- Show filename/thumbnail and upload-state labels such as Local Preview, Uploading (simulated), and Attached (simulated).
- Never claim the file is stored securely or persisted to the backend.

### Findings behavior

When a sample answer is flagged as a finding:

- Clearly show that this answer will create/derive a Finding when the inspection is submitted.
- After the simulated submit, show the derived Finding in a result/confirmation panel.
- Preserve the link to the source question and answer.

### Review behavior

Show a clear reviewer experience with:

- Submitted answers.
- Evidence preview.
- Findings derived from answers.
- Approve / Return actions only when the selected role has the relevant permission.
- Reason/note input where required.

## 27. Findings Register and Detail

### Register

Show a clean list of Findings with:

- Finding title/description.
- Source inspection.
- Source question/answer.
- Site.
- Priority/severity.
- Status.
- Raised date.
- Linked Corrective Action state.
- Next available action.

Provide practical filters: status, priority, Site, date, and search where useful.

### Finding detail

The detail should answer:

1. What was found?
2. Where was it found?
3. Which inspection and question generated it?
4. What answer/evidence supports it?
5. What is its current priority/status?
6. Has a Corrective Action been created?
7. What is the next permitted action?

Use a detail page or a strong side panel with clear sections. Do not make the user infer the finding context from a row in a table.

### Create Corrective Action

Where the current user is authorized and the Finding is eligible:

- Assign an owner (membership/person).
- Set priority if permitted.
- Set response/plan/closure due dates where supported.
- Add an action description/expected result when supported.
- Confirm creation.

The prototype may simulate this flow using local state.

## 28. Corrective Actions Register and Detail

### Register

The main list should make overdue and high-priority work immediately visible.

Suggested fields:

- Action title.
- Source Finding.
- Site.
- Owner/assignee.
- Priority.
- Status.
- Due date.
- Overdue indicator.
- Last updated.

Filters:

- Status.
- Priority.
- Site.
- Assignee / My Actions.
- Due/overdue.
- Search.

### Action detail

Use a strong action detail layout with:

**Overview**
- Title and description.
- Source Finding and source inspection.
- Site.
- Priority and current status.

**Ownership & dates**
- Assigned owner.
- Response due date.
- Plan due date.
- Closure due date.

**Work updates**
- Comments/notes.
- Evidence of corrective work (prototype only unless connected to a real upload service later).

**History**
- Status changes.
- Actor name.
- Date/time.
- Reassignment events where available.

### Workflow actions

- Assignee can start work when allowed.
- Assignee can request closure when allowed.
- Authorized reviewer can close or return the action.
- Manager can reassign/update allowed metadata when authorized.
- Show unavailable actions as explanatory read-only states, not broken buttons.

Use confirmation and success/error states. Do not allow a successful-looking UI transition if a simulated validation check fails.

## 29. Reports

Create a focused reporting area with:

- Findings report.
- Corrective Actions report.
- Site filter.
- Date range.
- Relevant status/priority filters.
- Result count.
- Readable table.
- Export CSV button (client-side demo file is acceptable and must be labeled prototype).

Keep report filters simple and visually clear. Avoid mixing many unrelated report types into one dense page.

## 30. Company People and Access

### People experience

- One person identity can have multiple engagements.
- Separate membership role from operational job/engagement.
- Show status and available actions based on the user's authority.
- Use a person's display name as the primary identifier.

### Access experience

Use understandable labels and group capabilities by module:

- Dashboard.
- Forms.
- Inspections.
- Findings.
- Corrective Actions.
- Reports.
- Operational Structure (where applicable).

For an individual, provide a simple state control such as:

- Inherited / Default.
- Allowed.
- Denied.

Show a concise explanation of the effective result. Advanced scope settings should be in an expandable panel or dedicated advanced editor.

When scope is shown, explain whether it is company-wide, Site-scoped, Org Unit-scoped, or task-scoped. Do not expose raw permission-key strings to ordinary users by default.

## 31. Platform Administration

The Owner/Subowner experience should be a distinct administrative area, not a company HSE page with extra menu links.

### Platform Overview

Show a concise platform-level summary:

- Companies/tenants.
- Active companies.
- Module availability summary.
- Invitations awaiting action.
- Platform operators.

### Companies

- Companies register.
- Create company flow.
- Invite initial Company Superadmin.
- Company detail with modules/entitlements and status.
- Clear transition into the selected company's workspace, with an obvious return to Platform Administration.

### Module and entitlement management

- Company-level module grants.
- Feature-level grants where relevant.
- Personal exception/delegation where permitted.
- Start/expiry dates.
- Reason/audit note.
- Revoke/expire state.

Clearly distinguish what the company has subscribed to from what one particular member has been granted as an exception.

---

# PART 6 — VISUAL DESIGN DIRECTION

## 32. Overall design character

Create a **premium, restrained, professional enterprise HSE product**.

Desired qualities:

- Clear, calm, confident, operational.
- Modern and thoughtfully spaced.
- Easy to scan during a busy workday.
- Suitable for HSE managers, company executives, site supervisors, inspectors, and employees.
- Serious enough for an enterprise customer meeting.

Avoid:

- Generic AI dashboard appearance.
- AI-themed icons, robot imagery, stars, sparkle motifs, or unnecessary gradients.
- Neon colors and glossy gradients.
- Excessive rounded cards.
- Excessive decorative charts.
- Tiny typography and cramped controls.
- Every item rendered as a card.
- Dense technical metadata on customer-facing screens.
- Long paragraphs in the main operational screens.

## 33. SENTRIQ brand identity

Use the actual SENTRIQ identity from the existing project wherever available.

Known source identity details from the reviewed frontend:

- Brand wordmark: `SENTRIQ.`
- Dark navy platform/sidebar background.
- Blue as the main interaction/accent color.
- Existing inline brand mark: an S-like stroke with a small warm coral/orange dot. The inspected source uses `#D46A43` for the dot and a blue-toned mark on a dark navy tile.
- The existing brand wordmark uses white on dark navy in the sidebar.

**Do not invent a new logo.** If you can access the source logo/asset, reuse it exactly. If you cannot, use the text wordmark `SENTRIQ.` and leave a clearly named logo component placeholder for the original asset rather than designing a new symbol.

Do not use the incorrect generic blue/purple palette or a made-up brand icon.

## 34. Color and tokens

Use the existing project design tokens as the source of truth if the source stylesheet/theme is provided. Preserve the core character:

- Deep navy for the primary shell/navigation.
- Blue for primary actions, selected states, focus, and links.
- Neutral white/light-gray page surfaces.
- Muted slate text and borders.
- Restrained status colors with consistent meanings:
  - Critical/high risk: red/orange family.
  - In progress/in review: blue.
  - Completed/approved: green.
  - Neutral/unknown: gray.
  - Attention/overdue: amber/red depending on severity.

Do not invent multiple competing accent colors. Use a small, controlled palette.

## 35. Typography and spacing

The current UI is too compact for a customer-facing product. Increase readability.

Guidance:

- Main body text: target 15–16px desktop, comfortably readable on mobile.
- Table text: preferably 14px or larger, with adequate line height.
- Primary page heading: around 28–32px desktop, proportionally smaller on mobile.
- Section headings: clear hierarchy; do not use 12–13px headings.
- Form labels: 14px or larger and high contrast.
- Buttons and important controls: 14–15px minimum, comfortable height and click/touch area.
- Use consistent spacing increments and enough whitespace between groups.

These are design targets, not arbitrary rigid pixel mandates. Prioritize legibility and responsive fit.

## 36. Layout and interaction components

- Use a stable left navigation on desktop, with compact but readable grouped navigation.
- Keep the top bar focused: current workspace/company, language switch, account menu.
- Use breadcrumbs only where they help orientation.
- Provide clear page title, short subtitle, and one primary action.
- Use cards only for meaningful summaries or grouped tasks.
- Prefer split panels, detail drawers, or focused pages for complex records.
- Use tables when comparing multiple records; make rows roomy and clickable where appropriate.
- Use empty states with a useful next step.
- Use skeleton/loading indicators only when useful, with clear labels.
- Use clear toast/inline feedback for save, failure, validation, and permission states.
- Include keyboard focus, labels, accessible dialogs, and usable touch targets.

---

# PART 7 — ARABIC, ENGLISH, RTL, AND RESPONSIVENESS

## 37. Language behavior

The prototype must support:

- English (LTR).
- Arabic (RTL).
- A visible language switch.
- Consistent translations for navigation, titles, actions, statuses, filters, errors, empty states, and confirmation dialogs.

Do not translate only the headings while leaving buttons/filters/statuses in English. Avoid mixed Arabic/English text except for product terms that genuinely remain English.

## 38. RTL requirements

When Arabic is selected:

- Set document/page direction to RTL correctly.
- Mirror navigation/layout behavior where appropriate.
- Align labels, forms, tables, and actions appropriately.
- Keep numbers, dates, UUIDs, email addresses, and English codes readable using bidi-safe isolation.
- Keep status badges and icons in a sensible order.
- Do not rely on left/right margins that break in RTL; use logical properties.
- Verify modal, drawer, table, and runner interactions in RTL.

## 39. Responsive behavior

Design and test at these approximate viewports:

- Desktop: 1440 × 900.
- Laptop: 1280 × 800.
- Tablet: 768 × 1024.
- Mobile: 390 × 844.

Requirements:

- No horizontal page overflow.
- Navigation becomes a usable mobile drawer.
- Tables transform into responsive rows/cards or a well-controlled scroll region.
- Primary actions remain easy to access.
- Inspection runner controls are touch-friendly.
- Forms remain readable without tiny inputs.
- Dialogs fit the viewport and can be closed easily.

---

# PART 8 — INTERACTIVE PROTOTYPE DATA AND BEHAVIORS

## 40. Prototype roles

Add a small, clearly labeled **Prototype Preview** control to switch between these personas:

1. Platform Owner.
2. Platform Subowner.
3. Company Superadmin.
4. Company Admin.
5. Employee / Inspector.
6. Corrective Action Assignee.
7. Closure Reviewer.

This switch is only for evaluating the UI. It does not represent real authentication or authorization.

Each persona should produce a visibly different navigation/action set. Include a short note that permissions in the real system are server-authoritative.

## 41. Sample company and data

Use fictitious sample data only. Example:

- Company: `Northstar Manufacturing`.
- Sites: `Main Factory`, `Warehouse 02`, `Maintenance Yard`.
- Organizational Units: `Production`, `Maintenance`, `Warehouse`, `HSE`.
- Example people: `Ahmed Hassan`, `Mariam Ali`, `Omar Khaled`, `Nour Samir`.
- Example roles: Company Superadmin, HSE Manager, Inspector, Maintenance Supervisor, Employee.

All names and data should be labeled as demonstration data, not real customer records.

Use a few coherent records, not dozens of random rows. Reuse the same people, Sites, inspections, Findings, and Corrective Actions consistently across screens.

## 42. Required end-to-end demo journey

The prototype must allow the reviewer to complete this flow without dead ends:

1. Enter Company Workspace as Company Superadmin.
2. See Company Home and setup readiness.
3. Open Operational Structure.
4. Add a Site called `Main Factory` (simulated).
5. Link the Site to `Production` and `Maintenance` (simulated many-to-many relationship).
6. Open Forms Library.
7. Preview `Forklift Pre-Use Inspection`.
8. Copy it into the company's Forms Library.
9. Open the copied form in Basic Builder.
10. Preview the inspection.
11. Start a new inspection at `Main Factory`.
12. Complete sample questions and attach a demo evidence file/image.
13. Mark one answer as a finding and submit the inspection (simulated).
14. Show a clear result that a Finding was derived from the flagged answer.
15. Open the Finding detail and review its source answer/evidence.
16. Create a Corrective Action and assign it to `Omar Khaled` with a due date.
17. Switch to the Assignee persona and move it to In Progress.
18. Add a work update/comment.
19. Request closure.
20. Switch to Closure Reviewer and either close it or return it with a reason.
21. View the updated status and history.
22. Open HSE Overview and Reports and show the sample counts/results updated consistently.

All state changes are local prototype simulation only. Use visible labels such as `Demo action completed` or `Sample data updated` where needed.

## 43. Additional interaction details

- Search fields should filter sample records.
- Filters should change displayed records.
- Tabs and navigation should work.
- Add Site should add a row to local state.
- Link Site to Org Unit should update the relationship display.
- Copy template should create a company copy.
- Basic Builder changes should update the preview.
- Inspection answers should update progress.
- Flagged answer should be represented in the derived Finding.
- Creating an action should update the Finding and Action registers.
- Changing an action status should update history and dashboard sample counts.
- Language switch should translate all major UI surfaces and correctly update direction.
- Role switch should update navigation and hide unavailable actions in the prototype.

---

# PART 9 — SCREEN MAP AND ROUTE SUGGESTION

Use the following route map if the chosen framework supports routes. Adjust naming if needed, but retain the separation between spaces.

```text
/preview
  /platform
    /overview
    /companies
    /companies/:companyId
    /operators
    /invitations
    /access

  /company
    /home
    /structure
      /sites
      /org-units
      /people
      /engagements
    /access
    /entitlements

  /hse
    /overview
    /library
    /library/:templateId
    /forms
    /forms/:formId/builder
    /inspections
    /inspections/new
    /inspections/:inspectionId
    /findings
    /findings/:findingId
    /actions
    /actions/:actionId
    /reports
    /hazards-risk       (planned placeholder only)
    /incidents          (planned placeholder only)
```

Do not make future placeholders appear implemented. Use `Planned` labels and disable actions where appropriate.

---

# PART 10 — QUALITY, ACCEPTANCE, AND REVIEW

## 44. Core acceptance criteria

The prototype is acceptable only if all of the following are true:

### Product structure

- Platform Administration is separate from Company Workspace.
- Company Workspace is separate from HSE Workspace.
- Company Superadmin does not land in People by default.
- HSE users can understand the next operational step without reading long instructions.
- Main navigation remains short and grouped.

### Operational setup

- Sites have a human-friendly create flow.
- Sites can be linked to multiple Org Units in the prototype.
- People are separate from Engagements.
- One person can have multiple Engagements in the prototype.
- Primary Engagement is optional and no more than one per worker.
- Contractor company is required for contractor-worker engagement.
- Inspection start never asks a normal user for a Site UUID.

### Template and form experience

- Forms Library contains the five initial example templates.
- Template preview works.
- Copy-to-company works in local state and leaves original unchanged.
- Basic Builder is the default.
- Advanced controls are discoverable but not forced on beginners.
- Preview reflects builder changes.
- Evidence local-preview state is not falsely described as secure storage.

### Inspection and Finding journey

- Reviewer can complete the sample inspection.
- Progress is visible and accurate.
- Submission confirmation is clear.
- A flagged answer creates a simulated derived Finding.
- Finding detail links back to its inspection and source question/answer.

### Corrective Action journey

- A Finding can create a Corrective Action when the persona is permitted.
- Owner, priority, and due date are displayed clearly.
- Assignee can update work within allowed states.
- Reviewer can close or return when authorized.
- Comments and history are visible and consistent.
- Dashboard and reports reflect the same prototype sample data.

### Roles and security presentation

- Each persona has different navigation/actions.
- Admin/Employee do not see Owner-only administration.
- Denied/unavailable actions are explained.
- No cross-tenant records appear when switching company.
- UI copy never implies that client-side hiding is the real security control.

### Visual and language quality

- Typography is readable and larger than the current compact UI.
- Visual hierarchy is clear.
- No generic AI motifs or decorative clutter.
- Correct SENTRIQ logo/wordmark treatment is used.
- English LTR and Arabic RTL are both coherent.
- Responsive screens have no broken layout or tiny controls.

## 45. Explicit non-goals for this prototype

Do not build or pretend to complete:

- Production authentication.
- Real database persistence.
- Real tenant isolation enforcement.
- Real permission enforcement.
- Real file/evidence storage.
- Real notification/email delivery.
- Actual payment/subscription billing.
- Full HR functionality.
- Actual legal compliance certification.
- Hazards & Risk implementation.
- Incident Management implementation.
- Backend API or database migrations.
- Production deployment.

These may appear as navigation placeholders or simulated UI only when clearly identified.

## 46. Required review package

When finished, provide:

1. **Sandbox preview URL** that opens the working prototype.
2. Source code/project files in the sandbox.
3. README with start/run instructions.
4. A short list of screens implemented.
5. A short list of interactions that are simulated.
6. A short list of blocked/unknown items requiring real backend/product decisions.
7. Screenshots of:
   - Company Home (desktop).
   - HSE Overview (desktop).
   - Forms Library (desktop).
   - Inspection Runner (desktop/tablet).
   - Finding and Corrective Action detail.
   - Arabic RTL screen.
   - Mobile navigation/screen.
8. A concise explanation of how the prototype improves the old customer journey.

Do not claim success solely because the app compiles. Click through the complete journey in the sandbox and fix broken interactions first.

---

# PART 11 — FINAL DESIGN TEST

## 47. The five-minute customer test

A new customer who has never seen SENTRIQ should be able to do the following without a verbal explanation from the presenter:

1. Identify the company they are in and understand their role.
2. Find the HSE Workspace.
3. Understand whether the company is ready to run its first inspection.
4. Add or identify a Site without entering a technical ID.
5. Find a relevant inspection template.
6. Start and complete a basic inspection.
7. Understand what happens when an unsafe answer is recorded.
8. Find the derived Finding.
9. Assign and follow a Corrective Action.
10. Understand whether the problem is resolved or still requires attention.

If any of these steps needs the presenter to explain where to click, redesign that step.

## 48. Final instruction

Build the prototype around a single coherent customer story. Favor clarity, operational flow, and confidence over the number of screens or visual effects.

The goal is not to make SENTRIQ look like a fashionable generic SaaS dashboard. The goal is to make SENTRIQ feel like a mature, trustworthy HSE management product that a company can understand and operate during a real customer demonstration.

**Start by designing and implementing Company Home + HSE Overview + Operational Structure + Forms Library + Inspection Runner + Finding + Corrective Action. These screens must form one connected journey. Then complete Platform Administration, access-management views, reports, and role-specific variations.**
