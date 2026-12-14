"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  AlertTriangle,
  Check,
  Clock,
  History,
  MessageSquare,
  Paperclip,
  RefreshCw,
  UserCheck,
} from "lucide-react"
import { usePrototype } from "@/lib/store"
import { isActionOverdue } from "@/lib/rules"
import { pick, t } from "@/lib/i18n"
import type { ActionStatus, EvidenceRecord } from "@/lib/types"
import { PrototypeShell } from "@/components/shell"
import {
  EmptyState,
  Modal,
  PageHeader,
  PriorityLabel,
  RestrictedNotice,
  SecondaryLinkButton,
  StatusLabel,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputCls,
  selectCls,
} from "@/components/ui"

const STEPS: { key: ActionStatus; labelKey: "lifecycleOpen" | "lifecycleInProgress" | "lifecycleClosureRequested" | "lifecycleClosed" }[] = [
  { key: "open", labelKey: "lifecycleOpen" },
  { key: "in_progress", labelKey: "lifecycleInProgress" },
  { key: "closure_requested", labelKey: "lifecycleClosureRequested" },
  { key: "closed", labelKey: "lifecycleClosed" },
]

export default function CorrectiveActionDetailPage() {
  const params = useParams<{ actionId: string }>()
  const {
    lang,
    actions,
    findings,
    inspections,
    sites,
    people,
    persona,
    capabilities,
    todayIso,
    transitionActionStatus,
    addActionComment,
    reassignAction,
    pushToast,
  } = usePrototype()

  const action = actions.find((a) => a.id === params.actionId)

  const [loadedRevision, setLoadedRevision] = useState<number>(action?.revision ?? 1)
  const [conflictDetected, setConflictDetected] = useState(false)
  const [commentBody, setCommentBody] = useState("")
  const [attachDemoPhoto, setAttachDemoPhoto] = useState(false)
  const [returnModalOpen, setReturnModalOpen] = useState(false)
  const [returnReason, setReturnReason] = useState("")
  const [returnError, setReturnError] = useState("")

  useEffect(() => {
    if (action) {
      setLoadedRevision(action.revision)
      setConflictDetected(false)
    }
  }, [action?.id, action?.revision])

  if (!action) {
    return (
      <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navActions"), href: "/preview/hse/actions" }]}>
        <EmptyState
          title={lang === "ar" ? "الإجراء غير موجود" : "Corrective Action not found"}
          description={
            lang === "ar"
              ? "لم يتم العثور على هذا الإجراء في الشركة النشطة."
              : "This corrective action could not be found in the active tenant."
          }
          action={<SecondaryLinkButton href="/preview/hse/actions">{t(lang, "navActions")}</SecondaryLinkButton>}
        />
      </PrototypeShell>
    )
  }

  const finding = findings.find((f) => f.id === action.findingId)
  const inspection = inspections.find((i) => i.id === action.inspectionId)
  const site = sites.find((s) => s.id === action.siteId)
  const assignee = people.find((p) => p.id === action.assigneePersonId)
  const overdue = isActionOverdue(action, todayIso)
  const currentStepIndex = STEPS.findIndex((s) => s.key === action.status)

  const canWorkAction =
    persona.id === "platform_owner" ||
    persona.id === "company_superadmin" ||
    persona.id === "company_admin" ||
    (persona.personId && persona.personId === action.assigneePersonId)

  const runTransition = (nextStatus: ActionStatus, reason?: string) => {
    const res = transitionActionStatus({
      actionId: action.id,
      nextStatus,
      expectedRevision: loadedRevision,
      reason,
    })
    if (!res.ok) {
      if (res.error === "stale_revision") {
        setConflictDetected(true)
        pushToast(
          lang === "ar"
            ? "تعارض إصدار: تم تعديل الإجراء بواسطة مستخدم آخر."
            : "Revision conflict: refresh latest state before retrying.",
          "warning"
        )
      } else if (res.error === "reason_required") {
        setReturnError(t(lang, "returnReasonLabel"))
      } else {
        pushToast(t(lang, "restrictedAction"), "warning")
      }
      return false
    }
    setConflictDetected(false)
    setReturnError("")
    return true
  }

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (returnReason.trim().length < 5) {
      setReturnError(t(lang, "returnReasonLabel"))
      return
    }
    const ok = runTransition("in_progress", returnReason)
    if (ok) {
      setReturnReason("")
      setReturnModalOpen(false)
    }
  }

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentBody.trim()) return
    const demoEvidence: EvidenceRecord | undefined = attachDemoPhoto
      ? {
          id: `ev-cmt-${Date.now()}`,
          fileName: "corrective_verification_demo.jpg",
          sizeLabel: "640 KB",
          mimeType: "image/jpeg",
          state: "attached_simulated",
          uploadedAt: todayIso,
          uploadedBy: persona.name,
        }
      : undefined
    addActionComment(action.id, commentBody, demoEvidence)
    setCommentBody("")
    setAttachDemoPhoto(false)
  }

  const simulateStale = () => {
    setLoadedRevision(Math.max(0, action.revision - 1))
    pushToast(
      lang === "ar"
        ? "تمت محاكاة نسخة قديمة. جرّب تغيير الحالة الآن لرؤية معالجة التعارض."
        : "Stale revision simulated. Try a status transition to see conflict protection.",
      "info"
    )
  }

  return (
    <PrototypeShell
      space="hse"
      breadcrumbs={[
        { label: t(lang, "navActions"), href: "/preview/hse/actions" },
        { label: action.referenceCode },
      ]}
    >
      <div className="space-y-6">
      <PageHeader
        meta={
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <Link href="/preview/hse/actions" className="text-[#2554C7] hover:underline">
              {t(lang, "navActions")}
            </Link>
            <span>/</span>
            <bdi dir="ltr" className="font-mono font-medium text-slate-700">
              {action.referenceCode}
            </bdi>
            <span>·</span>
            <span className="text-slate-500">
              {lang === "ar" ? `إصدار ${action.revision}` : `Rev #${action.revision}`}
            </span>
          </div>
        }
        title={pick(action.title, lang)}
        subtitle={
          site
            ? `${pick(site.name, lang)} (${site.code}) · ${t(lang, "filterByAssignee")}: ${
                assignee ? pick(assignee.displayName, lang) : "—"
              }`
            : undefined
        }
        secondaryAction={
          <SecondaryLinkButton href="/preview/hse/actions">{t(lang, "back")}</SecondaryLinkButton>
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            <PriorityLabel priority={action.priority} lang={lang} />
            <StatusLabel status={action.status} lang={lang} overdue={overdue} />
          </div>
        }
      />

      {/* Stale revision conflict banner */}
      {conflictDetected ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-[14px] text-red-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
              <p>{t(lang, "staleConflictBanner")}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoadedRevision(action.revision)
                setConflictDetected(false)
                pushToast(
                  lang === "ar"
                    ? `تم تحديث السجل إلى الإصدار ${action.revision}.`
                    : `Loaded latest revision (#${action.revision}).`,
                  "success"
                )
              }}
              className={btnSecondary}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {t(lang, "refreshRecord")}
            </button>
          </div>
        </div>
      ) : null}

      {/* Lifecycle Stepper */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIndex || action.status === "closed"
            const isCurrent = idx === currentStepIndex && action.status !== "closed"
            return (
              <li
                key={step.key}
                className={`flex items-center gap-3 rounded-md border px-3.5 py-3 ${
                  isCurrent
                    ? "border-[#2554C7] bg-blue-50/60"
                    : isCompleted
                      ? "border-emerald-200 bg-emerald-50/50"
                      : "border-slate-200 bg-slate-50/60"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                    isCompleted
                      ? "bg-emerald-700 text-white"
                      : isCurrent
                        ? "bg-[#2554C7] text-white"
                        : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {isCompleted ? <Check className="h-4 w-4" aria-hidden="true" /> : idx + 1}
                </span>
                <span
                  className={`text-[14px] font-medium ${
                    isCurrent || isCompleted ? "text-slate-900" : "text-slate-500"
                  }`}
                >
                  {t(lang, step.labelKey)}
                </span>
              </li>
            )
          })}
        </ol>

        {/* Workflow Actions Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            {action.status === "open" ? (
              canWorkAction ? (
                <button
                  type="button"
                  onClick={() => runTransition("in_progress")}
                  className={btnPrimary}
                >
                  {t(lang, "startWork")}
                </button>
              ) : (
                <span className="text-[14px] text-slate-600">
                  {lang === "ar"
                    ? "يمكن للمكلّف أو المدير بدء العمل على هذا الإجراء."
                    : "The assigned owner or an Admin can start work on this action."}
                </span>
              )
            ) : null}

            {action.status === "in_progress" ? (
              canWorkAction ? (
                <button
                  type="button"
                  onClick={() => runTransition("closure_requested")}
                  className={btnPrimary}
                >
                  {t(lang, "requestClosure")}
                </button>
              ) : (
                <span className="text-[14px] text-slate-600">
                  {lang === "ar"
                    ? "بانتظار طلب الإغلاق من المكلّف بعد استكمال العمل."
                    : "Awaiting closure request from the assigned owner."}
                </span>
              )
            ) : null}

            {action.status === "closure_requested" ? (
              capabilities.canCloseOrReturnAction ? (
                <>
                  <button
                    type="button"
                    onClick={() => runTransition("closed")}
                    className={btnPrimary}
                  >
                    {t(lang, "approveAndClose")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReturnModalOpen(true)}
                    className={btnDanger}
                  >
                    {t(lang, "returnToWork")}
                  </button>
                </>
              ) : (
                <RestrictedNotice
                  lang={lang}
                  title={
                    lang === "ar"
                      ? "التحقق من الإغلاق مخصص لمراجع الإغلاق"
                      : "Closure verification requires a Closure Reviewer"
                  }
                  detail={
                    lang === "ar"
                      ? "يمكنك التبديل إلى دور «مراجع إغلاق HSE» من شريط المعاينة بالأعلى لاعتماد الإغلاق أو إعادته."
                      : "Switch to the Closure Reviewer role in the preview bar above to verify and close or return this action."
                  }
                />
              )
            ) : null}

            {action.status === "closed" ? (
              <span className="inline-flex items-center gap-2 text-[14px] font-medium text-emerald-800">
                <Check className="h-4 w-4" aria-hidden="true" />
                {lang === "ar"
                  ? "تم التحقق وإغلاق هذا الإجراء التصحيحي نهائياً."
                  : "Verified and closed. Source Finding is marked resolved."}
              </span>
            ) : null}
          </div>

          {action.status !== "closed" ? (
            <button
              type="button"
              onClick={simulateStale}
              className="text-[13px] font-medium text-slate-500 underline-offset-4 hover:text-slate-800 hover:underline"
            >
              {t(lang, "simulateConflict")}
            </button>
          ) : null}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Column: Overview, Updates, Audit History */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-[17px] font-semibold text-slate-900">
              {lang === "ar" ? "نطاق العمل والارتباط المصدر" : "Corrective Scope & Traceability"}
            </h2>
            <p className="text-[15px] leading-relaxed text-slate-800">
              {pick(action.description, lang)}
            </p>
            <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[12px] font-medium uppercase tracking-wide text-slate-500">
                  {lang === "ar" ? "الملاحظة المصدر" : "Source Finding"}
                </p>
                {finding ? (
                  <Link
                    href={`/preview/hse/findings/${finding.id}`}
                    className="mt-1 block text-[14px] font-semibold text-[#2554C7] hover:underline"
                  >
                    <bdi dir="ltr">{finding.referenceCode}</bdi> — {pick(finding.title, lang)}
                  </Link>
                ) : (
                  <span className="text-[14px] text-slate-600">—</span>
                )}
              </div>
              <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[12px] font-medium uppercase tracking-wide text-slate-500">
                  {lang === "ar" ? "التفتيش المصدر" : "Source Inspection"}
                </p>
                {inspection ? (
                  <Link
                    href={`/preview/hse/inspections/${inspection.id}`}
                    className="mt-1 block text-[14px] font-semibold text-[#2554C7] hover:underline"
                  >
                    <bdi dir="ltr">{inspection.referenceCode}</bdi> — {pick(inspection.title, lang)}
                  </Link>
                ) : (
                  <span className="text-[14px] text-slate-600">—</span>
                )}
              </div>
            </div>
          </section>

          {/* Work Updates & Comments */}
          <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-slate-900">
              <MessageSquare className="h-5 w-5 text-slate-500" aria-hidden="true" />
              <h2 className="text-[17px] font-semibold">{t(lang, "workUpdates")}</h2>
            </div>

            {action.comments.length === 0 ? (
              <p className="text-[14px] text-slate-500">
                {lang === "ar"
                  ? "لا توجد تحديثات عمل بعد. أضف تحديثاً لتوثيق خطوات المعالجة."
                  : "No work updates yet. Post an update to document remediation progress."}
              </p>
            ) : (
              <div className="space-y-3">
                {action.comments.map((cmt) => (
                  <div
                    key={cmt.id}
                    className="rounded-md border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                      <span className="font-semibold text-slate-900">
                        {pick(cmt.authorName, lang)}{" "}
                        <span className="font-normal text-slate-500">
                          · {pick(cmt.authorRole, lang)}
                        </span>
                      </span>
                      <bdi dir="ltr" className="text-slate-500">
                        {cmt.createdAt}
                      </bdi>
                    </div>
                    <p className="mt-2 text-[14px] leading-relaxed text-slate-800">{cmt.body}</p>
                    {cmt.evidence ? (
                      <div className="mt-2.5 inline-flex items-center gap-2 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] text-slate-700">
                        <Paperclip className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <bdi dir="ltr">{cmt.evidence.fileName}</bdi>
                        <span className="text-slate-400">· {t(lang, "evidenceAttached")}</span>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            {action.status !== "closed" ? (
              <form onSubmit={handleCommentSubmit} className="space-y-3 border-t border-slate-100 pt-4">
                <textarea
                  rows={3}
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder={t(lang, "updatePlaceholder")}
                  className={inputCls}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-slate-700">
                    <input
                      type="checkbox"
                      checked={attachDemoPhoto}
                      onChange={(e) => setAttachDemoPhoto(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#2554C7]"
                    />
                    {lang === "ar"
                      ? "إرفاق صورة تحقق تجريبية (محاكاة)"
                      : "Attach sample completion photo (simulated)"}
                  </label>
                  <button
                    type="submit"
                    disabled={!commentBody.trim()}
                    className={btnSecondary}
                  >
                    {t(lang, "addWorkUpdate")}
                  </button>
                </div>
              </form>
            ) : null}
          </section>

          {/* Audit History */}
          <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-slate-900">
              <History className="h-5 w-5 text-slate-500" aria-hidden="true" />
              <h2 className="text-[17px] font-semibold">{t(lang, "auditHistory")}</h2>
            </div>
            <ol className="space-y-3">
              {action.history.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-col gap-1 border-b border-slate-100 pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div>
                    <p className="text-[14px] font-medium text-slate-900">
                      {pick(entry.summary, lang)}
                    </p>
                    {entry.reason ? (
                      <p className="mt-1 rounded bg-red-50 px-2.5 py-1.5 text-[13px] text-red-800">
                        {lang === "ar" ? "السبب المسجّل: " : "Recorded reason: "}
                        {entry.reason}
                      </p>
                    ) : null}
                    <p className="mt-0.5 text-[12px] text-slate-500">
                      {pick(entry.actorName, lang)}
                    </p>
                  </div>
                  <bdi dir="ltr" className="shrink-0 text-[12px] tabular-nums text-slate-500">
                    {entry.timestamp}
                  </bdi>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Right Context Panel: Ownership & 3 Due Dates */}
        <div className="space-y-6 lg:col-span-4">
          <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-slate-900">
              <Clock className="h-5 w-5 text-slate-500" aria-hidden="true" />
              <h2 className="text-[17px] font-semibold">{t(lang, "ownershipDates")}</h2>
            </div>

            <dl className="divide-y divide-slate-100 text-[14px]">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500">{t(lang, "filterByAssignee")}</dt>
                <dd className="font-semibold text-slate-900">
                  {assignee ? pick(assignee.displayName, lang) : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500">{t(lang, "responseDue")}</dt>
                <dd className="font-medium tabular-nums text-slate-800">
                  <bdi dir="ltr">{action.responseDueDate}</bdi>
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500">{t(lang, "planDue")}</dt>
                <dd className="font-medium tabular-nums text-slate-800">
                  <bdi dir="ltr">{action.planDueDate}</bdi>
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500">{t(lang, "closureDue")}</dt>
                <dd
                  className={`font-semibold tabular-nums ${
                    overdue ? "text-red-700" : "text-slate-900"
                  }`}
                >
                  <bdi dir="ltr">{action.closureDueDate}</bdi>
                </dd>
              </div>
            </dl>

            {capabilities.canCreateAction && action.status !== "closed" ? (
              <div className="border-t border-slate-100 pt-4">
                <label className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-slate-700">
                  <UserCheck className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  {t(lang, "reassignAction")}
                </label>
                <select
                  value={action.assigneePersonId}
                  onChange={(e) => reassignAction(action.id, e.target.value)}
                  className={`${selectCls} w-full`}
                >
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {pick(p.displayName, lang)}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </section>
        </div>
      </div>

      {/* Mandatory Return Reason Modal */}
      <Modal
        open={returnModalOpen}
        onClose={() => {
          setReturnModalOpen(false)
          setReturnError("")
        }}
        title={t(lang, "returnToWork")}
        description={t(lang, "returnReasonLabel")}
        footer={
          <>
            <button
              type="button"
              onClick={() => setReturnModalOpen(false)}
              className={btnSecondary}
            >
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="return-action-form" className={btnDanger}>
              {t(lang, "returnToWork")}
            </button>
          </>
        }
      >
        <form id="return-action-form" onSubmit={handleReturnSubmit} className="space-y-3">
          <textarea
            rows={4}
            required
            value={returnReason}
            onChange={(e) => {
              setReturnReason(e.target.value)
              setReturnError("")
            }}
            placeholder={
              lang === "ar"
                ? "مثال: يرجى إرفاق صورة بعد تركيب الحاجز الجديد وإعادة الاختبار."
                : "Example: Please attach photo verification of the replacement guard and test sign-off."
            }
            className={inputCls}
          />
          {returnError ? <p className="text-[13px] font-medium text-red-700">{returnError}</p> : null}
        </form>
      </Modal>
      </div>
    </PrototypeShell>
  )
}
