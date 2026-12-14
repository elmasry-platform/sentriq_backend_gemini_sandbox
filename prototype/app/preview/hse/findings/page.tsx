"use client"

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { Search, AlertTriangle } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  EmptyState,
  PageHeader,
  PriorityLabel,
  StatusLabel,
  inputCls,
  selectCls,
} from "@/components/ui"

export default function FindingsRegisterPage() {
  const { lang, findings, sites, inspections, actions } = usePrototype()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [siteFilter, setSiteFilter] = useState<string>("all")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return findings.filter((f) => {
      if (statusFilter !== "all" && f.status !== statusFilter) return false
      if (priorityFilter !== "all" && f.priority !== priorityFilter) return false
      if (siteFilter !== "all" && f.siteId !== siteFilter) return false
      if (q) {
        const hay = `${f.referenceCode} ${f.title.en} ${f.title.ar} ${f.description.en} ${f.description.ar}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [findings, priorityFilter, search, siteFilter, statusFilter])

  const openWithoutAction = findings.filter((f) => !f.linkedActionId && f.status !== "resolved").length

  return (
    <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navFindings") }]}>
      <div className="space-y-6">
      <PageHeader
        title={t(lang, "navFindings")}
        subtitle={t(lang, "findingsSubtitle")}
        meta={
          openWithoutAction > 0 ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              {lang === "ar"
                ? `${openWithoutAction} ملاحظة مفتوحة بانتظار إنشاء إجراء تصحيحي`
                : `${openWithoutAction} open finding${openWithoutAction === 1 ? "" : "s"} awaiting a Corrective Action`}
            </span>
          ) : null
        }
      />

      {/* Filter Bar */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 start-3"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(lang, "search")}
              className={`${inputCls} ps-9`}
            />
          </div>

          <select
            aria-label={t(lang, "filterByStatus")}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={selectCls}
          >
            <option value="all">{`${t(lang, "filterByStatus")}: ${t(lang, "all")}`}</option>
            <option value="open">{t(lang, "statusOpen")}</option>
            <option value="action_assigned">{t(lang, "statusActionAssigned")}</option>
            <option value="in_progress">{t(lang, "statusInProgress")}</option>
            <option value="resolved">{t(lang, "statusResolved")}</option>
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
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={t(lang, "noResults")}
          description={
            lang === "ar"
              ? "جرّب توسيع معايير التصفية أو تنفيذ تفتيش ميداني مع تعليم إجابة غير مطابقة."
              : "Adjust your filters or complete a field inspection with a flagged answer to derive new Findings."
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-lg border border-slate-200 bg-white md:block">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[13px] font-semibold text-slate-600">
                  <th className="px-4 py-3 text-start">{lang === "ar" ? "الملاحظة" : "Finding"}</th>
                  <th className="px-4 py-3 text-start">{t(lang, "filterBySite")}</th>
                  <th className="px-4 py-3 text-start">{lang === "ar" ? "التفتيش المصدر" : "Source Inspection"}</th>
                  <th className="px-4 py-3 text-start">{t(lang, "filterByPriority")}</th>
                  <th className="px-4 py-3 text-start">{t(lang, "filterByStatus")}</th>
                  <th className="px-4 py-3 text-start">{t(lang, "linkedAction")}</th>
                  <th className="px-4 py-3 text-end">{lang === "ar" ? "إجراء" : "Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-[14px]">
                {filtered.map((finding) => {
                  const site = sites.find((s) => s.id === finding.siteId)
                  const inspection = inspections.find((i) => i.id === finding.inspectionId)
                  const linkedAction = actions.find((a) => a.id === finding.linkedActionId)
                  return (
                    <tr key={finding.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/preview/hse/findings/${finding.id}`}
                          className="font-semibold text-slate-900 hover:text-[#2554C7]"
                        >
                          <bdi dir="ltr" className="me-2 font-mono text-[13px] text-slate-500">
                            {finding.referenceCode}
                          </bdi>
                          {pick(finding.title, lang)}
                        </Link>
                        <p className="mt-0.5 line-clamp-1 text-[13px] text-slate-500">
                          {pick(finding.description, lang)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {site ? pick(site.name, lang) : "—"}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {inspection ? (
                          <Link
                            href={`/preview/hse/inspections/${inspection.id}`}
                            className="text-[#2554C7] hover:underline"
                          >
                            <bdi dir="ltr">{inspection.referenceCode}</bdi>
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityLabel priority={finding.priority} lang={lang} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusLabel status={finding.status} lang={lang} />
                      </td>
                      <td className="px-4 py-3.5">
                        {linkedAction ? (
                          <Link
                            href={`/preview/hse/actions/${linkedAction.id}`}
                            className="font-medium text-[#2554C7] hover:underline"
                          >
                            <bdi dir="ltr">{linkedAction.referenceCode}</bdi>
                          </Link>
                        ) : (
                          <span className="text-[13px] text-slate-500">
                            {lang === "ar" ? "غير مسند بعد" : "Unassigned"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-end">
                        <Link
                          href={`/preview/hse/findings/${finding.id}`}
                          className="inline-flex items-center gap-1 font-medium text-[#2554C7] hover:underline"
                        >
                          {t(lang, "open")}
                          <DirectionalArrow lang={lang} className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Stack */}
          <div className="space-y-3 md:hidden">
            {filtered.map((finding) => {
              const site = sites.find((s) => s.id === finding.siteId)
              const linkedAction = actions.find((a) => a.id === finding.linkedActionId)
              return (
                <Link
                  key={finding.id}
                  href={`/preview/hse/findings/${finding.id}`}
                  className="block rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <bdi dir="ltr" className="font-mono text-[13px] font-medium text-slate-500">
                      {finding.referenceCode}
                    </bdi>
                    <PriorityLabel priority={finding.priority} lang={lang} />
                  </div>
                  <p className="mt-1.5 text-[15px] font-semibold text-slate-900">
                    {pick(finding.title, lang)}
                  </p>
                  <p className="mt-1 text-[13px] text-slate-600">
                    {site ? pick(site.name, lang) : "—"} · <bdi dir="ltr">{finding.raisedAt}</bdi>
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <StatusLabel status={finding.status} lang={lang} />
                    <span className="text-[13px] font-medium text-[#2554C7]">
                      {linkedAction ? (
                        <bdi dir="ltr">{linkedAction.referenceCode}</bdi>
                      ) : lang === "ar" ? (
                        "إنشاء إجراء"
                      ) : (
                        "Review & assign"
                      )}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </>
      )}
      </div>
    </PrototypeShell>
  )
}
