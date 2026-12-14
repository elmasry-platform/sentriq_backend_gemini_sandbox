import test from "node:test"
import assert from "node:assert/strict"
import {
  calculateInspectionProgress,
  deriveFindingsFromInspection,
  evaluateEffectivePermission,
  filterByTenant,
  getPersonaCapabilities,
  isActionOverdue,
  toCsv,
  validateActionTransition,
  validateEngagement,
} from "./rules"
import type {
  CorrectiveAction,
  Engagement,
  FormTemplate,
  Inspection,
  PermissionRule,
} from "./types"

test("Platform Subowner cannot manage platform operators (Owner-only rule)", () => {
  assert.equal(getPersonaCapabilities("platform_owner").canManagePlatformOperators, true)
  assert.equal(getPersonaCapabilities("platform_subowner").canManagePlatformOperators, false)
})

test("Company Admin cannot manage people lifecycle (activate/deactivate)", () => {
  assert.equal(getPersonaCapabilities("company_superadmin").canManagePeopleLifecycle, true)
  assert.equal(getPersonaCapabilities("company_admin").canManagePeopleLifecycle, false)
})

test("Task-level Explicit Deny overrides broader Company/Site Allow", () => {
  const rules: PermissionRule[] = [
    {
      id: "r1",
      companyId: "c1",
      personId: "p1",
      moduleKey: "actions",
      capabilityKey: "actions.close",
      label: { en: "Close Actions", ar: "إغلاق الإجراءات" },
      scopeLevel: "company",
      state: "allowed",
      inheritedValue: false,
    },
    {
      id: "r2",
      companyId: "c1",
      personId: "p1",
      moduleKey: "actions",
      capabilityKey: "actions.close",
      label: { en: "Close Actions", ar: "إغلاق الإجراءات" },
      scopeLevel: "task",
      state: "denied",
      inheritedValue: false,
    },
  ]
  const result = evaluateEffectivePermission(rules, "actions.close", "2026-12-14")
  assert.equal(result.allowed, false)
  assert.equal(result.effectiveState, "denied")
  assert.equal(result.reasonKey, "task_deny_overrides_broader_allow")
})

test("Engagement validation enforces contractor company and single primary engagement", () => {
  const existing: Engagement[] = [
    {
      id: "e1",
      companyId: "c1",
      personId: "p1",
      type: "direct_employee",
      isPrimary: true,
      siteId: "s1",
      orgUnitId: "ou1",
      startDate: "2026-01-01",
      status: "active",
    },
  ]

  const errors = validateEngagement(
    {
      companyId: "c1",
      personId: "p1",
      type: "contractor_worker",
      isPrimary: true,
      siteId: "s1",
      orgUnitId: "ou1",
      contractorCompany: "",
      startDate: "2026-06-01",
      status: "active",
    },
    existing
  )

  const codes = errors.map((e) => e.code).sort()
  assert.deepEqual(codes, ["contractor_company_required", "multiple_primary_engagements"])

  // Second non-primary engagement with contractor company passes cleanly
  const okErrors = validateEngagement(
    {
      companyId: "c1",
      personId: "p1",
      type: "contractor_worker",
      isPrimary: false,
      siteId: "s1",
      orgUnitId: "ou1",
      contractorCompany: "Apex Mechanical Services",
      startDate: "2026-06-01",
      status: "active",
    },
    existing
  )
  assert.deepEqual(okErrors, [])
})

test("Inspection progress and automatic Finding derivation from flagged answer", () => {
  const template: FormTemplate = {
    id: "tpl-1",
    source: "company",
    companyId: "c1",
    category: "equipment",
    title: { en: "Forklift Pre-Use", ar: "فحص الرافعة الشوكية" },
    purpose: { en: "Pre-shift safety check", ar: "فحص السلامة قبل الوردية" },
    typicalUsers: { en: "Operators", ar: "المشغلون" },
    languages: ["en", "ar"],
    version: 1,
    status: "published",
    reviewRequired: true,
    reviewStages: ["HSE Review"],
    updatedAt: "2026-12-10",
    sections: [
      {
        id: "sec-1",
        title: { en: "Brakes & Hydraulics", ar: "المكابح والهيدروليك" },
        questions: [
          {
            id: "q1",
            type: "yes_no",
            label: { en: "Are hydraulic hoses free of leaks?", ar: "هل خراطيم الهيدروليك خالية من التسرب؟" },
            required: true,
            triggersFindingWhen: "no",
            findingPriority: "high",
          },
          {
            id: "q2",
            type: "yes_no",
            label: { en: "Is horn working?", ar: "هل البوق يعمل؟" },
            required: true,
          },
        ],
      },
    ],
  }

  const inspection: Inspection = {
    id: "insp-1",
    referenceCode: "INS-010",
    companyId: "c1",
    templateId: "tpl-1",
    templateVersion: 1,
    siteId: "site-1",
    title: { en: "Morning Forklift Check", ar: "فحص الرافعة الصباحي" },
    inspectorPersonId: "p4",
    status: "in_progress",
    createdAt: "2026-12-14",
    updatedAt: "2026-12-14",
    answers: {
      q1: { questionId: "q1", value: false, notes: "Oil drip at lift cylinder", flaggedAsFinding: true },
      q2: { questionId: "q2", value: true, flaggedAsFinding: false },
    },
  }

  const progress = calculateInspectionProgress(template, inspection)
  assert.equal(progress.answeredCount, 2)
  assert.equal(progress.percent, 100)
  assert.equal(progress.flaggedCount, 1)
  assert.equal(progress.canSubmit, true)

  const findings = deriveFindingsFromInspection(
    template,
    inspection,
    { en: "Nour Samir", ar: "نور سمير" },
    3,
    "2026-12-14"
  )
  assert.equal(findings.length, 1)
  assert.equal(findings[0].referenceCode, "FND-004")
  assert.equal(findings[0].questionId, "q1")
  assert.equal(findings[0].priority, "high")
})

test("Corrective Action lifecycle enforces role permissions, return reason, and stale revision", () => {
  const baseAction: CorrectiveAction = {
    id: "act-1",
    referenceCode: "ACT-001",
    companyId: "c1",
    findingId: "f1",
    inspectionId: "i1",
    siteId: "s1",
    title: { en: "Replace hydraulic seal", ar: "استبدال مانع التسرب الهيدروليكي" },
    description: { en: "Replace leaking cylinder seal", ar: "استبدال مانع تسرب الأسطوانة" },
    assigneePersonId: "p-omar",
    priority: "high",
    status: "open",
    responseDueDate: "2026-12-15",
    planDueDate: "2026-12-16",
    closureDueDate: "2026-12-18",
    revision: 2,
    createdAt: "2026-12-14",
    updatedAt: "2026-12-14",
    comments: [],
    history: [],
  }

  // Stale revision rejected
  assert.deepEqual(
    validateActionTransition({
      action: baseAction,
      nextStatus: "in_progress",
      persona: "action_assignee",
      actorPersonId: "p-omar",
      expectedRevision: 1,
    }),
    { allowed: false, reason: "stale_revision" }
  )

  // Assignee can start work
  assert.deepEqual(
    validateActionTransition({
      action: baseAction,
      nextStatus: "in_progress",
      persona: "action_assignee",
      actorPersonId: "p-omar",
      expectedRevision: 2,
    }),
    { allowed: true }
  )

  // Assignee cannot directly close a closure_requested action
  const closureReq = { ...baseAction, status: "closure_requested" as const }
  assert.deepEqual(
    validateActionTransition({
      action: closureReq,
      nextStatus: "closed",
      persona: "action_assignee",
      actorPersonId: "p-omar",
      expectedRevision: 2,
    }),
    { allowed: false, reason: "unauthorized" }
  )

  // Reviewer returning without reason is rejected
  assert.deepEqual(
    validateActionTransition({
      action: closureReq,
      nextStatus: "in_progress",
      persona: "closure_reviewer",
      expectedRevision: 2,
      reason: "no",
    }),
    { allowed: false, reason: "reason_required" }
  )

  // Reviewer closing succeeds
  assert.deepEqual(
    validateActionTransition({
      action: closureReq,
      nextStatus: "closed",
      persona: "closure_reviewer",
      expectedRevision: 2,
    }),
    { allowed: true }
  )

  // Overdue check
  assert.equal(isActionOverdue(baseAction, "2026-12-19"), true)
  assert.equal(isActionOverdue({ ...baseAction, status: "closed" }, "2026-12-19"), false)
})

test("Tenant isolation and CSV escaping work cleanly", () => {
  const rows = [
    { id: "1", companyId: "c1" },
    { id: "2", companyId: "c2" },
  ]
  assert.deepEqual(filterByTenant(rows, "c1"), [{ id: "1", companyId: "c1" }])

  const csv = toCsv(["Code", "Title"], [["FND-001", 'Leak, "Bay 2"']])
  assert.equal(csv, 'Code,Title\nFND-001,"Leak, ""Bay 2"""')
})
