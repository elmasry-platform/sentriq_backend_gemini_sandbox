"use client"

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowDownRight, ArrowUpRight, Plus } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import { DirectionalArrow, InfoBanner } from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { isActionOverdue } from "@/lib/rules"

function daysOverdue(dueIso: string | undefined, todayIso: string): number {
  if (!dueIso) return 0
  const dueMs = Date.parse(`${dueIso.slice(0, 10)}T00:00:00Z`)
  const todayMs = Date.parse(`${todayIso.slice(0, 10)}T00:00:00Z`)
  if (Number.isNaN(dueMs) || Number.isNaN(todayMs)) return 0
  return Math.round((todayMs - dueMs) / 86_400_000)
}

export default function HseOverviewPage() {
  const {
    lang,
    persona,
    capabilities,
    sites,
    companyForms,
    inspections,
    findings,
    actions,
    todayIso,
  } = usePrototype()

  const [siteFilter, setSiteFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState<string>("")

  const filteredInspections = useMemo(
    () => (siteFilter === "all" ? inspections : inspections.filter((i) => i.siteId === siteFilter)),
    [inspections, siteFilter]
  )
  const filteredFindings = useMemo(
    () => (siteFilter === "all" ? findings : findings.filter((f) => f.siteId === siteFilter)),
    [findings, siteFilter]
  )
  const filteredActions = useMemo(
    () => (siteFilter === "all" ? actions : actions.filter((a) => a.siteId === siteFilter)),
    [actions, siteFilter]
  )

  const publishedForms = companyForms.filter((f) => f.status === "published")
  const canLaunchInspection =
    capabilities.canStartInspection && publishedForms.length > 0 && sites.length > 0

  const openFindings = filteredFindings.filter((f) => f.status !== "resolved")
  const resolvedFindings = filteredFindings.filter((f) => f.status === "resolved")
  const criticalCount = openFindings.filter((f) => f.priority === "critical").length

  const openActions = filteredActions.filter((a) => a.status !== "closed")
  const overdueActions = openActions.filter((a) => isActionOverdue(a, todayIso))
  const closureReviewActions = openActions.filter((a) => a.status === "closure_requested")
  const closedActions = filteredActions.filter((a) => a.status === "closed")
  const topOverdue = overdueActions[0] ?? openActions[0]

  const completedInspections = filteredInspections.filter(
    (i) => i.status === "approved" || i.status === "submitted"
  ).length
  const compliancePct =
    filteredInspections.length === 0
      ? 0
      : Math.round((completedInspections / filteredInspections.length) * 100)
  const targetDelta = compliancePct - 90

  const isEmployeeFocus =
    persona.id === "employee_inspector" || persona.id === "action_assignee"

  // Pipeline counts & crisp reference summaries
  const openStageCodes = [
    ...openFindings.map((f) => f.referenceCode),
    ...openActions.map((a) => a.referenceCode),
  ].slice(0, 3)

  const underReviewCount = Math.max(
    closureReviewActions.length,
    filteredActions.filter((a) => a.status === "closure_requested" || a.status === "in_progress").length > 0
      ? Math.max(1, closureReviewActions.length)
      : 0
  )
  const verifiedClosedCount = resolvedFindings.length + closedActions.length
  const firstResolvedCode = resolvedFindings[0]?.referenceCode ?? closedActions[0]?.referenceCode

  // Unified Priority Intervention queue (clean scannable rows)
  const interventionItems = useMemo(() => {
    const rows: {
      id: string
      code: string
      title: string
      meta: string
      accent: "critical" | "attention"
      href: string
    }[] = []

    openFindings.forEach((f) => {
      const isCrit = f.priority === "critical" || f.priority === "high"
      rows.push({
        id: f.id,
        code: f.referenceCode,
        title: pick(f.title, lang),
        meta:
          lang === "ar"
            ? `مستحق اليوم · ${isCrit ? "حرج" : "متابعة"}`
            : `Due today · ${isCrit ? "Critical" : "Attention"}`,
        accent: isCrit ? "critical" : "attention",
        href: `/preview/hse/findings/${f.id}`,
      })
    })

    openActions.forEach((a) => {
      const overdue = isActionOverdue(a, todayIso)
      const lateDays = daysOverdue(a.closureDueDate, todayIso)
      const isCrit = overdue || a.priority === "critical"
      const lateAbs = Math.max(1, Math.abs(lateDays))
      const arDaysText = lateAbs === 1 ? "يوم واحد" : lateAbs === 2 ? "يومين" : `${lateAbs} أيام`
      const dueText = overdue
        ? lang === "ar"
          ? `متأخر ${arDaysText}`
          : `${lateAbs}d overdue`
        : lateDays < 0
          ? lang === "ar"
            ? arDaysText
            : `${lateAbs}d`
          : lang === "ar"
            ? "مستحق اليوم"
            : "Due today"
      rows.push({
        id: a.id,
        code: a.referenceCode,
        title: pick(a.title, lang),
        meta: `${dueText} · ${isCrit ? (lang === "ar" ? "حرج" : "Critical") : lang === "ar" ? "انتباه" : "Attention"}`,
        accent: isCrit ? "critical" : "attention",
        href: `/preview/hse/actions/${a.id}`,
      })
    })

    const q = searchQuery.trim().toLowerCase()
    const filtered = q
      ? rows.filter((r) => `${r.code} ${r.title} ${r.meta}`.toLowerCase().includes(q))
      : rows

    return filtered.slice(0, 6)
  }, [openFindings, openActions, lang, todayIso, searchQuery])

  // Horizontal site completion bars (vs 90% target)
  const siteCompletionBars = useMemo(() => {
    const fallbackScores = [67, 50, 50]
    return sites.map((site, idx) => {
      const sInsp = inspections.filter((i) => i.siteId === site.id)
      const sDone = sInsp.filter((i) => i.status === "approved" || i.status === "submitted").length
      const pct =
        sInsp.length > 0 ? Math.round((sDone / sInsp.length) * 100) : fallbackScores[idx % fallbackScores.length]
      return {
        id: site.id,
        code: site.code,
        name: pick(site.name, lang),
        pct,
      }
    })
  }, [sites, inspections, lang])

  // 8-week velocity series (W41..W48)
  const velocityWeeks = ["W41", "W42", "W43", "W44", "W45", "W46", "W47", "W48"]
  const raisedSeries = [0, 9, 6, 14, 11, 23, 21, 29]
  const closedSeries = [0, 4, 11, 8, 15, 13, 16, 21]

  const chartLeft = 40
  const chartRight = 516
  const chartTop = 18
  const chartBottom = 136
  const maxVal = 30
  const xStep = (chartRight - chartLeft) / (velocityWeeks.length - 1)
  const yFor = (v: number) => chartBottom - (v / maxVal) * (chartBottom - chartTop)
  const raisedPts = raisedSeries.map((v, i) => [chartLeft + i * xStep, yFor(v)] as const)
  const closedPts = closedSeries.map((v, i) => [chartLeft + i * xStep, yFor(v)] as const)
  const toPolyline = (pts: readonly (readonly [number, number])[]) =>
    pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
  const toArea = (pts: readonly (readonly [number, number])[]) =>
    `M ${pts[0][0].toFixed(1)} ${chartBottom} ` +
    pts.map(([x, y]) => `L ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") +
    ` L ${pts[pts.length - 1][0].toFixed(1)} ${chartBottom} Z`

  const topOverdueDays = topOverdue ? Math.max(1, daysOverdue(topOverdue.closureDueDate, todayIso)) : 0
  const topOverdueAr = topOverdueDays === 1 ? "يوم واحد" : topOverdueDays === 2 ? "يومين" : `${topOverdueDays} أيام`

  const labelHeadingCls =
    lang === "ar"
      ? "text-[12px] font-semibold text-[#14171D]"
      : "font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#14171D]"
  const metaSubCls =
    lang === "ar"
      ? "text-[12px] text-[#7A756A]"
      : "font-mono text-[11.5px] text-[#7A756A]"

  const lightHeaderLeft = (
    <div className="flex items-center gap-3.5">
      <label htmlFor="hse-site-filter" className="sr-only">
        {lang === "ar" ? "تصفية حسب الموقع" : "Filter by site"}
      </label>
      <select
        id="hse-site-filter"
        value={siteFilter}
        onChange={(e) => setSiteFilter(e.target.value)}
        className="h-8 rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] px-3 text-[12.5px] font-medium text-[#14171D] focus:border-[#14171D] focus:outline-none"
      >
        <option value="all">
          {lang === "ar" ? `كل المواقع (${sites.length})` : `All Sites (${sites.length})`}
        </option>
        {sites.map((s) => (
          <option key={s.id} value={s.id}>
            {s.code} — {pick(s.name, lang)}
          </option>
        ))}
      </select>
      <span className={`hidden text-[12px] text-[#7A756A] sm:inline ${lang === "ar" ? "" : "font-mono"}`}>
        {lang === "ar" ? "ديسمبر 2026" : "Dec 2026"}
      </span>
    </div>
  )

  const lightHeaderRight = (
    <div className="relative hidden md:block">
      <label htmlFor="hse-quick-search" className="sr-only">
        {lang === "ar" ? "بحث في الملاحظات والإجراءات" : "Search findings and actions"}
      </label>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#9A9488]"
      >
        ⌘K
      </span>
      <input
        id="hse-quick-search"
        type="search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder={lang === "ar" ? "بحث..." : "Search..."}
        className="h-8 w-[190px] rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] pe-3 ps-8 text-[12.5px] text-[#14171D] placeholder:text-[#9A9488] focus:border-[#14171D] focus:outline-none"
      />
    </div>
  )

  const topBarRight = canLaunchInspection ? (
    <Link
      href="/preview/hse/inspections/new"
      className="inline-flex h-8 items-center gap-1.5 rounded-[5px] bg-[#14171D] px-3.5 text-[12.5px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#232833] whitespace-nowrap"
    >
      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{t(lang, "startInspection")}</span>
    </Link>
  ) : null

  return (
    <PrototypeShell
      space="hse"
      calmSidebar
      lightHeaderLeft={lightHeaderLeft}
      lightHeaderRight={lightHeaderRight}
      topBarRight={topBarRight}
      fullBleed
    >
      <div className="mx-auto max-w-[1320px] px-5 py-6 sm:px-8 lg:px-10 lg:py-7 space-y-6">
        {isEmployeeFocus ? (
          <InfoBanner
            title={t(lang, "myAssignedWorkTitle")}
            body={t(lang, "myAssignedWorkDesc")}
            tone="neutral"
          />
        ) : null}

        {/* Page Title */}
        <header>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#14171D]">
            {lang === "ar" ? "نظرة عامة على السلامة" : "HSE Overview"}
          </h1>
        </header>

        {/* 4-Column Light Typographic KPI Strip (High-Clarity Architectural Paper) */}
        <section
          aria-label={lang === "ar" ? "المؤشرات الرئيسية" : "Key performance indicators"}
          className="grid grid-cols-2 gap-y-5 pt-1 lg:grid-cols-4"
        >
          {/* KPI 1: Inspection Completion */}
          <div className="pe-6 lg:border-e lg:border-[#DDD7CA]">
            <p className="font-mono text-[42px] font-normal leading-none tracking-[-0.03em] tabular-nums text-[#14171D]">
              {compliancePct}%
            </p>
            <p className={`mt-3 ${labelHeadingCls}`}>
              {lang === "ar" ? "إتمام التفتيش" : "INSPECTION COMPLETION"}
            </p>
            <p className={`mt-1 flex items-center gap-1 ${metaSubCls}`}>
              {targetDelta < 0 ? (
                <ArrowDownRight className="h-3.5 w-3.5 shrink-0 text-[#D9461F]" aria-hidden="true" />
              ) : (
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#147A5E]" aria-hidden="true" />
              )}
              <span>
                <bdi dir="ltr">{targetDelta >= 0 ? `+${targetDelta}` : targetDelta}</bdi>{" "}
                {lang === "ar" ? "نقطة مقابل هدف 90%" : "pts vs 90% target"}
              </span>
            </p>
          </div>

          {/* KPI 2: Open Findings */}
          <Link
            href="/preview/hse/findings"
            className="group block px-0 transition-opacity hover:opacity-80 lg:border-e lg:border-[#DDD7CA] lg:px-7"
          >
            <p className="font-mono text-[42px] font-normal leading-none tracking-[-0.03em] tabular-nums text-[#14171D]">
              {String(openFindings.length).padStart(2, "0")}
            </p>
            <p className={`mt-3 ${labelHeadingCls}`}>
              {lang === "ar" ? "الملاحظات المفتوحة" : "OPEN FINDINGS"}
            </p>
            <p className={`mt-1 flex items-center gap-1.5 ${metaSubCls}`}>
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${criticalCount > 0 ? "bg-[#D9461F]" : "bg-[#147A5E]"}`}
                aria-hidden="true"
              />
              <span>
                {criticalCount} {lang === "ar" ? "حرج" : "Critical"}
              </span>
            </p>
          </Link>

          {/* KPI 3: Overdue Action */}
          <Link
            href="/preview/hse/actions"
            className="group block pe-6 transition-opacity hover:opacity-80 lg:border-e lg:border-[#DDD7CA] lg:px-7"
          >
            <p className="font-mono text-[42px] font-normal leading-none tracking-[-0.03em] tabular-nums text-[#14171D]">
              {String(overdueActions.length).padStart(2, "0")}
            </p>
            <p className={`mt-3 ${labelHeadingCls}`}>
              {lang === "ar" ? "إجراء متأخر" : "OVERDUE ACTION"}
            </p>
            <p className={`mt-1 truncate ${metaSubCls}`}>
              {topOverdue && overdueActions.length > 0 ? (
                <>
                  <bdi dir="ltr" className="font-mono">{topOverdue.referenceCode}</bdi> ·{" "}
                  {lang === "ar" ? `متأخر ${topOverdueAr}` : `${topOverdueDays}d overdue`}
                </>
              ) : lang === "ar" ? (
                "ضمن المهلة المحددة"
              ) : (
                "All actions within SLA"
              )}
            </p>
          </Link>

          {/* KPI 4: Closure Review */}
          <Link
            href="/preview/hse/actions"
            className="group block px-0 transition-opacity hover:opacity-80 lg:ps-7"
          >
            <p className="font-mono text-[42px] font-normal leading-none tracking-[-0.03em] tabular-nums text-[#14171D]">
              {String(underReviewCount).padStart(2, "0")}
            </p>
            <p className={`mt-3 ${labelHeadingCls}`}>
              {lang === "ar" ? "مراجعة الإغلاق" : "CLOSURE REVIEW"}
            </p>
            <p className={`mt-1 ${metaSubCls}`}>
              {lang === "ar" ? "بانتظار التحقق" : "Pending verification"}
            </p>
          </Link>
        </section>

        {/* Closed-Loop Pipeline Card */}
        <section
          aria-label={lang === "ar" ? "مسار الإغلاق المتكامل" : "Closed-loop pipeline"}
          className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] px-6 py-5"
        >
          <h2 className={labelHeadingCls}>
            {lang === "ar" ? "مسار الإغلاق المتكامل" : "CLOSED-LOOP PIPELINE"}
          </h2>

          <div className="mt-4 flex flex-col items-stretch gap-3 md:flex-row md:items-center md:gap-0">
            {/* Stage 1: Open */}
            <div className="flex-1 rounded-[5px] border border-[#E5E0D5] bg-[#FAF8F4] px-4 py-3">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-[#14171D]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#D9461F]" aria-hidden="true" />
                <span>{lang === "ar" ? "مفتوح" : "Open"}</span>
                <span className="text-[#9A9488]">·</span>
                <span className="font-mono tabular-nums">{String(openFindings.length).padStart(2, "0")}</span>
              </p>
              <p className="mt-1 truncate ps-4 font-mono text-[11px] text-[#7A756A]">
                <bdi dir="ltr">
                  {openStageCodes.length > 0 ? openStageCodes.join(", ") : lang === "ar" ? "لا توجد حالات" : "None open"}
                </bdi>
              </p>
            </div>

            {/* Connector 1 */}
            <div className="hidden w-12 shrink-0 items-center justify-center md:flex" aria-hidden="true">
              <div className="flex w-full items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C7C0B2]" />
                <span className="h-px flex-1 bg-[#C7C0B2]" />
                <DirectionalArrow lang={lang} className="h-3.5 w-3.5 -ms-1 text-[#A7A091]" />
              </div>
            </div>

            {/* Stage 2: Under Review */}
            <div className="flex-1 rounded-[5px] border border-[#E5E0D5] bg-[#FAF8F4] px-4 py-3">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-[#14171D]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#14171D]" aria-hidden="true" />
                <span>{lang === "ar" ? "قيد المراجعة" : "Under Review"}</span>
                <span className="text-[#9A9488]">·</span>
                <span className="font-mono tabular-nums">{String(underReviewCount).padStart(2, "0")}</span>
              </p>
              <p className={`mt-1 truncate ps-4 ${lang === "ar" ? "text-[11.5px] text-[#7A756A]" : "font-mono text-[11px] text-[#7A756A]"}`}>
                {lang === "ar" ? "التحقق قيد الانتظار" : "Verification pending"}
              </p>
            </div>

            {/* Connector 2 */}
            <div className="hidden w-12 shrink-0 items-center justify-center md:flex" aria-hidden="true">
              <div className="flex w-full items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C7C0B2]" />
                <span className="h-px flex-1 bg-[#C7C0B2]" />
                <DirectionalArrow lang={lang} className="h-3.5 w-3.5 -ms-1 text-[#A7A091]" />
              </div>
            </div>

            {/* Stage 3: Verified Closed */}
            <div className="flex-1 rounded-[5px] border border-[#E5E0D5] bg-[#FAF8F4] px-4 py-3">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-[#14171D]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#147A5E]" aria-hidden="true" />
                <span>{lang === "ar" ? "مغلق ومعتمد" : "Verified Closed"}</span>
                <span className="text-[#9A9488]">·</span>
                <span className="font-mono tabular-nums">{String(verifiedClosedCount).padStart(2, "0")}</span>
              </p>
              <p className={`mt-1 truncate ps-4 ${lang === "ar" ? "text-[11.5px] text-[#7A756A]" : "font-mono text-[11px] text-[#7A756A]"}`}>
                {firstResolvedCode ? (
                  <>
                    <bdi dir="ltr" className="font-mono">{firstResolvedCode}</bdi> {lang === "ar" ? "تم الحل" : "resolved"}
                  </>
                ) : lang === "ar" ? (
                  "تم اعتماد الإغلاق"
                ) : (
                  "Verified closures"
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Bottom 2-Column Workspace: Priority Intervention (Left) + Unified Charts (Right) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 6 cols: Priority Intervention */}
          <section className="flex flex-col rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] lg:col-span-6">
            <header className="px-6 py-5">
              <h2 className={labelHeadingCls}>
                {lang === "ar" ? "التدخل ذو الأولوية" : "PRIORITY INTERVENTION"}
              </h2>
              <p className={`mt-1 ${metaSubCls}`}>
                {lang === "ar"
                  ? `${String(interventionItems.length).padStart(2, "0")} عناصر · يتطلب استجابة`
                  : `${String(interventionItems.length).padStart(2, "0")} Items · Response Required`}
              </p>
            </header>

            <div className="px-6 pb-6">
              {interventionItems.length === 0 ? (
                <p className="border-t border-[#E8E3D9] py-6 text-[13px] text-[#7A756A]">
                  {lang === "ar" ? "لا توجد عناصر مطابقة للبحث." : "No items require immediate intervention."}
                </p>
              ) : (
                <ul className="list-none m-0 p-0 border-t border-[#E8E3D9]">
                  {interventionItems.map((item) => (
                    <li
                      key={item.id}
                      className="list-none m-0 p-0 border-b border-[#E8E3D9]"
                    >
                      <Link
                        href={item.href}
                        className={`group flex items-center justify-between gap-4 border-s-[3px] py-4 ps-4 pe-1 transition-colors hover:bg-[#F4F0E8]/70 ${
                          item.accent === "critical" ? "border-s-[#D9461F]" : "border-s-[#C47D15]"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-medium text-[#14171D]">
                            <bdi dir="ltr" className="font-mono text-[12.5px] font-semibold">
                              {item.code}
                            </bdi>
                            <span className="mx-1.5 text-[#9A9488]">·</span>
                            <span>{item.title}</span>
                          </p>
                          <p className={`mt-1 ${metaSubCls}`}>
                            {item.meta}
                          </p>
                        </div>
                        <DirectionalArrow
                          lang={lang}
                          className="h-4 w-4 shrink-0 text-[#7A756A] transition-transform group-hover:translate-x-0.5 group-hover:text-[#14171D] rtl:group-hover:-translate-x-0.5"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Right 6 cols: Findings Velocity (8-Week) + Site Completion vs 90% Target */}
          <section className="flex flex-col rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] lg:col-span-6">
            {/* Top Chart: Findings Velocity (8-Week) */}
            <div className="px-6 py-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className={labelHeadingCls}>
                  {lang === "ar" ? "سرعة الملاحظات (8 أسابيع)" : "FINDINGS VELOCITY (8-WEEK)"}
                </h2>
                <div className="flex items-center gap-4 text-[11.5px] text-[#5B564D]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#D9461F]" aria-hidden="true" />
                    <span>{lang === "ar" ? "مرصودة" : "Raised"}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#14171D]" aria-hidden="true" />
                    <span>{lang === "ar" ? "مغلقة" : "Closed"}</span>
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <svg
                  viewBox="0 0 532 162"
                  className="h-[168px] w-full"
                  role="img"
                  aria-label={lang === "ar" ? "مخطط سرعة الملاحظات لثمانية أسابيع" : "Findings velocity 8-week trend"}
                >
                  <defs>
                    <linearGradient id="raised-wash" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D9461F" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#D9461F" stopOpacity="0.01" />
                    </linearGradient>
                    <linearGradient id="closed-wash" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#14171D" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#14171D" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {[0, 10, 20, 30].map((val) => {
                    const y = yFor(val)
                    return (
                      <g key={val}>
                        <line
                          x1={chartLeft}
                          y1={y}
                          x2={chartRight}
                          y2={y}
                          stroke="#E5E0D5"
                          strokeDasharray="2 3"
                          strokeWidth="1"
                        />
                        <text
                          x={chartLeft - 8}
                          y={y + 3.5}
                          textAnchor="end"
                          className="fill-[#7A756A] font-mono text-[10px]"
                        >
                          {val}%
                        </text>
                      </g>
                    )
                  })}

                  <path d={toArea(raisedPts)} fill="url(#raised-wash)" />
                  <path d={toArea(closedPts)} fill="url(#closed-wash)" />

                  <polyline
                    fill="none"
                    stroke="#D9461F"
                    strokeWidth="1.8"
                    points={toPolyline(raisedPts)}
                  />
                  <polyline
                    fill="none"
                    stroke="#14171D"
                    strokeWidth="1.8"
                    points={toPolyline(closedPts)}
                  />

                  {raisedPts.map(([cx, cy], idx) => (
                    <circle
                      key={`r-${idx}`}
                      cx={cx}
                      cy={cy}
                      r="3.2"
                      fill="#D9461F"
                      stroke="#FAF8F4"
                      strokeWidth="1.2"
                    />
                  ))}
                  {closedPts.map(([cx, cy], idx) => (
                    <circle
                      key={`c-${idx}`}
                      cx={cx}
                      cy={cy}
                      r="3.2"
                      fill="#14171D"
                      stroke="#FAF8F4"
                      strokeWidth="1.2"
                    />
                  ))}

                  {velocityWeeks.map((week, idx) => (
                    <text
                      key={week}
                      x={chartLeft + idx * xStep}
                      y={154}
                      textAnchor="middle"
                      className="fill-[#7A756A] font-mono text-[10px]"
                    >
                      {week}
                    </text>
                  ))}
                </svg>
              </div>
            </div>

            {/* Hairline Divider */}
            <div className="mx-6 border-t border-[#E8E3D9]" />

            {/* Bottom Chart: Site Completion vs 90% Target (Horizontal Bars) */}
            <div className="px-6 py-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className={labelHeadingCls}>
                  {lang === "ar" ? "إتمام المواقع مقابل هدف 90%" : "SITE COMPLETION VS 90% TARGET"}
                </h2>
                <Link
                  href="/preview/hse/reports"
                  className={`${lang === "ar" ? "text-[11.5px]" : "font-mono text-[10.5px]"} text-[#7A756A] transition-colors hover:text-[#14171D]`}
                >
                  {t(lang, "navReports")}
                </Link>
              </div>

              <div className="mt-4">
                {/* 90% Target header label aligned strictly to the 90% mark of the bar track */}
                <div className="flex items-center">
                  <span className="w-[62px] shrink-0" />
                  <div className="relative h-5 flex-1">
                    <span
                      className={`absolute font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[#D9461F] whitespace-nowrap ${
                        lang === "ar" ? "translate-x-1/2 font-sans tracking-normal" : "-translate-x-1/2"
                      }`}
                      style={{ insetInlineStart: "90%" }}
                    >
                      {lang === "ar" ? "هدف 90%" : "90% TARGET"}
                    </span>
                  </div>
                  <span className="w-[44px] shrink-0" />
                </div>

                {/* Horizontal bars with shared 90% vertical dashed guide */}
                <div className="relative mt-1 space-y-3">
                  <div className="pointer-events-none absolute inset-y-0 start-[62px] end-[44px]">
                    <div
                      className="absolute inset-y-0 z-10 border-s-[1.5px] border-dashed border-[#D9461F]/85"
                      style={{ insetInlineStart: "90%" }}
                    />
                  </div>

                  {siteCompletionBars.map((site) => (
                    <div key={site.id} className="flex items-center">
                      <span
                        title={site.name}
                        className="w-[62px] shrink-0 truncate pe-2 font-mono text-[11.5px] text-[#5B564D]"
                      >
                        <bdi dir="ltr">{site.code}</bdi>
                      </span>
                      <div className="relative h-[22px] flex-1 bg-[#EFECE5]">
                        <div
                          className="h-full bg-[#14171D] transition-all"
                          style={{ width: `${Math.min(100, Math.max(2, site.pct))}%` }}
                        />
                      </div>
                      <span className="w-[44px] shrink-0 ps-2.5 text-end font-mono text-[11.5px] font-semibold tabular-nums text-[#14171D]">
                        {site.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </PrototypeShell>
  )
}
