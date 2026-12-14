"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  MapPin,
  ClipboardCheck,
  FileWarning,
  Image as ImageIcon,
  Plus,
  CheckCircle2,
} from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { PriorityLevel } from "@/lib/types"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  EmptyState,
  Modal,
  PageHeader,
  PrimaryLinkButton,
  PriorityLabel,
  RestrictedNotice,
  SecondaryLinkButton,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
  selectCls,
} from "@/components/ui"

export default function FindingDetailPage() {
  const params = useParams<{ findingId: string }>()
  const router = useRouter()
  const {
    lang,
    findings,
    sites,
    inspections,
    actions,
    people,
    capabilities,
    createCorrectiveAction,
  } = usePrototype()

  const finding = findings.find((f) => f.id === params.findingId)

  const defaultAssignee =
    people.find((p) => p.email.includes("omar"))?.id ?? people[0]?.id ?? ""

  const [modalOpen, setModalOpen] = useState(false)
  const [titleEn, setTitleEn] = useState(
    finding ? `Resolve: ${finding.title.en}` : ""
  )
  const [titleAr, setTitleAr] = useState(
    finding ? `معالجة: ${finding.title.ar}` : ""
  )
  const [descriptionEn, setDescriptionEn] = useState(
    finding
      ? `Address safety observation raised during inspection: ${finding.description.en}`
      : ""
  )
  const [assigneeId, setAssigneeId] = useState(defaultAssignee)
  const [priority, setPriority] = useState<PriorityLevel>(finding?.priority ?? "high")
  const [responseDueDate, setResponseDueDate] = useState("2026-12-16")
  const [planDueDate, setPlanDueDate] = useState("2026-12-18")
  const [closureDueDate, setClosureDueDate] = useState("2026-12-22")

  if (!finding) {
    return (
      <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navFindings"), href: "/preview/hse/findings" }]}>
        <EmptyState
          title={lang === "ar" ? "الملاحظة غير موجودة" : "Finding not found"}
          description={
            lang === "ar"
              ? "قد تكون هذه الملاحظة تابعة لشركة أخرى أو تمت إعادة ضبط البيانات التجريبية."
              : "This finding may belong to another tenant or sample data was reset."
          }
          action={<SecondaryLinkButton href="/preview/hse/findings">{t(lang, "navFindings")}</SecondaryLinkButton>}
        />
      </PrototypeShell>
    )
  }

  const site = sites.find((s) => s.id === finding.siteId)
  const inspection = inspections.find((i) => i.id === finding.inspectionId)
  const linkedAction = actions.find((a) => a.id === finding.linkedActionId)
  const linkedAssignee = linkedAction
    ? people.find((p) => p.id === linkedAction.assigneePersonId)
    : null

  const openCreateModal = () => {
    setTitleEn(`Resolve: ${finding.title.en}`)
    setTitleAr(`معالجة: ${finding.title.ar}`)
    setDescriptionEn(`Corrective work required for: ${finding.description.en}`)
    setAssigneeId(defaultAssignee)
    setPriority(finding.priority)
    setModalOpen(true)
  }

  const handleCreateAction = (e: React.FormEvent) => {
    e.preventDefault()
    if (!titleEn.trim() || !assigneeId) return
    const created = createCorrectiveAction({
      findingId: finding.id,
      titleEn,
      titleAr,
      descriptionEn,
      descriptionAr: descriptionEn,
      assigneePersonId: assigneeId,
      priority,
      responseDueDate,
      planDueDate,
      closureDueDate,
    })
    setModalOpen(false)
    if (created) {
      router.push(`/preview/hse/actions/${created.id}`)
    }
  }

  return (
    <PrototypeShell
      space="hse"
      breadcrumbs={[
        { label: t(lang, "navFindings"), href: "/preview/hse/findings" },
        { label: finding.referenceCode },
      ]}
    >
      <div className="space-y-6">
      <PageHeader
        meta={
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <Link href="/preview/hse/findings" className="text-[#2554C7] hover:underline">
              {t(lang, "navFindings")}
            </Link>
            <span>/</span>
            <bdi dir="ltr" className="font-mono font-medium text-slate-700">
              {finding.referenceCode}
            </bdi>
          </div>
        }
        title={pick(finding.title, lang)}
        subtitle={
          lang === "ar"
            ? `تم الرصد بتاريخ ${finding.raisedAt} بواسطة ${pick(finding.raisedBy, lang)}`
            : `Raised on ${finding.raisedAt} by ${pick(finding.raisedBy, lang)}`
        }
        secondaryAction={
          <SecondaryLinkButton href="/preview/hse/findings">
            {t(lang, "back")}
          </SecondaryLinkButton>
        }
        action={
          linkedAction ? (
            <PrimaryLinkButton href={`/preview/hse/actions/${linkedAction.id}`}>
              {t(lang, "openActionDetail")}
              <DirectionalArrow lang={lang} />
            </PrimaryLinkButton>
          ) : capabilities.canCreateAction ? (
            <button type="button" onClick={openCreateModal} className={btnPrimary}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t(lang, "createCorrectiveAction")}
            </button>
          ) : null
        }
      />

      {/* Core 7-Question Structured Detail Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* 1. What was found */}
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-slate-900">
                <FileWarning className="h-5 w-5 text-slate-500" aria-hidden="true" />
                <h2 className="text-[17px] font-semibold">{t(lang, "whatWasFound")}</h2>
              </div>
              <div className="flex items-center gap-3">
                <PriorityLabel priority={finding.priority} lang={lang} />
                <StatusLabel status={finding.status} lang={lang} />
              </div>
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-800">
              {pick(finding.description, lang)}
            </p>
          </section>

          {/* 3 & 4. Source Inspection, Question & Recorded Answer + Evidence */}
          <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-slate-900">
              <ClipboardCheck className="h-5 w-5 text-slate-500" aria-hidden="true" />
              <h2 className="text-[17px] font-semibold">{t(lang, "sourceInspection")}</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="text-[13px] font-medium text-slate-500">
                  {lang === "ar" ? "التفتيش المصدر" : "Source Inspection"}
                </p>
                {inspection ? (
                  <Link
                    href={`/preview/hse/inspections/${inspection.id}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#2554C7] hover:underline"
                  >
                    <bdi dir="ltr">{inspection.referenceCode}</bdi> — {pick(inspection.title, lang)}
                  </Link>
                ) : (
                  <p className="mt-1 text-[15px] text-slate-700">—</p>
                )}
              </div>

              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="text-[13px] font-medium text-slate-500">
                  {t(lang, "whereFound")}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[15px] font-semibold text-slate-900">
                  <MapPin className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  {site ? `${pick(site.name, lang)} (${site.code})` : "—"}
                </p>
                {site ? (
                  <p className="mt-0.5 text-[13px] text-slate-500">{pick(site.location, lang)}</p>
                ) : null}
              </div>
            </div>

            <div className="rounded-md border border-slate-200 p-4">
              <p className="text-[13px] font-medium text-slate-500">
                {lang === "ar" ? "سؤال التفتيش" : "Inspection Question"}
              </p>
              <p className="mt-1 text-[15px] font-medium text-slate-900">
                {pick(finding.questionLabel, lang)}
              </p>
              <div className="mt-3 border-t border-slate-100 pt-3">
                <p className="text-[13px] font-medium text-slate-500">{t(lang, "recordedAnswer")}</p>
                <p className="mt-1 text-[15px] text-slate-800">{pick(finding.recordedAnswer, lang)}</p>
              </div>
            </div>

            <div>
              <p className="text-[14px] font-semibold text-slate-900">
                {lang === "ar" ? "الأدلة والصور المرفقة" : "Attached Evidence"}
              </p>
              {finding.evidence.length === 0 ? (
                <p className="mt-2 text-[14px] text-slate-500">
                  {lang === "ar"
                    ? "لم يتم إرفاق صور مع هذه الملاحظة."
                    : "No evidence files were attached to this observation."}
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {finding.evidence.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50 p-3"
                    >
                      {ev.dataUrl ? (
                        <img
                          src={ev.dataUrl}
                          alt={ev.fileName}
                          className="h-14 w-14 shrink-0 rounded border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded border border-slate-200 bg-white text-slate-400">
                          <ImageIcon className="h-6 w-6" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-medium text-slate-900">
                          <bdi dir="ltr">{ev.fileName}</bdi>
                        </p>
                        <p className="text-[12px] text-slate-500">
                          <bdi dir="ltr">{ev.sizeLabel}</bdi> · {ev.uploadedAt}
                        </p>
                        <p className="mt-1 text-[12px] text-slate-600">
                          {t(lang, "evidenceAttached")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Linked Corrective Action & Next Step */}
        <div className="space-y-6 lg:col-span-4">
          <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-[17px] font-semibold text-slate-900">{t(lang, "linkedAction")}</h2>

            {linkedAction ? (
              <div className="space-y-4">
                <div className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <bdi dir="ltr" className="font-mono text-[13px] font-semibold text-slate-600">
                      {linkedAction.referenceCode}
                    </bdi>
                    <StatusLabel status={linkedAction.status} lang={lang} />
                  </div>
                  <p className="text-[15px] font-semibold text-slate-900">
                    {pick(linkedAction.title, lang)}
                  </p>
                  <div className="space-y-1 text-[13px] text-slate-600">
                    <p>
                      <span className="font-medium text-slate-700">
                        {t(lang, "filterByAssignee")}:
                      </span>{" "}
                      {linkedAssignee ? pick(linkedAssignee.displayName, lang) : "—"}
                    </p>
                    <p>
                      <span className="font-medium text-slate-700">
                        {t(lang, "closureDue")}:
                      </span>{" "}
                      <bdi dir="ltr">{linkedAction.closureDueDate}</bdi>
                    </p>
                  </div>
                </div>
                <PrimaryLinkButton href={`/preview/hse/actions/${linkedAction.id}`}>
                  {t(lang, "openActionDetail")}
                  <DirectionalArrow lang={lang} />
                </PrimaryLinkButton>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[14px] leading-relaxed text-slate-600">
                  {t(lang, "noActionYet")}
                </p>
                {capabilities.canCreateAction ? (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className={`${btnPrimary} w-full`}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {t(lang, "createCorrectiveAction")}
                  </button>
                ) : (
                  <RestrictedNotice
                    lang={lang}
                    title={t(lang, "restrictedAction")}
                    detail={
                      lang === "ar"
                        ? "يتطلب إنشاء إجراء تصحيحي صلاحية مدير أو مسؤول سلامة."
                        : "Creating and assigning Corrective Actions requires a Company Admin, Superadmin, or HSE Reviewer role."
                    }
                  />
                )}
              </div>
            )}
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-[#2554C7]" aria-hidden="true" />
              {lang === "ar" ? "الخطوة التالية الموصى بها" : "Recommended Next Step"}
            </div>
            <p className="text-[14px] leading-relaxed text-slate-600">
              {linkedAction
                ? linkedAction.status === "closed"
                  ? lang === "ar"
                    ? "تم إغلاق الإجراء التصحيحي المرتبط والتحقق من معالجة هذه الملاحظة."
                    : "The linked Corrective Action is closed and verified. This Finding is resolved."
                  : lang === "ar"
                    ? "تابع تنفيذ الإجراء التصحيحي المرتبط وتأكد من رفع أدلة المعالجة قبل تاريخ الإغلاق."
                    : "Open the linked Corrective Action to track work updates, evidence, and closure verification."
                : lang === "ar"
                  ? "أنشئ إجراءً تصحيحياً وأسنده إلى المسؤول المختص مع تحديد تواريخ الاستجابة والخطة والإغلاق."
                  : "Create a Corrective Action, assign an owner, and set clear response, plan, and closure due dates."}
            </p>
          </section>
        </div>
      </div>

      {/* Create Corrective Action Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t(lang, "createCorrectiveAction")}
        description={
          lang === "ar"
            ? `مرتبط مباشرة بالملاحظة ${finding.referenceCode} في الموقع ${site ? pick(site.name, lang) : ""}.`
            : `Directly linked to ${finding.referenceCode} at ${site ? pick(site.name, lang) : ""}.`
        }
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="create-action-form" className={btnPrimary}>
              {t(lang, "createCorrectiveAction")}
            </button>
          </>
        }
      >
        <form id="create-action-form" onSubmit={handleCreateAction} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-slate-800">
              {lang === "ar" ? "عنوان الإجراء (إنجليزي)" : "Action Title (English)"}
            </label>
            <input
              required
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-slate-800">
              {lang === "ar" ? "عنوان الإجراء (عربي)" : "Action Title (Arabic)"}
            </label>
            <input
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[14px] font-medium text-slate-800">
                {t(lang, "filterByAssignee")}
              </label>
              <select
                required
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className={`${selectCls} w-full`}
              >
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {pick(person.displayName, lang)} — {pick(person.jobTitle, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[14px] font-medium text-slate-800">
                {t(lang, "filterByPriority")}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className={`${selectCls} w-full`}
              >
                <option value="critical">{t(lang, "priorityCritical")}</option>
                <option value="high">{t(lang, "priorityHigh")}</option>
                <option value="medium">{t(lang, "priorityMedium")}</option>
                <option value="low">{t(lang, "priorityLow")}</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-slate-800">
              {lang === "ar" ? "نطاق العمل التصحيحي" : "Corrective Work Scope"}
            </label>
            <textarea
              rows={3}
              required
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                {t(lang, "responseDue")}
              </label>
              <input
                type="date"
                required
                value={responseDueDate}
                onChange={(e) => setResponseDueDate(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                {t(lang, "planDue")}
              </label>
              <input
                type="date"
                required
                value={planDueDate}
                onChange={(e) => setPlanDueDate(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700">
                {t(lang, "closureDue")}
              </label>
              <input
                type="date"
                required
                value={closureDueDate}
                onChange={(e) => setClosureDueDate(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </form>
      </Modal>
      </div>
    </PrototypeShell>
  )
}
