"use client"

import React from "react"
import Link from "next/link"
import { Check, Circle, AlertTriangle } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  EmptyState,
  PrimaryLinkButton,
  PriorityLabel,
  RestrictedNotice,
  StatusLabel,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { isActionOverdue } from "@/lib/rules"
import { formatEliteTimestamp } from "@/lib/elite-format"

type LedgerStep = {
  number: string
  title: string
  detail: string
  meta: string
  status: "verified" | "action_required" | "in_progress"
  href: string
  ctaLabel?: string
}

export default function CompanyHomePage() {
  const {
    lang,
    capabilities,
    activeCompany,
    sites,
    orgUnits,
    people,
    engagements,
    companyForms,
    inspections,
    findings,
    actions,
    activities,
    simulateNoSites,
    setSimulateNoSites,
    todayIso,
  } = usePrototype()

  const hasSites = sites.length > 0
  const publishedForms = companyForms.filter((f) => f.status === "published")
  const draftForms = companyForms.filter((f) => f.status !== "published")
  const openFindings = findings.filter((f) => f.status !== "resolved")
  const openActions = actions.filter((a) => a.status !== "closed")
  const overdueActions = openActions.filter((a) => isActionOverdue(a, todayIso))

  const siteNodes = sites.slice(0, 3).map((site, idx) => {
    const siteFindings = openFindings.filter((f) => f.siteId === site.id)
    const hasCritical = siteFindings.some((f) => f.priority === "critical" || f.priority === "high")
    const siteEngagements = engagements.filter((e) => e.siteId === site.id)
    const coverage = hasCritical || siteEngagements.length === 0 ? 50 : 100
    const code = site.code || `S0${idx + 1}`
    return {
      id: site.id,
      code,
      name: pick(site.name, lang),
      coverage,
      warning: coverage < 80,
      openFindingsCount: siteFindings.length,
    }
  })

  const warningSite = siteNodes.find((n) => n.warning)

  const ledgerSteps: LedgerStep[] = [
    {
      number: "01",
      title: lang === "ar" ? "الكيان القانوني والمواقع التشغيلية" : "Legal Entity & Operational Sites",
      detail: hasSites
        ? lang === "ar"
          ? `تم تسجيل ${sites.length} مواقع تشغيلية و ${orgUnits.length} وحدات تنظيمية.`
          : `${sites.length} active facilities mapped with ${orgUnits.length} linked organizational units.`
        : lang === "ar"
          ? "مطلوب موقع تشغيلي واحد على الأقل لبدء عمليات التفتيش."
          : "Requires at least 1 configured facility site before inspections can begin.",
      meta: hasSites
        ? lang === "ar"
          ? "موثق عبر تدقيق الحوكمة · امتثال مستمر"
          : "Verified by governance audit · Continuous compliance"
        : lang === "ar"
          ? "بانتظار إعداد الموقع الأول"
          : "Awaiting initial site provisioning",
      status: hasSites ? "verified" : "action_required",
      href: "/preview/company/structure/sites",
      ctaLabel: lang === "ar" ? "إعداد المواقع" : "Configure Sites",
    },
    {
      number: "02",
      title: lang === "ar" ? "تعيين مشرفي السلامة للمواقع" : "Assign Site HSE Supervisors",
      detail: warningSite
        ? lang === "ar"
          ? `يتطلب تعزيز تغطية الإشراف ومعالجة ملاحظات ${warningSite.code}.`
          : `Requires supervisor reinforcement & hazard sign-off for ${warningSite.code}.`
        : lang === "ar"
          ? `${engagements.length} ارتباطات إشرافية نشطة عبر جميع المواقع.`
          : `${engagements.length} active supervisor engagements verified across all sites.`,
      meta: warningSite
        ? lang === "ar"
          ? `${warningSite.openFindingsCount} ملاحظات مفتوحة تحتاج إشرافاً`
          : `${warningSite.openFindingsCount} open findings awaiting supervisor clearance`
        : lang === "ar"
          ? "تغطية إشرافية مكتملة"
          : "Supervisor coverage complete",
      status: warningSite || engagements.length === 0 ? "action_required" : "verified",
      href: "/preview/company/structure/engagements",
      ctaLabel: lang === "ar" ? "تعيين مشرف" : "Assign Supervisor",
    },
    {
      number: "03",
      title: lang === "ar" ? "هيكل الأفراد والصلاحيات" : "Workforce Directory & Access Scope",
      detail:
        lang === "ar"
          ? `${people.filter((p) => p.status === "active").length} عضواً نشطاً مع تفعيل فصل الأدوار (RBAC).`
          : `${people.filter((p) => p.status === "active").length} active personnel bound to tenant-isolated RBAC roles.`,
      meta: lang === "ar" ? "تمت المراجعة · مكتمل" : "Reviewed · Complete",
      status: people.length > 0 ? "verified" : "action_required",
      href: "/preview/company/structure/people",
      ctaLabel: lang === "ar" ? "إضافة أفراد" : "Add Personnel",
    },
    {
      number: "04",
      title: lang === "ar" ? "بروتوكولات التفتيش وسلسلة التصعيد" : "Inspection & Triage Protocols",
      detail:
        lang === "ar"
          ? `سير العمل المغلق مفعّل عبر ${sites.length} مواقع مع ${inspections.length} عمليات تفتيش.`
          : `Closed-loop triage workflows configured across ${sites.length} sites (${inspections.length} inspections logged).`,
      meta: lang === "ar" ? "التحقق من المسار · مكتمل" : "Workflow verified · Complete",
      status: hasSites ? "verified" : "in_progress",
      href: "/preview/hse/inspections",
    },
    {
      number: "05",
      title: lang === "ar" ? "نشر نماذج الامتثال التشغيلي" : "Publish Operations Compliance Forms",
      detail:
        draftForms.length > 0
          ? lang === "ar"
            ? `${draftForms.length} نماذج قيد المسودة أو المراجعة بانتظار النشر الميداني.`
            : `${draftForms.length} mandatory inspection form(s) remain in draft/review awaiting publication.`
          : lang === "ar"
            ? `${publishedForms.length} نماذج معتمدة منشورة للفرق الميدانية.`
            : `${publishedForms.length} compliance forms published for field inspections.`,
      meta:
        draftForms.length > 0
          ? lang === "ar"
            ? `${publishedForms.length} منشورة · ${draftForms.length} بانتظار الاعتماد`
            : `${publishedForms.length} published · ${draftForms.length} pending release`
          : lang === "ar"
            ? "جميع النماذج منشورة"
            : "All operational forms published",
      status: draftForms.length > 0 || publishedForms.length === 0 ? "action_required" : "verified",
      href: "/preview/hse/forms",
      ctaLabel:
        draftForms.length > 0
          ? lang === "ar"
            ? `نشر ${draftForms.length} نماذج`
            : `Publish ${draftForms.length} Form${draftForms.length === 1 ? "" : "s"}`
          : lang === "ar"
            ? "إدارة النماذج"
            : "Open Forms",
    },
    {
      number: "06",
      title: lang === "ar" ? "حوكمة إغلاق الإجراءات (الأربع أعين)" : "4-Eye Closure & Escalation Governance",
      detail:
        lang === "ar"
          ? "فصل إلزامي بين منفذ الإجراء ومراجع الإغلاق عبر جميع المستويات."
          : "Mandatory separation of duties enforced between assignee and closure reviewer across sites.",
      meta: lang === "ar" ? "قيد المراجعة الدورية" : "Periodic review schema",
      status: overdueActions.length > 0 ? "in_progress" : "verified",
      href: "/preview/company/access",
    },
  ]

  const verifiedCount = ledgerSteps.filter((s) => s.status === "verified").length
  const readinessPct = Math.round((verifiedCount / ledgerSteps.length) * 100)

  const entitlements = [
    {
      name: lang === "ar" ? "نواة السلامة HSE Core" : "HSE Core",
      days: 365,
      pct: 94,
      tone: "emerald" as const,
      leftMeta: lang === "ar" ? "ساري حتى 31 ديسمبر 2027" : "Valid until 31 Dec 2027",
      rightMeta: lang === "ar" ? "فئة المؤسسات" : "Enterprise Tier",
    },
    {
      name: lang === "ar" ? "عمليات التفتيش والتدقيق" : "Inspections & Audits",
      days: 365,
      pct: warningSite ? 68 : 92,
      tone: warningSite ? ("vermilion" as const) : ("emerald" as const),
      leftMeta: lang === "ar" ? "ساري حتى 31 ديسمبر 2027" : "Valid until 31 Dec 2027",
      rightMeta: warningSite
        ? lang === "ar"
          ? `فئة قياسية (${warningSite.code} قيد الاستكمال)`
          : `Standard Tier (${warningSite.code} pending)`
        : lang === "ar"
          ? "فئة قياسية · مكتملة"
          : "Standard Tier · Nominal",
    },
    {
      name: lang === "ar" ? "التقارير التحليلية الآلية" : "Automated Reporting",
      days: 180,
      pct: 76,
      tone: "emerald" as const,
      leftMeta: lang === "ar" ? "التجديد خلال 120 يوماً" : "Renewal due in 120 days",
      rightMeta: lang === "ar" ? "حزمة التوسع الأساسية" : "Core Expansion Pack",
    },
  ]

  if (!capabilities.canAccessCompanyWorkspace) {
    return (
      <PrototypeShell space="company" breadcrumbs={[{ label: t(lang, "navCompanyHome") }]}>
        <RestrictedNotice
          lang={lang}
          title={t(lang, "restrictedAction")}
          detail={
            lang === "ar"
              ? "مساحة عمل الشركة مخصصة للمدير الأعلى والمدير المفوّض. يمكنك متابعة أعمالك اليومية من مساحة عمل HSE."
              : "Company Workspace is reserved for Company Superadmin and delegated Admin roles. Continue your daily work inside HSE Workspace."
          }
        />
        <div className="mt-5">
          <PrimaryLinkButton href="/preview/hse/overview">
            <span>{t(lang, "openHseWorkspace")}</span>
            <DirectionalArrow lang={lang} />
          </PrimaryLinkButton>
        </div>
      </PrototypeShell>
    )
  }

  const headerBand = (
    <section className="border-b border-[#DDD7CA] bg-[#FAF8F4] px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1380px] flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="sq-kicker">
            {lang === "ar" ? "ملف حوكمة المنشأة" : "Company Governance Profile"}
          </p>
          <h1 className="mt-1 truncate text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#14171D]">
            {pick(activeCompany.name, lang)}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[#5B564D]">
            <bdi
              dir="ltr"
              className="rounded-[4px] border border-[#DDD7CA] bg-[#F5F2EB] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#14171D]"
            >
              {activeCompany.code}
            </bdi>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0F5D47]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#147A5E]" aria-hidden="true" />
              {lang === "ar" ? "نشط" : "Active"}
            </span>
            <span className="text-[#C9C1B2]">·</span>
            <span className="tabular-nums">
              {sites.length} {lang === "ar" ? "مواقع" : sites.length === 1 ? "site" : "sites"}
            </span>
          </div>
        </div>

        <div className="w-full max-w-[340px]">
          <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[12px]">
            <span className="font-medium text-[#3D424D]">
              {lang === "ar" ? "جاهزية التشغيل" : "Setup readiness"}
            </span>
            <span className="font-mono text-[12px] font-medium tabular-nums text-[#14171D]">
              {verifiedCount}/{ledgerSteps.length} · {readinessPct}%
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1 rounded-[4px] border border-[#DDD7CA] bg-[#F2EFE8] p-1">
            {ledgerSteps.map((step, idx) => (
              <div
                key={step.number}
                className={`h-2 rounded-[2px] transition-colors ${
                  idx < verifiedCount ? "bg-[#14171D]" : "bg-[#DDD7CA]"
                }`}
              />
            ))}
          </div>
          <div className="mt-1 flex items-center justify-between font-mono text-[10.5px] tabular-nums text-[#7A756A]">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSimulateNoSites(!simulateNoSites)}
            className="inline-flex min-h-[36px] items-center rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3 py-1.5 text-[12.5px] font-medium text-[#3D424D] transition-colors hover:bg-[#ECE8DF] hover:text-[#14171D]"
          >
            {simulateNoSites ? t(lang, "restoreSites") : t(lang, "simulateNoSites")}
          </button>

          {hasSites ? (
            <PrimaryLinkButton href="/preview/hse/overview">
              <span>{lang === "ar" ? "فتح مساحة عمل HSE" : "Open HSE Workspace"}</span>
              <DirectionalArrow lang={lang} className="h-3.5 w-3.5" />
            </PrimaryLinkButton>
          ) : (
            <PrimaryLinkButton href="/preview/company/structure/sites">
              <span>{t(lang, "completeSetup")}</span>
              <DirectionalArrow lang={lang} className="h-3.5 w-3.5" />
            </PrimaryLinkButton>
          )}
        </div>
      </div>
    </section>
  )

  return (
    <PrototypeShell
      space="company"
      breadcrumbs={[{ label: t(lang, "navCompanyHome") }]}
      commandDeck={headerBand}
    >
      <div className="space-y-6">
        {!hasSites ? (
          <EmptyState
            title={t(lang, "emptySiteTitle")}
            description={t(lang, "emptySiteDesc")}
            action={
              <PrimaryLinkButton href="/preview/company/structure/sites">
                <span>{t(lang, "goToSites")}</span>
                <DirectionalArrow lang={lang} />
              </PrimaryLinkButton>
            }
          />
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Readiness Ledger */}
          <section className="space-y-3 lg:col-span-7">
            <header className="flex items-baseline justify-between gap-2 px-0.5">
              <div>
                <h2 className="text-[15px] font-semibold text-[#14171D]">
                  {lang === "ar" ? "سجل الجاهزية التشغيلية" : "Readiness Ledger"}
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#7A756A]">
                  {lang === "ar"
                    ? "خطوات التهيئة والامتثال 01–06"
                    : "Compliance & initialization steps 01–06"}
                </p>
              </div>
              <span className="font-mono text-[11.5px] tabular-nums text-[#7A756A]">
                {verifiedCount}/{ledgerSteps.length}
              </span>
            </header>

            <ol className="m-0 list-none space-y-2.5 p-0">
              {ledgerSteps.map((step) => {
                const isGap = step.status === "action_required"
                const isVerified = step.status === "verified"
                return (
                  <li
                    key={step.number}
                    className="m-0 list-none rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] px-5 py-4 transition-colors hover:border-[#C9C1B2]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`mt-0.5 font-mono text-[12.5px] font-medium tabular-nums ${
                            isGap ? "text-[#B53717]" : "text-[#7A756A]"
                          }`}
                        >
                          {step.number}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-[14.5px] font-semibold text-[#14171D]">{step.title}</h3>
                          <p className="mt-0.5 text-[13px] leading-relaxed text-[#5B564D]">{step.detail}</p>
                        </div>
                      </div>

                      {isVerified ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] border border-[#B6E0D1] bg-[#E4F4EE] px-2 py-0.5 text-[11.5px] font-medium text-[#0F5D47]">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          {lang === "ar" ? "موثق" : "Verified"}
                        </span>
                      ) : isGap ? (
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[5px] border border-[#F2C3B5] bg-[#FCEAE4] px-2 py-0.5 text-[11.5px] font-medium text-[#B53717]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#D9461F]" aria-hidden="true" />
                          {lang === "ar" ? "إجراء مطلوب" : "Action required"}
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[5px] border border-[#DDD7CA] bg-[#ECE8DF] px-2 py-0.5 text-[11.5px] font-medium text-[#5B564D]">
                          <Circle className="h-2.5 w-2.5" aria-hidden="true" />
                          {lang === "ar" ? "قيد التنفيذ" : "In progress"}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E2D7] pt-3 ps-7">
                      <span className="text-[12px] text-[#7A756A]">{step.meta}</span>
                      {isGap && step.ctaLabel ? (
                        <Link
                          href={step.href}
                          className="inline-flex h-8 items-center gap-1.5 rounded-[5px] bg-[#14171D] px-3 text-[12px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#232731]"
                        >
                          <span>{step.ctaLabel}</span>
                          <DirectionalArrow lang={lang} className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <Link
                          href={step.href}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#5B564D] transition-colors hover:text-[#14171D]"
                        >
                          <span>{lang === "ar" ? "مراجعة" : "Inspect"}</span>
                          <DirectionalArrow lang={lang} className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>

          {/* Right Column: Site Topology & Active Entitlements */}
          <div className="space-y-5 lg:col-span-5">
            <section className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[14.5px] font-semibold text-[#14171D]">
                    {lang === "ar"
                      ? "مخطط طوبولوجيا وتغطية المواقع"
                      : "Site Topology & Coverage"}
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#7A756A]">
                    {lang === "ar"
                      ? `${sites.length} عقد منشآت مترابطة`
                      : `${sites.length} interconnected facility nodes`}
                  </p>
                </div>
                <Link
                  href="/preview/company/structure/sites"
                  className="text-[12.5px] font-medium text-[#3D424D] underline decoration-[#C9C1B2] underline-offset-4 hover:text-[#14171D]"
                >
                  {lang === "ar" ? "إدارة المواقع" : "Manage"}
                </Link>
              </div>

              <div className="mt-4 rounded-[5px] border border-[#E7E2D7] bg-[#F5F2EB] p-2">
                {siteNodes.length === 0 ? (
                  <div className="flex h-[220px] flex-col items-center justify-center text-center text-[13px] text-[#7A756A]">
                    <AlertTriangle className="mb-2 h-5 w-5 text-[#D9461F]" />
                    <p>{lang === "ar" ? "لا توجد مواقع نشطة للرسم الطوبولوجي" : "No active site nodes to plot"}</p>
                  </div>
                ) : (
                  <svg viewBox="0 0 460 265" className="h-[240px] w-full" role="img" aria-label="Site topology schematic">
                    <circle cx="220" cy="135" r="92" fill="none" stroke="#E2DDD2" strokeDasharray="3 4" strokeWidth="1" />
                    <circle cx="220" cy="135" r="40" fill="none" stroke="#E2DDD2" strokeWidth="1" />

                    {siteNodes.length >= 2 ? (
                      <line x1="108" y1="68" x2="342" y2="128" stroke="#C9C1B2" strokeWidth="1.2" />
                    ) : null}
                    {siteNodes.length >= 3 ? (
                      <>
                        <line x1="108" y1="68" x2="152" y2="210" stroke="#C9C1B2" strokeWidth="1.2" />
                        <line x1="152" y1="210" x2="342" y2="128" stroke="#C9C1B2" strokeWidth="1.2" />
                      </>
                    ) : null}

                    {siteNodes.map((node, index) => {
                      const coords = [
                        { x: 108, y: 68 },
                        { x: 342, y: 128 },
                        { x: 152, y: 210 },
                      ][index]
                      const ringColor = node.warning ? "#D9461F" : "#147A5E"
                      const fillTint = node.warning ? "#FCEAE4" : "#E4F4EE"
                      return (
                        <g key={node.id} transform={`translate(${coords.x}, ${coords.y})`}>
                          {node.warning ? (
                            <circle r="35" fill="none" stroke="#D9461F" strokeWidth="1" strokeDasharray="4 3" opacity="0.65" />
                          ) : null}
                          <circle r="28" fill="#FAF8F4" stroke={ringColor} strokeWidth="2" />
                          <circle r="22" fill={fillTint} opacity="0.55" />
                          <text y="-3" textAnchor="middle" className="fill-[#14171D] font-mono text-[10.5px] font-semibold">
                            {node.code}
                          </text>
                          <text y="11" textAnchor="middle" className="font-mono text-[9px] font-medium" fill={ringColor}>
                            {node.coverage}% {node.warning ? "WARN" : "OK"}
                          </text>
                          <text
                            x={0}
                            y={48}
                            textAnchor="middle"
                            className="fill-[#3D424D] text-[10.5px] font-medium"
                          >
                            {node.name.slice(0, 22)}
                          </text>
                        </g>
                      )
                    })}
                  </svg>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[#5B564D]">
                {siteNodes.map((node) => (
                  <span key={node.id} className="inline-flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 rounded-[2px] ${node.warning ? "bg-[#D9461F]" : "bg-[#147A5E]"}`}
                      aria-hidden="true"
                    />
                    <bdi dir="ltr" className="font-mono font-medium text-[#14171D]">
                      {node.code}
                    </bdi>
                    <span className={`tabular-nums ${node.warning ? "font-medium text-[#B53717]" : "text-[#0F5D47]"}`}>
                      {node.coverage}%
                    </span>
                  </span>
                ))}
              </div>
            </section>

            <section className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[14.5px] font-semibold text-[#14171D]">
                    {lang === "ar" ? "التراخيص والوحدات المفعّلة" : "Active Entitlements"}
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#7A756A]">
                    {lang === "ar"
                      ? "تغطية خدمات المنصة ودورة الصلاحية"
                      : "Platform service coverage & lifecycle"}
                  </p>
                </div>
                <Link
                  href="/preview/company/entitlements"
                  className="text-[12.5px] font-medium text-[#3D424D] underline decoration-[#C9C1B2] underline-offset-4 hover:text-[#14171D]"
                >
                  {lang === "ar" ? "التفاصيل" : "View"}
                </Link>
              </div>

              <div className="mt-4 space-y-4">
                {entitlements.map((mod) => (
                  <div key={mod.name} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[13.5px] font-medium text-[#14171D]">{mod.name}</span>
                      <bdi dir="ltr" className="font-mono text-[12.5px] font-medium tabular-nums text-[#14171D]">
                        {mod.days}d
                      </bdi>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[#ECE8DF]">
                      <div
                        className={`h-full rounded-[2px] ${
                          mod.tone === "vermilion" ? "bg-[#D9461F]" : "bg-[#147A5E]"
                        }`}
                        style={{ width: `${mod.pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#7A756A]">
                      <span>{mod.leftMeta}</span>
                      <span>{mod.rightMeta}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Bottom Attention & Activity Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="overflow-hidden rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
            <div className="flex items-center justify-between border-b border-[#DDD7CA] px-5 py-3.5">
              <h2 className="text-[14.5px] font-semibold text-[#14171D]">
                {t(lang, "attentionRequired")}
              </h2>
              <Link
                href="/preview/hse/findings"
                className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#3D424D] hover:text-[#14171D]"
              >
                <span>{lang === "ar" ? "جميع السجلات" : "All registers"}</span>
                <DirectionalArrow lang={lang} className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-[#E7E2D7]">
              {openFindings.slice(0, 2).map((finding) => (
                <Link
                  key={finding.id}
                  href={`/preview/hse/findings/${finding.id}`}
                  className="flex items-start justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#F5F2EB]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[12px] text-[#7A756A]">
                      <bdi dir="ltr" className="font-mono font-medium text-[#5B564D]">
                        {finding.referenceCode}
                      </bdi>{" "}
                      ·{" "}
                      {pick(
                        sites.find((s) => s.id === finding.siteId)?.name ?? { en: "Site", ar: "موقع" },
                        lang
                      )}
                    </p>
                    <p className="text-[14px] font-medium text-[#14171D]">
                      {pick(finding.title, lang)}
                    </p>
                  </div>
                  <PriorityLabel priority={finding.priority} lang={lang} />
                </Link>
              ))}

              {openActions.slice(0, 2).map((action) => (
                <Link
                  key={action.id}
                  href={`/preview/hse/actions/${action.id}`}
                  className="flex items-start justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#F5F2EB]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[12px] text-[#7A756A]">
                      <bdi dir="ltr" className="font-mono font-medium text-[#5B564D]">
                        {action.referenceCode}
                      </bdi>{" "}
                      · {t(lang, "closureDue")}:{" "}
                      <bdi dir="ltr" className="font-mono">
                        {formatEliteTimestamp(action.closureDueDate, lang)}
                      </bdi>
                    </p>
                    <p className="text-[14px] font-medium text-[#14171D]">
                      {pick(action.title, lang)}
                    </p>
                  </div>
                  <StatusLabel
                    status={action.status}
                    lang={lang}
                    overdue={isActionOverdue(action, todayIso)}
                  />
                </Link>
              ))}

              {openFindings.length === 0 && openActions.length === 0 ? (
                <p className="px-5 py-8 text-[13.5px] text-[#7A756A]">
                  {lang === "ar"
                    ? "لا توجد عناصر عاجلة حالياً."
                    : "No urgent exceptions require attention."}
                </p>
              ) : null}
            </div>
          </section>

          <section className="overflow-hidden rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
            <div className="border-b border-[#DDD7CA] px-5 py-3.5">
              <h2 className="text-[14.5px] font-semibold text-[#14171D]">
                {t(lang, "recentActivity")}
              </h2>
            </div>
            <div className="divide-y divide-[#E7E2D7]">
              {activities.slice(0, 5).map((ev) => (
                <div key={ev.id} className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#7A756A]">
                    <span className="font-medium text-[#3D424D]">{pick(ev.actor, lang)}</span>
                    <bdi dir="ltr" className="font-mono text-[11.5px] tabular-nums">
                      {formatEliteTimestamp(ev.timestamp, lang)}
                    </bdi>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#14171D]">{pick(ev.summary, lang)}</p>
                  {ev.href ? (
                    <Link
                      href={ev.href}
                      className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-medium text-[#B53717] hover:underline"
                    >
                      <span>{t(lang, "view")}</span>
                      <DirectionalArrow lang={lang} className="h-3 w-3" />
                    </Link>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PrototypeShell>
  )
}
