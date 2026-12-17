"use client"

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { Search, AlertTriangle } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { isActionOverdue } from "@/lib/rules"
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

export default function CorrectiveActionsPage() {
  const { lang, actions, sites, people, persona, todayIso } = usePrototype()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [siteFilter, setSiteFilter] = useState("all")
  const [assigneeFilter, setAssigneeFilter] = useState("all")
  const [onlyOverdue, setOnlyOverdue] = useState(false)
  const [onlyMine, setOnlyMine] = useState(persona.id === "action_assignee")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return actions.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false
      if (priorityFilter !== "all" && a.priority !== priorityFilter) return false
      if (siteFilter !== "all" && a.siteId !== siteFilter) return false
      if (assigneeFilter !== "all" && a.assigneePersonId !== assigneeFilter) return false
      if (onlyOverdue && !isActionOverdue(a, todayIso)) return false
      if (onlyMine && persona.personId && a.assigneePersonId !== persona.personId) return false
      if (q) {
        const hay = `${a.referenceCode} ${a.title.en} ${a.title.ar} ${a.description.en}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [
    actions,
    assigneeFilter,
    onlyMine,
    onlyOverdue,
    persona.personId,
    priorityFilter,
    search,
    siteFilter,
    statusFilter,
    todayIso,
  ])

  const overdueCount = actions.filter((a) => isActionOverdue(a, todayIso)).length

  return (
    <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navActions") }]}>
      <div className="space-y-6">
      <PageHeader
        title={t(lang, "navActions")}
        subtitle={t(lang, "actionsSubtitle")}
        meta={
          overdueCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#B53717]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              {lang === "ar"
                ? `${overdueCount} إجراء متأخر يتطلب متابعة فورية`
                : `${overdueCount} overdue corrective action${overdueCount === 1 ? "" : "s"} requiring follow-up`}
            </span>
          ) : null
        }
      />

      {/* Filter Panel */}
      <div className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-1">
            <Search
              className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A756A] start-3"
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
            <option value="in_progress">{t(lang, "statusInProgress")}</option>
            <option value="closure_requested">{t(lang, "statusClosureRequested")}</option>
            <option value="closed">{t(lang, "statusClosed")}</option>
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

          <select
            aria-label={t(lang, "filterByAssignee")}
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className={selectCls}
          >
            <option value="all">{`${t(lang, "filterByAssignee")}: ${t(lang, "all")}`}</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {pick(p.displayName, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-5 border-t border-[#E7E2D7] pt-3 text-[14px]">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[#3D424D]">
            <input
              type="checkbox"
              checked={onlyOverdue}
              onChange={(e) => setOnlyOverdue(e.target.checked)}
              className="h-4 w-4 rounded border-[#C9C1B2] text-[#121519]"
            />
            {t(lang, "onlyOverdue")}
          </label>
          {persona.personId ? (
            <label className="inline-flex cursor-pointer items-center gap-2 text-[#3D424D]">
              <input
                type="checkbox"
                checked={onlyMine}
                onChange={(e) => setOnlyMine(e.target.checked)}
                className="h-4 w-4 rounded border-[#C9C1B2] text-[#121519]"
              />
              {t(lang, "myActionsOnly")}
            </label>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={t(lang, "noResults")}
          description={
            lang === "ar"
              ? "لا توجد إجراءات تصحيحية مطابقة لمعايير التصفية الحالية."
              : "No corrective actions match your current filter selection."
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] md:block">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
                  <th className="px-4 py-3 text-start">{lang === "ar" ? "الإجراء" : "Corrective Action"}</th>
                  <th className="px-4 py-3 text-start">{t(lang, "filterBySite")}</th>
                  <th className="px-4 py-3 text-start">{t(lang, "filterByAssignee")}</th>
                  <th className="px-4 py-3 text-start">{t(lang, "closureDue")}</th>
                  <th className="px-4 py-3 text-start">{t(lang, "filterByPriority")}</th>
                  <th className="px-4 py-3 text-start">{t(lang, "filterByStatus")}</th>
                  <th className="px-4 py-3 text-end">{lang === "ar" ? "فتح" : "Open"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
                {filtered.map((action) => {
                  const site = sites.find((s) => s.id === action.siteId)
                  const assignee = people.find((p) => p.id === action.assigneePersonId)
                  const overdue = isActionOverdue(action, todayIso)
                  return (
                    <tr
                      key={action.id}
                      className={overdue ? "bg-[#FCEAE4]/35 hover:bg-[#FCEAE4]/60" : "hover:bg-[#F5F2EB]/70"}
                    >
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/preview/hse/actions/${action.id}`}
                          className="font-semibold text-[#14171D] hover:text-[#D9461F]"
                        >
                          <bdi dir="ltr" className="me-2 font-mono text-[13px] text-[#7A756A]">
                            {action.referenceCode}
                          </bdi>
                          {pick(action.title, lang)}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-[#3D424D]">
                        {site ? pick(site.name, lang) : "—"}
                      </td>
                      <td className="px-4 py-3.5 text-[#3D424D]">
                        {assignee ? pick(assignee.displayName, lang) : "—"}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[#3D424D]">
                        <bdi dir="ltr" className={overdue ? "font-semibold text-[#B53717]" : ""}>
                          {action.closureDueDate}
                        </bdi>
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityLabel priority={action.priority} lang={lang} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusLabel status={action.status} lang={lang} overdue={overdue} />
                      </td>
                      <td className="px-4 py-3.5 text-end">
                        <Link
                          href={`/preview/hse/actions/${action.id}`}
                          className="inline-flex items-center gap-1 font-medium text-[#121519] hover:underline"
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

          {/* Mobile Stack */}
          <div className="space-y-3 md:hidden">
            {filtered.map((action) => {
              const site = sites.find((s) => s.id === action.siteId)
              const assignee = people.find((p) => p.id === action.assigneePersonId)
              const overdue = isActionOverdue(action, todayIso)
              return (
                <Link
                  key={action.id}
                  href={`/preview/hse/actions/${action.id}`}
                  className={`block rounded-[6px] border bg-[#FAF8F4] p-4 ${
                    overdue ? "border-[#F2C3B5] bg-[#FCEAE4]/20" : "border-[#DDD7CA]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <bdi dir="ltr" className="font-mono text-[13px] font-medium text-[#7A756A]">
                      {action.referenceCode}
                    </bdi>
                    <PriorityLabel priority={action.priority} lang={lang} />
                  </div>
                  <p className="mt-1.5 text-[15px] font-semibold text-[#14171D]">
                    {pick(action.title, lang)}
                  </p>
                  <p className="mt-1 text-[13px] text-[#5B564D]">
                    {site ? pick(site.name, lang) : "—"} ·{" "}
                    {assignee ? pick(assignee.displayName, lang) : "—"}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E2D7] pt-3">
                    <StatusLabel status={action.status} lang={lang} overdue={overdue} />
                    <bdi dir="ltr" className="text-[13px] tabular-nums text-[#5B564D]">
                      {action.closureDueDate}
                    </bdi>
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
