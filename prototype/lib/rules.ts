import type {
  ActionStatus,
  CorrectiveAction,
  Engagement,
  Finding,
  FormTemplate,
  Inspection,
  PermissionRule,
  PersonaId,
  PriorityLevel,
} from "./types"

export interface PersonaCapabilities {
  canAccessPlatform: boolean
  canManagePlatformOperators: boolean
  canAccessCompanyWorkspace: boolean
  canManageSites: boolean
  canManageOrgUnits: boolean
  canManagePeopleLifecycle: boolean
  canManageAccess: boolean
  canManageInvitations: boolean
  canViewEntitlements: boolean
  canManageEntitlements: boolean
  canAccessHseWorkspace: boolean
  canCopyTemplates: boolean
  canEditForms: boolean
  canPublishForms: boolean
  canStartInspection: boolean
  canSubmitInspection: boolean
  canReviewInspection: boolean
  canCreateAction: boolean
  canWorkAssignedActions: boolean
  canRequestActionClosure: boolean
  canCloseOrReturnAction: boolean
  canReassignAction: boolean
  canViewReports: boolean
}

export function getPersonaCapabilities(persona: PersonaId): PersonaCapabilities {
  switch (persona) {
    case "platform_owner":
      return {
        canAccessPlatform: true,
        canManagePlatformOperators: true,
        canAccessCompanyWorkspace: true,
        canManageSites: true,
        canManageOrgUnits: true,
        canManagePeopleLifecycle: true,
        canManageAccess: true,
        canManageInvitations: true,
        canViewEntitlements: true,
        canManageEntitlements: true,
        canAccessHseWorkspace: true,
        canCopyTemplates: true,
        canEditForms: true,
        canPublishForms: true,
        canStartInspection: true,
        canSubmitInspection: true,
        canReviewInspection: true,
        canCreateAction: true,
        canWorkAssignedActions: false,
        canRequestActionClosure: false,
        canCloseOrReturnAction: true,
        canReassignAction: true,
        canViewReports: true,
      }
    case "platform_subowner":
      return {
        canAccessPlatform: true,
        canManagePlatformOperators: false, // Owner-only rule (§10)
        canAccessCompanyWorkspace: true,
        canManageSites: false,
        canManageOrgUnits: false,
        canManagePeopleLifecycle: true,
        canManageAccess: true,
        canManageInvitations: true,
        canViewEntitlements: true,
        canManageEntitlements: true,
        canAccessHseWorkspace: false,
        canCopyTemplates: false,
        canEditForms: false,
        canPublishForms: false,
        canStartInspection: false,
        canSubmitInspection: false,
        canReviewInspection: false,
        canCreateAction: false,
        canWorkAssignedActions: false,
        canRequestActionClosure: false,
        canCloseOrReturnAction: false,
        canReassignAction: false,
        canViewReports: false,
      }
    case "company_superadmin":
      return {
        canAccessPlatform: false,
        canManagePlatformOperators: false,
        canAccessCompanyWorkspace: true,
        canManageSites: true,
        canManageOrgUnits: true,
        canManagePeopleLifecycle: true,
        canManageAccess: true,
        canManageInvitations: true,
        canViewEntitlements: true,
        canManageEntitlements: false,
        canAccessHseWorkspace: true,
        canCopyTemplates: true,
        canEditForms: true,
        canPublishForms: true,
        canStartInspection: true,
        canSubmitInspection: true,
        canReviewInspection: true,
        canCreateAction: true,
        canWorkAssignedActions: true,
        canRequestActionClosure: true,
        canCloseOrReturnAction: true,
        canReassignAction: true,
        canViewReports: true,
      }
    case "company_admin":
      return {
        canAccessPlatform: false,
        canManagePlatformOperators: false,
        canAccessCompanyWorkspace: true,
        canManageSites: true,
        canManageOrgUnits: true,
        canManagePeopleLifecycle: false, // §10: cannot open/close/activate/deactivate users
        canManageAccess: false,
        canManageInvitations: false,
        canViewEntitlements: true,
        canManageEntitlements: false,
        canAccessHseWorkspace: true,
        canCopyTemplates: true,
        canEditForms: true,
        canPublishForms: false,
        canStartInspection: true,
        canSubmitInspection: true,
        canReviewInspection: true,
        canCreateAction: true,
        canWorkAssignedActions: false,
        canRequestActionClosure: false,
        canCloseOrReturnAction: false,
        canReassignAction: true,
        canViewReports: true,
      }
    case "employee_inspector":
      return {
        canAccessPlatform: false,
        canManagePlatformOperators: false,
        canAccessCompanyWorkspace: false,
        canManageSites: false,
        canManageOrgUnits: false,
        canManagePeopleLifecycle: false,
        canManageAccess: false,
        canManageInvitations: false,
        canViewEntitlements: false,
        canManageEntitlements: false,
        canAccessHseWorkspace: true,
        canCopyTemplates: false,
        canEditForms: false,
        canPublishForms: false,
        canStartInspection: true,
        canSubmitInspection: true,
        canReviewInspection: false,
        canCreateAction: false,
        canWorkAssignedActions: false,
        canRequestActionClosure: false,
        canCloseOrReturnAction: false,
        canReassignAction: false,
        canViewReports: false,
      }
    case "action_assignee":
      return {
        canAccessPlatform: false,
        canManagePlatformOperators: false,
        canAccessCompanyWorkspace: false,
        canManageSites: false,
        canManageOrgUnits: false,
        canManagePeopleLifecycle: false,
        canManageAccess: false,
        canManageInvitations: false,
        canViewEntitlements: false,
        canManageEntitlements: false,
        canAccessHseWorkspace: true,
        canCopyTemplates: false,
        canEditForms: false,
        canPublishForms: false,
        canStartInspection: false,
        canSubmitInspection: false,
        canReviewInspection: false,
        canCreateAction: false,
        canWorkAssignedActions: true,
        canRequestActionClosure: true,
        canCloseOrReturnAction: false,
        canReassignAction: false,
        canViewReports: false,
      }
    case "closure_reviewer":
      return {
        canAccessPlatform: false,
        canManagePlatformOperators: false,
        canAccessCompanyWorkspace: false,
        canManageSites: false,
        canManageOrgUnits: false,
        canManagePeopleLifecycle: false,
        canManageAccess: false,
        canManageInvitations: false,
        canViewEntitlements: false,
        canManageEntitlements: false,
        canAccessHseWorkspace: true,
        canCopyTemplates: true,
        canEditForms: true,
        canPublishForms: true,
        canStartInspection: true,
        canSubmitInspection: true,
        canReviewInspection: true,
        canCreateAction: true,
        canWorkAssignedActions: false,
        canRequestActionClosure: false,
        canCloseOrReturnAction: true,
        canReassignAction: true,
        canViewReports: true,
      }
  }
}

export interface EffectivePermissionResult {
  allowed: boolean
  effectiveState: "allowed" | "denied" | "expired"
  reasonKey:
    | "explicit_deny"
    | "task_deny_overrides_broader_allow"
    | "explicit_allow"
    | "inherited_allow"
    | "inherited_deny"
    | "expired"
}

/**
 * Evaluates effective permission respecting SENTRIQ §11 precedence:
 * 1. Expired rule yields denied/expired.
 * 2. Task-level Explicit Deny ALWAYS overrides broader Company/Site/Org Unit Allow.
 * 3. Explicit Deny overrides any Allow or Inherited grant.
 * 4. Explicit Allow overrides Inherited Deny.
 */
export function evaluateEffectivePermission(
  rules: PermissionRule[],
  capabilityKey: string,
  nowIso: string = new Date().toISOString()
): EffectivePermissionResult {
  const matching = rules.filter((r) => r.capabilityKey === capabilityKey)
  if (matching.length === 0) {
    return { allowed: false, effectiveState: "denied", reasonKey: "inherited_deny" }
  }

  const active = matching.filter((r) => !r.expiresAt || r.expiresAt >= nowIso.slice(0, 10))
  if (active.length === 0) {
    return { allowed: false, effectiveState: "expired", reasonKey: "expired" }
  }

  const hasBroaderAllow = active.some(
    (r) =>
      r.scopeLevel !== "task" &&
      (r.state === "allowed" || (r.state === "inherited" && r.inheritedValue))
  )
  const taskDeny = active.find((r) => r.scopeLevel === "task" && r.state === "denied")
  if (taskDeny) {
    return {
      allowed: false,
      effectiveState: "denied",
      reasonKey: hasBroaderAllow ? "task_deny_overrides_broader_allow" : "explicit_deny",
    }
  }

  const anyDeny = active.find((r) => r.state === "denied")
  if (anyDeny) {
    return { allowed: false, effectiveState: "denied", reasonKey: "explicit_deny" }
  }

  const anyExplicitAllow = active.find((r) => r.state === "allowed")
  if (anyExplicitAllow) {
    return { allowed: true, effectiveState: "allowed", reasonKey: "explicit_allow" }
  }

  const anyInheritedAllow = active.some((r) => r.state === "inherited" && r.inheritedValue)
  return anyInheritedAllow
    ? { allowed: true, effectiveState: "allowed", reasonKey: "inherited_allow" }
    : { allowed: false, effectiveState: "denied", reasonKey: "inherited_deny" }
}

export interface EngagementValidationError {
  code:
    | "contractor_company_required"
    | "multiple_primary_engagements"
    | "site_required"
    | "org_unit_required"
}

/**
 * Enforces SENTRIQ §12 Engagement rules:
 * - contractor_worker requires contractorCompany
 * - A worker may have 0 or 1 active Primary Engagement at a time
 * - Site and Org Unit must be selected
 */
export function validateEngagement(
  candidate: Omit<Engagement, "id">,
  existingForPerson: Engagement[],
  editingId?: string
): EngagementValidationError[] {
  const errors: EngagementValidationError[] = []
  if (!candidate.siteId.trim()) errors.push({ code: "site_required" })
  if (!candidate.orgUnitId.trim()) errors.push({ code: "org_unit_required" })

  if (candidate.type === "contractor_worker" && !candidate.contractorCompany?.trim()) {
    errors.push({ code: "contractor_company_required" })
  }

  if (candidate.isPrimary && candidate.status === "active") {
    const otherPrimary = existingForPerson.find(
      (e) =>
        e.personId === candidate.personId &&
        e.id !== editingId &&
        e.isPrimary &&
        e.status === "active"
    )
    if (otherPrimary) {
      errors.push({ code: "multiple_primary_engagements" })
    }
  }

  return errors
}

export interface InspectionProgress {
  answeredCount: number
  totalQuestions: number
  requiredAnsweredCount: number
  requiredTotal: number
  percent: number
  flaggedCount: number
  canSubmit: boolean
}

export function calculateInspectionProgress(
  template: FormTemplate,
  inspection: Inspection
): InspectionProgress {
  const allQuestions = template.sections.flatMap((s) => s.questions)
  const totalQuestions = allQuestions.length
  let answeredCount = 0
  let requiredTotal = 0
  let requiredAnsweredCount = 0
  let flaggedCount = 0

  for (const q of allQuestions) {
    if (q.required) requiredTotal += 1
    const ans = inspection.answers[q.id]
    const hasValue =
      ans !== undefined &&
      ans.value !== null &&
      ans.value !== "" &&
      !(Array.isArray(ans.value) && ans.value.length === 0)
    const hasPhoto = q.type === "photo" && Boolean(ans?.evidence && ans.evidence.length > 0)

    if (hasValue || hasPhoto) {
      answeredCount += 1
      if (q.required) requiredAnsweredCount += 1
    }
    if (ans?.flaggedAsFinding) flaggedCount += 1
  }

  const percent = totalQuestions === 0 ? 0 : Math.round((answeredCount / totalQuestions) * 100)
  return {
    answeredCount,
    totalQuestions,
    requiredAnsweredCount,
    requiredTotal,
    percent,
    flaggedCount,
    canSubmit: requiredAnsweredCount === requiredTotal && totalQuestions > 0,
  }
}

export function deriveFindingsFromInspection(
  template: FormTemplate,
  inspection: Inspection,
  raisedBy: { en: string; ar: string },
  existingCount: number,
  nowDate: string
): Finding[] {
  const derived: Finding[] = []
  let seq = existingCount + 1

  for (const section of template.sections) {
    for (const q of section.questions) {
      const ans = inspection.answers[q.id]
      if (!ans || !ans.flaggedAsFinding) continue

      const answerLabelEn =
        typeof ans.value === "boolean"
          ? ans.value
            ? "Yes"
            : "No"
          : Array.isArray(ans.value)
            ? ans.value.join(", ")
            : String(ans.value ?? "Flagged")

      const answerLabelAr =
        typeof ans.value === "boolean"
          ? ans.value
            ? "نعم"
            : "لا"
          : Array.isArray(ans.value)
            ? ans.value.join("، ")
            : String(ans.value ?? "معلّم كملاحظة")

      const priority: PriorityLevel = q.findingPriority ?? "high"
      const ref = `FND-${String(seq).padStart(3, "0")}`
      seq += 1

      derived.push({
        id: `finding-${inspection.id}-${q.id}`,
        referenceCode: ref,
        companyId: inspection.companyId,
        inspectionId: inspection.id,
        questionId: q.id,
        questionLabel: q.label,
        recordedAnswer: { en: answerLabelEn, ar: answerLabelAr },
        siteId: inspection.siteId,
        title: {
          en: `Non-conformance: ${q.label.en}`,
          ar: `عدم مطابقة: ${q.label.ar}`,
        },
        description: {
          en:
            ans.notes?.trim() ||
            `Derived automatically from flagged inspection answer ("${answerLabelEn}") during ${inspection.title.en}.`,
          ar:
            ans.notes?.trim() ||
            `تم استخراج الملاحظة تلقائياً من الإجابة المعلّمة ("${answerLabelAr}") أثناء ${inspection.title.ar}.`,
        },
        priority,
        status: "open",
        raisedAt: nowDate,
        raisedBy,
        evidence: ans.evidence ? [...ans.evidence] : [],
      })
    }
  }

  return derived
}

export interface ActionTransitionCheck {
  allowed: boolean
  reason?:
    | "unauthorized"
    | "invalid_transition"
    | "reason_required"
    | "stale_revision"
}

/**
 * Enforces SENTRIQ §15 Corrective Action lifecycle:
 * Open → In Progress → Closure Requested → Closed
 * Reviewer may return Closure Requested → In Progress with a mandatory reason.
 */
export function validateActionTransition(params: {
  action: CorrectiveAction
  nextStatus: ActionStatus
  persona: PersonaId
  actorPersonId?: string
  expectedRevision: number
  reason?: string
}): ActionTransitionCheck {
  const { action, nextStatus, persona, actorPersonId, expectedRevision, reason } = params

  if (expectedRevision !== action.revision) {
    return { allowed: false, reason: "stale_revision" }
  }

  const caps = getPersonaCapabilities(persona)
  const isAssignee =
    actorPersonId !== undefined && actorPersonId === action.assigneePersonId

  if (action.status === "open" && nextStatus === "in_progress") {
    if (!caps.canWorkAssignedActions && persona !== "company_superadmin") {
      return { allowed: false, reason: "unauthorized" }
    }
    if (persona === "action_assignee" && !isAssignee) {
      return { allowed: false, reason: "unauthorized" }
    }
    return { allowed: true }
  }

  if (action.status === "in_progress" && nextStatus === "closure_requested") {
    if (!caps.canRequestActionClosure && persona !== "company_superadmin") {
      return { allowed: false, reason: "unauthorized" }
    }
    if (persona === "action_assignee" && !isAssignee) {
      return { allowed: false, reason: "unauthorized" }
    }
    return { allowed: true }
  }

  if (action.status === "closure_requested" && nextStatus === "closed") {
    if (!caps.canCloseOrReturnAction) {
      return { allowed: false, reason: "unauthorized" }
    }
    return { allowed: true }
  }

  if (action.status === "closure_requested" && nextStatus === "in_progress") {
    if (!caps.canCloseOrReturnAction) {
      return { allowed: false, reason: "unauthorized" }
    }
    if (!reason || reason.trim().length < 5) {
      return { allowed: false, reason: "reason_required" }
    }
    return { allowed: true }
  }

  return { allowed: false, reason: "invalid_transition" }
}

export function isActionOverdue(action: CorrectiveAction, todayIso: string): boolean {
  if (action.status === "closed") return false
  return action.closureDueDate < todayIso
}

export function filterByTenant<T extends { companyId?: string }>(
  items: T[],
  activeCompanyId: string
): T[] {
  return items.filter((item) => item.companyId === activeCompanyId)
}

export function toCsv(headers: string[], rows: (string | number)[][]): string {
  const escapeCell = (val: string | number) => {
    const s = String(val ?? "")
    if (/[",\n\r]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`
    }
    return s
  }
  return [
    headers.map(escapeCell).join(","),
    ...rows.map((r) => r.map(escapeCell).join(",")),
  ].join("\n")
}
