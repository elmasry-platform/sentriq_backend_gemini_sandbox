"use client"

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import {
  INITIAL_ACTIONS,
  INITIAL_ACTIVITIES,
  INITIAL_COMPANIES,
  INITIAL_COMPANY_FORMS,
  INITIAL_ENGAGEMENTS,
  INITIAL_ENTITLEMENTS,
  INITIAL_FINDINGS,
  INITIAL_INSPECTIONS,
  INITIAL_INVITATIONS,
  INITIAL_OPERATORS,
  INITIAL_ORG_UNITS,
  INITIAL_PEOPLE,
  INITIAL_PERMISSIONS,
  INITIAL_PUBLIC_TEMPLATES,
  INITIAL_SITES,
  PERSONAS,
} from "./seed"
import {
  deriveFindingsFromInspection,
  filterByTenant,
  getPersonaCapabilities,
  validateActionTransition,
  validateEngagement,
  type PersonaCapabilities,
} from "./rules"
import type {
  ActionStatus,
  ActivityEvent,
  BilingualText,
  Company,
  CompanyEntitlement,
  CorrectiveAction,
  Engagement,
  EvidenceRecord,
  Finding,
  FormStatus,
  FormTemplate,
  Inspection,
  InspectionAnswer,
  Language,
  OrgUnit,
  PermissionRule,
  PermissionState,
  Person,
  Persona,
  PersonaId,
  PlatformInvitation,
  PlatformOperator,
  PriorityLevel,
  Site,
} from "./types"

const STORAGE_KEY = "sentriq-ux-prototype-state-v1"
const TODAY = "2026-12-14"

export interface ToastNotice {
  id: string
  tone: "success" | "info" | "warning" | "error"
  message: string
}

interface PersistedData {
  lang: Language
  personaId: PersonaId
  activeCompanyId: string
  simulateNoSites: boolean
  companies: Company[]
  operators: PlatformOperator[]
  invitations: PlatformInvitation[]
  entitlements: CompanyEntitlement[]
  sites: Site[]
  orgUnits: OrgUnit[]
  people: Person[]
  engagements: Engagement[]
  permissions: PermissionRule[]
  publicTemplates: FormTemplate[]
  companyForms: FormTemplate[]
  inspections: Inspection[]
  findings: Finding[]
  actions: CorrectiveAction[]
  activities: ActivityEvent[]
}

function defaultState(): PersistedData {
  return {
    lang: "en",
    personaId: "company_superadmin",
    activeCompanyId: "comp-northstar",
    simulateNoSites: false,
    companies: INITIAL_COMPANIES,
    operators: INITIAL_OPERATORS,
    invitations: INITIAL_INVITATIONS,
    entitlements: INITIAL_ENTITLEMENTS,
    sites: INITIAL_SITES,
    orgUnits: INITIAL_ORG_UNITS,
    people: INITIAL_PEOPLE,
    engagements: INITIAL_ENGAGEMENTS,
    permissions: INITIAL_PERMISSIONS,
    publicTemplates: INITIAL_PUBLIC_TEMPLATES,
    companyForms: INITIAL_COMPANY_FORMS,
    inspections: INITIAL_INSPECTIONS,
    findings: INITIAL_FINDINGS,
    actions: INITIAL_ACTIONS,
    activities: INITIAL_ACTIVITIES,
  }
}

export interface PrototypeContextValue {
  lang: Language
  setLang: (lang: Language) => void
  persona: Persona
  personas: Persona[]
  setPersonaId: (id: PersonaId) => void
  capabilities: PersonaCapabilities
  activeCompany: Company
  availableCompanies: Company[]
  setActiveCompanyId: (id: string) => void
  simulateNoSites: boolean
  setSimulateNoSites: (v: boolean) => void
  todayIso: string

  // Platform-wide data
  companies: Company[]
  operators: PlatformOperator[]
  invitations: PlatformInvitation[]
  allEntitlements: CompanyEntitlement[]

  // Tenant-isolated data for activeCompany
  sites: Site[]
  orgUnits: OrgUnit[]
  people: Person[]
  engagements: Engagement[]
  permissions: PermissionRule[]
  entitlements: CompanyEntitlement[]
  publicTemplates: FormTemplate[]
  companyForms: FormTemplate[]
  inspections: Inspection[]
  findings: Finding[]
  actions: CorrectiveAction[]
  activities: ActivityEvent[]

  // Mutations (all simulated locally)
  addSite: (input: { nameEn: string; nameAr: string; code: string; locationEn: string; locationAr: string; orgUnitIds: string[] }) => Site
  updateSiteLinks: (siteId: string, orgUnitIds: string[]) => void
  addOrgUnit: (input: { nameEn: string; nameAr: string; code: string; descriptionEn: string; siteIds: string[] }) => OrgUnit
  updateOrgUnitLinks: (orgUnitId: string, siteIds: string[]) => void
  addPerson: (input: { displayNameEn: string; displayNameAr: string; email: string; membershipRole: Person["membershipRole"]; jobTitleEn: string; jobTitleAr: string; siteIds: string[] }) => Person
  togglePersonStatus: (personId: string) => void
  addEngagement: (input: Omit<Engagement, "id">) => { ok: true; engagement: Engagement } | { ok: false; errors: string[] }
  updatePermissionState: (ruleId: string, state: PermissionState) => void

  copyPublicTemplate: (templateId: string) => FormTemplate | null
  createBlankForm: (input: { titleEn: string; titleAr: string; category: FormTemplate["category"] }) => FormTemplate
  updateCompanyForm: (form: FormTemplate) => void
  transitionFormStatus: (formId: string, status: FormStatus) => void
  cloneCompanyForm: (formId: string) => FormTemplate | null

  startInspection: (input: { templateId: string; siteId: string; titleEn: string; titleAr: string }) => Inspection
  saveInspectionAnswer: (
    inspectionId: string,
    answer: Partial<InspectionAnswer> & { questionId: string }
  ) => void
  submitInspection: (inspectionId: string) => Finding[]
  reviewInspection: (inspectionId: string, decision: "approved" | "returned", note: string) => void

  createCorrectiveAction: (input: {
    findingId: string
    titleEn: string
    titleAr: string
    descriptionEn: string
    descriptionAr: string
    assigneePersonId: string
    priority: PriorityLevel
    responseDueDate: string
    planDueDate: string
    closureDueDate: string
  }) => CorrectiveAction | null
  transitionActionStatus: (params: {
    actionId: string
    nextStatus: ActionStatus
    expectedRevision: number
    reason?: string
  }) => { ok: boolean; error?: string }
  addActionComment: (actionId: string, body: string, evidence?: EvidenceRecord) => void
  reassignAction: (actionId: string, newPersonId: string) => void

  // Platform mutations
  createCompany: (input: { nameEn: string; nameAr: string; industryEn: string; superadminEmail: string; regionEn: string }) => Company
  toggleCompanyStatus: (companyId: string) => void
  addOperator: (input: { nameEn: string; nameAr: string; email: string }) => boolean
  toggleOperatorStatus: (operatorId: string) => boolean
  createInvitation: (input: { companyId: string; email: string; inviteeName: string; level: PlatformInvitation["level"] }) => void
  revokeInvitation: (invitationId: string) => void
  updateEntitlement: (entitlementId: string, updates: Partial<Pick<CompanyEntitlement, "status" | "durationDays" | "expiresAt" | "reason">>) => void

  // Utility
  resetDemoData: () => void
  toasts: ToastNotice[]
  pushToast: (message: string, tone?: ToastNotice["tone"]) => void
  dismissToast: (id: string) => void
}

const PrototypeContext = createContext<PrototypeContextValue | null>(null)

function nowTimestamp(): string {
  const d = new Date()
  const hh = String(d.getHours()).padStart(2, "0")
  const mm = String(d.getMinutes()).padStart(2, "0")
  return `${TODAY} ${hh}:${mm}`
}

export function PrototypeProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PersistedData>(defaultState)
  const [hydrated, setHydrated] = useState(false)
  const [toasts, setToasts] = useState<ToastNotice[]>([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedData>
        setData((prev) => ({ ...prev, ...parsed }))
      }
    } catch {
      // Ignore storage read issues in restricted environments
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // Ignore storage quota issues
    }
  }, [data, hydrated])

  useEffect(() => {
    const html = document.documentElement
    html.lang = data.lang
    html.dir = data.lang === "ar" ? "rtl" : "ltr"
  }, [data.lang])

  const pushToast = useCallback((message: string, tone: ToastNotice["tone"] = "success") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev.slice(-2), { id, tone, message }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 4500)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const persona = useMemo(
    () => PERSONAS.find((p) => p.id === data.personaId) ?? PERSONAS[2],
    [data.personaId]
  )
  const capabilities = useMemo(() => getPersonaCapabilities(persona.id), [persona.id])

  const availableCompanies = useMemo(() => {
    if (persona.id === "platform_owner" || persona.id === "platform_subowner") {
      return data.companies
    }
    return data.companies.filter((c) => persona.companyIds.includes(c.id))
  }, [data.companies, persona])

  const activeCompany = useMemo(() => {
    return (
      availableCompanies.find((c) => c.id === data.activeCompanyId) ??
      availableCompanies[0] ??
      data.companies[0]
    )
  }, [availableCompanies, data.activeCompanyId, data.companies])

  const activeCompanyId = activeCompany.id

  const setLang = useCallback((lang: Language) => {
    setData((prev) => ({ ...prev, lang }))
  }, [])

  const setPersonaId = useCallback((id: PersonaId) => {
    const nextPersona = PERSONAS.find((p) => p.id === id) ?? PERSONAS[2]
    setData((prev) => {
      const canStay =
        nextPersona.id === "platform_owner" ||
        nextPersona.id === "platform_subowner" ||
        nextPersona.companyIds.includes(prev.activeCompanyId)
      return {
        ...prev,
        personaId: id,
        activeCompanyId: canStay ? prev.activeCompanyId : nextPersona.companyIds[0] ?? prev.activeCompanyId,
      }
    })
  }, [])

  const setActiveCompanyId = useCallback((id: string) => {
    setData((prev) => ({ ...prev, activeCompanyId: id, simulateNoSites: false }))
  }, [])

  const setSimulateNoSites = useCallback((v: boolean) => {
    setData((prev) => ({ ...prev, simulateNoSites: v }))
  }, [])

  const appendActivity = useCallback(
    (
      prev: PersistedData,
      companyId: string,
      summary: BilingualText,
      category: ActivityEvent["category"],
      href?: string
    ): ActivityEvent[] => [
      {
        id: `actv-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        companyId,
        timestamp: nowTimestamp(),
        actor: persona.name,
        summary,
        category,
        href,
      },
      ...prev.activities,
    ],
    [persona.name]
  )

  // Tenant-filtered selectors
  const sites = useMemo(
    () => (data.simulateNoSites ? [] : filterByTenant(data.sites, activeCompanyId)),
    [data.sites, activeCompanyId, data.simulateNoSites]
  )
  const orgUnits = useMemo(() => filterByTenant(data.orgUnits, activeCompanyId), [data.orgUnits, activeCompanyId])
  const people = useMemo(() => filterByTenant(data.people, activeCompanyId), [data.people, activeCompanyId])
  const engagements = useMemo(() => filterByTenant(data.engagements, activeCompanyId), [data.engagements, activeCompanyId])
  const permissions = useMemo(() => filterByTenant(data.permissions, activeCompanyId), [data.permissions, activeCompanyId])
  const entitlements = useMemo(() => filterByTenant(data.entitlements, activeCompanyId), [data.entitlements, activeCompanyId])
  const companyForms = useMemo(() => filterByTenant(data.companyForms, activeCompanyId), [data.companyForms, activeCompanyId])
  const inspections = useMemo(() => filterByTenant(data.inspections, activeCompanyId), [data.inspections, activeCompanyId])
  const findings = useMemo(() => filterByTenant(data.findings, activeCompanyId), [data.findings, activeCompanyId])
  const actions = useMemo(() => filterByTenant(data.actions, activeCompanyId), [data.actions, activeCompanyId])
  const activities = useMemo(() => filterByTenant(data.activities, activeCompanyId), [data.activities, activeCompanyId])

  const addSite: PrototypeContextValue["addSite"] = useCallback(
    (input) => {
      const site: Site = {
        id: `site-${Date.now()}`,
        companyId: activeCompanyId,
        name: { en: input.nameEn.trim(), ar: input.nameAr.trim() || input.nameEn.trim() },
        code: input.code.trim().toUpperCase() || `ST-${Math.floor(10 + Math.random() * 89)}`,
        location: { en: input.locationEn.trim() || "Main Industrial Zone", ar: input.locationAr.trim() || input.locationEn.trim() || "المنطقة الصناعية الرئيسية" },
        status: "active",
        orgUnitIds: input.orgUnitIds,
      }
      setData((prev) => ({
        ...prev,
        simulateNoSites: false,
        sites: [site, ...prev.sites],
        orgUnits: prev.orgUnits.map((ou) =>
          input.orgUnitIds.includes(ou.id)
            ? { ...ou, siteIds: Array.from(new Set([...ou.siteIds, site.id])) }
            : ou
        ),
        activities: appendActivity(
          prev,
          activeCompanyId,
          {
            en: `Added Site "${site.name.en}" (${site.code}) in Operational Structure`,
            ar: `تمت إضافة الموقع "${site.name.ar}" (${site.code}) في الهيكل التشغيلي`,
          },
          "structure",
          "/preview/company/structure/sites"
        ),
      }))
      pushToast(
        data.lang === "ar"
          ? `تمت إضافة الموقع "${site.name.ar}" (بيانات تجريبية)`
          : `Demo action completed: Site "${site.name.en}" added.`
      )
      return site
    },
    [activeCompanyId, appendActivity, data.lang, pushToast]
  )

  const updateSiteLinks: PrototypeContextValue["updateSiteLinks"] = useCallback(
    (siteId, orgUnitIds) => {
      setData((prev) => {
        const target = prev.sites.find((s) => s.id === siteId)
        return {
          ...prev,
          sites: prev.sites.map((s) => (s.id === siteId ? { ...s, orgUnitIds } : s)),
          orgUnits: prev.orgUnits.map((ou) => {
            if (ou.companyId !== activeCompanyId) return ou
            const has = orgUnitIds.includes(ou.id)
            const nextSites = has
              ? Array.from(new Set([...ou.siteIds, siteId]))
              : ou.siteIds.filter((id) => id !== siteId)
            return { ...ou, siteIds: nextSites }
          }),
          activities: target
            ? appendActivity(
                prev,
                activeCompanyId,
                {
                  en: `Updated Organizational Unit links for Site "${target.name.en}"`,
                  ar: `تم تحديث ربط الوحدات التنظيمية للموقع "${target.name.ar}"`,
                },
                "structure",
                "/preview/company/structure/sites"
              )
            : prev.activities,
        }
      })
      pushToast(data.lang === "ar" ? "تم تحديث علاقات الموقع والوحدات التنظيمية (محاكاة)" : "Sample data updated: Site links saved.")
    },
    [activeCompanyId, appendActivity, data.lang, pushToast]
  )

  const addOrgUnit: PrototypeContextValue["addOrgUnit"] = useCallback(
    (input) => {
      const ou: OrgUnit = {
        id: `ou-${Date.now()}`,
        companyId: activeCompanyId,
        name: { en: input.nameEn.trim(), ar: input.nameAr.trim() || input.nameEn.trim() },
        code: input.code.trim().toUpperCase() || `OU-${Math.floor(10 + Math.random() * 89)}`,
        description: {
          en: input.descriptionEn.trim() || "Operational unit linked to company HSE sites.",
          ar: input.descriptionEn.trim() || "وحدة تشغيلية مرتبطة بمواقع الصحة والسلامة.",
        },
        siteIds: input.siteIds,
      }
      setData((prev) => ({
        ...prev,
        orgUnits: [...prev.orgUnits, ou],
        sites: prev.sites.map((s) =>
          input.siteIds.includes(s.id)
            ? { ...s, orgUnitIds: Array.from(new Set([...s.orgUnitIds, ou.id])) }
            : s
        ),
      }))
      pushToast(data.lang === "ar" ? `تمت إضافة الوحدة التنظيمية "${ou.name.ar}" (محاكاة)` : `Demo action completed: Org Unit "${ou.name.en}" added.`)
      return ou
    },
    [activeCompanyId, data.lang, pushToast]
  )

  const updateOrgUnitLinks: PrototypeContextValue["updateOrgUnitLinks"] = useCallback(
    (orgUnitId, siteIds) => {
      setData((prev) => ({
        ...prev,
        orgUnits: prev.orgUnits.map((ou) => (ou.id === orgUnitId ? { ...ou, siteIds } : ou)),
        sites: prev.sites.map((s) => {
          if (s.companyId !== activeCompanyId) return s
          const has = siteIds.includes(s.id)
          const nextUnits = has
            ? Array.from(new Set([...s.orgUnitIds, orgUnitId]))
            : s.orgUnitIds.filter((id) => id !== orgUnitId)
          return { ...s, orgUnitIds: nextUnits }
        }),
      }))
      pushToast(data.lang === "ar" ? "تم تحديث ربط المواقع بالوحدة التنظيمية (محاكاة)" : "Sample data updated: Org Unit site links saved.")
    },
    [activeCompanyId, data.lang, pushToast]
  )

  const addPerson: PrototypeContextValue["addPerson"] = useCallback(
    (input) => {
      const person: Person = {
        id: `person-${Date.now()}`,
        companyId: activeCompanyId,
        displayName: { en: input.displayNameEn.trim(), ar: input.displayNameAr.trim() || input.displayNameEn.trim() },
        email: input.email.trim(),
        membershipRole: input.membershipRole,
        jobTitle: { en: input.jobTitleEn.trim() || "Team Member", ar: input.jobTitleAr.trim() || input.jobTitleEn.trim() || "عضو فريق" },
        status: "active",
        siteIds: input.siteIds,
      }
      setData((prev) => ({ ...prev, people: [...prev.people, person] }))
      pushToast(data.lang === "ar" ? `تمت إضافة "${person.displayName.ar}" (محاكاة)` : `Demo action completed: Person "${person.displayName.en}" added.`)
      return person
    },
    [activeCompanyId, data.lang, pushToast]
  )

  const togglePersonStatus: PrototypeContextValue["togglePersonStatus"] = useCallback(
    (personId) => {
      if (!capabilities.canManagePeopleLifecycle) {
        pushToast(
          data.lang === "ar"
            ? "غير مصرح: لا يملك دورك صلاحية تفعيل أو تعليق المستخدمين."
            : "Restricted: Your role cannot activate or suspend company users.",
          "warning"
        )
        return
      }
      setData((prev) => ({
        ...prev,
        people: prev.people.map((p) =>
          p.id === personId ? { ...p, status: p.status === "active" ? "suspended" : "active" } : p
        ),
      }))
      pushToast(data.lang === "ar" ? "تم تحديث حالة العضوية (محاكاة)" : "Sample data updated: Membership status changed.")
    },
    [capabilities.canManagePeopleLifecycle, data.lang, pushToast]
  )

  const addEngagement: PrototypeContextValue["addEngagement"] = useCallback(
    (input) => {
      const existing = data.engagements.filter((e) => e.companyId === activeCompanyId)
      const errors = validateEngagement(input, existing)
      if (errors.length > 0) {
        return { ok: false, errors: errors.map((e) => e.code) }
      }
      const engagement: Engagement = { ...input, id: `eng-${Date.now()}` }
      setData((prev) => ({
        ...prev,
        engagements: [engagement, ...prev.engagements],
      }))
      pushToast(data.lang === "ar" ? "تمت إضافة الارتباط الوظيفي (محاكاة)" : "Demo action completed: Engagement added.")
      return { ok: true, engagement }
    },
    [activeCompanyId, data.engagements, data.lang, pushToast]
  )

  const updatePermissionState: PrototypeContextValue["updatePermissionState"] = useCallback(
    (ruleId, state) => {
      setData((prev) => ({
        ...prev,
        permissions: prev.permissions.map((r) => (r.id === ruleId ? { ...r, state } : r)),
      }))
      pushToast(data.lang === "ar" ? "تم تحديث قرار الصلاحية في النموذج" : "Sample data updated: Access decision changed.")
    },
    [data.lang, pushToast]
  )

  const copyPublicTemplate: PrototypeContextValue["copyPublicTemplate"] = useCallback(
    (templateId) => {
      const source = data.publicTemplates.find((tpl) => tpl.id === templateId)
      if (!source) return null
      const cloned: FormTemplate = {
        ...source,
        id: `form-copy-${Date.now()}`,
        source: "company",
        companyId: activeCompanyId,
        sourceTemplateId: source.id,
        title: {
          en: `${activeCompany.name.en.split(" ")[0]} — ${source.title.en}`,
          ar: `${activeCompany.name.ar.split(" ")[0]} — ${source.title.ar}`,
        },
        version: 1,
        status: "draft",
        updatedAt: TODAY,
        sections: source.sections.map((s) => ({
          ...s,
          id: `${s.id}-copy-${Date.now().toString().slice(-3)}`,
          questions: s.questions.map((q) => ({ ...q })),
        })),
      }
      setData((prev) => ({
        ...prev,
        companyForms: [cloned, ...prev.companyForms],
        activities: appendActivity(
          prev,
          activeCompanyId,
          {
            en: `Copied "${source.title.en}" from Forms Library into Company Forms`,
            ar: `تم نسخ "${source.title.ar}" من مكتبة النماذج إلى نماذج الشركة`,
          },
          "forms",
          `/preview/hse/forms/${cloned.id}/builder`
        ),
      }))
      pushToast(
        data.lang === "ar"
          ? `تم نسخ النموذج إلى مكتبة الشركة دون تعديل الأصل (محاكاة)`
          : `Demo action completed: Copied "${source.title.en}" into Company Forms.`
      )
      return cloned
    },
    [activeCompany.name.ar, activeCompany.name.en, activeCompanyId, appendActivity, data.lang, data.publicTemplates, pushToast]
  )

  const createBlankForm: PrototypeContextValue["createBlankForm"] = useCallback(
    (input) => {
      const form: FormTemplate = {
        id: `form-custom-${Date.now()}`,
        source: "company",
        companyId: activeCompanyId,
        category: input.category,
        title: { en: input.titleEn.trim(), ar: input.titleAr.trim() || input.titleEn.trim() },
        purpose: { en: "Custom company HSE inspection template.", ar: "نموذج تفتيش سلامة مخصص للشركة." },
        typicalUsers: { en: "HSE Inspectors & Supervisors", ar: "مفتشو ومشرفو السلامة" },
        languages: ["en", "ar"],
        version: 1,
        status: "draft",
        reviewRequired: true,
        reviewStages: ["HSE Review"],
        updatedAt: TODAY,
        sections: [
          {
            id: `sec-${Date.now()}`,
            title: { en: "General Safety Checks", ar: "فحوصات السلامة العامة" },
            questions: [
              {
                id: `q-${Date.now()}-1`,
                type: "yes_no",
                label: { en: "Is the work area clean, lit, and free of immediate hazards?", ar: "هل منطقة العمل نظيفة ومضاءة وخالية من المخاطر المباشرة؟" },
                required: true,
                triggersFindingWhen: "no",
                findingPriority: "medium",
              },
            ],
          },
        ],
      }
      setData((prev) => ({ ...prev, companyForms: [form, ...prev.companyForms] }))
      pushToast(data.lang === "ar" ? "تم إنشاء نموذج جديد كمسودة (محاكاة)" : "Demo action completed: Blank draft form created.")
      return form
    },
    [activeCompanyId, data.lang, pushToast]
  )

  const updateCompanyForm: PrototypeContextValue["updateCompanyForm"] = useCallback(
    (form) => {
      setData((prev) => ({
        ...prev,
        companyForms: prev.companyForms.map((f) => (f.id === form.id ? { ...form, updatedAt: TODAY } : f)),
      }))
      pushToast(data.lang === "ar" ? "تم حفظ مسودة النموذج (محاكاة)" : "Sample data updated: Draft saved.")
    },
    [data.lang, pushToast]
  )

  const transitionFormStatus: PrototypeContextValue["transitionFormStatus"] = useCallback(
    (formId, status) => {
      setData((prev) => {
        const target = prev.companyForms.find((f) => f.id === formId)
        return {
          ...prev,
          companyForms: prev.companyForms.map((f) => (f.id === formId ? { ...f, status, updatedAt: TODAY } : f)),
          activities: target
            ? appendActivity(
                prev,
                activeCompanyId,
                {
                  en: `Updated form "${target.title.en}" status to ${status.replace("_", " ")}`,
                  ar: `تم تحديث حالة النموذج "${target.title.ar}" إلى ${status}`,
                },
                "forms",
                `/preview/hse/forms/${formId}/builder`
              )
            : prev.activities,
        }
      })
      pushToast(data.lang === "ar" ? "تم تحديث حالة النموذج بنجاح (محاكاة)" : `Demo action completed: Form status set to ${status.replace("_", " ")}.`)
    },
    [activeCompanyId, appendActivity, data.lang, pushToast]
  )

  const cloneCompanyForm: PrototypeContextValue["cloneCompanyForm"] = useCallback(
    (formId) => {
      const target = data.companyForms.find((f) => f.id === formId)
      if (!target) return null
      const clone: FormTemplate = {
        ...target,
        id: `form-clone-${Date.now()}`,
        version: target.version + 1,
        status: "draft",
        updatedAt: TODAY,
      }
      setData((prev) => ({ ...prev, companyForms: [clone, ...prev.companyForms] }))
      pushToast(data.lang === "ar" ? "تم استنساخ إصدار مسودة جديد (محاكاة)" : `Demo action completed: Cloned as v${clone.version} draft.`)
      return clone
    },
    [data.companyForms, data.lang, pushToast]
  )

  const startInspection: PrototypeContextValue["startInspection"] = useCallback(
    (input) => {
      const tpl = data.companyForms.find((f) => f.id === input.templateId)
      const seq = data.inspections.filter((i) => i.companyId === activeCompanyId).length + 14
      const inspection: Inspection = {
        id: `insp-${Date.now()}`,
        referenceCode: `INS-2026-${String(seq).padStart(3, "0")}`,
        companyId: activeCompanyId,
        templateId: input.templateId,
        templateVersion: tpl?.version ?? 1,
        siteId: input.siteId,
        title: {
          en: input.titleEn.trim() || tpl?.title.en || "Site Inspection",
          ar: input.titleAr.trim() || tpl?.title.ar || "تفتيش موقع",
        },
        inspectorPersonId: persona.personId ?? "person-nour",
        status: "in_progress",
        createdAt: TODAY,
        updatedAt: TODAY,
        answers: {},
      }
      setData((prev) => ({
        ...prev,
        inspections: [inspection, ...prev.inspections],
        activities: appendActivity(
          prev,
          activeCompanyId,
          {
            en: `Started inspection ${inspection.referenceCode}: ${inspection.title.en}`,
            ar: `بدء التفتيش ${inspection.referenceCode}: ${inspection.title.ar}`,
          },
          "inspection",
          `/preview/hse/inspections/${inspection.id}`
        ),
      }))
      pushToast(data.lang === "ar" ? `تم بدء التفتيش ${inspection.referenceCode} (محاكاة)` : `Demo action completed: Inspection ${inspection.referenceCode} started.`)
      return inspection
    },
    [activeCompanyId, appendActivity, data.companyForms, data.inspections, data.lang, persona.personId, pushToast]
  )

  const saveInspectionAnswer: PrototypeContextValue["saveInspectionAnswer"] = useCallback(
    (inspectionId, answer) => {
      setData((prev) => ({
        ...prev,
        inspections: prev.inspections.map((insp) => {
          if (insp.id !== inspectionId) return insp
          const existing = insp.answers[answer.questionId] ?? {
            questionId: answer.questionId,
            value: null,
            flaggedAsFinding: false,
          }
          return {
            ...insp,
            updatedAt: TODAY,
            answers: {
              ...insp.answers,
              [answer.questionId]: { ...existing, ...answer },
            },
          }
        }),
      }))
    },
    []
  )

  const submitInspection: PrototypeContextValue["submitInspection"] = useCallback(
    (inspectionId) => {
      const target = data.inspections.find((i) => i.id === inspectionId)
      if (!target) return []
      const tpl =
        data.companyForms.find((f) => f.id === target.templateId) ??
        data.publicTemplates.find((f) => f.id === target.templateId)
      if (!tpl) return []

      const existingCount = data.findings.filter((f) => f.companyId === activeCompanyId).length
      const derived = deriveFindingsFromInspection(tpl, target, persona.name, existingCount, TODAY)

      setData((prev) => {
        const existingIds = new Set(prev.findings.map((f) => f.id))
        const newFindings = derived.filter((f) => !existingIds.has(f.id))
        return {
          ...prev,
          inspections: prev.inspections.map((insp) =>
            insp.id === inspectionId
              ? {
                  ...insp,
                  status: "submitted",
                  submittedAt: TODAY,
                  updatedAt: TODAY,
                  reviewStage: { en: "Awaiting HSE Review", ar: "بانتظار مراجعة HSE" },
                }
              : insp
          ),
          findings: [...newFindings, ...prev.findings],
          activities: appendActivity(
            prev,
            activeCompanyId,
            {
              en: `Submitted ${target.referenceCode} (${newFindings.length} derived finding${newFindings.length === 1 ? "" : "s"})`,
              ar: `تم إرسال التفتيش ${target.referenceCode} (نتج عنه ${newFindings.length} ملاحظة)`,
            },
            newFindings.length > 0 ? "finding" : "inspection",
            newFindings[0] ? `/preview/hse/findings/${newFindings[0].id}` : `/preview/hse/inspections/${inspectionId}`
          ),
        }
      })

      pushToast(
        data.lang === "ar"
          ? `تم إرسال التفتيش واستخراج ${derived.length} ملاحظة تلقائياً (محاكاة)`
          : `Demo action completed: Inspection submitted (${derived.length} derived finding${derived.length === 1 ? "" : "s"}).`
      )
      return derived
    },
    [activeCompanyId, appendActivity, data.companyForms, data.findings, data.inspections, data.lang, data.publicTemplates, persona.name, pushToast]
  )

  const reviewInspection: PrototypeContextValue["reviewInspection"] = useCallback(
    (inspectionId, decision, note) => {
      setData((prev) => {
        const target = prev.inspections.find((i) => i.id === inspectionId)
        return {
          ...prev,
          inspections: prev.inspections.map((i) =>
            i.id === inspectionId
              ? {
                  ...i,
                  status: decision,
                  reviewNote: note.trim(),
                  reviewStage:
                    decision === "approved"
                      ? { en: "HSE Reviewer Approved", ar: "معتمد من مراجع HSE" }
                      : { en: "Returned to Inspector", ar: "مُعاد إلى المفتش" },
                  updatedAt: TODAY,
                }
              : i
          ),
          activities: target
            ? appendActivity(
                prev,
                activeCompanyId,
                {
                  en: `${decision === "approved" ? "Approved" : "Returned"} inspection ${target.referenceCode}`,
                  ar: `${decision === "approved" ? "اعتماد" : "إعادة"} التفتيش ${target.referenceCode}`,
                },
                "inspection",
                `/preview/hse/inspections/${inspectionId}`
              )
            : prev.activities,
        }
      })
      pushToast(
        data.lang === "ar"
          ? decision === "approved"
            ? "تم اعتماد التفتيش (محاكاة)"
            : "تمت إعادة التفتيش للمفتش (محاكاة)"
          : `Demo action completed: Inspection ${decision}.`
      )
    },
    [activeCompanyId, appendActivity, data.lang, pushToast]
  )

  const createCorrectiveAction: PrototypeContextValue["createCorrectiveAction"] = useCallback(
    (input) => {
      const finding = data.findings.find((f) => f.id === input.findingId)
      if (!finding) return null
      const seq = data.actions.filter((a) => a.companyId === activeCompanyId).length + 1
      const assignee = data.people.find((p) => p.id === input.assigneePersonId)
      const action: CorrectiveAction = {
        id: `act-${Date.now()}`,
        referenceCode: `ACT-${String(seq).padStart(3, "0")}`,
        companyId: activeCompanyId,
        findingId: finding.id,
        inspectionId: finding.inspectionId,
        siteId: finding.siteId,
        title: { en: input.titleEn.trim(), ar: input.titleAr.trim() || input.titleEn.trim() },
        description: { en: input.descriptionEn.trim(), ar: input.descriptionAr.trim() || input.descriptionEn.trim() },
        assigneePersonId: input.assigneePersonId,
        priority: input.priority,
        status: "open",
        responseDueDate: input.responseDueDate,
        planDueDate: input.planDueDate,
        closureDueDate: input.closureDueDate,
        revision: 1,
        createdAt: TODAY,
        updatedAt: TODAY,
        comments: [],
        history: [
          {
            id: `hist-${Date.now()}`,
            timestamp: nowTimestamp(),
            actorName: persona.name,
            eventType: "created",
            summary: {
              en: `Created from ${finding.referenceCode} and assigned to ${assignee?.displayName.en ?? "Owner"}.`,
              ar: `تم الإنشاء من ${finding.referenceCode} وإسناده إلى ${assignee?.displayName.ar ?? "المكلّف"}.`,
            },
          },
        ],
      }
      setData((prev) => ({
        ...prev,
        actions: [action, ...prev.actions],
        findings: prev.findings.map((f) =>
          f.id === finding.id ? { ...f, status: "action_assigned", linkedActionId: action.id } : f
        ),
        activities: appendActivity(
          prev,
          activeCompanyId,
          {
            en: `Created ${action.referenceCode} from ${finding.referenceCode} for ${assignee?.displayName.en ?? "assignee"}`,
            ar: `تم إنشاء الإجراء ${action.referenceCode} من ${finding.referenceCode} وإسناده إلى ${assignee?.displayName.ar ?? "المكلّف"}`,
          },
          "action",
          `/preview/hse/actions/${action.id}`
        ),
      }))
      pushToast(
        data.lang === "ar"
          ? `تم إنشاء الإجراء التصحيحي ${action.referenceCode} (محاكاة)`
          : `Demo action completed: Corrective Action ${action.referenceCode} created.`
      )
      return action
    },
    [activeCompanyId, appendActivity, data.actions, data.findings, data.lang, data.people, persona.name, pushToast]
  )

  const transitionActionStatus: PrototypeContextValue["transitionActionStatus"] = useCallback(
    ({ actionId, nextStatus, expectedRevision, reason }) => {
      const target = data.actions.find((a) => a.id === actionId)
      if (!target) return { ok: false, error: "not_found" }

      const check = validateActionTransition({
        action: target,
        nextStatus,
        persona: persona.id,
        actorPersonId: persona.personId,
        expectedRevision,
        reason,
      })

      if (!check.allowed) {
        return { ok: false, error: check.reason }
      }

      const eventType =
        nextStatus === "closure_requested"
          ? "closure_requested"
          : nextStatus === "closed"
            ? "closed"
            : target.status === "closure_requested" && nextStatus === "in_progress"
              ? "returned"
              : "status_changed"

      const summaryMap: Record<typeof eventType, BilingualText> = {
        status_changed: {
          en: `Status moved to In Progress by ${persona.name.en}.`,
          ar: `تم نقل الحالة إلى قيد التنفيذ بواسطة ${persona.name.ar}.`,
        },
        closure_requested: {
          en: `Closure requested by ${persona.name.en} — awaiting reviewer verification.`,
          ar: `تم طلب الإغلاق بواسطة ${persona.name.ar} — بانتظار تحقق المراجع.`,
        },
        closed: {
          en: `Closure verified and action Closed by ${persona.name.en}.`,
          ar: `تم التحقق وإغلاق الإجراء نهائياً بواسطة ${persona.name.ar}.`,
        },
        returned: {
          en: `Returned to assignee for rework by ${persona.name.en}.`,
          ar: `تمت إعادة الإجراء للمكلّف للاستكمال بواسطة ${persona.name.ar}.`,
        },
      }

      setData((prev) => ({
        ...prev,
        actions: prev.actions.map((a) =>
          a.id === actionId
            ? {
                ...a,
                status: nextStatus,
                revision: a.revision + 1,
                updatedAt: TODAY,
                history: [
                  ...a.history,
                  {
                    id: `hist-${Date.now()}`,
                    timestamp: nowTimestamp(),
                    actorName: persona.name,
                    eventType,
                    summary: summaryMap[eventType],
                    reason: reason?.trim() || undefined,
                  },
                ],
              }
            : a
        ),
        findings: prev.findings.map((f) => {
          if (f.id !== target.findingId) return f
          const nextFindingStatus =
            nextStatus === "closed"
              ? "resolved"
              : nextStatus === "in_progress" || nextStatus === "closure_requested"
                ? "in_progress"
                : f.status
          return { ...f, status: nextFindingStatus }
        }),
        activities: appendActivity(
          prev,
          activeCompanyId,
          {
            en: `${target.referenceCode}: ${summaryMap[eventType].en}`,
            ar: `${target.referenceCode}: ${summaryMap[eventType].ar}`,
          },
          "action",
          `/preview/hse/actions/${actionId}`
        ),
      }))
      pushToast(data.lang === "ar" ? "تم تحديث حالة الإجراء وسجل التدقيق (محاكاة)" : "Demo action completed: Status and audit history updated.")
      return { ok: true }
    },
    [activeCompanyId, appendActivity, data.actions, data.lang, persona.id, persona.name, persona.personId, pushToast]
  )

  const addActionComment: PrototypeContextValue["addActionComment"] = useCallback(
    (actionId, body, evidence) => {
      if (!body.trim()) return
      setData((prev) => ({
        ...prev,
        actions: prev.actions.map((a) =>
          a.id === actionId
            ? {
                ...a,
                updatedAt: TODAY,
                comments: [
                  ...a.comments,
                  {
                    id: `cmt-${Date.now()}`,
                    authorName: persona.name,
                    authorRole: persona.roleLabel,
                    body: body.trim(),
                    createdAt: nowTimestamp(),
                    evidence,
                  },
                ],
                history: [
                  ...a.history,
                  {
                    id: `hist-${Date.now()}`,
                    timestamp: nowTimestamp(),
                    actorName: persona.name,
                    eventType: "comment_added",
                    summary: {
                      en: `Posted work update: "${body.trim().slice(0, 72)}"`,
                      ar: `أضاف تحديث عمل: "${body.trim().slice(0, 72)}"`,
                    },
                  },
                ],
              }
            : a
        ),
      }))
      pushToast(data.lang === "ar" ? "تمت إضافة تحديث العمل (محاكاة)" : "Sample data updated: Work update posted.")
    },
    [data.lang, persona.name, persona.roleLabel, pushToast]
  )

  const reassignAction: PrototypeContextValue["reassignAction"] = useCallback(
    (actionId, newPersonId) => {
      const nextOwner = data.people.find((p) => p.id === newPersonId)
      if (!nextOwner) return
      setData((prev) => ({
        ...prev,
        actions: prev.actions.map((a) =>
          a.id === actionId
            ? {
                ...a,
                assigneePersonId: newPersonId,
                revision: a.revision + 1,
                updatedAt: TODAY,
                history: [
                  ...a.history,
                  {
                    id: `hist-${Date.now()}`,
                    timestamp: nowTimestamp(),
                    actorName: persona.name,
                    eventType: "reassigned",
                    summary: {
                      en: `Reassigned owner to ${nextOwner.displayName.en}.`,
                      ar: `تمت إعادة إسناد الإجراء إلى ${nextOwner.displayName.ar}.`,
                    },
                  },
                ],
              }
            : a
        ),
      }))
      pushToast(data.lang === "ar" ? `تمت إعادة الإسناد إلى ${nextOwner.displayName.ar}` : `Sample data updated: Reassigned to ${nextOwner.displayName.en}.`)
    },
    [data.lang, data.people, persona.name, pushToast]
  )

  // Platform operations
  const createCompany: PrototypeContextValue["createCompany"] = useCallback(
    (input) => {
      const company: Company = {
        id: `comp-${Date.now()}`,
        code: `CMP-${Math.floor(10 + Math.random() * 89)}`,
        name: { en: input.nameEn.trim(), ar: input.nameAr.trim() || input.nameEn.trim() },
        industry: { en: input.industryEn.trim() || "Industrial Operations", ar: input.industryEn.trim() || "العمليات الصناعية" },
        status: "active",
        createdAt: TODAY,
        superadminEmail: input.superadminEmail.trim(),
        region: { en: input.regionEn.trim() || "Riyadh", ar: input.regionEn.trim() || "الرياض" },
      }
      setData((prev) => ({
        ...prev,
        companies: [company, ...prev.companies],
        entitlements: [
          ...prev.entitlements,
          {
            id: `ent-${Date.now()}`,
            companyId: company.id,
            moduleKey: "hse",
            moduleName: { en: "HSE Operations Core", ar: "وحدة عمليات الصحة والسلامة" },
            status: "active",
            durationDays: 365,
            startsAt: TODAY,
            expiresAt: "2027-12-14",
            reason: "Initial onboarding grant (configurable duration)",
            kind: "company_subscription",
          },
        ],
        invitations: [
          {
            id: `inv-${Date.now()}`,
            companyId: company.id,
            email: input.superadminEmail.trim(),
            inviteeName: "Initial Superadmin",
            level: "company_superadmin",
            status: "pending",
            createdAt: TODAY,
            expiresAt: "2026-12-28",
          },
          ...prev.invitations,
        ],
      }))
      pushToast(data.lang === "ar" ? `تم إنشاء الشركة "${company.name.ar}" وإرسال دعوة المدير الأعلى (محاكاة)` : `Demo action completed: Company "${company.name.en}" created.`)
      return company
    },
    [data.lang, pushToast]
  )

  const toggleCompanyStatus: PrototypeContextValue["toggleCompanyStatus"] = useCallback(
    (companyId) => {
      setData((prev) => ({
        ...prev,
        companies: prev.companies.map((c) =>
          c.id === companyId ? { ...c, status: c.status === "active" ? "suspended" : "active" } : c
        ),
      }))
      pushToast(data.lang === "ar" ? "تم تحديث حالة الشركة (محاكاة)" : "Sample data updated: Company status changed.")
    },
    [data.lang, pushToast]
  )

  const addOperator: PrototypeContextValue["addOperator"] = useCallback(
    (input) => {
      if (!capabilities.canManagePlatformOperators) return false
      const op: PlatformOperator = {
        id: `op-${Date.now()}`,
        name: { en: input.nameEn.trim(), ar: input.nameAr.trim() || input.nameEn.trim() },
        email: input.email.trim(),
        role: "subowner",
        status: "active",
        mfaVerified: false,
        addedAt: TODAY,
      }
      setData((prev) => ({ ...prev, operators: [...prev.operators, op] }))
      pushToast(data.lang === "ar" ? "تمت إضافة مالك فرعي جديد (محاكاة)" : "Demo action completed: Platform Subowner added.")
      return true
    },
    [capabilities.canManagePlatformOperators, data.lang, pushToast]
  )

  const toggleOperatorStatus: PrototypeContextValue["toggleOperatorStatus"] = useCallback(
    (operatorId) => {
      if (!capabilities.canManagePlatformOperators) return false
      setData((prev) => ({
        ...prev,
        operators: prev.operators.map((op) =>
          op.id === operatorId && op.role !== "owner"
            ? { ...op, status: op.status === "active" ? "inactive" : "active" }
            : op
        ),
      }))
      pushToast(data.lang === "ar" ? "تم تحديث حالة مشغّل المنصة (محاكاة)" : "Sample data updated: Operator status updated.")
      return true
    },
    [capabilities.canManagePlatformOperators, data.lang, pushToast]
  )

  const createInvitation: PrototypeContextValue["createInvitation"] = useCallback(
    (input) => {
      const inv: PlatformInvitation = {
        id: `inv-${Date.now()}`,
        companyId: input.companyId,
        email: input.email.trim(),
        inviteeName: input.inviteeName.trim(),
        level: input.level,
        status: "pending",
        createdAt: TODAY,
        expiresAt: "2026-12-28",
      }
      setData((prev) => ({ ...prev, invitations: [inv, ...prev.invitations] }))
      pushToast(data.lang === "ar" ? "تم إنشاء الدعوة (محاكاة)" : "Demo action completed: Invitation issued.")
    },
    [data.lang, pushToast]
  )

  const revokeInvitation: PrototypeContextValue["revokeInvitation"] = useCallback(
    (invitationId) => {
      setData((prev) => ({
        ...prev,
        invitations: prev.invitations.map((i) => (i.id === invitationId ? { ...i, status: "revoked" } : i)),
      }))
      pushToast(data.lang === "ar" ? "تم إلغاء الدعوة (محاكاة)" : "Sample data updated: Invitation revoked.")
    },
    [data.lang, pushToast]
  )

  const updateEntitlement: PrototypeContextValue["updateEntitlement"] = useCallback(
    (entitlementId, updates) => {
      setData((prev) => ({
        ...prev,
        entitlements: prev.entitlements.map((e) => (e.id === entitlementId ? { ...e, ...updates } : e)),
      }))
      pushToast(data.lang === "ar" ? "تم تحديث اشتراك الوحدة (محاكاة)" : "Sample data updated: Module entitlement saved.")
    },
    [data.lang, pushToast]
  )

  const resetDemoData = useCallback(() => {
    const fresh = defaultState()
    setData((prev) => ({ ...fresh, lang: prev.lang }))
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    pushToast(data.lang === "ar" ? "تمت إعادة ضبط جميع البيانات التجريبية" : "All sample prototype data reset to defaults.", "info")
  }, [data.lang, pushToast])

  const value: PrototypeContextValue = {
    lang: data.lang,
    setLang,
    persona,
    personas: PERSONAS,
    setPersonaId,
    capabilities,
    activeCompany,
    availableCompanies,
    setActiveCompanyId,
    simulateNoSites: data.simulateNoSites,
    setSimulateNoSites,
    todayIso: TODAY,
    companies: data.companies,
    operators: data.operators,
    invitations: data.invitations,
    allEntitlements: data.entitlements,
    sites,
    orgUnits,
    people,
    engagements,
    permissions,
    entitlements,
    publicTemplates: data.publicTemplates,
    companyForms,
    inspections,
    findings,
    actions,
    activities,
    addSite,
    updateSiteLinks,
    addOrgUnit,
    updateOrgUnitLinks,
    addPerson,
    togglePersonStatus,
    addEngagement,
    updatePermissionState,
    copyPublicTemplate,
    createBlankForm,
    updateCompanyForm,
    transitionFormStatus,
    cloneCompanyForm,
    startInspection,
    saveInspectionAnswer,
    submitInspection,
    reviewInspection,
    createCorrectiveAction,
    transitionActionStatus,
    addActionComment,
    reassignAction,
    createCompany,
    toggleCompanyStatus,
    addOperator,
    toggleOperatorStatus,
    createInvitation,
    revokeInvitation,
    updateEntitlement,
    resetDemoData,
    toasts,
    pushToast,
    dismissToast,
  }

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>
}

export function usePrototype(): PrototypeContextValue {
  const ctx = useContext(PrototypeContext)
  if (!ctx) throw new Error("usePrototype must be used within PrototypeProvider")
  return ctx
}
