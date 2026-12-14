"use client"

import React from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  InfoBanner,
  PageHeader,
  PrimaryLinkButton,
  PriorityLabel,
  StatusLabel,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { isActionOverdue } from "@/lib/rules"

export default function HseOverviewPage() {
  const {
    lang,
    persona,
    capabilities,
    activeCompany,
    sites,
    companyForms,
    inspections,
    findings,
    actions,
    activities,
    todayIso,
  } = usePrototype()

  const publishedForms = companyForms.filter((f) => f.status === "published")
  const canLaunchInspection =
    capabilities.canStartInspection && publishedForms.length > 0 && sites.length > 0

  const inspectionsNeedingAction = inspections.filter(
    (i) => i.status === "in_progress" || i.status === "submitted" || i.status === "returned"
  )
  const openFindings = findings.filter((f) => f.status !== "resolved")
  const openActions = actions.filter((a) => a.status !== "closed")
  const closureAwaiting = actions.filter((a) => a.status === "closure_requested")
  const overdueActions = openActions.filter((a) => isActionOverdue(a, todayIso))

  const isEmployeeFocus =
    persona.id === "employee_inspector" || persona.id === "action_assignee"

  const breakdownBar = (count: number, total: number, barColor: string) => {
    const pct = total === 0 ? 0 : Math.round((count / total) * 100)
    return (
      <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-100">
        <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
    )
  }

  return (
    <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navHseOverview") }]}>
      <div className="space-y-8">
        <PageHeader
          meta={
            <span>
              {pick(activeCompany.name, lang)} · {t(lang, "sampleDataTag")} ·{" "}
              <bdi dir="ltr">{todayIso}</bdi>
            </span>
          }
          title={t(lang, "navHseOverview")}
          subtitle={t(lang, "hseOverviewSubtitle")}
          action={
            canLaunchInspection ? (
              <PrimaryLinkButton href="/preview/hse/inspections/new">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "startInspection")}</span>
              </PrimaryLinkButton>
            ) : capabilities.canStartInspection && sites.length === 0 ? (
              <PrimaryLinkButton href="/preview/company/structure/sites">
                <span>{t(lang, "goToSites")}</span>
                <DirectionalArrow lang={lang} />
              </PrimaryLinkButton>
            ) : null
          }
        />

        {isEmployeeFocus ? (
          <InfoBanner
            title={t(lang, "myAssignedWorkTitle")}
            body={t(lang, "myAssignedWorkDesc")}
            tone="blue"
          />
        ) : null}

        {/* Four Clean Operational KPIs */}
        <div className="grid divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x rtl:lg:divide-x-reverse">
          <Link href="/preview/hse/inspections" className="block p-5 hover:bg-slate-50">
            <p className="text-[14px] font-medium text-slate-600">
              {lang === "ar" ? "تفتيش قيد الإجراء أو المراجعة" : "Inspections Active / In Review"}
            </p>
            <p className="mt-2 text-[32px] font-semibold leading-none tabular-nums text-slate-900">
              {inspectionsNeedingAction.length}
            </p>
            <p className="mt-2 text-[13px] text-slate-500">
              {lang === "ar" ? `${inspections.length} إجمالي السجل` : `${inspections.length} total in register`}
            </p>
          </Link>

          <Link href="/preview/hse/findings" className="block p-5 hover:bg-slate-50">
            <p className="text-[14px] font-medium text-slate-600">
              {lang === "ar" ? "الملاحظات المفتوحة" : "Open Findings"}
            </p>
            <p className="mt-2 text-[32px] font-semibold leading-none tabular-nums text-slate-900">
              {openFindings.length}
            </p>
            <p className="mt-2 text-[13px] text-slate-500">
              {lang === "ar"
                ? `${openFindings.filter((f) => f.priority === "critical" || f.priority === "high").length} حرجة / عالية`
                : `${openFindings.filter((f) => f.priority === "critical" || f.priority === "high").length} critical or high`}
            </p>
          </Link>

          <Link href="/preview/hse/actions" className="block p-5 hover:bg-slate-50">
            <p className="text-[14px] font-medium text-slate-600">
              {lang === "ar" ? "إجراءات متأخرة / مفتوحة" : "Open / Overdue Actions"}
            </p>
            <p className="mt-2 text-[32px] font-semibold leading-none tabular-nums text-slate-900">
              {openActions.length}
            </p>
            <p className={`mt-2 text-[13px] ${overdueActions.length > 0 ? "font-semibold text-red-700" : "text-slate-500"}`}>
              {lang === "ar" ? `${overdueActions.length} متأخرة` : `${overdueActions.length} overdue`}
            </p>
          </Link>

          <Link href="/preview/hse/actions" className="block p-5 hover:bg-slate-50">
            <p className="text-[14px] font-medium text-slate-600">
              {lang === "ar" ? "بانتظار مراجعة الإغلاق" : "Awaiting Closure Review"}
            </p>
            <p className="mt-2 text-[32px] font-semibold leading-none tabular-nums text-slate-900">
              {closureAwaiting.length}
            </p>
            <p className="mt-2 text-[13px] text-slate-500">
              {lang === "ar"
                ? `${actions.filter((a) => a.status === "closed").length} تم إغلاقها`
                : `${actions.filter((a) => a.status === "closed").length} verified & closed`}
            </p>
          </Link>
        </div>

        {/* Priority Work Area */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-[17px] font-semibold text-slate-900">{t(lang, "priorityWork")}</h2>
              <Link href="/preview/hse/actions" className="text-[14px] font-semibold text-[#2554C7] hover:underline">
                {t(lang, "navActions")}
              </Link>
            </div>
            <div className="divide-y divide-slate-200">
              {openActions.map((act) => {
                const site = sites.find((s) => s.id === act.siteId)
                return (
                  <Link
                    key={act.id}
                    href={`/preview/hse/actions/${act.id}`}
                    className="flex flex-col gap-2 px-5 py-4 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] text-slate-500 tabular-nums">
                        <bdi dir="ltr">{act.referenceCode}</bdi> ·{" "}
                        {site ? pick(site.name, lang) : "—"} · {t(lang, "closureDue")}{" "}
                        <bdi dir="ltr">{act.closureDueDate}</bdi>
                      </p>
                      <p className="mt-0.5 text-[15px] font-medium text-slate-900">
                        {pick(act.title, lang)}
                      </p>
                    </div>
                    <StatusLabel
                      status={act.status}
                      lang={lang}
                      overdue={isActionOverdue(act, todayIso)}
                    />
                  </Link>
                )
              })}

              {openFindings
                .filter((f) => !f.linkedActionId)
                .map((f) => {
                  const site = sites.find((s) => s.id === f.siteId)
                  return (
                    <Link
                      key={f.id}
                      href={`/preview/hse/findings/${f.id}`}
                      className="flex flex-col gap-2 px-5 py-4 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] text-slate-500 tabular-nums">
                          <bdi dir="ltr">{f.referenceCode}</bdi> ·{" "}
                          {site ? pick(site.name, lang) : "—"} · {t(lang, "noActionYet")}
                        </p>
                        <p className="mt-0.5 text-[15px] font-medium text-slate-900">
                          {pick(f.title, lang)}
                        </p>
                      </div>
                      <PriorityLabel priority={f.priority} lang={lang} />
                    </Link>
                  )
                })}

              {openActions.length === 0 && openFindings.filter((f) => !f.linkedActionId).length === 0 ? (
                <p className="px-5 py-8 text-[14px] text-slate-500">
                  {lang === "ar"
                    ? "تمت معالجة جميع الأعمال ذات الأولوية في البيانات التجريبية."
                    : "All priority findings and corrective actions are resolved in the current sample data."}
                </p>
              ) : null}
            </div>
          </div>

          {/* Performance Breakdown */}
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-[17px] font-semibold text-slate-900">
                {t(lang, "performanceSummary")}
              </h2>
              <Link href="/preview/hse/reports" className="text-[14px] font-semibold text-[#2554C7] hover:underline">
                {t(lang, "navReports")}
              </Link>
            </div>
            <div className="space-y-6 p-5">
              {/* Inspections by status */}
              <div className="space-y-2.5">
                <p className="text-[14px] font-semibold text-slate-800">{t(lang, "inspectionsByStatus")}</p>
                {(["in_progress", "submitted", "approved", "returned"] as const).map((st) => {
                  const count = inspections.filter((i) => i.status === st).length
                  return (
                    <div key={st} className="grid grid-cols-[120px_1fr_32px] items-center gap-3 text-[13px]">
                      <span className="text-slate-600">{t(lang, st === "in_progress" ? "statusInProgress" : st === "submitted" ? "statusSubmitted" : st === "approved" ? "statusApproved" : "statusReturned")}</span>
                      {breakdownBar(count, inspections.length, st === "approved" ? "bg-emerald-600" : st === "returned" ? "bg-red-600" : "bg-[#2554C7]")}
                      <span className="text-end font-semibold tabular-nums text-slate-800">{count}</span>
                    </div>
                  )
                })}
              </div>

              {/* Actions by status */}
              <div className="space-y-2.5 border-t border-slate-200 pt-5">
                <p className="text-[14px] font-semibold text-slate-800">{t(lang, "actionsByStatus")}</p>
                {(["open", "in_progress", "closure_requested", "closed"] as const).map((st) => {
                  const count = actions.filter((a) => a.status === st).length
                  return (
                    <div key={st} className="grid grid-cols-[135px_1fr_32px] items-center gap-3 text-[13px]">
                      <span className="text-slate-600">
                        {t(
                          lang,
                          st === "open"
                            ? "lifecycleOpen"
                            : st === "in_progress"
                              ? "lifecycleInProgress"
                              : st === "closure_requested"
                                ? "lifecycleClosureRequested"
                                : "lifecycleClosed"
                        )}
                      </span>
                      {breakdownBar(
                        count,
                        actions.length,
                        st === "closed"
                          ? "bg-emerald-600"
                          : st === "closure_requested"
                            ? "bg-amber-600"
                            : "bg-[#2554C7]"
                      )}
                      <span className="text-end font-semibold tabular-nums text-slate-800">{count}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Recent HSE Activity */}
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-[17px] font-semibold text-slate-900">{t(lang, "recentActivity")}</h2>
          </div>
          <div className="divide-y divide-slate-200">
            {activities.slice(0, 6).map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-[14px] text-slate-800">
                    <span className="font-semibold text-slate-900">{pick(ev.actor, lang)}</span> —{" "}
                    {pick(ev.summary, lang)}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-[13px] tabular-nums text-slate-500">
                    <bdi dir="ltr">{ev.timestamp}</bdi>
                  </span>
                  {ev.href ? (
                    <Link href={ev.href} className="text-[13px] font-semibold text-[#2554C7] hover:underline">
                      {t(lang, "open")}
                    </Link>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PrototypeShell>
  )
}
