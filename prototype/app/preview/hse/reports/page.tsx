"use client"

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { Download } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { isActionOverdue, toCsv } from "@/lib/rules"
import { pick, t } from "@/lib/i18n"
import { PrototypeShell } from "@/components/shell"
import {
  EmptyState,
  PageHeader,
  PriorityLabel,
  StatusLabel,
  btnPrimary,
  selectCls,
} from "@/components/ui"

export default function ReportsPage() {
  const { lang, findings, actions, sites, people, todayIso, pushToast } = usePrototype()
  const [tab, setTab] = useState<"findings" | "actions">("findings")
  const [siteFilter, setSiteFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const filteredFindings = useMemo(() => {
    return findings.filter((f) => {
      if (siteFilter !== "all" && f.siteId !== siteFilter) return false
      if (priorityFilter !== "all" && f.priority !== priorityFilter) return false
      if (statusFilter !== "all" && f.status !== statusFilter) return false
      return true
    })
  }, [findings, priorityFilter, siteFilter, statusFilter])

  const filteredActions = useMemo(() => {
    return actions.filter((a) => {
      if (siteFilter !== "all" && a.siteId !== siteFilter) return false
      if (priorityFilter !== "all" && a.priority !== priorityFilter) return false
      if (statusFilter !== "all" && a.status !== statusFilter) return false
      return true
    })
  }, [actions, priorityFilter, siteFilter, statusFilter])

  const handleExport = () => {
    const csv =
      tab === "findings"
        ? toCsv(
            ["Reference", "Title", "Site", "Priority", "Status", "Raised Date"],
            filteredFindings.map((f) => [
              f.referenceCode,
              pick(f.title, lang),
              sites.find((s) => s.id === f.siteId)?.name.en ?? "",
              f.priority,
              f.status,
              f.raisedAt,
            ])
          )
        : toCsv(
            ["Reference", "Title", "Site", "Assignee", "Priority", "Status", "Closure Due"],
            filteredActions.map((a) => [
              a.referenceCode,
              pick(a.title, lang),
              sites.find((s) => s.id === a.siteId)?.name.en ?? "",
              people.find((p) => p.id === a.assigneePersonId)?.displayName.en ?? "",
              a.priority,
              a.status,
              a.closureDueDate,
            ])
          )

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `sentriq-prototype-${tab}-report-${todayIso}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    pushToast(
      lang === "ar"
        ? "تم تنزيل ملف CSV التجريبي (بيانات النموذج)."
        : "Prototype CSV exported using current filtered sample records."
    )
  }

  const activeCount = tab === "findings" ? filteredFindings.length : filteredActions.length

  return (
    <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navReports") }]}>
      <div className="space-y-6">
      <PageHeader
        title={t(lang, "navReports")}
        subtitle={t(lang, "reportsSubtitle")}
        action={
          <button
            type="button"
            onClick={handleExport}
            disabled={activeCount === 0}
            className={btnPrimary}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t(lang, "exportCsv")}
          </button>
        }
      />

      {/* Tabs + Filters */}
      <div className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD7CA] pb-3">
          <div className="inline-flex rounded-[5px] border border-[#DDD7CA] bg-[#F5F2EB] p-1">
            <button
              type="button"
              onClick={() => {
                setTab("findings")
                setStatusFilter("all")
              }}
              className={`rounded px-4 py-2 text-[14px] font-medium transition-colors ${
                tab === "findings"
                  ? "bg-[#FAF8F4] text-[#14171D] "
                  : "text-[#5B564D] hover:text-[#14171D]"
              }`}
            >
              {t(lang, "findingsReport")} ({filteredFindings.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("actions")
                setStatusFilter("all")
              }}
              className={`rounded px-4 py-2 text-[14px] font-medium transition-colors ${
                tab === "actions"
                  ? "bg-[#FAF8F4] text-[#14171D] "
                  : "text-[#5B564D] hover:text-[#14171D]"
              }`}
            >
              {t(lang, "actionsReport")} ({filteredActions.length})
            </button>
          </div>
          <span className="text-[14px] font-medium text-[#5B564D] tabular-nums">
            {activeCount} {t(lang, "recordsCount")}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            aria-label={t(lang, "filterBySite")}
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            className={selectCls}
          >
            <option value="all">{`${t(lang, "filterBySite")}: ${t(lang, "all")}`}</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {pick(s.name, lang)}
              </option>
            ))}
          </select>

          <select
            aria-label={t(lang, "filterByPriority")}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className={selectCls}
          >
            <option value="all">{`${t(lang, "filterByPriority")}: ${t(lang, "all")}`}</option>
            <option value="critical">{t(lang, "priorityCritical")}</option>
            <option value="high">{t(lang, "priorityHigh")}</option>
            <option value="medium">{t(lang, "priorityMedium")}</option>
            <option value="low">{t(lang, "priorityLow")}</option>
          </select>

          <select
            aria-label={t(lang, "filterByStatus")}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={selectCls}
          >
            <option value="all">{`${t(lang, "filterByStatus")}: ${t(lang, "all")}`}</option>
            {tab === "findings" ? (
              <>
                <option value="open">{t(lang, "statusOpen")}</option>
                <option value="action_assigned">{t(lang, "statusActionAssigned")}</option>
                <option value="in_progress">{t(lang, "statusInProgress")}</option>
                <option value="resolved">{t(lang, "statusResolved")}</option>
              </>
            ) : (
              <>
                <option value="open">{t(lang, "statusOpen")}</option>
                <option value="in_progress">{t(lang, "statusInProgress")}</option>
                <option value="closure_requested">{t(lang, "statusClosureRequested")}</option>
                <option value="closed">{t(lang, "statusClosed")}</option>
              </>
            )}
          </select>
        </div>
      </div>

      {activeCount === 0 ? (
        <EmptyState
          title={t(lang, "noResults")}
          description={
            lang === "ar"
              ? "جرّب تعديل المرشحات لعرض سجلات التقرير."
              : "Adjust the filters above to display report records."
          }
        />
      ) : tab === "findings" ? (
        <div className="overflow-x-auto rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
          <table className="w-full min-w-[640px] border-collapse text-start">
            <thead>
              <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
                <th className="px-4 py-3 text-start">{lang === "ar" ? "المرجع" : "Ref"}</th>
                <th className="px-4 py-3 text-start">{lang === "ar" ? "الملاحظة" : "Finding"}</th>
                <th className="px-4 py-3 text-start">{t(lang, "filterBySite")}</th>
                <th className="px-4 py-3 text-start">{t(lang, "filterByPriority")}</th>
                <th className="px-4 py-3 text-start">{t(lang, "filterByStatus")}</th>
                <th className="px-4 py-3 text-start">{lang === "ar" ? "التاريخ" : "Raised"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
              {filteredFindings.map((f) => {
                const site = sites.find((s) => s.id === f.siteId)
                return (
                  <tr key={f.id} className="hover:bg-[#F5F2EB]/70">
                    <td className="px-4 py-3 font-mono text-[13px] text-[#5B564D]">
                      <Link href={`/preview/hse/findings/${f.id}`} className="text-[#121519] hover:underline">
                        <bdi dir="ltr">{f.referenceCode}</bdi>
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#14171D]">{pick(f.title, lang)}</td>
                    <td className="px-4 py-3 text-[#3D424D]">{site ? pick(site.name, lang) : "—"}</td>
                    <td className="px-4 py-3">
                      <PriorityLabel priority={f.priority} lang={lang} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusLabel status={f.status} lang={lang} />
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#5B564D]">
                      <bdi dir="ltr">{f.raisedAt}</bdi>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
          <table className="w-full min-w-[680px] border-collapse text-start">
            <thead>
              <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
                <th className="px-4 py-3 text-start">{lang === "ar" ? "المرجع" : "Ref"}</th>
                <th className="px-4 py-3 text-start">{lang === "ar" ? "الإجراء" : "Corrective Action"}</th>
                <th className="px-4 py-3 text-start">{t(lang, "filterBySite")}</th>
                <th className="px-4 py-3 text-start">{t(lang, "filterByAssignee")}</th>
                <th className="px-4 py-3 text-start">{t(lang, "closureDue")}</th>
                <th className="px-4 py-3 text-start">{t(lang, "filterByStatus")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
              {filteredActions.map((a) => {
                const site = sites.find((s) => s.id === a.siteId)
                const assignee = people.find((p) => p.id === a.assigneePersonId)
                const overdue = isActionOverdue(a, todayIso)
                return (
                  <tr key={a.id} className="hover:bg-[#F5F2EB]/70">
                    <td className="px-4 py-3 font-mono text-[13px] text-[#5B564D]">
                      <Link href={`/preview/hse/actions/${a.id}`} className="text-[#121519] hover:underline">
                        <bdi dir="ltr">{a.referenceCode}</bdi>
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#14171D]">{pick(a.title, lang)}</td>
                    <td className="px-4 py-3 text-[#3D424D]">{site ? pick(site.name, lang) : "—"}</td>
                    <td className="px-4 py-3 text-[#3D424D]">
                      {assignee ? pick(assignee.displayName, lang) : "—"}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#3D424D]">
                      <bdi dir="ltr">{a.closureDueDate}</bdi>
                    </td>
                    <td className="px-4 py-3">
                      <StatusLabel status={a.status} lang={lang} overdue={overdue} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      </div>
    </PrototypeShell>
  )
}
