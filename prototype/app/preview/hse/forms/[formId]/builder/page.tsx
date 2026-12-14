"use client"

import React, { use, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus, Trash2, SlidersHorizontal, Eye, Wrench, Play } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import {
  InfoBanner,
  PageHeader,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
  selectCls,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { FormQuestion, FormTemplate, QuestionType } from "@/lib/types"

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
  const [tab, setTab] = useState<"basic" | "advanced" | "preview">("basic")
  const [validationErr, setValidationErr] = useState("")

  useEffect(() => {
    if (stored && (!draft || draft.id !== stored.id)) {
      setDraft(stored)
      setDirty(false)
    }
  }, [stored, draft])

  if (!draft) {
    return (
      <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navMyForms"), href: "/preview/hse/forms" }]}>
        <p className="text-[15px] text-slate-600">{t(lang, "noResults")}</p>
      </PrototypeShell>
    )
  }

  const readOnly = !capabilities.canEditForms || draft.status === "retired"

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
    mutate((f) => ({
      ...f,
      sections: [
        ...f.sections,
        {
          id: `sec-${Date.now()}`,
          title: {
            en: `Section ${f.sections.length + 1}`,
            ar: `القسم ${f.sections.length + 1}`,
          },
          questions: [],
        },
      ],
    }))
  }

  const addQuestion = (sectionId: string) => {
    const newQ: FormQuestion = {
      id: `q-${Date.now()}`,
      type: "yes_no",
      label: { en: "New safety check item", ar: "بند فحص سلامة جديد" },
      required: true,
      triggersFindingWhen: "no",
      findingPriority: "medium",
    }
    mutate((f) => ({
      ...f,
      sections: f.sections.map((s) =>
        s.id === sectionId ? { ...s, questions: [...s.questions, newQ] } : s
      ),
    }))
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

  const removeQuestion = (sectionId: string, qId: string) => {
    mutate((f) => ({
      ...f,
      sections: f.sections.map((s) =>
        s.id === sectionId ? { ...s, questions: s.questions.filter((q) => q.id !== qId) } : s
      ),
    }))
  }

  return (
    <PrototypeShell
      space="hse"
      breadcrumbs={[
        { label: t(lang, "navMyForms"), href: "/preview/hse/forms" },
        { label: pick(draft.title, lang) },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          meta={
            <span className="inline-flex flex-wrap items-center gap-2">
              <StatusLabel status={draft.status} lang={lang} />
              <span>· v{draft.version}</span>
              <span>· {dirty ? t(lang, "unsavedChanges") : t(lang, "allSaved")}</span>
            </span>
          }
          title={pick(draft.title, lang)}
          secondaryAction={
            <div className="flex flex-wrap items-center gap-2">
              {!readOnly ? (
                <button type="button" onClick={handleSave} className={btnSecondary}>
                  {t(lang, "saveDraft")}
                </button>
              ) : null}
              {draft.status === "draft" && capabilities.canEditForms ? (
                <button
                  type="button"
                  onClick={() => handleStatusChange("in_review")}
                  className={btnSecondary}
                >
                  {t(lang, "submitForReview")}
                </button>
              ) : null}
              {draft.status === "published" && capabilities.canPublishForms ? (
                <button
                  type="button"
                  onClick={() => handleStatusChange("retired")}
                  className={btnSecondary}
                >
                  {t(lang, "retireForm")}
                </button>
              ) : null}
              {capabilities.canEditForms ? (
                <button
                  type="button"
                  onClick={() => {
                    const c = cloneCompanyForm(draft.id)
                    if (c) router.push(`/preview/hse/forms/${c.id}/builder`)
                  }}
                  className={btnSecondary}
                >
                  {t(lang, "cloneForm")}
                </button>
              ) : null}
            </div>
          }
          action={
            draft.status === "published" && capabilities.canStartInspection ? (
              <Link
                href={`/preview/hse/inspections/new?template=${draft.id}`}
                className={btnPrimary}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "startInspection")}</span>
              </Link>
            ) : capabilities.canPublishForms && draft.status !== "published" ? (
              <button
                type="button"
                onClick={() => handleStatusChange("published")}
                className={btnPrimary}
              >
                {t(lang, "publishForm")}
              </button>
            ) : null
          }
        />

        {!capabilities.canPublishForms && draft.status !== "published" ? (
          <InfoBanner
            title={
              lang === "ar"
                ? "النشر يتطلب صلاحية اعتماد النماذج"
                : "Publishing requires Form Publish authority"
            }
            body={
              lang === "ar"
                ? "يمكنك تعديل المسودة وإرسالها للمراجعة، بينما يعتمد النشر مدير الشركة الأعلى أو مراجع HSE المخوّل."
                : "You can save drafts and submit for review. Publishing requires Company Superadmin or HSE Manager approval."
            }
          />
        ) : null}

        {validationErr ? (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-[14px] font-medium text-red-800">
            {validationErr}
          </p>
        ) : null}

        {/* Builder Mode Tabs: Basic (default) | Advanced Settings | Live Runner Preview */}
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setTab("basic")}
            className={`inline-flex min-h-[44px] items-center gap-2 border-b-2 px-4 text-[14px] font-semibold ${
              tab === "basic"
                ? "border-[#2554C7] text-[#2554C7]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Wrench className="h-4 w-4" aria-hidden="true" />
            <span>{t(lang, "basicBuilder")}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("advanced")}
            className={`inline-flex min-h-[44px] items-center gap-2 border-b-2 px-4 text-[14px] font-semibold ${
              tab === "advanced"
                ? "border-[#2554C7] text-[#2554C7]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>{t(lang, "advancedSettings")}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={`inline-flex min-h-[44px] items-center gap-2 border-b-2 px-4 text-[14px] font-semibold ${
              tab === "preview"
                ? "border-[#2554C7] text-[#2554C7]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>{t(lang, "formPreview")}</span>
          </button>
        </div>

        {/* BASIC BUILDER */}
        {tab === "basic" ? (
          <div className="space-y-6">
            <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="fb-title-en" className="mb-1.5 block text-[14px] font-semibold text-slate-800">
                    {lang === "ar" ? "عنوان النموذج (بالإنجليزية)" : "Form Title (English)"} *
                  </label>
                  <input
                    id="fb-title-en"
                    disabled={readOnly}
                    value={draft.title.en}
                    onChange={(e) => mutate((f) => ({ ...f, title: { ...f.title, en: e.target.value } }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="fb-title-ar" className="mb-1.5 block text-[14px] font-semibold text-slate-800">
                    {lang === "ar" ? "عنوان النموذج (بالعربية)" : "Form Title (Arabic)"}
                  </label>
                  <input
                    id="fb-title-ar"
                    dir="rtl"
                    disabled={readOnly}
                    value={draft.title.ar}
                    onChange={(e) => mutate((f) => ({ ...f, title: { ...f.title, ar: e.target.value } }))}
                    className={inputCls}
                  />
                </div>
              </div>
            </section>

            {draft.sections.map((sec, sIdx) => (
              <section key={sec.id} className="rounded-lg border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
                  <div className="flex flex-1 flex-wrap items-center gap-3 min-w-[240px]">
                    <span className="text-[13px] font-semibold text-slate-500">
                      {t(lang, "sectionOf")} {sIdx + 1}
                    </span>
                    <input
                      aria-label="Section title English"
                      disabled={readOnly}
                      value={sec.title.en}
                      onChange={(e) =>
                        mutate((f) => ({
                          ...f,
                          sections: f.sections.map((s) =>
                            s.id === sec.id ? { ...s, title: { ...s.title, en: e.target.value } } : s
                          ),
                        }))
                      }
                      className="min-h-[38px] flex-1 rounded border border-slate-300 bg-white px-3 text-[14px] font-semibold text-slate-900"
                    />
                  </div>
                  {!readOnly ? (
                    <button
                      type="button"
                      onClick={() => addQuestion(sec.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-800 hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t(lang, "addQuestion")}</span>
                    </button>
                  ) : null}
                </div>

                <div className="divide-y divide-slate-200">
                  {sec.questions.map((q) => (
                    <div key={q.id} className="space-y-3 p-5">
                      <div className="grid gap-3 md:grid-cols-[1fr_1fr_170px]">
                        <div>
                          <label className="mb-1 block text-[12px] font-medium text-slate-500">
                            {lang === "ar" ? "نص السؤال (EN)" : "Question (English)"}
                          </label>
                          <input
                            disabled={readOnly}
                            value={q.label.en}
                            onChange={(e) =>
                              updateQuestion(sec.id, q.id, { label: { ...q.label, en: e.target.value } })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[12px] font-medium text-slate-500">
                            {lang === "ar" ? "نص السؤال (AR)" : "Question (Arabic)"}
                          </label>
                          <input
                            dir="rtl"
                            disabled={readOnly}
                            value={q.label.ar}
                            onChange={(e) =>
                              updateQuestion(sec.id, q.id, { label: { ...q.label, ar: e.target.value } })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[12px] font-medium text-slate-500">
                            {lang === "ar" ? "النوع" : "Field Type"}
                          </label>
                          <select
                            disabled={readOnly}
                            value={q.type}
                            onChange={(e) =>
                              updateQuestion(sec.id, q.id, { type: e.target.value as QuestionType })
                            }
                            className={`${selectCls} w-full`}
                          >
                            <option value="yes_no">Yes / No</option>
                            <option value="text">Text</option>
                            <option value="number">Number</option>
                            <option value="single_choice">Single Choice</option>
                            <option value="multi_choice">Multiple Choice</option>
                            <option value="date">Date</option>
                            <option value="photo">Photo / Evidence</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-[14px]">
                        <div className="flex flex-wrap items-center gap-5">
                          <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              checked={q.required}
                              onChange={(e) => updateQuestion(sec.id, q.id, { required: e.target.checked })}
                              className="h-4 w-4 accent-[#2554C7]"
                            />
                            <span>{t(lang, "required")}</span>
                          </label>
                          <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              checked={Boolean(q.triggersFindingWhen)}
                              onChange={(e) =>
                                updateQuestion(sec.id, q.id, {
                                  triggersFindingWhen: e.target.checked ? "no" : undefined,
                                  findingPriority: e.target.checked ? "high" : undefined,
                                })
                              }
                              className="h-4 w-4 accent-[#2554C7]"
                            />
                            <span>{t(lang, "flagFindingRule")}</span>
                          </label>
                        </div>
                        {!readOnly ? (
                          <button
                            type="button"
                            onClick={() => removeQuestion(sec.id, q.id)}
                            aria-label="Remove question"
                            className="inline-flex items-center gap-1 text-[13px] text-red-700 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{lang === "ar" ? "حذف" : "Remove"}</span>
                          </button>
                        ) : null}
                      </div>

                      {q.type === "photo" ? (
                        <p className="text-[13px] text-amber-800">{t(lang, "evidenceBuilderNotice")}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ))}

            {!readOnly ? (
              <button type="button" onClick={addSection} className={btnSecondary}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "addSection")}</span>
              </button>
            ) : null}
          </div>
        ) : null}

        {/* ADVANCED SETTINGS */}
        {tab === "advanced" ? (
          <div className="space-y-5">
            <InfoBanner
              title={t(lang, "repeatingGroupNotice")}
              body={t(lang, "evidenceBuilderNotice")}
              tone="amber"
            />
            <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
              <h2 className="text-[17px] font-semibold text-slate-900">
                {lang === "ar" ? "مراحل المراجعة والاعتماد" : "Review Stages & Governance"}
              </h2>
              <label className="flex cursor-pointer items-center gap-2.5 text-[15px] text-slate-800">
                <input
                  type="checkbox"
                  disabled={readOnly}
                  checked={draft.reviewRequired}
                  onChange={(e) => mutate((f) => ({ ...f, reviewRequired: e.target.checked }))}
                  className="h-4 w-4 accent-[#2554C7]"
                />
                <span>
                  {lang === "ar"
                    ? "تتطلب عمليات التفتيش المنفذة بهذا النموذج مراجعة HSE بعد الإرسال"
                    : "Inspections submitted from this template require HSE Reviewer sign-off"}
                </span>
              </label>

              <div className="border-t border-slate-200 pt-5 space-y-3">
                <h3 className="text-[15px] font-semibold text-slate-900">
                  {lang === "ar" ? "المنطق الشرطي والتقييم والأقسام المتكررة" : "Conditional Logic, Weights & Repeating Groups"}
                </h3>
                {draft.sections.map((sec) => (
                  <div key={sec.id} className="rounded-md border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900">{pick(sec.title, lang)}</p>
                      <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-slate-700">
                        <input
                          type="checkbox"
                          disabled={readOnly}
                          checked={Boolean(sec.isRepeatingGroupPreview)}
                          onChange={(e) =>
                            mutate((f) => ({
                              ...f,
                              sections: f.sections.map((s) =>
                                s.id === sec.id ? { ...s, isRepeatingGroupPreview: e.target.checked } : s
                              ),
                            }))
                          }
                          className="h-4 w-4 accent-[#2554C7]"
                        />
                        <span>
                          {lang === "ar" ? "مجموعة متكررة (للمعاينة فقط)" : "Repeating group (preview-only)"}
                        </span>
                      </label>
                    </div>
                    <p className="text-[13px] text-slate-600">
                      {lang === "ar"
                        ? `عدد الأسئلة ذات قاعدة استخراج ملاحظات: ${sec.questions.filter((q) => q.triggersFindingWhen).length}`
                        : `Questions with Finding derivation triggers: ${sec.questions.filter((q) => q.triggersFindingWhen).length}`}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}

        {/* LIVE RUNNER PREVIEW */}
        {tab === "preview" ? (
          <div className="space-y-5">
            <InfoBanner
              title={lang === "ar" ? "معاينة فورية مطابقة لمنفّذ التفتيش" : "Live Inspection Runner Preview"}
              body={
                lang === "ar"
                  ? "أي تعديل تجريه في المنشئ الأساسي ينعكس هنا مباشرة كما سيراه المفتش الميداني."
                  : "Changes made in Basic Builder reflect immediately here as the field inspector will experience them."
              }
              tone="blue"
            />
            {draft.sections.map((sec, idx) => (
              <section key={sec.id} className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
                <div>
                  <p className="text-[13px] text-slate-500">
                    {t(lang, "sectionOf")} {idx + 1} {t(lang, "ofWord")} {draft.sections.length}
                  </p>
                  <h2 className="text-[19px] font-semibold text-slate-900">{pick(sec.title, lang)}</h2>
                </div>
                <div className="space-y-4">
                  {sec.questions.map((q) => (
                    <div key={q.id} className="border-t border-slate-200 pt-4 space-y-2.5">
                      <p className="text-[15px] font-medium text-slate-900">
                        {pick(q.label, lang)}
                        {q.required ? <span className="text-red-600"> *</span> : null}
                      </p>
                      {q.type === "yes_no" ? (
                        <div className="flex gap-3">
                          <span className="inline-flex min-h-[42px] min-w-[96px] items-center justify-center rounded-md border border-slate-300 bg-slate-50 px-4 text-[14px] font-medium text-slate-700">
                            {lang === "ar" ? "نعم" : "Yes"}
                          </span>
                          <span className="inline-flex min-h-[42px] min-w-[96px] items-center justify-center rounded-md border border-slate-300 bg-slate-50 px-4 text-[14px] font-medium text-slate-700">
                            {lang === "ar" ? "لا" : "No"}
                          </span>
                        </div>
                      ) : q.type === "photo" ? (
                        <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-[14px] text-slate-600">
                          {t(lang, "evidenceBuilderNotice")}
                        </div>
                      ) : (
                        <input
                          disabled
                          placeholder={lang === "ar" ? "حقل إدخال الإجابة" : "Inspector response field"}
                          className={`${inputCls} bg-slate-50`}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : null}
      </div>
    </PrototypeShell>
  )
}
