"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import {
  PageHeader,
  PrimaryLinkButton,
  StatusLabel,
  selectCls,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"

export default function InspectionsRegisterPage() {
  const { lang, capabilities, inspections, sites, companyForms, people, findings } = usePrototype()

  const [statusFilter, setStatusFilter] = useState("all")
  const [siteFilter, setSiteFilter] = useState("all")
  const [templateFilter, setTemplateFilter] = useState("all")
  const [query, setQuery] = useState("")

  const filtered = inspections.filter((insp) => {
    if (statusFilter !== "all" && insp.status !== statusFilter) return false
    if (siteFilter !== "all" && insp.siteId !== siteFilter) return false
    if (templateFilter !== "all" && insp.templateId !== templateFilter) return false
    const q = query.trim().toLowerCase()
    if (!q) return true
    return `${insp.referenceCode} ${insp.title.en} ${insp.title.ar}`.toLowerCase().includes(q)
  })

  return (
    <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navInspections") }]}>
      <div className="space-y-6">
        <PageHeader
          title={t(lang, "navInspections")}
          subtitle={t(lang, "inspectionsSubtitle")}
          action={
            capabilities.canStartInspection ? (
              <PrimaryLinkButton href="/preview/hse/inspections/new">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "startInspection")}</span>
              </PrimaryLinkButton>
            ) : null
          }
        />

        {/* Practical Filters */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, "search")}
            aria-label={t(lang, "search")}
            className="min-h-[42px] rounded-md border border-slate-300 bg-white px-3.5 text-[14px]"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label={t(lang, "filterByStatus")}
            className={selectCls}
          >
            <option value="all">{t(lang, "filterByStatus")}: {t(lang, "all")}</option>
            <option value="in_progress">{t(lang, "statusInProgress")}</option>
            <option value="submitted">{t(lang, "statusSubmitted")}</option>
            <option value="approved">{t(lang, "statusApproved")}</option>
            <option value="returned">{t(lang, "statusReturned")}</option>
          </select>
          <select
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            aria-label={t(lang, "filterBySite")}
            className={selectCls}
          >
            <option value="all">{t(lang, "filterBySite")}: {t(lang, "all")}</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>{pick(s.name, lang)}</option>
            ))}
          </select>
          <select
            value={templateFilter}
            onChange={(e) => setTemplateFilter(e.target.value)}
            aria-label={t(lang, "filterByTemplate")}
            className={selectCls}
          >
            <option value="all">{t(lang, "filterByTemplate")}: {t(lang, "all")}</option>
            {companyForms.map((f) => (
              <option key={f.id} value={f.id}>{pick(f.title, lang)}</option>
            ))}
          </select>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[13px] font-semibold text-slate-600">
                  <th className="px-5 py-3.5 text-start">{lang === "ar" ? "التفتيش" : "Inspection"}</th>
                  <th className="px-5 py-3.5 text-start">{t(lang, "filterBySite")}</th>
                  <th className="px-5 py-3.5 text-start">{lang === "ar" ? "المفتش" : "Inspector"}</th>
                  <th className="px-5 py-3.5 text-start">{t(lang, "filterByStatus")}</th>
                  <th className="px-5 py-3.5 text-start">{lang === "ar" ? "التحديث" : "Updated"}</th>
                  <th className="px-5 py-3.5 text-end">{lang === "ar" ? "الخطوة التالية" : "Next Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-[14px]">
                {filtered.map((insp) => {
                  const site = sites.find((s) => s.id === insp.siteId)
                  const tpl = companyForms.find((f) => f.id === insp.templateId)
                  const inspector = people.find((p) => p.id === insp.inspectorPersonId)
                  const derivedCount = findings.filter((f) => f.inspectionId === insp.id).length
                  return (
                    <tr key={insp.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <Link
                          href={`/preview/hse/inspections/${insp.id}`}
                          className="font-semibold text-slate-900 hover:text-[#2554C7]"
                        >
                          {pick(insp.title, lang)}
                        </Link>
                        <p className="mt-0.5 text-[13px] text-slate-500">
                          <bdi dir="ltr">{insp.referenceCode}</bdi> ·{" "}
                          {tpl ? pick(tpl.title, lang) : "—"}
                          {derivedCount > 0 ? ` · ${derivedCount} ${t(lang, "navFindings")}` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {site ? pick(site.name, lang) : "—"}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {inspector ? pick(inspector.displayName, lang) : "—"}
                      </td>
                      <td className="px-5 py-4">
                        <StatusLabel status={insp.status} lang={lang} />
                        {insp.reviewStage ? (
                          <p className="mt-1 text-[12px] text-slate-500">{pick(insp.reviewStage, lang)}</p>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 tabular-nums text-slate-600">
                        <bdi dir="ltr">{insp.updatedAt}</bdi>
                      </td>
                      <td className="px-5 py-4 text-end">
                        <Link
                          href={`/preview/hse/inspections/${insp.id}`}
                          className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 bg-white px-3 text-[13px] font-semibold text-[#2554C7] hover:border-[#2554C7]"
                        >
                          {insp.status === "in_progress" || insp.status === "returned"
                            ? lang === "ar"
                              ? "متابعة المنفّذ"
                              : "Continue Runner"
                            : insp.status === "submitted" && capabilities.canReviewInspection
                              ? lang === "ar"
                                ? "مراجعة"
                                : "Review"
                              : t(lang, "open")}
                        </Link>
                      </td>
                    </tr>
                  )
                })}
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                      {t(lang, "noResults")}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-slate-200 md:hidden">
            {filtered.map((insp) => {
              const site = sites.find((s) => s.id === insp.siteId)
              return (
                <Link
                  key={insp.id}
                  href={`/preview/hse/inspections/${insp.id}`}
                  className="block space-y-2 p-4 hover:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[15px] font-semibold text-slate-900">{pick(insp.title, lang)}</p>
                    <StatusLabel status={insp.status} lang={lang} />
                  </div>
                  <p className="text-[13px] text-slate-500">
                    <bdi dir="ltr">{insp.referenceCode}</bdi> · {site ? pick(site.name, lang) : "—"} ·{" "}
                    <bdi dir="ltr">{insp.updatedAt}</bdi>
                  </p>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </PrototypeShell>
  )
}
