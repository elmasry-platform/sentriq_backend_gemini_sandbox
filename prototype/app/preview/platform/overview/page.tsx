"use client"

import React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Building2, Users, Mail, ShieldCheck } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  InfoBanner,
  PageHeader,
  PrimaryLinkButton,
  RestrictedNotice,
  SecondaryLinkButton,
  StatusLabel,
  btnSecondary,
} from "@/components/ui"

export default function PlatformOverviewPage() {
  const router = useRouter()
  const {
    lang,
    capabilities,
    companies,
    operators,
    invitations,
    allEntitlements,
    setActiveCompanyId,
  } = usePrototype()

  if (!capabilities.canAccessPlatform) {
    return (
      <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformOverview") }]}>
        <div className="space-y-6">
          <PageHeader title={t(lang, "spacePlatform")} />
          <RestrictedNotice
            lang={lang}
            title={t(lang, "restrictedAction")}
            detail={
              lang === "ar"
                ? "مساحة إدارة المنصة مخصصة لمالك المنصة والمالك الفرعي فقط."
                : "Platform Administration is restricted to Platform Owner and Platform Subowner roles."
            }
          />
          <SecondaryLinkButton href="/preview/company/home">
            {t(lang, "navCompanyHome")}
          </SecondaryLinkButton>
        </div>
      </PrototypeShell>
    )
  }

  const activeCompanies = companies.filter((c) => c.status === "active").length
  const activeGrants = allEntitlements.filter(
    (e) => e.kind === "company_subscription" && e.status === "active"
  ).length
  const pendingInvites = invitations.filter((i) => i.status === "pending").length
  const activeOperators = operators.filter((o) => o.status === "active").length

  const enterCompany = (companyId: string) => {
    setActiveCompanyId(companyId)
    router.push("/preview/company/home")
  }

  return (
    <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformOverview") }]}>
      <div className="space-y-6">
      <PageHeader
        meta={
          <span className="font-medium text-slate-500">
            {t(lang, "spacePlatform")} · {t(lang, "sampleDataTag")}
          </span>
        }
        title={t(lang, "navPlatformOverview")}
        subtitle={t(lang, "platformOverviewSubtitle")}
        action={
          <PrimaryLinkButton href="/preview/platform/companies">
            {t(lang, "navPlatformCompanies")}
            <DirectionalArrow lang={lang} />
          </PrimaryLinkButton>
        }
      />

      <InfoBanner
        tone="blue"
        title={
          lang === "ar"
            ? "فصل واضح بين حوكمة المنصة والعمليات اليومية للشركات"
            : "Clear Separation Between Platform Governance and Tenant HSE Operations"
        }
        body={
          lang === "ar"
            ? "يدير مشغّلو المنصة الشركات والاشتراكات والدعوات هنا، ويمكنهم الدخول إلى مساحة عمل أي شركة بشكل صريح ومنفصل عند الحاجة للدعم."
            : "Platform Operators manage tenants, module subscriptions, and invitations here, and only enter an individual Company Workspace through an explicit context transition."
        }
      />

      {/* Platform KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[13px] font-medium">
              {lang === "ar" ? "الشركات النشطة" : "Active Companies"}
            </span>
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-[28px] font-semibold tabular-nums text-slate-900">
            {activeCompanies}
            <span className="ms-1.5 text-[14px] font-normal text-slate-500">
              / {companies.length}
            </span>
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[13px] font-medium">
              {lang === "ar" ? "اشتراكات الوحدات النشطة" : "Active Module Grants"}
            </span>
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-[28px] font-semibold tabular-nums text-slate-900">
            {activeGrants}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[13px] font-medium">
              {lang === "ar" ? "الدعوات المعلّقة" : "Pending Invitations"}
            </span>
            <Mail className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-[28px] font-semibold tabular-nums text-slate-900">
            {pendingInvites}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[13px] font-medium">
              {lang === "ar" ? "مشغّلو المنصة النشطون" : "Active Operators"}
            </span>
            <Users className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-[28px] font-semibold tabular-nums text-slate-900">
            {activeOperators}
          </p>
        </div>
      </div>

      {/* Tenant Directory Preview */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h2 className="text-[17px] font-semibold text-slate-900">
            {t(lang, "navPlatformCompanies")}
          </h2>
          <Link
            href="/preview/platform/companies"
            className="text-[14px] font-medium text-[#2554C7] hover:underline"
          >
            {lang === "ar" ? "إدارة جميع الشركات" : "Manage all companies"}
          </Link>
        </div>

        <div className="divide-y divide-slate-200">
          {companies.map((company) => (
            <div
              key={company.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/preview/platform/companies/${company.id}`}
                    className="text-[15px] font-semibold text-slate-900 hover:text-[#2554C7]"
                  >
                    {pick(company.name, lang)}
                  </Link>
                  <bdi dir="ltr" className="font-mono text-[12px] text-slate-500">
                    {company.code}
                  </bdi>
                  <StatusLabel status={company.status} lang={lang} />
                </div>
                <p className="mt-1 text-[13px] text-slate-600">
                  {pick(company.industry, lang)} · {pick(company.region, lang)} ·{" "}
                  <bdi dir="ltr">{company.superadminEmail}</bdi>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <SecondaryLinkButton href={`/preview/platform/companies/${company.id}`}>
                  {t(lang, "grantModule")}
                </SecondaryLinkButton>
                <button
                  type="button"
                  onClick={() => enterCompany(company.id)}
                  className={btnSecondary}
                >
                  {t(lang, "enterCompanyWorkspace")}
                  <DirectionalArrow lang={lang} className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
      </div>
    </PrototypeShell>
  )
}
