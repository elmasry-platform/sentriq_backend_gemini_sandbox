"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  AlertTriangle,
  BookOpen,
  Building2,
  CheckSquare,
  ChevronRight,
  ClipboardCheck,
  FileSpreadsheet,
  FolderKanban,
  Gauge,
  Home,
  KeyRound,
  Languages,
  Layers,
  LogOut,
  MailPlus,
  Menu,
  PackageCheck,
  RotateCcw,
  Shield,
  ShieldAlert,
  UserCheck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t, type CopyKey } from "@/lib/i18n"
import type { PersonaId, SpaceId } from "@/lib/types"
import { DirectionalArrow, SentriqLogo } from "./ui"

interface NavItem {
  labelKey: CopyKey
  href: string
  icon: LucideIcon
  planned?: boolean
  count?: number
}

interface NavGroup {
  titleKey: CopyKey
  items: NavItem[]
}

export function PrototypeShell({
  space,
  breadcrumbs,
  children,
}: {
  space: SpaceId
  breadcrumbs?: { label: string; href?: string }[]
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const {
    lang,
    setLang,
    persona,
    personas,
    setPersonaId,
    capabilities,
    activeCompany,
    availableCompanies,
    setActiveCompanyId,
    findings,
    actions,
    inspections,
    resetDemoData,
    toasts,
    dismissToast,
  } = usePrototype()

  const [mobileOpen, setMobileOpen] = useState(false)

  const openFindingsCount = findings.filter((f) => f.status !== "resolved").length
  const openActionsCount = actions.filter((a) => a.status !== "closed").length
  const activeInspectionsCount = inspections.filter(
    (i) => i.status === "in_progress" || i.status === "submitted"
  ).length

  const spaceTitle =
    space === "platform"
      ? t(lang, "spacePlatform")
      : space === "company"
        ? t(lang, "spaceCompany")
        : t(lang, "spaceHse")

  const navGroups: NavGroup[] =
    space === "platform"
      ? [
          {
            titleKey: "navGroupPlatform",
            items: [
              { labelKey: "navPlatformOverview", href: "/preview/platform/overview", icon: Gauge },
              { labelKey: "navPlatformCompanies", href: "/preview/platform/companies", icon: Building2 },
              { labelKey: "navPlatformOperators", href: "/preview/platform/operators", icon: Shield },
              { labelKey: "navPlatformInvitations", href: "/preview/platform/invitations", icon: MailPlus },
              { labelKey: "navPlatformAccess", href: "/preview/platform/access", icon: KeyRound },
            ],
          },
        ]
      : space === "company"
        ? [
            {
              titleKey: "navGroupCompany",
              items: [
                { labelKey: "navCompanyHome", href: "/preview/company/home", icon: Home },
                { labelKey: "navStructure", href: "/preview/company/structure/sites", icon: Layers },
                ...(capabilities.canManageAccess || capabilities.canAccessCompanyWorkspace
                  ? [{ labelKey: "navCompanyAccess" as CopyKey, href: "/preview/company/access", icon: KeyRound }]
                  : []),
                ...(capabilities.canViewEntitlements
                  ? [{ labelKey: "navEntitlements" as CopyKey, href: "/preview/company/entitlements", icon: PackageCheck }]
                  : []),
              ],
            },
          ]
        : [
            {
              titleKey: "navGroupHseCore",
              items: [
                { labelKey: "navHseOverview", href: "/preview/hse/overview", icon: Gauge },
                ...(capabilities.canCopyTemplates || capabilities.canEditForms || capabilities.canStartInspection
                  ? [
                      { labelKey: "navFormsLibrary" as CopyKey, href: "/preview/hse/library", icon: BookOpen },
                      { labelKey: "navMyForms" as CopyKey, href: "/preview/hse/forms", icon: FolderKanban },
                    ]
                  : []),
                {
                  labelKey: "navInspections",
                  href: "/preview/hse/inspections",
                  icon: ClipboardCheck,
                  count: activeInspectionsCount,
                },
                {
                  labelKey: "navFindings",
                  href: "/preview/hse/findings",
                  icon: AlertTriangle,
                  count: openFindingsCount,
                },
                {
                  labelKey: "navActions",
                  href: "/preview/hse/actions",
                  icon: CheckSquare,
                  count: openActionsCount,
                },
                ...(capabilities.canViewReports
                  ? [{ labelKey: "navReports" as CopyKey, href: "/preview/hse/reports", icon: FileSpreadsheet }]
                  : []),
              ],
            },
            {
              titleKey: "navGroupPlanned",
              items: [
                { labelKey: "navHazardsRisk", href: "/preview/hse/hazards-risk", icon: ShieldAlert, planned: true },
                { labelKey: "navIncidents", href: "/preview/hse/incidents", icon: AlertTriangle, planned: true },
              ],
            },
          ]

  const isNavActive = (href: string) => {
    if (href === "/preview/company/structure/sites") {
      return pathname.startsWith("/preview/company/structure")
    }
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  const handlePersonaChange = (nextId: PersonaId) => {
    setPersonaId(nextId)
    const next = personas.find((p) => p.id === nextId)
    if (next) {
      const nextIsPlatform = next.id === "platform_owner" || next.id === "platform_subowner"
      const canStayInSpace =
        (space === "platform" && nextIsPlatform) ||
        (space === "hse" && !nextIsPlatform) ||
        (space === "company" &&
          (next.id === "company_superadmin" || next.id === "company_admin"))
      if (!canStayInSpace) {
        router.push(next.defaultRoute)
      }
    }
    setMobileOpen(false)
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#132230] text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5 shrink-0">
        <Link href={persona.defaultRoute} onClick={() => setMobileOpen(false)}>
          <SentriqLogo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label={t(lang, "close")}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Current Space Indicator + Company Switcher */}
      <div className="border-b border-white/10 px-4 py-4 space-y-3">
        <div>
          <p className="text-[12px] font-medium text-slate-400">{spaceTitle}</p>
          {space !== "platform" ? (
            availableCompanies.length > 1 ? (
              <div className="mt-1.5">
                <label htmlFor="sidebar-company-select" className="sr-only">
                  {t(lang, "switchCompany")}
                </label>
                <select
                  id="sidebar-company-select"
                  value={activeCompany.id}
                  onChange={(e) => setActiveCompanyId(e.target.value)}
                  className="w-full rounded-md border border-white/15 bg-white/5 px-3 py-2 text-[14px] font-semibold text-white focus:border-[#4F83FF] focus:outline-none"
                >
                  {availableCompanies.map((c) => (
                    <option key={c.id} value={c.id} className="bg-white text-slate-900">
                      {pick(c.name, lang)}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="mt-1 text-[15px] font-semibold text-white truncate">
                {pick(activeCompany.name, lang)}
              </p>
            )
          ) : (
            <p className="mt-1 text-[15px] font-semibold text-white">SENTRIQ SaaS</p>
          )}
        </div>

        {/* Clear space transitions */}
        {space === "company" && capabilities.canAccessHseWorkspace ? (
          <Link
            href="/preview/hse/overview"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-between rounded-md bg-[#2554C7] px-3.5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D44A6]"
          >
            <span>{t(lang, "openHseWorkspace")}</span>
            <DirectionalArrow lang={lang} className="h-4 w-4" />
          </Link>
        ) : null}

        {space === "hse" && capabilities.canAccessCompanyWorkspace ? (
          <Link
            href="/preview/company/home"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-between rounded-md border border-white/15 bg-white/5 px-3.5 py-2 text-[13px] font-medium text-slate-100 transition-colors hover:bg-white/10"
          >
            <span>{t(lang, "backToCompany")}</span>
            <DirectionalArrow lang={lang} className="h-4 w-4" />
          </Link>
        ) : null}

        {space !== "platform" && capabilities.canAccessPlatform ? (
          <Link
            href="/preview/platform/overview"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-between rounded-md border border-amber-400/30 bg-amber-400/10 px-3.5 py-2 text-[13px] font-medium text-amber-100 transition-colors hover:bg-amber-400/20"
          >
            <span>{t(lang, "returnToPlatform")}</span>
            <DirectionalArrow lang={lang} className="h-4 w-4" />
          </Link>
        ) : null}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label={spaceTitle}>
        {navGroups.map((group) => (
          <div key={group.titleKey} className="space-y-1">
            <p className="px-3 pb-1 text-[12px] font-semibold text-slate-400">
              {t(lang, group.titleKey)}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon
              const active = isNavActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[42px] items-center justify-between gap-3 rounded-md px-3 py-2 text-[14px] font-medium transition-colors ${
                    active
                      ? "bg-[#1F3549] text-white"
                      : item.planned
                        ? "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                        : "text-slate-200 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        active ? "text-[#7AA2FF]" : "text-slate-400"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{t(lang, item.labelKey)}</span>
                  </span>
                  {item.planned ? (
                    <span className="text-[11px] text-slate-400 shrink-0">{t(lang, "plannedTag")}</span>
                  ) : item.count !== undefined && item.count > 0 ? (
                    <span className="text-[13px] font-semibold tabular-nums text-slate-300 shrink-0">
                      {item.count}
                    </span>
                  ) : null}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Mobile-visible Role Switcher & Identity Footer */}
      <div className="border-t border-white/10 p-4 space-y-3">
        <div className="lg:hidden space-y-2">
          <label htmlFor="mobile-persona-select" className="block text-[12px] font-medium text-amber-200">
            {t(lang, "protoLabel")}
          </label>
          <select
            id="mobile-persona-select"
            value={persona.id}
            onChange={(e) => handlePersonaChange(e.target.value as PersonaId)}
            className="w-full rounded-md border border-white/20 bg-white/10 px-3 py-2 text-[14px] text-white"
          >
            {personas.map((p) => (
              <option key={p.id} value={p.id} className="bg-white text-slate-900">
                {pick(p.roleLabel, lang)} — {pick(p.name, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-white">{pick(persona.name, lang)}</p>
            <p className="truncate text-[12px] text-slate-400">{pick(persona.roleLabel, lang)}</p>
          </div>
          <Link
            href="/preview/signin"
            onClick={() => setMobileOpen(false)}
            title={t(lang, "protoSignIn")}
            aria-label={t(lang, "protoSignIn")}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#F6F8FA] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[284px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="w-[290px] max-w-[85vw] shrink-0 shadow-2xl">{sidebarContent}</div>
          <button
            type="button"
            className="flex-1 bg-slate-950/50"
            aria-label={t(lang, "close")}
            onClick={() => setMobileOpen(false)}
          />
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Desktop Prototype Evaluation Bar (clearly separated from real app chrome, hidden on mobile to obey <=15% sticky height cap) */}
        <div className="hidden border-b border-amber-200/80 bg-amber-50/90 px-6 py-2 text-[13px] text-amber-950 lg:flex lg:items-center lg:justify-between lg:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <UserCheck className="h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
            <span className="font-semibold whitespace-nowrap">{t(lang, "protoBadge")}</span>
            <span className="text-amber-900/75 truncate">{t(lang, "protoAuthNote")}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="desktop-persona-select" className="font-medium whitespace-nowrap">
              {t(lang, "protoLabel")}:
            </label>
            <select
              id="desktop-persona-select"
              value={persona.id}
              onChange={(e) => handlePersonaChange(e.target.value as PersonaId)}
              className="h-8 rounded border border-amber-300 bg-white px-2.5 text-[13px] font-medium text-slate-900 focus:border-[#2554C7] focus:outline-none"
            >
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {pick(p.roleLabel, lang)} ({pick(p.name, lang)})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex h-8 items-center gap-1.5 rounded border border-amber-300 bg-white px-2.5 text-[13px] font-medium text-slate-800 hover:bg-amber-100/60 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t(lang, "protoReset")}
            </button>
          </div>
        </div>

        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[14px]">
              <span className="font-medium text-slate-500 whitespace-nowrap truncate">{spaceTitle}</span>
              {breadcrumbs?.map((crumb, idx) => (
                <React.Fragment key={idx}>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 rtl:rotate-180" aria-hidden="true" />
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="text-slate-600 hover:text-[#2554C7] whitespace-nowrap truncate"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-semibold text-slate-900 whitespace-nowrap truncate">
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "ar" : "en")}
              aria-label={t(lang, "langSwitchAria")}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-[14px] font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Languages className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span lang={lang === "en" ? "ar" : "en"}>{t(lang, "langToggle")}</span>
            </button>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {/* Live Toast Feedback */}
      {toasts.length > 0 ? (
        <div
          className="fixed bottom-5 end-5 z-50 flex max-w-md flex-col gap-2"
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-[14px] font-medium shadow-lg ${
                toast.tone === "error"
                  ? "border-red-200 bg-red-50 text-red-900"
                  : toast.tone === "warning"
                    ? "border-amber-200 bg-amber-50 text-amber-950"
                    : toast.tone === "info"
                      ? "border-slate-200 bg-white text-slate-900"
                      : "border-emerald-200 bg-emerald-50 text-emerald-950"
              }`}
            >
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label={t(lang, "close")}
                className="rounded p-1 opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function StructureSubNav() {
  const pathname = usePathname()
  const { lang, sites, orgUnits, people, engagements } = usePrototype()

  const tabs = [
    { href: "/preview/company/structure/sites", label: t(lang, "navSites"), count: sites.length },
    { href: "/preview/company/structure/org-units", label: t(lang, "navOrgUnits"), count: orgUnits.length },
    { href: "/preview/company/structure/people", label: t(lang, "navPeople"), count: people.length },
    { href: "/preview/company/structure/engagements", label: t(lang, "navEngagements"), count: engagements.length },
  ]

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-slate-200" role="tablist">
      {tabs.map((tab) => {
        const active = pathname === tab.href
        return (
          <Link
            key={tab.href}
            href={tab.href}
            role="tab"
            aria-selected={active}
            className={`inline-flex min-h-[44px] items-center gap-2 border-b-2 px-4 text-[14px] font-medium transition-colors whitespace-nowrap ${
              active
                ? "border-[#2554C7] text-[#2554C7]"
                : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            <span>{tab.label}</span>
            <span className="text-[13px] tabular-nums text-slate-400">{tab.count}</span>
          </Link>
        )
      })}
    </div>
  )
}
