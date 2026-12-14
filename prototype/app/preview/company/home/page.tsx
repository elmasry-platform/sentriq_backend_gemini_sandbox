"use client"

import React from "react"
import Link from "next/link"
import { CheckCircle2, CircleAlert, MapPin, Building2, Users, Briefcase } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  EmptyState,
  PageHeader,
  PrimaryLinkButton,
  PriorityLabel,
  RestrictedNotice,
  SecondaryLinkButton,
  StatusLabel,
  btnSecondary,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { isActionOverdue } from "@/lib/rules"

export default function CompanyHomePage() {
  const {
    lang,
    persona,
    capabilities,
    activeCompany,
    sites,
    orgUnits,
    people,
    engagements,
    inspections,
    findings,
    actions,
    activities,
    simulateNoSites,
    setSimulateNoSites,
    todayIso,
  } = usePrototype()

  const hasSites = sites.length > 0
  const openInspections = inspections.filter((i) => i.status === "in_progress" || i.status === "submitted")
  const openFindings = findings.filter((f) => f.status !== "resolved")
  const openActions = actions.filter((a) => a.status !== "closed")
  const overdueActions = openActions.filter((a) => isActionOverdue(a, todayIso))

  const readinessItems = [
    {
      label: t(lang, "navSites"),
      count: sites.length,
      ready: sites.length > 0,
      href: "/preview/company/structure/sites",
      icon: MapPin,
      note:
        sites.length > 0
          ? lang === "ar"
            ? "المواقع جاهزة لبدء التفتيش"
            : "Permitted sites ready for inspections"
          : lang === "ar"
            ? "مطلوب موقع واحد على الأقل"
            : "At least one Site is required",
    },
    {
      label: t(lang, "navOrgUnits"),
      count: orgUnits.length,
      ready: orgUnits.length > 0,
      href: "/preview/company/structure/org-units",
      icon: Building2,
      note:
        lang === "ar"
          ? `${orgUnits.filter((o) => o.siteIds.length > 0).length} مرتبطة بمواقع`
          : `${orgUnits.filter((o) => o.siteIds.length > 0).length} linked to Sites`,
    },
    {
      label: t(lang, "navPeople"),
      count: people.length,
      ready: people.length > 0,
      href: "/preview/company/structure/people",
      icon: Users,
      note:
        lang === "ar"
          ? `${people.filter((p) => p.status === "active").length} أعضاء نشطين`
          : `${people.filter((p) => p.status === "active").length} active members`,
    },
    {
      label: t(lang, "navEngagements"),
      count: engagements.length,
      ready: engagements.length > 0,
      href: "/preview/company/structure/engagements",
      icon: Briefcase,
      note:
        lang === "ar"
          ? `${engagements.filter((e) => e.isPrimary).length} ارتباطات أساسية`
          : `${engagements.filter((e) => e.isPrimary).length} primary engagements`,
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

  return (
    <PrototypeShell space="company" breadcrumbs={[{ label: t(lang, "navCompanyHome") }]}>
      <div className="space-y-8">
        <PageHeader
          meta={
            <span>
              {pick(activeCompany.name, lang)} · {pick(activeCompany.region, lang)} ·{" "}
              {t(lang, "sampleDataTag")}
            </span>
          }
          title={
            lang === "ar"
              ? `مرحباً، ${pick(persona.name, lang)}`
              : `Welcome, ${pick(persona.name, lang)}`
          }
          subtitle={`${t(lang, "companyHomeWelcome")} ${pick(activeCompany.name, lang)}.`}
          secondaryAction={
            <button
              type="button"
              onClick={() => setSimulateNoSites(!simulateNoSites)}
              className={btnSecondary}
            >
              {simulateNoSites ? t(lang, "restoreSites") : t(lang, "simulateNoSites")}
            </button>
          }
          action={
            hasSites ? (
              <PrimaryLinkButton href="/preview/hse/overview">
                <span>{t(lang, "openHseWorkspace")}</span>
                <DirectionalArrow lang={lang} />
              </PrimaryLinkButton>
            ) : (
              <PrimaryLinkButton href="/preview/company/structure/sites">
                <span>{t(lang, "completeSetup")}</span>
                <DirectionalArrow lang={lang} />
              </PrimaryLinkButton>
            )
          }
        />

        {/* Empty-Site Guidance when a new company has no Site configured */}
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

        {/* 1. Operational Setup Readiness */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-[19px] font-semibold text-slate-900">
                {t(lang, "setupReadiness")}
              </h2>
              <p className="text-[14px] text-slate-600">
                {hasSites ? t(lang, "setupReady") : t(lang, "setupNeedsSite")}
              </p>
            </div>
            <Link
              href="/preview/company/structure/sites"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#2554C7] hover:underline"
            >
              <span>{t(lang, "navStructure")}</span>
              <DirectionalArrow lang={lang} className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {readinessItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 transition-colors hover:border-[#2554C7]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[14px] font-medium text-slate-600">
                      <Icon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      {item.label}
                    </span>
                    {item.ready ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <CircleAlert className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    )}
                  </div>
                  <div className="mt-4">
                    <p className="text-[28px] font-semibold leading-none tabular-nums text-slate-900">
                      {item.count}
                    </p>
                    <p className="mt-2 text-[13px] text-slate-500">{item.note}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* 2. HSE Operational Snapshot */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-[19px] font-semibold text-slate-900">{t(lang, "hseSnapshot")}</h2>
              <p className="text-[14px] text-slate-500">{t(lang, "sampleDataTag")}</p>
            </div>
            <SecondaryLinkButton href="/preview/hse/overview">
              <span>{t(lang, "navHseOverview")}</span>
              <DirectionalArrow lang={lang} className="h-4 w-4" />
            </SecondaryLinkButton>
          </div>

          <div className="grid divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse">
            <Link href="/preview/hse/inspections" className="block p-5 hover:bg-slate-50/70">
              <p className="text-[14px] font-medium text-slate-600">
                {lang === "ar" ? "عمليات التفتيش النشطة / المرسلة" : "Active & Submitted Inspections"}
              </p>
              <p className="mt-2 text-[30px] font-semibold tabular-nums text-slate-900">
                {openInspections.length}
              </p>
              <p className="mt-1 text-[13px] text-slate-500">
                {lang === "ar"
                  ? `من إجمالي ${inspections.length} تفتيش`
                  : `Out of ${inspections.length} total inspections`}
              </p>
            </Link>

            <Link href="/preview/hse/findings" className="block p-5 hover:bg-slate-50/70">
              <p className="text-[14px] font-medium text-slate-600">
                {lang === "ar" ? "الملاحظات المفتوحة" : "Open Findings"}
              </p>
              <p className="mt-2 text-[30px] font-semibold tabular-nums text-slate-900">
                {openFindings.length}
              </p>
              <p className="mt-1 text-[13px] text-slate-500">
                {lang === "ar"
                  ? `${openFindings.filter((f) => f.priority === "critical" || f.priority === "high").length} عالية أو حرجة`
                  : `${openFindings.filter((f) => f.priority === "critical" || f.priority === "high").length} critical or high priority`}
              </p>
            </Link>

            <Link href="/preview/hse/actions" className="block p-5 hover:bg-slate-50/70">
              <p className="text-[14px] font-medium text-slate-600">
                {lang === "ar" ? "الإجراءات التصحيحية المفتوحة" : "Open Corrective Actions"}
              </p>
              <p className="mt-2 text-[30px] font-semibold tabular-nums text-slate-900">
                {openActions.length}
              </p>
              <p className={`mt-1 text-[13px] ${overdueActions.length > 0 ? "font-semibold text-red-700" : "text-slate-500"}`}>
                {lang === "ar"
                  ? `${overdueActions.length} متأخرة عن الموعد`
                  : `${overdueActions.length} overdue`}
              </p>
            </Link>
          </div>
        </section>

        {/* 3. Attention Required & Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-[17px] font-semibold text-slate-900">
                {t(lang, "attentionRequired")}
              </h2>
            </div>
            <div className="divide-y divide-slate-200">
              {openFindings.slice(0, 2).map((finding) => (
                <Link
                  key={finding.id}
                  href={`/preview/hse/findings/${finding.id}`}
                  className="flex items-start justify-between gap-4 px-5 py-4 hover:bg-slate-50"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-[13px] text-slate-500 tabular-nums">
                      <bdi dir="ltr">{finding.referenceCode}</bdi> ·{" "}
                      {pick(
                        sites.find((s) => s.id === finding.siteId)?.name ?? {
                          en: "Site",
                          ar: "موقع",
                        },
                        lang
                      )}
                    </p>
                    <p className="text-[15px] font-medium text-slate-900">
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
                  className="flex items-start justify-between gap-4 px-5 py-4 hover:bg-slate-50"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-[13px] text-slate-500 tabular-nums">
                      <bdi dir="ltr">{action.referenceCode}</bdi> · {t(lang, "closureDue")}:{" "}
                      <bdi dir="ltr">{action.closureDueDate}</bdi>
                    </p>
                    <p className="text-[15px] font-medium text-slate-900">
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
                <p className="px-5 py-8 text-[14px] text-slate-500">
                  {lang === "ar"
                    ? "لا توجد عناصر عاجلة حالياً."
                    : "No urgent exceptions require attention."}
                </p>
              ) : null}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-[17px] font-semibold text-slate-900">
                {t(lang, "recentActivity")}
              </h2>
            </div>
            <div className="divide-y divide-slate-200">
              {activities.slice(0, 5).map((ev) => (
                <div key={ev.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-slate-500">
                    <span className="font-medium text-slate-700">{pick(ev.actor, lang)}</span>
                    <span className="tabular-nums">
                      <bdi dir="ltr">{ev.timestamp}</bdi>
                    </span>
                  </div>
                  <p className="mt-1 text-[14px] text-slate-800">{pick(ev.summary, lang)}</p>
                  {ev.href ? (
                    <Link
                      href={ev.href}
                      className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-semibold text-[#2554C7] hover:underline"
                    >
                      <span>{t(lang, "view")}</span>
                      <DirectionalArrow lang={lang} className="h-3.5 w-3.5" />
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
