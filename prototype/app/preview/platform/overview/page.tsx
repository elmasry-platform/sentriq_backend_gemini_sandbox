"use client"

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  ArrowLeft,
  Filter,
  LayoutGrid,
  List,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { computeRunwayChronometer, formatEliteTimestamp } from "@/lib/elite-format"
import { PrototypeShell } from "@/components/shell"
import { PageHeader, RestrictedNotice, SecondaryLinkButton } from "@/components/ui"

type TenantFilter = "all" | "active" | "onboarding"

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

function daysUntil(expiresAt: string | null | undefined, refIso: string): number | null {
  if (!expiresAt) return 365
  const refMs = Date.parse(refIso)
  const expMs = Date.parse(expiresAt.length === 10 ? `${expiresAt}T23:59:00Z` : expiresAt)
  if (Number.isNaN(refMs) || Number.isNaN(expMs)) return 365
  return Math.max(0, Math.round((expMs - refMs) / 86_400_000))
}

function LicenseRunwayChronometer({
  remainingDays,
  expiresAt,
  isProvisioning,
  lang,
}: {
  remainingDays: number | null
  expiresAt: string | null
  isProvisioning: boolean
  lang: "en" | "ar"
}) {
  const state = computeRunwayChronometer(remainingDays, 365, isProvisioning)
  const rulerTicks = Array.from({ length: 25 }, (_, i) => i)

  return (
    <div className="w-full max-w-[232px]">
      {isProvisioning ? (
        <div className="mb-1 flex items-center justify-end text-[11px] font-medium text-[#925B0D] tabular-nums">
          <span>{lang === "ar" ? "قيد التجهيز · 0 يوم" : "Pending · 0d"}</span>
        </div>
      ) : (
        <div className="mb-1 flex items-center justify-between font-mono text-[10.5px] text-[#7A756A] tabular-nums" dir="ltr">
          <span>0</span>
          <span>90</span>
          <span>180</span>
          <span>270</span>
          <span className="font-medium text-[#14171D]">365</span>
        </div>
      )}

      <div className="mb-1 flex items-end justify-between px-[1px]" aria-hidden="true">
        {rulerTicks.map((tick) => (
          <span
            key={tick}
            className="w-[1px] bg-[#C9C1B2]"
            style={{ height: tick % 6 === 0 ? "5px" : "2.5px" }}
          />
        ))}
      </div>

      <div className="relative h-[5px] w-full overflow-hidden rounded-[2px] bg-[#E3DDD0]">
        {state.tone === "provisioning" ? (
          <div className="sentriq-hatch-amber h-full w-full border-e-2 border-[#C47D15]" />
        ) : (
          <div
            className="h-full rounded-[2px] transition-all"
            style={{
              width: `${Math.max(4, state.pct)}%`,
              backgroundColor: state.tone === "warning" ? "#C47D15" : "#14171D",
            }}
          />
        )}
      </div>

      <p
        className={`mt-1.5 text-[11px] tabular-nums ${
          state.tone === "provisioning"
            ? "font-medium text-[#925B0D]"
            : "text-[#7A756A]"
        }`}
      >
        {state.tone === "provisioning" ? (
          lang === "ar" ? "الجدول الزمني للتجهيز" : "Provisioning timeline"
        ) : (
          <bdi dir="ltr" className="font-mono text-[10.5px]">
            {state.clampedDays}d {lang === "ar" ? "متبقية" : "remaining"}
            {expiresAt ? ` · ${lang === "ar" ? "حتى" : "Valid thru"} ${formatEliteTimestamp(expiresAt, lang)}` : ""}
          </bdi>
        )}
      </p>
    </div>
  )
}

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

  const [filter, setFilter] = useState<TenantFilter>("all")
  const [search, setSearch] = useState("")
  const [viewMode, setViewMode] = useState<"list" | "grid">("list")

  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase()
    return companies.filter((company) => {
      if (filter === "active" && company.status !== "active") return false
      if (filter === "onboarding" && company.status === "active") return false
      if (!q) return true
      return (
        company.name.en.toLowerCase().includes(q) ||
        company.name.ar.toLowerCase().includes(q) ||
        company.code.toLowerCase().includes(q) ||
        company.industry.en.toLowerCase().includes(q) ||
        company.region.en.toLowerCase().includes(q)
      )
    })
  }, [companies, filter, search])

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

  const activeCompaniesCount = companies.filter((c) => c.status === "active").length
  const onboardingCount = companies.filter((c) => c.status !== "active").length
  const pendingInvites = invitations.filter((i) => i.status === "pending").length
  const activeOperators = operators.filter((o) => o.status === "active")
  const mfaVerifiedPct =
    activeOperators.length === 0
      ? 100
      : Math.round((activeOperators.filter((o) => o.mfaVerified).length / activeOperators.length) * 100)

  const enterCompany = (companyId: string) => {
    setActiveCompanyId(companyId)
    router.push("/preview/company/home")
  }

  const ArrowGlyph = lang === "ar" ? ArrowLeft : ArrowRight

  const controlHeader = (
    <section className="border-b border-[#DDD7CA] bg-[#FAF8F4]">
      {/* Title Row */}
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-4 border-b border-[#E7E2D7] px-4 py-5 sm:px-6 lg:px-8">
        <div>
          <p className="sq-kicker">
            {lang === "ar" ? "مستوى التحكم العالمي · PROD-ME" : "Global Control Plane · PROD-ME"}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#14171D]">
              {lang === "ar" ? "لوحة تحكم المنصة" : "Platform Control Plane"}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#B6E0D1] bg-[#E4F4EE] px-2 py-0.5 text-[11.5px] font-medium text-[#0F5D47]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#147A5E]" />
              <bdi dir="ltr" className="font-mono text-[11px]">
                LIVE · 100%
              </bdi>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/preview/platform/companies"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[5px] bg-[#14171D] px-3.5 text-[13px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#232731]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === "ar" ? "تهيئة شركة جديدة" : "Provision Tenant"}</span>
          </Link>
          <Link
            href="/preview/platform/access"
            title={lang === "ar" ? "نموذج الحوكمة والصلاحيات" : "Access & Governance Model"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] text-[#5B564D] transition-colors hover:bg-[#ECE8DF] hover:text-[#14171D]"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 4 Hairline Typographic KPI Columns */}
      <div className="mx-auto grid max-w-[1380px] grid-cols-2 divide-y divide-[#E7E2D7] lg:grid-cols-4 lg:divide-x lg:divide-y-0 rtl:lg:divide-x-reverse">
        <div className="px-4 py-5 sm:px-6 lg:px-8">
          <p className="font-mono text-[36px] font-normal leading-none tracking-[-0.03em] text-[#14171D] tabular-nums">
            {pad2(activeCompaniesCount)}
          </p>
          <p className="mt-2.5 text-[12px] font-medium text-[#5B564D]">
            {lang === "ar" ? "الشركات النشطة" : "Active Tenants"}
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-[11.5px] text-[#0F5D47]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#147A5E]" />
            <span>{lang === "ar" ? "عزل RLS صارم" : "Strict RLS enforced"}</span>
          </p>
        </div>

        <div className="px-4 py-5 sm:px-6 lg:px-8">
          <p className="font-mono text-[36px] font-normal leading-none tracking-[-0.03em] text-[#14171D] tabular-nums">
            {pad2(companies.length)}
          </p>
          <p className="mt-2.5 text-[12px] font-medium text-[#5B564D]">
            {lang === "ar" ? "إجمالي المحفظة" : "Total Portfolio"}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#7A756A]" dir="ltr">
            ME-CENTRAL · ME-EAST · ME-SOUTH
          </p>
        </div>

        <div className="px-4 py-5 sm:px-6 lg:px-8">
          <p className="font-mono text-[36px] font-normal leading-none tracking-[-0.03em] text-[#14171D] tabular-nums">
            {pad2(pendingInvites)}
          </p>
          <p className="mt-2.5 text-[12px] font-medium text-[#5B564D]">
            {lang === "ar" ? "الدعوات المعلّقة" : "Pending Invites"}
          </p>
          <p className="mt-1 text-[11.5px] text-[#7A756A]">
            {lang === "ar" ? "ترشيحات المشرفين" : "Operator nominations"}
          </p>
        </div>

        <div className="px-4 py-5 sm:px-6 lg:px-8">
          <p className="font-mono text-[36px] font-normal leading-none tracking-[-0.03em] text-[#14171D] tabular-nums">
            {mfaVerifiedPct}%
          </p>
          <p className="mt-2.5 text-[12px] font-medium text-[#5B564D]">
            {lang === "ar" ? "مصادقة المشغّلين MFA" : "Operator MFA"}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] text-[#0F5D47]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === "ar" ? "مصادقة AAL2 موثّقة" : "AAL2 verified"}</span>
          </p>
        </div>
      </div>

      {/* Regional Cluster Strip */}
      <div className="border-t border-[#E7E2D7] bg-[#F5F2EB]">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-3 px-4 py-2.5 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-mono text-[11.5px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#147A5E]" />
            <span className="font-medium text-[#14171D]">ME-CENTRAL</span>
            <span className="text-[#0F5D47] tabular-nums">99.99%</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11.5px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#147A5E]" />
            <span className="font-medium text-[#14171D]">ME-EAST</span>
            <span className="text-[#0F5D47] tabular-nums">99.98%</span>
          </div>
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C47D15]" />
            <bdi dir="ltr" className="font-mono font-medium text-[#14171D]">
              ME-SOUTH
            </bdi>
            <span className="font-medium text-[#925B0D]">
              {lang === "ar" ? "قيد التجهيز" : "Provisioning"}
            </span>
          </div>
        </div>
      </div>
    </section>
  )

  return (
    <PrototypeShell
      space="platform"
      commandDeck={controlHeader}
      breadcrumbs={[{ label: t(lang, "navPlatformOverview") }]}
    >
      <div className="space-y-6">
        {/* Audited Context-Transition Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#DDD7CA] bg-[#F5F2EB] px-4 py-3">
          <div className="flex items-center gap-2.5 text-[13px] font-medium text-[#14171D]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#5B564D]" aria-hidden="true" />
            <span>
              {lang === "ar"
                ? "يلزم انتقال سياق مُدقَّق قبل الدخول إلى أي مساحة عمل HSE خاصة بشركة مستأجرة."
                : "Audited context transition required before entering any tenant HSE workspace."}
            </span>
          </div>
          <bdi dir="ltr" className="font-mono text-[11px] font-medium text-[#7A756A]">
            SEC-CTX // AUDIT
          </bdi>
        </div>

        {/* Tenant Portfolio Architectural Ledger */}
        <section className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD7CA] px-5 py-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#14171D]">
                {lang === "ar" ? "محفظة الشركات المستأجرة" : "Tenant Portfolio"}
              </h2>
              <p className="mt-0.5 text-[12px] text-[#7A756A]">
                {lang === "ar" ? "السجل المعماري للشركات" : "Architectural tenant ledger"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-[5px] border border-[#DDD7CA] bg-[#F2EFE8] p-0.5">
                {(
                  [
                    { id: "all", labelEn: "All", labelAr: "الكل", count: companies.length },
                    { id: "active", labelEn: "Active", labelAr: "نشط", count: activeCompaniesCount },
                    { id: "onboarding", labelEn: "Onboarding", labelAr: "قيد التهيئة", count: onboardingCount },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`inline-flex h-7 items-center gap-1.5 rounded-[4px] px-2.5 text-[12px] font-medium transition-colors ${
                        active
                          ? "bg-[#14171D] text-[#FAF8F4]"
                          : "text-[#5B564D] hover:text-[#14171D]"
                      }`}
                    >
                      <span>{lang === "ar" ? tab.labelAr : tab.labelEn}</span>
                      <span className={`font-mono text-[11px] tabular-nums ${active ? "text-[#CBD5E1]" : "text-[#7A756A]"}`}>
                        {pad2(tab.count)}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A756A]" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={lang === "ar" ? "بحث..." : "Search tenants"}
                  className="h-8 w-[190px] rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] pe-3 ps-8 text-[12.5px] text-[#14171D] placeholder:text-[#7A756A] focus:border-[#14171D] focus:outline-none"
                />
              </div>

              <Link
                href="/preview/platform/companies"
                title={lang === "ar" ? "تصفية الشركات" : "All companies"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] text-[#5B564D] hover:border-[#14171D] hover:text-[#14171D]"
              >
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>

              <div className="inline-flex overflow-hidden rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4]">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  className={`inline-flex h-8 w-8 items-center justify-center ${
                    viewMode === "grid" ? "bg-[#ECE8DF] text-[#14171D]" : "text-[#7A756A]"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  className={`inline-flex h-8 w-8 items-center justify-center border-s border-[#DDD7CA] ${
                    viewMode === "list" ? "bg-[#ECE8DF] text-[#14171D]" : "text-[#7A756A]"
                  }`}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 gap-4 p-5 md:grid-cols-2"
                : "divide-y divide-[#E7E2D7]"
            }
          >
            {filteredCompanies.map((company) => {
              const companyEntitlements = allEntitlements.filter(
                (e) => e.companyId === company.id && e.kind === "company_subscription"
              )
              const primaryEnt = companyEntitlements.find((e) => e.status === "active") ?? companyEntitlements[0]
              const isProvisioning = company.status !== "active"
              const remainingDays = isProvisioning
                ? null
                : primaryEnt?.durationDays ?? daysUntil(primaryEnt?.expiresAt, "2026-12-17T00:00:00Z")

              const moduleDots = [
                { key: "HSE", active: !isProvisioning && companyEntitlements.some((e) => e.moduleKey === "hse" && e.status === "active") },
                { key: "INSP", active: !isProvisioning },
                { key: "RPT", active: !isProvisioning },
                { key: "RISK", active: !isProvisioning && companyEntitlements.some((e) => (e.moduleKey === "hazards_risk" || e.moduleKey === "hse") && e.status === "active") },
              ]

              return (
                <div
                  key={company.id}
                  className={
                    viewMode === "grid"
                      ? "flex flex-col justify-between gap-4 rounded-[6px] border border-[#DDD7CA] bg-[#F5F2EB]/60 p-5"
                      : "grid grid-cols-1 items-center gap-4 px-5 py-4 transition-colors hover:bg-[#F5F2EB]/70 xl:grid-cols-12"
                  }
                >
                  <div className={viewMode === "grid" ? "" : "xl:col-span-4"}>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/preview/platform/companies/${company.id}`}
                        className="text-[14.5px] font-semibold text-[#14171D] transition-colors hover:text-[#B53717]"
                      >
                        {pick(company.name, lang)}
                      </Link>
                      <bdi
                        dir="ltr"
                        className="rounded-[4px] border border-[#DDD7CA] bg-[#ECE8DF] px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-[#3D424D]"
                      >
                        {company.code}
                      </bdi>
                    </div>
                    <p className="mt-1 text-[12.5px] text-[#7A756A]">
                      {pick(company.industry, lang)} · {pick(company.region, lang)}
                    </p>
                  </div>

                  <div className={viewMode === "grid" ? "" : "xl:col-span-2"}>
                    <div className="inline-flex flex-wrap items-center gap-2 rounded-[5px] border border-[#E7E2D7] bg-[#F5F2EB] px-2.5 py-1">
                      {moduleDots.map((mod) => (
                        <span
                          key={mod.key}
                          className={`inline-flex items-center gap-1 font-mono text-[10.5px] font-medium ${
                            mod.active ? "text-[#14171D]" : "text-[#9A9488]"
                          }`}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: mod.active ? "#147A5E" : "#D6CFC1" }}
                          />
                          {mod.key}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className={viewMode === "grid" ? "" : "xl:col-span-3"}>
                    <LicenseRunwayChronometer
                      remainingDays={remainingDays}
                      expiresAt={primaryEnt?.expiresAt ?? null}
                      isProvisioning={isProvisioning}
                      lang={lang}
                    />
                  </div>

                  <div
                    className={
                      viewMode === "grid"
                        ? "flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E2D7] pt-3"
                        : "flex flex-wrap items-center justify-between gap-3 xl:col-span-3 xl:justify-end"
                    }
                  >
                    <p className="text-[11.5px] text-[#5B564D] tabular-nums">
                      {isProvisioning
                        ? lang === "ar"
                          ? "0 نشط · قيد التجهيز"
                          : "0 Active · Provisioning"
                        : lang === "ar"
                          ? "MFA 100% موثّق"
                          : "100% MFA · RLS"}
                    </p>

                    {isProvisioning ? (
                      <Link
                        href={`/preview/platform/companies/${company.id}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[5px] border border-[#DDD7CA] bg-[#ECE8DF] px-3 text-[12px] font-medium text-[#7A756A] transition-colors hover:border-[#14171D] hover:text-[#14171D]"
                      >
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>{lang === "ar" ? "تجهيز السياق" : "Enter Audited Context"}</span>
                        <ArrowGlyph className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => enterCompany(company.id)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3 text-[12px] font-medium text-[#14171D] transition-colors hover:border-[#14171D] hover:bg-[#14171D] hover:text-[#FAF8F4]"
                      >
                        <span>{lang === "ar" ? "دخول سياق مُدقَّق" : "Enter Audited Context"}</span>
                        <ArrowGlyph className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </PrototypeShell>
  )
}
