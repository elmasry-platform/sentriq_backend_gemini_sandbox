"use client"

import React, { use, useState } from "react"
import Link from "next/link"
import { AlertTriangle, Camera, CheckCircle2, FileImage, Flag } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  Modal,
  PageHeader,
  PriorityLabel,
  StatusLabel,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputCls,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { calculateInspectionProgress } from "@/lib/rules"
import { SAMPLE_PHOTO_SVG_DATA_URL } from "@/lib/seed"
import type { EvidenceRecord, Finding, FormQuestion, InspectionAnswer } from "@/lib/types"

export default function InspectionRunnerPage({
  params,
}: {
  params: Promise<{ inspectionId: string }>
}) {
  const { inspectionId } = use(params)
  const {
    lang,
    persona,
    capabilities,
    inspections,
    sites,
    companyForms,
    publicTemplates,
    findings,
    saveInspectionAnswer,
    submitInspection,
    reviewInspection,
    pushToast,
  } = usePrototype()

  const inspection = inspections.find((i) => i.id === inspectionId)
  const template =
    companyForms.find((f) => f.id === inspection?.templateId) ??
    publicTemplates.find((f) => f.id === inspection?.templateId)
  const site = sites.find((s) => s.id === inspection?.siteId)

  const [activeSectionIdx, setActiveSectionIdx] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [justDerived, setJustDerived] = useState<Finding[]>([])
  const [reviewNote, setReviewNote] = useState("")
  const [reviewErr, setReviewErr] = useState("")

  if (!inspection || !template) {
    return (
      <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navInspections"), href: "/preview/hse/inspections" }]}>
        <p className="text-[15px] text-[#5B564D]">{t(lang, "noResults")}</p>
      </PrototypeShell>
    )
  }

  const progress = calculateInspectionProgress(template, inspection)
  const linkedFindings = findings.filter((f) => f.inspectionId === inspection.id)
  const isEditable =
    (inspection.status === "in_progress" ||
      inspection.status === "draft" ||
      inspection.status === "returned") &&
    capabilities.canSubmitInspection

  const currentSection = template.sections[activeSectionIdx] ?? template.sections[0]

  const getAnswer = (qId: string): InspectionAnswer =>
    inspection.answers[qId] ?? { questionId: qId, value: null, flaggedAsFinding: false }

  const updateAnswer = (q: FormQuestion, patch: Partial<InspectionAnswer>) => {
    const prev = getAnswer(q.id)
    const next: InspectionAnswer = { ...prev, ...patch }

    // Auto-flag unsafe Yes/No answers according to template derivation rule
    if (patch.value !== undefined && q.triggersFindingWhen === "no") {
      next.flaggedAsFinding = patch.value === false
    } else if (patch.value !== undefined && q.triggersFindingWhen === "yes") {
      next.flaggedAsFinding = patch.value === true
    }

    saveInspectionAnswer(inspection.id, next)
  }

  const attachEvidence = (q: FormQuestion, fileName: string, dataUrl: string) => {
    const prev = getAnswer(q.id)
    const newId = `ev-${Date.now()}`
    const localEv: EvidenceRecord = {
      id: newId,
      fileName,
      sizeLabel: "218 KB (demo)",
      mimeType: "image/svg+xml",
      state: "uploading_simulated",
      dataUrl,
      uploadedAt: "2026-12-14",
      uploadedBy: persona.name,
    }
    const nextList = [...(prev.evidence ?? []), localEv]
    saveInspectionAnswer(inspection.id, {
      questionId: q.id,
      evidence: nextList,
    })

    // Transition cleanly from Uploading (simulated) -> Attached (simulated) without overwriting concurrent answers
    window.setTimeout(() => {
      const updatedEv: EvidenceRecord = { ...localEv, state: "attached_simulated" }
      saveInspectionAnswer(inspection.id, {
        questionId: q.id,
        evidence: [...(prev.evidence ?? []), updatedEv],
      })
      pushToast(
        lang === "ar"
          ? "تم إرفاق الدليل التجريبي (محاكاة محلية — غير محفوظ على خادم)"
          : "Demo evidence attached (simulated local preview only).",
 "info"
      )
    }, 450)
  }

  const handleFileInput = (q: FormQuestion, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      attachEvidence(q, file.name, typeof reader.result === "string" ? reader.result : SAMPLE_PHOTO_SVG_DATA_URL)
    }
    reader.readAsDataURL(file)
  }

  const confirmSubmit = () => {
    const derived = submitInspection(inspection.id)
    setJustDerived(derived)
    setConfirmOpen(false)
  }

  const handleReview = (decision: "approved" | "returned") => {
    if (decision === "returned" && reviewNote.trim().length < 5) {
      setReviewErr(
        lang === "ar"
          ? "يرجى إدخال سبب الإعادة (5 أحرف على الأقل)."
          : "Please enter a clear return reason (at least 5 characters)."
      )
      return
    }
    reviewInspection(inspection.id, decision, reviewNote || "Reviewed and verified.")
    setReviewNote("")
    setReviewErr("")
  }

  const derivedToShow = justDerived.length > 0 ? justDerived : linkedFindings

  return (
    <PrototypeShell
      space="hse"
      breadcrumbs={[
        { label: t(lang, "navInspections"), href: "/preview/hse/inspections" },
        { label: inspection.referenceCode },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          meta={
            <span className="inline-flex flex-wrap items-center gap-2">
              <bdi dir="ltr" className="font-semibold text-[#3D424D]">
                {inspection.referenceCode}
              </bdi>
              <span>· {site ? pick(site.name, lang) : "—"}</span>
              <span>· {pick(template.title, lang)} (v{inspection.templateVersion})</span>
              <StatusLabel status={inspection.status} lang={lang} />
            </span>
          }
          title={pick(inspection.title, lang)}
          secondaryAction={
            isEditable ? (
              <button
                type="button"
                onClick={() => pushToast(t(lang, "allSaved"), "info")}
                className={btnSecondary}
              >
                {t(lang, "saveDraft")}
              </button>
            ) : null
          }
          action={
            isEditable ? (
              <button
                type="button"
                disabled={!progress.canSubmit}
                onClick={() => setConfirmOpen(true)}
                className={btnPrimary}
              >
                <span>{t(lang, "submitInspection")}</span>
                <DirectionalArrow lang={lang} />
              </button>
            ) : null
          }
        />

        {/* Post-Submit Derived Findings Result Banner */}
        {inspection.status !== "in_progress" && derivedToShow.length > 0 ? (
          <section className="rounded-[6px] border border-amber-300 bg-[#FBF1DF] p-5 space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#925B0D]" aria-hidden="true" />
              <div>
                <h2 className="text-[17px] font-semibold text-amber-950">
                  {t(lang, "derivedFindingBannerTitle")}
                </h2>
                <p className="mt-0.5 text-[14px] text-amber-900">
                  {t(lang, "derivedFindingBannerDesc")}
                </p>
              </div>
            </div>
            <div className="divide-y divide-amber-200 rounded-[5px] border border-[#E7CFA1] bg-[#FAF8F4]">
              {derivedToShow.map((f) => (
                <div
                  key={f.id}
                  className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] text-[#7A756A]">
                      <bdi dir="ltr">{f.referenceCode}</bdi> ·{" "}
                      <PriorityLabel priority={f.priority} lang={lang} />
                    </p>
                    <p className="font-semibold text-[#14171D]">{pick(f.title, lang)}</p>
                    <p className="text-[13px] text-[#5B564D]">{pick(f.description, lang)}</p>
                  </div>
                  <Link
                    href={`/preview/hse/findings/${f.id}`}
                    className={btnPrimary}
                  >
                    <span>{lang === "ar" ? "فتح تفاصيل الملاحظة" : "Open Finding Detail"}</span>
                    <DirectionalArrow lang={lang} />
                  </Link>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Reviewer Panel for Submitted Inspections */}
        {inspection.status === "submitted" && capabilities.canReviewInspection ? (
          <section className="rounded-[6px] border border-[#DDD7CA] bg-[#ECE8DF] p-5 space-y-4">
            <div>
              <h2 className="text-[17px] font-semibold text-[#14171D]">
                {lang === "ar" ? "مراجعة واعتماد التفتيش" : "HSE Inspection Review"}
              </h2>
              <p className="text-[14px] text-[#5B564D]">
                {lang === "ar"
                  ? "راجع الإجابات والأدلة والملاحظات المستخرجة ثم اعتمد التفتيش أو أعده للمفتش مع توضيح السبب."
                  : "Review submitted answers, demo evidence, and derived findings below, then Approve or Return with a clear reason."}
              </p>
            </div>
            <div>
              <label htmlFor="review-note" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {lang === "ar" ? "ملاحظة المراجعة / سبب الإعادة" : "Review Note / Return Reason"}
              </label>
              <textarea
                id="review-note"
                rows={2}
                value={reviewNote}
                onChange={(e) => {
                  setReviewNote(e.target.value)
                  setReviewErr("")
                }}
                placeholder={t(lang, "reviewReasonPlaceholder")}
                className={`${inputCls} min-h-[76px]`}
              />
              {reviewErr ? <p className="mt-1 text-[13px] font-medium text-[#B53717]">{reviewErr}</p> : null}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => handleReview("approved")} className={btnPrimary}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "approveInspection")}</span>
              </button>
              <button type="button" onClick={() => handleReview("returned")} className={btnDanger}>
                {t(lang, "returnInspection")}
              </button>
            </div>
          </section>
        ) : null}

        {/* Progress Bar & Section Outline Split */}
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Left Outline & Accurate Progress */}
          <aside className="space-y-4">
            <div className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-5 space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[14px] font-semibold text-[#3D424D]">
                  {t(lang, "progressLabel")}
                </span>
                <span className="text-[18px] font-semibold tabular-nums text-[#121519]">
                  {progress.percent}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECE8DF]">
                <div
                  className="h-full bg-[#121519] transition-all"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              <p className="text-[13px] tabular-nums text-[#5B564D]">
                {progress.answeredCount} / {progress.totalQuestions}{" "}
                {lang === "ar" ? "إجابات مكتملة" : "questions answered"}
              </p>
              <p className="text-[13px] tabular-nums text-[#5B564D]">
                {progress.requiredAnsweredCount} / {progress.requiredTotal}{" "}
                {lang === "ar" ? "حقول إلزامية" : "required complete"}
              </p>
              {progress.flaggedCount > 0 ? (
                <p className="text-[13px] font-semibold text-[#925B0D] tabular-nums">
                  {progress.flaggedCount}{" "}
                  {lang === "ar" ? "إجابة معلّمة كملاحظة" : "flagged for Finding derivation"}
                </p>
              ) : null}
            </div>

            <nav className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] divide-y divide-[#E7E2D7]" aria-label="Inspection sections">
              {template.sections.map((sec, idx) => {
                const active = idx === activeSectionIdx
                const secAnswered = sec.questions.filter((q) => {
                  const a = inspection.answers[q.id]
                  if (!a) return false
                  const hasVal =
                    a.value !== null &&
                    a.value !== "" &&
                    !(Array.isArray(a.value) && a.value.length === 0)
                  const hasPhoto = q.type === "photo" && (a.evidence?.length ?? 0) > 0
                  return hasVal || hasPhoto
                }).length
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSectionIdx(idx)}
                    aria-current={active ? "step" : undefined}
                    className={`flex w-full items-center justify-between gap-2 px-4 py-3.5 text-start text-[14px] transition-colors ${
                      active ? "bg-[#ECE8DF] font-semibold text-[#121519]" : "text-[#3D424D] hover:bg-[#F5F2EB]"
                    }`}
                  >
                    <span className="min-w-0 truncate">
                      {idx + 1}. {pick(sec.title, lang)}
                    </span>
                    <span className="shrink-0 text-[12px] tabular-nums text-[#7A756A]">
                      {secAnswered}/{sec.questions.length}
                    </span>
                  </button>
                )
              })}
            </nav>
          </aside>

          {/* Active Section Field Runner */}
          <div className="space-y-5">
            <section className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
              <div className="border-b border-[#DDD7CA] px-6 py-5">
                <p className="text-[13px] font-medium text-[#7A756A]">
                  {t(lang, "sectionOf")} {activeSectionIdx + 1} {t(lang, "ofWord")}{" "}
                  {template.sections.length}
                </p>
                <h2 className="mt-1 text-[21px] font-semibold text-[#14171D]">
                  {pick(currentSection.title, lang)}
                </h2>
                {currentSection.description ? (
                  <p className="mt-1 text-[14px] text-[#5B564D]">{pick(currentSection.description, lang)}</p>
                ) : null}
              </div>

              <div className="divide-y divide-[#E7E2D7]">
                {currentSection.questions.map((q, qIdx) => {
                  const ans = getAnswer(q.id)
                  return (
                    <div key={q.id} className="space-y-4 p-6">
                      <div className="space-y-1">
                        <p className="text-[16px] font-semibold leading-snug text-[#14171D]">
                          <span className="tabular-nums text-[#7A756A]">{qIdx + 1}. </span>
                          {pick(q.label, lang)}
                          {q.required ? (
                            <span className="ms-1 text-red-600" aria-label={t(lang, "required")}>
                              *
                            </span>
                          ) : null}
                        </p>
                        {q.helpText ? (
                          <p className="text-[14px] text-[#5B564D]">{pick(q.helpText, lang)}</p>
                        ) : null}
                      </div>

                      {/* Large Touch-Friendly Controls */}
                      {q.type === "yes_no" ? (
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            disabled={!isEditable}
                            onClick={() => updateAnswer(q, { value: true })}
                            className={`min-h-[48px] min-w-[120px] rounded-[5px] border px-5 text-[15px] font-semibold transition-colors ${
                              ans.value === true
                                ? "border-emerald-700 bg-emerald-700 text-white"
                                : "border-[#C9C1B2] bg-[#FAF8F4] text-[#3D424D] hover:bg-[#F5F2EB]"
                            }`}
                          >
                            {lang === "ar" ? "نعم — سليم" : "Yes — Compliant"}
                          </button>
                          <button
                            type="button"
                            disabled={!isEditable}
                            onClick={() => updateAnswer(q, { value: false })}
                            className={`min-h-[48px] min-w-[120px] rounded-[5px] border px-5 text-[15px] font-semibold transition-colors ${
                              ans.value === false
                                ? "border-red-700 bg-red-700 text-white"
                                : "border-[#C9C1B2] bg-[#FAF8F4] text-[#3D424D] hover:bg-[#F5F2EB]"
                            }`}
                          >
                            {lang === "ar" ? "لا — غير مطابق" : "No — Non-Compliant"}
                          </button>
                        </div>
                      ) : q.type === "photo" ? (
                        <div className="space-y-3">
                          {isEditable ? (
                            <div className="flex flex-wrap items-center gap-3">
                              <label className={`${btnSecondary} cursor-pointer`}>
                                <Camera className="h-4 w-4" aria-hidden="true" />
                                <span>{t(lang, "attachDemoEvidence")}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handleFileInput(q, e)}
                                  className="sr-only"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  attachEvidence(q, "forklift-mast-inspection.svg", SAMPLE_PHOTO_SVG_DATA_URL)
                                }
                                className={btnSecondary}
                              >
                                <FileImage className="h-4 w-4" aria-hidden="true" />
                                <span>{t(lang, "useSamplePhoto")}</span>
                              </button>
                            </div>
                          ) : null}
                          <p className="text-[13px] text-[#7A756A]">{t(lang, "evidenceBuilderNotice")}</p>
                        </div>
                      ) : (
                        <input
                          type={q.type === "number" ? "number" : q.type === "date" ? "date" : "text"}
                          disabled={!isEditable}
                          value={typeof ans.value === "string" ? ans.value : ""}
                          onChange={(e) => updateAnswer(q, { value: e.target.value })}
                          placeholder={lang === "ar" ? "أدخل الإجابة هنا..." : "Enter response..."}
                          className={`${inputCls} min-h-[48px]`}
                        />
                      )}

                      {/* Evidence Preview Thumbnails */}
                      {(ans.evidence?.length ?? 0) > 0 ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {ans.evidence?.map((ev) => (
                            <div key={ev.id} className="overflow-hidden rounded-[5px] border border-[#DDD7CA] bg-[#F5F2EB]">
                              {ev.dataUrl ? (
                                <img
                                  src={ev.dataUrl}
                                  alt={ev.fileName}
                                  referrerPolicy="no-referrer"
                                  className="h-36 w-full bg-[#FAF8F4] object-contain p-1.5"
                                />
                              ) : null}
                              <div className="px-3 py-2 text-[13px]">
                                <p className="truncate font-semibold text-[#3D424D]">{ev.fileName}</p>
                                <p className="text-[#5B564D]">
                                  {ev.state === "uploading_simulated"
                                    ? t(lang, "evidenceUploading")
                                    : ev.state === "attached_simulated"
                                      ? t(lang, "evidenceAttached")
                                      : t(lang, "evidenceLocalPreview")}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : null}

                      {/* Notes + Optional Demo Evidence Attachment for Non-Photo Questions + Flag Toggle */}
                      <div className="space-y-3 pt-1">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <label className="inline-flex cursor-pointer items-center gap-2 text-[14px] font-medium text-[#3D424D]">
                            <input
                              type="checkbox"
                              disabled={!isEditable}
                              checked={ans.flaggedAsFinding}
                              onChange={(e) => updateAnswer(q, { flaggedAsFinding: e.target.checked })}
                              className="h-4 w-4 accent-red-700"
                            />
                            <Flag className="h-4 w-4 text-[#925B0D]" aria-hidden="true" />
                            <span>{t(lang, "flagAsFinding")}</span>
                          </label>

                          {isEditable && q.type !== "photo" ? (
                            <button
                              type="button"
                              onClick={() =>
                                attachEvidence(q, `evidence-${q.id}.svg`, SAMPLE_PHOTO_SVG_DATA_URL)
                              }
                              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#121519] hover:underline"
                            >
                              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t(lang, "useSamplePhoto")}</span>
                            </button>
                          ) : null}
                        </div>

                        {ans.flaggedAsFinding ? (
                          <div className="space-y-2.5 rounded-[5px] border border-amber-300 bg-[#FBF1DF]/80 p-3.5">
                            <p className="text-[14px] font-medium text-amber-950">
                              {t(lang, "flaggedWillDerive")}
                            </p>
                            <textarea
                              disabled={!isEditable}
                              rows={2}
                              value={ans.notes ?? ""}
                              onChange={(e) => updateAnswer(q, { notes: e.target.value })}
                              placeholder={
                                lang === "ar"
                                  ? "صف الملاحظة الميدانية (مثال: تسرب زيت عند أسطوانة الرفع)..."
                                  : "Describe the observed issue (e.g. Hydraulic oil seepage observed at mast lift cylinder)..."
                              }
                              className={`${inputCls} min-h-[70px]`}
                            />
                          </div>
                        ) : null}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Section Pagination Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DDD7CA] bg-[#F5F2EB] px-6 py-4">
                <button
                  type="button"
                  disabled={activeSectionIdx === 0}
                  onClick={() => setActiveSectionIdx((i) => Math.max(0, i - 1))}
                  className={btnSecondary}
                >
                  {t(lang, "previous")}
                </button>
                {activeSectionIdx < template.sections.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setActiveSectionIdx((i) => i + 1)}
                    className={btnPrimary}
                  >
                    <span>{t(lang, "next")}</span>
                    <DirectionalArrow lang={lang} />
                  </button>
                ) : isEditable ? (
                  <button
                    type="button"
                    disabled={!progress.canSubmit}
                    onClick={() => setConfirmOpen(true)}
                    className={btnPrimary}
                  >
                    <span>{t(lang, "submitInspection")}</span>
                    <DirectionalArrow lang={lang} />
                  </button>
                ) : null}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t(lang, "confirmSubmitTitle")}
        description={t(lang, "confirmSubmitBody")}
        footer={
          <>
            <button type="button" onClick={() => setConfirmOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="button" onClick={confirmSubmit} className={btnPrimary}>
              {t(lang, "confirm")}
            </button>
          </>
        }
      >
        <div className="space-y-3 text-[15px] text-[#3D424D]">
          <p>
            <strong>{t(lang, "progressLabel")}:</strong> {progress.answeredCount} / {progress.totalQuestions} ({progress.percent}%)
          </p>
          <p>
            <strong>{lang === "ar" ? "الملاحظات التي سيتم استخراجها:" : "Findings to be derived:"}</strong>{" "}
            <span className="tabular-nums font-semibold text-[#925B0D]">{progress.flaggedCount}</span>
          </p>
          <p className="text-[13px] text-[#7A756A]">{t(lang, "simulatedNote")}</p>
        </div>
      </Modal>
    </PrototypeShell>
  )
}
