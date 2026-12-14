export type Language = "en" | "ar"

export type PersonaId =
  | "platform_owner"
  | "platform_subowner"
  | "company_superadmin"
  | "company_admin"
  | "employee_inspector"
  | "action_assignee"
  | "closure_reviewer"

export type SpaceId = "platform" | "company" | "hse"

export type EngagementType =
  | "direct_employee"
  | "contractor_worker"
  | "temporary_worker"
  | "consultant"
  | "intern"
  | "seconded"

export type PermissionState = "inherited" | "allowed" | "denied"
export type ScopeLevel = "company" | "site" | "org_unit" | "task"

export type FormStatus = "draft" | "in_review" | "published" | "retired"
export type QuestionType =
  | "yes_no"
  | "text"
  | "number"
  | "single_choice"
  | "multi_choice"
  | "date"
  | "photo"

export type InspectionStatus =
  | "draft"
  | "in_progress"
  | "submitted"
  | "in_review"
  | "approved"
  | "returned"

export type PriorityLevel = "critical" | "high" | "medium" | "low"
export type FindingStatus = "open" | "action_assigned" | "in_progress" | "resolved"
export type ActionStatus = "open" | "in_progress" | "closure_requested" | "closed"

export interface BilingualText {
  en: string
  ar: string
}

export interface Persona {
  id: PersonaId
  name: BilingualText
  email: string
  roleLabel: BilingualText
  defaultSpace: SpaceId
  defaultRoute: string
  companyIds: string[]
  personId?: string
  description: BilingualText
}

export interface CompanyEntitlement {
  id: string
  companyId: string
  moduleKey: "hse" | "copilot" | "hazards_risk" | "incidents"
  moduleName: BilingualText
  status: "active" | "restricted" | "expired" | "not_subscribed"
  durationDays: number | null
  startsAt: string
  expiresAt: string | null
  reason: string
  kind: "company_subscription" | "personal_exception"
  memberId?: string
}

export interface Company {
  id: string
  code: string
  name: BilingualText
  industry: BilingualText
  status: "active" | "suspended"
  createdAt: string
  superadminEmail: string
  region: BilingualText
}

export interface PlatformOperator {
  id: string
  name: BilingualText
  email: string
  role: "owner" | "subowner"
  status: "active" | "inactive"
  mfaVerified: boolean
  addedAt: string
}

export interface PlatformInvitation {
  id: string
  companyId: string
  email: string
  inviteeName: string
  level: "company_superadmin" | "company_admin" | "employee"
  status: "pending" | "accepted" | "revoked"
  createdAt: string
  expiresAt: string
}

export interface Site {
  id: string
  companyId: string
  name: BilingualText
  code: string
  location: BilingualText
  status: "active" | "inactive"
  orgUnitIds: string[]
}

export interface OrgUnit {
  id: string
  companyId: string
  name: BilingualText
  code: string
  description: BilingualText
  siteIds: string[]
}

export interface Person {
  id: string
  companyId: string
  displayName: BilingualText
  email: string
  membershipRole: "company_superadmin" | "company_admin" | "employee"
  jobTitle: BilingualText
  status: "active" | "suspended"
  siteIds: string[]
}

export interface Engagement {
  id: string
  companyId: string
  personId: string
  type: EngagementType
  isPrimary: boolean
  siteId: string
  orgUnitId: string
  contractorCompany?: string
  internalSupervisorId?: string
  startDate: string
  endDate?: string
  status: "active" | "ended"
}

export interface PermissionRule {
  id: string
  companyId: string
  personId: string
  moduleKey:
    | "dashboard"
    | "forms"
    | "inspections"
    | "findings"
    | "actions"
    | "reports"
    | "structure"
  capabilityKey: string
  label: BilingualText
  scopeLevel: ScopeLevel
  scopeTargetName?: BilingualText
  state: PermissionState
  inheritedValue: boolean
  expiresAt?: string
  note?: string
}

export interface FormQuestion {
  id: string
  type: QuestionType
  label: BilingualText
  helpText?: BilingualText
  required: boolean
  options?: BilingualText[]
  triggersFindingWhen?: "no" | "yes" | "flagged"
  findingPriority?: PriorityLevel
  conditionalRule?: string
  weight?: number
}

export interface FormSection {
  id: string
  title: BilingualText
  description?: BilingualText
  isRepeatingGroupPreview?: boolean
  questions: FormQuestion[]
}

export interface FormTemplate {
  id: string
  source: "public_library" | "company"
  companyId?: string
  sourceTemplateId?: string
  category:
    | "equipment"
    | "chemical_safety"
    | "storage_handling"
    | "work_at_height"
    | "work_activities"
  title: BilingualText
  purpose: BilingualText
  typicalUsers: BilingualText
  languages: Language[]
  version: number
  status: FormStatus
  reviewRequired: boolean
  reviewStages: string[]
  updatedAt: string
  sections: FormSection[]
  disclaimerNote?: BilingualText
}

export interface EvidenceRecord {
  id: string
  fileName: string
  sizeLabel: string
  mimeType: string
  state: "local_preview" | "uploading_simulated" | "attached_simulated"
  dataUrl?: string
  uploadedAt: string
  uploadedBy: BilingualText
}

export interface InspectionAnswer {
  questionId: string
  value: string | string[] | boolean | null
  notes?: string
  flaggedAsFinding: boolean
  evidence?: EvidenceRecord[]
}

export interface Inspection {
  id: string
  referenceCode: string
  companyId: string
  templateId: string
  templateVersion: number
  siteId: string
  title: BilingualText
  inspectorPersonId: string
  status: InspectionStatus
  reviewStage?: BilingualText
  reviewNote?: string
  createdAt: string
  updatedAt: string
  submittedAt?: string
  answers: Record<string, InspectionAnswer>
}

export interface Finding {
  id: string
  referenceCode: string
  companyId: string
  inspectionId: string
  questionId: string
  questionLabel: BilingualText
  recordedAnswer: BilingualText
  siteId: string
  title: BilingualText
  description: BilingualText
  priority: PriorityLevel
  status: FindingStatus
  raisedAt: string
  raisedBy: BilingualText
  evidence: EvidenceRecord[]
  linkedActionId?: string
}

export interface ActionComment {
  id: string
  authorName: BilingualText
  authorRole: BilingualText
  body: string
  createdAt: string
  evidence?: EvidenceRecord
}

export interface ActionHistoryEntry {
  id: string
  timestamp: string
  actorName: BilingualText
  eventType:
    | "created"
    | "status_changed"
    | "reassigned"
    | "comment_added"
    | "closure_requested"
    | "closed"
    | "returned"
  summary: BilingualText
  reason?: string
}

export interface CorrectiveAction {
  id: string
  referenceCode: string
  companyId: string
  findingId: string
  inspectionId: string
  siteId: string
  title: BilingualText
  description: BilingualText
  assigneePersonId: string
  priority: PriorityLevel
  status: ActionStatus
  responseDueDate: string
  planDueDate: string
  closureDueDate: string
  revision: number
  createdAt: string
  updatedAt: string
  comments: ActionComment[]
  history: ActionHistoryEntry[]
}

export interface ActivityEvent {
  id: string
  companyId: string
  timestamp: string
  actor: BilingualText
  summary: BilingualText
  category: "structure" | "forms" | "inspection" | "finding" | "action" | "platform"
  href?: string
}
