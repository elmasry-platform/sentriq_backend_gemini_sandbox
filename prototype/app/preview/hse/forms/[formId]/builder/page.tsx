"use client"

import React, { use, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  ChevronDown,
  ChevronUp,
  Copy,
  GitBranch,
  Play,
  Plus,
  Search,
  Trash2,
} from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import { DirectionalArrow } from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { FormQuestion, FormTemplate, PriorityLevel, QuestionType } from "@/lib/types"
import { formatEnumLabel } from "@/lib/elite-format"

export default function FormBuilderPage({
  params,
}: {
  params: Promise<{ formId: string }>
}) {
  const { formId } = use(params)
  const router = useRouter()
  const {
    lang,
    capabilities,
    companyForms,
    updateCompanyForm,
    transitionFormStatus,
    cloneCompanyForm,
  } = usePrototype()

  const stored = companyForms.find((f) => f.id === formId)
  const [draft, setDraft] = useState<FormTemplate | null>(stored ?? null)
  const [dirty, setDirty] = useState(false)
  const [mode, setMode] = useState<"canvas" | "settings" | "preview">("canvas")
  const [rightPane, setRightPane] = useState<"device" | "inspector">("device")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRef, setSelectedRef] = useState<{ sectionId: string; questionId?: string } | null>(null)
  const [validationErr, setValidationErr] = useState("")

  useEffect(() => {
    if (stored && (!draft || draft.id !== stored.id)) {
      setDraft(stored)
      setDirty(false)
    }
  }, [stored, draft])

  useEffect(() => {
    if (draft && !selectedRef && draft.sections.length > 0) {
      const firstSec = draft.sections[0]
      const triggerQ =
        draft.sections.flatMap((s) => s.questions.map((q) => ({ sectionId: s.id, q }))).find((x) => x.q.triggersFindingWhen) ??
        (firstSec.questions[0] ? { sectionId: firstSec.id, q: firstSec.questions[0] } : null)
      if (triggerQ) {
        setSelectedRef({ sectionId: triggerQ.sectionId, questionId: triggerQ.q.id })
      } else {
        setSelectedRef({ sectionId: firstSec.id })
      }
    }
  }, [draft, selectedRef])

  const allQuestionsCount = useMemo(
    () => (draft ? draft.sections.reduce((acc, s) => acc + s.questions.length, 0) : 0),
    [draft]
  )
  const logicRulesCount = useMemo(
    () => (draft ? draft.sections.reduce((acc, s) => acc + s.questions.filter((q) => Boolean(q.triggersFindingWhen)).length, 0) : 0),
    [draft]
  )
  const criticalCount = useMemo(
    () =>
      draft
        ? draft.sections.reduce(
            (acc, s) => acc + s.questions.filter((q) => q.findingPriority === "critical" || q.findingPriority === "high").length,
            0
          )
        : 0,
    [draft]
  )

  if (!draft) {
    return (
      <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navMyForms"), href: "/preview/hse/forms" }]}>
        <p className="text-[14px] text-[#4B5563]">{t(lang, "noResults")}</p>
      </PrototypeShell>
    )
  }

  const readOnly = !capabilities.canEditForms || draft.status === "retired"

  const activeSection =
    draft.sections.find((s) => s.id === selectedRef?.sectionId) ?? draft.sections[0] ?? null
  const activeQuestion =
    activeSection?.questions.find((q) => q.id === selectedRef?.questionId) ??
    activeSection?.questions[0] ??
    null

  const mutate = (updater: (f: FormTemplate) => FormTemplate) => {
    setDraft((prev) => (prev ? updater(prev) : prev))
    setDirty(true)
    setValidationErr("")
  }

  const handleSave = () => {
    if (!draft.title.en.trim()) {
      setValidationErr(lang === "ar" ? "عنوان النموذج بالإنجليزية مطلوب." : "English form title is required.")
      return
    }
    updateCompanyForm(draft)
    setDirty(false)
  }

  const handleStatusChange = (nextStatus: FormTemplate["status"]) => {
    if (dirty) updateCompanyForm(draft)
    transitionFormStatus(draft.id, nextStatus)
    setDraft((prev) => (prev ? { ...prev, status: nextStatus } : prev))
    setDirty(false)
  }

  const addSection = () => {
    const newId = `sec-${Date.now()}`
    mutate((f) => ({
      ...f,
      sections: [
        ...f.sections,
        {
          id: newId,
          title: {
            en: `Section ${f.sections.length + 1}`,
            ar: `القسم ${f.sections.length + 1}`,
          },
          questions: [],
        },
      ],
    }))
    setSelectedRef({ sectionId: newId })
  }

  const addQuestion = (sectionId: string) => {
    const qId = `q-${Date.now()}`
    const newQ: FormQuestion = {
      id: qId,
      type: "yes_no",
      label: { en: "Guards and interlocks verified on all drives", ar: "التحقق من الواقيات وأقفال الأمان على المحركات" },
      required: true,
      triggersFindingWhen: "no",
      findingPriority: "critical",
    }
    mutate((f) => ({
      ...f,
      sections: f.sections.map((s) => (s.id === sectionId ? { ...s, questions: [...s.questions, newQ] } : s)),
    }))
    setSelectedRef({ sectionId, questionId: qId })
    setRightPane("inspector")
  }

  const updateQuestion = (sectionId: string, qId: string, patch: Partial<FormQuestion>) => {
    mutate((f) => ({
      ...f,
      sections: f.sections.map((s) =>
        s.id === sectionId
          ? { ...s, questions: s.questions.map((q) => (q.id === qId ? { ...q, ...patch } : q)) }
          : s
      ),
    }))
  }

  const duplicateQuestion = (sectionId: string, q: FormQuestion) => {
    const copyId = `q-copy-${Date.now()}`
    mutate((f) => ({
      ...f,
      sections: f.sections.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              questions: s.questions.flatMap((item) =>
                item.id === q.id ? [item, { ...item, id: copyId }] : [item]
              ),
            }
          : s
      ),
    }))
    setSelectedRef({ sectionId, questionId: copyId })
  }

  const moveQuestion = (sectionId: string, qId: string, delta: number) => {
    mutate((f) => ({
      ...f,
      sections: f.sections.map((s) => {
        if (s.id !== sectionId) return s
        const idx = s.questions.findIndex((q) => q.id === qId)
        const target = idx + delta
        if (idx < 0 || target < 0 || target >= s.questions.length) return s
        const next = [...s.questions]
        const [moved] = next.splice(idx, 1)
        next.splice(target, 0, moved)
        return { ...s, questions: next }
      }),
    }))
  }

  const removeQuestion = (sectionId: string, qId: string) => {
    mutate((f) => ({
      ...f,
      sections: f.sections.map((s) =>
        s.id === sectionId ? { ...s, questions: s.questions.filter((q) => q.id !== qId) } : s
      ),
    }))
  }

  const studioBar = (
    <div className="border-b border-[#DDD7CA] bg-[#FAF8F4] px-4 py-2.5 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Back + Form Title + Code/Rev/Status */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/preview/hse/forms"
            className="inline-flex h-8 items-center gap-1.5 rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-2.5 text-[12px] font-medium text-[#14171D] transition-colors hover:bg-[#ECE8DF]"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>{lang === "ar" ? "النماذج" : "Forms"}</span>
          </Link>
          <div className="min-w-0">
            <p className="truncate text-[14.5px] font-semibold text-[#14171D]">{pick(draft.title, lang)}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded-[4px] border border-[#DDD7CA] bg-[#F5F2EB] px-1.5 py-0.5 font-mono font-medium text-[#3D424D]">
                <bdi dir="ltr">FRM-{draft.id.slice(-3).toUpperCase()} · REV {draft.version}</bdi>
              </span>
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  draft.status === "published" ? "text-[#0F5D47]" : "text-[#925B0D]"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${draft.status === "published" ? "bg-[#147A5E]" : "bg-[#C47D15]"}`} />
                {formatEnumLabel(draft.status, lang)}
              </span>
              <span className="text-[#7A756A]">· {dirty ? t(lang, "unsavedChanges") : lang === "ar" ? "متزامن" : "Synced"}</span>
            </div>
          </div>
        </div>

        {/* Center: Segmented Mode Switcher */}
        <div className="flex items-center rounded-[5px] border border-[#DDD7CA] bg-[#F2EFE8] p-0.5">
          {(
            [
              { id: "canvas", label: lang === "ar" ? "لوحة التصميم" : "Canvas" },
              { id: "settings", label: lang === "ar" ? "الإعدادات" : "Settings" },
              { id: "preview", label: lang === "ar" ? "المعاينة" : "Preview" },
            ] as const
          ).map((item) => {
            const active = mode === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`inline-flex h-7 items-center gap-1.5 rounded-[4px] px-3 text-[12px] font-medium transition-colors ${
                  active ? "bg-[#14171D] text-[#FAF8F4]" : "text-[#5B564D] hover:text-[#14171D]"
                }`}
              >
                {active ? <span className="h-1.5 w-1.5 rounded-full bg-[#D9461F]" /> : null}
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* Right: Save / Clone / Publish */}
        <div className="flex flex-wrap items-center gap-2">
          {!readOnly ? (
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex h-8 items-center rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3 text-[12px] font-medium text-[#14171D] transition-colors hover:bg-[#ECE8DF]"
            >
              {lang === "ar" ? "حفظ" : "Save"}
            </button>
          ) : null}

          {capabilities.canEditForms ? (
            <button
              type="button"
              onClick={() => {
                const c = cloneCompanyForm(draft.id)
                if (c) router.push(`/preview/hse/forms/${c.id}/builder`)
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3 text-[12px] font-medium text-[#14171D] transition-colors hover:bg-[#ECE8DF]"
            >
              <GitBranch className="h-3.5 w-3.5 text-[#5B564D]" aria-hidden="true" />
              <span>{lang === "ar" ? "نسخ إصدار" : "Clone Revision"}</span>
            </button>
          ) : null}

          {draft.status === "published" && capabilities.canStartInspection ? (
            <Link
              href={`/preview/hse/inspections/new?template=${draft.id}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-[5px] bg-[#14171D] px-3 text-[12px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#232832]"
            >
              <Play className="h-3.5 w-3.5 text-[#D9461F]" aria-hidden="true" />
              <span>{t(lang, "startInspection")}</span>
            </Link>
          ) : capabilities.canPublishForms && draft.status !== "published" ? (
            <button
              type="button"
              onClick={() => handleStatusChange("published")}
              className="inline-flex h-8 items-center rounded-[5px] bg-[#D9461F] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#B83817]"
            >
              {t(lang, "publishForm")}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )

  return (
    <PrototypeShell
      space="hse"
      breadcrumbs={[
        { label: t(lang, "navMyForms"), href: "/preview/hse/forms" },
        { label: pick(draft.title, lang) },
      ]}
      commandDeck={studioBar}
      fullBleed
    >
      {validationErr ? (
        <div role="alert" className="border-b border-[#F2C3B5] bg-[#FCEAE4] px-6 py-2.5 text-[13px] font-semibold text-[#9A2E12]">
          {validationErr}
        </div>
      ) : null}

      {mode === "settings" ? (
        <div className="mx-auto max-w-3xl space-y-5 p-6">
          <section className="rounded-[10px] border border-[#DDD7CA] bg-[#FAF8F4] p-6 space-y-4">
            <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-[#13161B]">
              {lang === "ar" ? "إعدادات النموذج والحوكمة" : "Form Metadata & Governance"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-[12px] font-semibold text-[#374151]">
                  {lang === "ar" ? "عنوان النموذج (EN)" : "Form Title (English)"}
                </span>
                <input
                  disabled={readOnly}
                  value={draft.title.en}
                  onChange={(e) => mutate((f) => ({ ...f, title: { ...f.title, en: e.target.value } }))}
                  className="w-full h-10 rounded-[7px] border border-[#C9C1B0] bg-[#FAF8F4] px-3 text-[13.5px] text-[#13161B] focus:border-[#121519] focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[12px] font-semibold text-[#374151]">
                  {lang === "ar" ? "عنوان النموذج (AR)" : "Form Title (Arabic)"}
                </span>
                <input
                  dir="rtl"
                  disabled={readOnly}
                  value={draft.title.ar}
                  onChange={(e) => mutate((f) => ({ ...f, title: { ...f.title, ar: e.target.value } }))}
                  className="w-full h-10 rounded-[7px] border border-[#C9C1B0] bg-[#FAF8F4] px-3 text-[13.5px] text-[#13161B] focus:border-[#121519] focus:outline-none"
                />
              </label>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 pt-2 text-[13.5px] font-medium text-[#13161B]">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={draft.reviewRequired}
                onChange={(e) => mutate((f) => ({ ...f, reviewRequired: e.target.checked }))}
                className="h-4 w-4 accent-[#D9461F]"
              />
              <span>
                {lang === "ar"
                  ? "تتطلب عمليات التفتيش المنفذة بهذا النموذج مراجعة HSE بعد الإرسال"
                  : "Inspections submitted from this template require HSE Reviewer sign-off"}
              </span>
            </label>
          </section>
        </div>
      ) : mode === "preview" ? (
        <div className="mx-auto max-w-2xl space-y-4 p-6">
          {draft.sections.map((sec, sIdx) => (
            <section key={sec.id} className="rounded-[10px] border border-[#DDD7CA] bg-[#FAF8F4] p-5 space-y-4">
              <div>
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6B7280]">
                  SEC-{String(sIdx + 1).padStart(2, "0")}
                </p>
                <h2 className="text-[16px] font-semibold text-[#13161B]">{pick(sec.title, lang)}</h2>
              </div>
              <div className="divide-y divide-[#EAE5DA]">
                {sec.questions.map((q) => (
                  <div key={q.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                    <p className="text-[14px] font-medium text-[#13161B]">
                      {pick(q.label, lang)} {q.required ? <span className="text-[#D9461F]">*</span> : null}
                    </p>
                    {q.type === "yes_no" ? (
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-[6px] border border-[#C9C1B0] bg-[#F2EFE8] px-4 py-1.5 text-[12.5px] font-semibold text-[#13161B]">
                          {lang === "ar" ? "آمن / نعم" : "YES / آمن"}
                        </span>
                        <span className="rounded-[6px] border border-[#D9461F] bg-[#FCEAE4] px-4 py-1.5 text-[12.5px] font-semibold text-[#B53717]">
                          {lang === "ar" ? "غير آمن / لا" : "NO / غير آمن"}
                        </span>
                      </div>
                    ) : (
                      <div className="rounded-[6px] border border-[#DDD7CA] bg-[#F2EFE8]/60 px-3 py-2 font-mono text-[12px] text-[#6B7280]">
                        {formatEnumLabel(q.type, lang)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        /* 3-Pane Studio Canvas matching 04-form-builder-elite */
        <div className="grid min-h-[calc(100vh-112px)] grid-cols-1 lg:grid-cols-[264px_1fr_312px]">
          {/* Pane 1: Warm-Stone Outline Tree */}
          <aside className="flex flex-col border-b border-[#DDD7CA] bg-[#F5F2EB] lg:border-b-0 lg:border-e">
            <div className="border-b border-[#DDD7CA] p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-[#7A756A]" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={lang === "ar" ? "بحث في عناصر النموذج..." : "Search form elements..."}
                  className="h-8 w-full rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] ps-8 pe-9 text-[12px] text-[#14171D] placeholder:text-[#7A756A] focus:border-[#14171D] focus:outline-none"
                />
                <span className="pointer-events-none absolute end-2 top-1.5 rounded-[4px] border border-[#DDD7CA] bg-[#F2EFE8] px-1 font-mono text-[10px] text-[#5B564D]">
                  ⌘K
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5">
              <ul className="list-none m-0 p-0 space-y-2">
                {draft.sections.map((sec, sIdx) => {
                  const secCode = `SEC-${String(sIdx + 1).padStart(2, "0")}`
                  const filteredQs = sec.questions.filter((q) => {
                    if (!searchQuery.trim()) return true
                    const term = searchQuery.toLowerCase()
                    return q.label.en.toLowerCase().includes(term) || q.label.ar.includes(searchQuery)
                  })
                  return (
                    <li key={sec.id} className="list-none m-0 rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setSelectedRef({ sectionId: sec.id, questionId: sec.questions[0]?.id })}
                        className="flex w-full items-center justify-between gap-2 border-b border-[#E7E2D7] bg-[#ECE8DF]/75 px-3 py-2 text-start"
                      >
                        <span className="truncate text-[11px] font-semibold text-[#14171D]">
                          <bdi dir="ltr" className="font-mono text-[#5B564D]">{secCode}</bdi> {pick(sec.title, lang).slice(0, 18)}
                        </span>
                        <span className="shrink-0 font-mono text-[10.5px] text-[#5B564D]">{sec.questions.length} Qs</span>
                      </button>

                      <ul className="list-none m-0 p-1 space-y-0.5">
                        {filteredQs.map((q, qIdx) => {
                          const isSelected = activeQuestion?.id === q.id
                          const isCrit = q.findingPriority === "critical" || q.findingPriority === "high"
                          const qCode = `Q-${String(qIdx + 1).padStart(3, "0")}`
                          return (
                            <li key={q.id} className="list-none m-0">
                              <button
                                type="button"
                                onClick={() => setSelectedRef({ sectionId: sec.id, questionId: q.id })}
                                className={`relative flex w-full flex-col gap-0.5 rounded-[5px] px-2.5 py-2 text-start transition-colors ${
                                  isSelected
                                    ? "bg-[#ECE8DF] text-[#14171D]"
                                    : "text-[#3D424D] hover:bg-[#F5F2EB]"
                                }`}
                              >
                                {isSelected ? (
                                  <span className="absolute start-0 top-1.5 bottom-1.5 w-[2px] bg-[#D9461F]" aria-hidden="true" />
                                ) : null}
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium text-[#5B564D]">
                                    {qCode}
                                  </span>
                                  {isCrit ? (
                                    <span className="rounded-[4px] border border-[#F2C3B5] bg-[#FCEAE4] px-1.5 py-px font-mono text-[10px] font-medium uppercase text-[#B53717]">
                                      CRITICAL
                                    </span>
                                  ) : null}
                                </div>
                                <span className="truncate text-[12px] font-medium text-[#14171D]">
                                  {pick(q.label, lang)}
                                </span>
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* Bottom Studio Controls */}
            <div className="border-t border-[#DDD7CA] p-3 space-y-2.5">
              {!readOnly ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={addSection}
                    className="inline-flex h-8 items-center justify-center gap-1 rounded-[6px] border border-[#C9C1B0] bg-[#FAF8F4] px-2 text-[11.5px] font-semibold text-[#13161B] hover:bg-[#E4DFD4]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === "ar" ? "قسم" : "Add Section"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => activeSection && addQuestion(activeSection.id)}
                    className="inline-flex h-8 items-center justify-center gap-1 rounded-[6px] border border-[#C9C1B0] bg-[#FAF8F4] px-2 text-[11.5px] font-semibold text-[#13161B] hover:bg-[#E4DFD4]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === "ar" ? "حقل" : "Add Field"}</span>
                  </button>
                </div>
              ) : null}
              <p className="text-center font-mono text-[10px] text-[#6B7280]">
                {allQuestionsCount} Fields · {logicRulesCount} Logic Rules · {criticalCount} Critical
              </p>
            </div>
          </aside>

          {/* Pane 2: Dotted Architectural Bilingual Canvas */}
          <section className="sentriq-dot-canvas overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto max-w-[660px] space-y-5">
              {activeSection ? (
                <>
                  <div className="flex items-center justify-between border-b border-[#DDD7CA] pb-2.5">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-[#5B564D]">
                      SEC-{String(draft.sections.findIndex((s) => s.id === activeSection.id) + 1).padStart(2, "0")}{" "}
                      {activeSection.title.en} /{" "}
                      <span dir="rtl" className="font-sans text-[12px] font-medium normal-case tracking-normal text-[#3D424D]">
                        {activeSection.title.ar}
                      </span>
                    </p>
                    <span className="font-mono text-[10px] text-[#78716C]">
                      {activeSection.questions.length} {lang === "ar" ? "أسئلة" : "ITEMS"}
                    </span>
                  </div>

                  {/* Preceding context question if present */}
                  {activeSection.questions.map((q, idx) => {
                    const isActive = activeQuestion?.id === q.id
                    const qCode = `Q-${String(idx + 1).padStart(3, "0")}`

                    if (!isActive) {
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setSelectedRef({ sectionId: activeSection.id, questionId: q.id })}
                          className="block w-full rounded-[9px] border border-[#DDD7CA] bg-[#FAF8F4]/90 px-4 py-3 text-start transition-colors hover:border-[#B9B1A1]"
                        >
                          <p className="text-[13px] font-medium text-[#374151]">
                            <span className="font-mono text-[11.5px] font-semibold text-[#6B7280]">{qCode}</span> · {q.label.en}{" "}
                            <span className="text-[#6B7280]">/ {q.label.ar}</span>
                          </p>
                        </button>
                      )
                    }

                    const hasTrigger = Boolean(q.triggersFindingWhen)
                    return (
                      <div key={q.id} className="space-y-0">
                        {/* Flat Warm Paper Action Bar */}
                        <div className="mb-2.5 flex justify-center">
                          <div className="inline-flex items-center gap-1 rounded-[6px] border border-[#C9C1B2] bg-[#FAF8F4] px-2 py-1 text-[11.5px] font-medium text-[#14171D]">
                            <button
                              type="button"
                              onClick={() => setRightPane("inspector")}
                              className="inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-[#B53717] hover:bg-[#ECE8DF]"
                            >
                              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Logic ({hasTrigger ? 1 : 0})</span>
                            </button>
                            {!readOnly ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => moveQuestion(activeSection.id, q.id, -1)}
                                  aria-label="Move up"
                                  className="rounded-[4px] p-1 text-[#5B564D] hover:bg-[#ECE8DF] hover:text-[#14171D]"
                                >
                                  <ChevronUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveQuestion(activeSection.id, q.id, 1)}
                                  aria-label="Move down"
                                  className="rounded-[4px] p-1 text-[#5B564D] hover:bg-[#ECE8DF] hover:text-[#14171D]"
                                >
                                  <ChevronDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => duplicateQuestion(activeSection.id, q)}
                                  className="inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-[#3D424D] hover:bg-[#ECE8DF] hover:text-[#14171D]"
                                >
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{lang === "ar" ? "تكرار" : "Duplicate"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeQuestion(activeSection.id, q.id)}
                                  className="inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-[#B53717] hover:bg-[#FCEAE4]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>{lang === "ar" ? "حذف" : "Delete"}</span>
                                </button>
                              </>
                            ) : null}
                          </div>
                        </div>

                        {/* Corner-Anchored Active Bilingual Card */}
                        <div className="relative rounded-[6px] border border-[#14171D] bg-[#FAF8F4] p-5">
                          {/* Architectural corner anchor handles */}
                          <span className="pointer-events-none absolute -start-1 -top-1 h-2 w-2 bg-[#14171D]" aria-hidden="true" />
                          <span className="pointer-events-none absolute -end-1 -top-1 h-2 w-2 bg-[#14171D]" aria-hidden="true" />
                          <span className="pointer-events-none absolute -start-1 -bottom-1 h-2 w-2 bg-[#14171D]" aria-hidden="true" />
                          <span className="pointer-events-none absolute -end-1 -bottom-1 h-2 w-2 bg-[#14171D]" aria-hidden="true" />

                          {/* Top Card Meta */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E2D7] pb-3">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[#5B564D]">
                              <span>{qCode}</span>
                              <span>·</span>
                              <span>{formatEnumLabel(q.type, "en").toUpperCase()}</span>
                              {hasTrigger ? (
                                <span className="rounded-[4px] border border-[#F2C3B5] bg-[#FCEAE4] px-2 py-0.5 text-[10.5px] font-semibold text-[#B53717]">
                                  {(q.findingPriority ?? "critical").toUpperCase()}
                                </span>
                              ) : null}
                            </div>
                            <span
                              className={`text-[11px] font-medium text-[#5B564D] ${
                                lang === "ar" ? "font-sans" : "font-mono uppercase"
                              }`}
                            >
                              {q.required ? (lang === "ar" ? "إلزامي" : "REQUIRED") : lang === "ar" ? "اختياري" : "OPTIONAL"}
                            </span>
                          </div>

                          {/* Split Bilingual EN / AR Prompt */}
                          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:divide-x sm:divide-[#EAE5DA] rtl:sm:divide-x-reverse">
                            <div dir="ltr" className="space-y-1 pe-2">
                              <p className="text-[14.5px] font-semibold text-[#13161B]">{q.label.en}</p>
                              <p className="text-[12px] leading-relaxed text-[#6B7280]">
                                Verify operational compliance and physical safety controls before sign-off.
                              </p>
                            </div>
                            <div dir="rtl" className="space-y-1 ps-2">
                              <p className="text-[14.5px] font-semibold text-[#13161B]">{q.label.ar}</p>
                              <p className="text-[12px] leading-relaxed text-[#6B7280]">
                                تأكد من استيفاء اشتراطات السلامة والتحقق الميداني قبل الاعتماد.
                              </p>
                            </div>
                          </div>

                          {/* Response Option Pills */}
                          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                            <div className="flex items-center justify-center gap-2 rounded-[7px] border border-[#D4CEBF] bg-[#FAF8F4] px-3 py-2 text-[12px] font-semibold text-[#374151]">
                              <span className="h-3.5 w-3.5 rounded-full border border-[#9CA3AF]" />
                              <span>YES / آمن</span>
                            </div>
                            <div
                              className={`flex items-center justify-center gap-2 rounded-[7px] border px-3 py-2 text-[12px] font-bold ${
                                hasTrigger
                                  ? "border-[#D9461F] bg-[#FCEAE4] text-[#B53717]"
                                  : "border-[#D4CEBF] bg-[#FAF8F4] text-[#374151]"
                              }`}
                            >
                              <span className={`h-3.5 w-3.5 rounded-full ${hasTrigger ? "bg-[#D9461F]" : "border border-[#9CA3AF]"}`} />
                              <span>NO / غير آمن (UNSAFE)</span>
                            </div>
                            <div className="flex items-center justify-center gap-2 rounded-[7px] border border-[#D4CEBF] bg-[#FAF8F4] px-3 py-2 text-[12px] font-semibold text-[#6B7280]">
                              <span className="h-3.5 w-3.5 rounded-full border border-[#9CA3AF]" />
                              <span>N/A / غير منطبق</span>
                            </div>
                          </div>
                        </div>

                        {/* Curved Vermilion SVG Node-Logic Connector & Conditional Follow-Up Card */}
                        {hasTrigger ? (
                          <div className="flex flex-col items-center">
                            <svg viewBox="0 0 420 76" className="h-[72px] w-full max-w-[420px]" aria-hidden="true">
                              <path
                                d="M 210 0 L 210 22 C 210 34, 210 38, 210 72"
                                fill="none"
                                stroke="#D9461F"
                                strokeWidth="1.8"
                              />
                              <circle cx="210" cy="4" r="3.5" fill="#FAF8F4" stroke="#D9461F" strokeWidth="1.8" />
                              <path d="M 205 64 L 210 72 L 215 64" fill="none" stroke="#D9461F" strokeWidth="1.8" />
                              <rect x="40" y="23" width="340" height="24" rx="5" fill="#FAF8F4" stroke="#DDD7CA" strokeWidth="1" />
                              <text
                                x="210"
                                y="39"
                                textAnchor="middle"
                                className="fill-[#13161B] font-mono text-[10px] font-bold tracking-[0.04em]"
                              >
                                IF UNSAFE ──→ RAISE {(q.findingPriority ?? "CRITICAL").toUpperCase()} FINDING + REQUIRE PHOTO
                              </text>
                            </svg>

                            <div className="w-full rounded-[10px] border border-[#DDD7CA] bg-[#FAF8F4] p-4 shadow-[0_1px_2px_rgba(14,16,19,0.04)]">
                              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#6B7280]">
                                CONDITIONAL ACTION & MEDIA CAPTURE · TRIGGERED BY {qCode}: NO / UNSAFE
                              </p>
                              <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <p dir="ltr" className="text-[13px] font-semibold text-[#13161B]">
                                  Capture photographic evidence of the hazard and describe immediate containment action.
                                </p>
                                <p dir="rtl" className="text-[13px] font-semibold text-[#13161B]">
                                  التقط صورة فوتوغرافية للمخاطر وصف الإجراء التصحيحي الفوري.
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    )
                  })}
                </>
              ) : null}
            </div>
          </section>

          {/* Pane 3: Docked Inspector | Live Field Device */}
          <aside className="flex flex-col border-t border-[#DDD7CA] bg-[#F5F2EB] lg:border-s lg:border-t-0">
            {/* Warm Stone Pane Toggle */}
            <div className="border-b border-[#DDD7CA] bg-[#EFECE5] p-2.5">
              <div className="grid grid-cols-2 gap-1 rounded-[5px] border border-[#DDD7CA] bg-[#ECE8DF] p-0.5">
                <button
                  type="button"
                  onClick={() => setRightPane("inspector")}
                  className={`h-8 rounded-[4px] text-[12px] font-medium transition-colors ${
                    rightPane === "inspector" ? "bg-[#FAF8F4] text-[#14171D] border border-[#DDD7CA]" : "text-[#5B564D] hover:text-[#14171D]"
                  }`}
                >
                  {lang === "ar" ? "الخصائص" : "Inspector"}
                </button>
                <button
                  type="button"
                  onClick={() => setRightPane("device")}
                  className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-[4px] text-[12px] font-medium transition-colors ${
                    rightPane === "device" ? "bg-[#FAF8F4] text-[#14171D] border border-[#DDD7CA]" : "text-[#5B564D] hover:text-[#14171D]"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D9461F]" />
                  <span>{lang === "ar" ? "جهاز الميدان" : "Live Field Device"}</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {rightPane === "device" && activeQuestion ? (
                <div className="space-y-4">
                  {/* Flat Mobile Field Device Frame */}
                  <div className="mx-auto w-[248px] rounded-[24px] border-[4px] border-[#14171D] bg-[#FAF8F4] p-3">
                    <div className="mx-auto mb-2.5 h-3 w-16 rounded-full bg-[#14171D]" aria-hidden="true" />
                    <div className="flex items-center justify-between border-b border-[#E7E2D7] pb-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-[#5B564D]">
                      <span>SENTRIQ FIELD</span>
                      <span>
                        1 / {activeSection?.questions.length ?? 1}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      <p className="text-[12.5px] font-semibold leading-snug text-[#14171D]">
                        {activeQuestion.label.en}
                      </p>
                      <p dir="rtl" className="text-[11.5px] text-[#5B564D]">
                        {activeQuestion.label.ar}
                      </p>

                      <div className="space-y-1.5 pt-1">
                        <div className="flex h-9 items-center justify-center rounded-[5px] bg-[#3D424D] text-[11.5px] font-medium text-white">
                          SAFE / آمن
                        </div>
                        <div className="flex h-9 items-center justify-center gap-1.5 rounded-[5px] bg-[#D9461F] text-[11.5px] font-semibold text-white">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>UNSAFE / غير آمن</span>
                        </div>
                      </div>

                      {activeQuestion.triggersFindingWhen ? (
                        <div className="rounded-[5px] border border-[#F2C3B5] bg-[#FCEAE4]/70 p-2.5 text-center space-y-2">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[#B53717]">
                            {(activeQuestion.findingPriority ?? "CRITICAL").toUpperCase()} FINDING · PHOTO REQUIRED
                          </p>
                          <div className="flex flex-col items-center justify-center gap-1 rounded-[4px] border border-dashed border-[#C9C1B2] bg-[#FAF8F4] px-2 py-2 text-[10.5px] font-medium text-[#3D424D]">
                            <Camera className="h-3.5 w-3.5 text-[#5B564D]" aria-hidden="true" />
                            <span>CAPTURE HAZARD PHOTO</span>
                          </div>
                        </div>
                      ) : null}

                      <div className="flex items-center justify-between border-t border-[#EAE5DA] pt-2.5 text-[10.5px] font-semibold text-[#4B5563]">
                        <span>← Previous</span>
                        <span className="inline-flex items-center gap-1 text-[#13161B]">
                          Next <DirectionalArrow lang={lang} className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Rule Properties Spec Sheet */}
                  <div className="rounded-[9px] border border-[#DDD7CA] bg-[#FAF8F4] p-3.5">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#13161B]">
                      {lang === "ar" ? "خصائص القاعدة" : "RULE PROPERTIES"}
                    </p>
                    <dl className="mt-2.5 space-y-1.5 text-[11.5px]">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#6B7280]">Field Type</dt>
                        <dd className="font-mono font-semibold text-[#13161B]">{formatEnumLabel(activeQuestion.type, "en")}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#6B7280]">Required</dt>
                        <dd className="font-mono font-semibold text-[#13161B]">{activeQuestion.required ? "True" : "False"}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#6B7280]">Logic Rules</dt>
                        <dd className="font-mono font-semibold text-[#13161B]">{activeQuestion.triggersFindingWhen ? "1 Active" : "None"}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-[#6B7280]">Severity</dt>
                        <dd className="font-mono font-bold uppercase text-[#D9461F]">
                          {activeQuestion.findingPriority ?? "Standard"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              ) : activeQuestion && activeSection ? (
                /* Studio Hairline Inspector Controls */
                <div className="space-y-3.5">
                  <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#4B5563]">
                    {lang === "ar" ? "خصائص السؤال المحدد" : "QUESTION INSPECTOR"}
                  </p>

                  <label className="block space-y-1">
                    <span className="text-[11.5px] font-semibold text-[#374151]">Prompt (English)</span>
                    <textarea
                      rows={2}
                      disabled={readOnly}
                      value={activeQuestion.label.en}
                      onChange={(e) =>
                        updateQuestion(activeSection.id, activeQuestion.id, {
                          label: { ...activeQuestion.label, en: e.target.value },
                        })
                      }
                      className="w-full rounded-[6px] border border-[#C9C1B0] bg-[#FAF8F4] px-2.5 py-2 text-[12.5px] text-[#13161B] focus:border-[#121519] focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11.5px] font-semibold text-[#374151]">Prompt (Arabic)</span>
                    <textarea
                      dir="rtl"
                      rows={2}
                      disabled={readOnly}
                      value={activeQuestion.label.ar}
                      onChange={(e) =>
                        updateQuestion(activeSection.id, activeQuestion.id, {
                          label: { ...activeQuestion.label, ar: e.target.value },
                        })
                      }
                      className="w-full rounded-[6px] border border-[#C9C1B0] bg-[#FAF8F4] px-2.5 py-2 text-[12.5px] text-[#13161B] focus:border-[#121519] focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11.5px] font-semibold text-[#374151]">Field Type</span>
                    <select
                      disabled={readOnly}
                      value={activeQuestion.type}
                      onChange={(e) =>
                        updateQuestion(activeSection.id, activeQuestion.id, {
                          type: e.target.value as QuestionType,
                        })
                      }
                      className="h-9 w-full rounded-[6px] border border-[#C9C1B0] bg-[#FAF8F4] px-2.5 text-[12.5px] font-medium text-[#13161B] focus:border-[#121519] focus:outline-none"
                    >
                      <option value="yes_no">Yes / No</option>
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="single_choice">Single Choice</option>
                      <option value="multi_choice">Multiple Choice</option>
                      <option value="date">Date</option>
                      <option value="photo">Photo / Evidence</option>
                    </select>
                  </label>

                  <div className="rounded-[8px] border border-[#DDD7CA] bg-[#FAF8F4] p-3 space-y-2.5">
                    <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-[#13161B]">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={activeQuestion.required}
                        onChange={(e) =>
                          updateQuestion(activeSection.id, activeQuestion.id, { required: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#D9461F]"
                      />
                      <span>{t(lang, "required")}</span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-[#13161B]">
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={Boolean(activeQuestion.triggersFindingWhen)}
                        onChange={(e) =>
                          updateQuestion(activeSection.id, activeQuestion.id, {
                            triggersFindingWhen: e.target.checked ? "no" : undefined,
                            findingPriority: e.target.checked ? "critical" : undefined,
                          })
                        }
                        className="h-4 w-4 accent-[#D9461F]"
                      />
                      <span>{t(lang, "flagFindingRule")}</span>
                    </label>

                    {activeQuestion.triggersFindingWhen ? (
                      <label className="block space-y-1 pt-1">
                        <span className="text-[11px] font-semibold text-[#6B7280]">Default Finding Severity</span>
                        <select
                          disabled={readOnly}
                          value={activeQuestion.findingPriority ?? "critical"}
                          onChange={(e) =>
                            updateQuestion(activeSection.id, activeQuestion.id, {
                              findingPriority: e.target.value as PriorityLevel,
                            })
                          }
                          className="h-8 w-full rounded-[6px] border border-[#C9C1B0] bg-[#FAF8F4] px-2 text-[12px] font-medium text-[#13161B]"
                        >
                          <option value="critical">Critical</option>
                          <option value="high">High</option>
                          <option value="medium">Medium</option>
                          <option value="low">Low</option>
                        </select>
                      </label>
                    ) : null}
                  </div>
                </div>
              ) : (
                <p className="text-[12.5px] text-[#6B7280]">
                  {lang === "ar" ? "اختر سؤالاً من الهيكل لتعديل خصائصه." : "Select a question from the outline to inspect."}
                </p>
              )}
            </div>
          </aside>
        </div>
      )}
    </PrototypeShell>
  )
}
