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
  Globe2,
  Home,
  KeyRound,
  Layers,
  LogOut,
  MailPlus,
  Menu,
  PackageCheck,
  RotateCcw,
  Shield,
  ShieldAlert,
  SlidersHorizontal,
  X,
  type LucideIcon,
} from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t, type CopyKey } from "@/lib/i18n"
import type { PersonaId, SpaceId } from "@/lib/types"
import { DirectionalArrow, SentriqMark } from "./ui"

interface NavItem {
  labelKey: CopyKey
  href: string
  icon: LucideIcon
  planned?: boolean
  count?: number
  shortcut?: string
}

interface NavGroup {
  titleKey: CopyKey
  items: NavItem[]
}

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "SQ"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function PrototypeShell({
  space,
  breadcrumbs,
  topBarRight,
  commandDeck,
  lightHeaderLeft,
  lightHeaderRight,
  calmSidebar: _calmSidebar = true,
  fullBleed = false,
  hideDefaultTopBar = false,
  children,
}: {
  space: SpaceId
  breadcrumbs?: { label: string; href?: string }[]
  topBarRight?: React.ReactNode
  commandDeck?: React.ReactNode
  lightHeaderLeft?: React.ReactNode
  lightHeaderRight?: React.ReactNode
  calmSidebar?: boolean
  fullBleed?: boolean
  hideDefaultTopBar?: boolean
  children: React.ReactNode
}) {
  void _calmSidebar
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
    sites,
    findings,
    actions,
    inspections,
    resetDemoData,
    toasts,
    dismissToast,
  } = usePrototype()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [personaDrawerOpen, setPersonaDrawerOpen] = useState(false)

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

  const spaceSubLabel =
    space === "platform"
      ? lang === "ar"
        ? "مستوى المنصة العالمية"
        : "GLOBAL SAAS PLANE"
      : space === "company"
        ? lang === "ar"
          ? "حوكمة المنشأة"
          : "COMPANY GOVERNANCE"
        : lang === "ar"
          ? "السلامة الصناعية · V4.2"
          : "INDUSTRIAL QHSE · V4.2"

  const navGroups: NavGroup[] =
    space === "platform"
      ? [
          {
            titleKey: "navGroupPlatform",
            items: [
              { labelKey: "navPlatformOverview", href: "/preview/platform/overview", icon: Gauge, shortcut: "⌘1" },
              { labelKey: "navPlatformCompanies", href: "/preview/platform/companies", icon: Building2, shortcut: "⌘2" },
              { labelKey: "navPlatformOperators", href: "/preview/platform/operators", icon: Shield, shortcut: "⌘3" },
              { labelKey: "navPlatformInvitations", href: "/preview/platform/invitations", icon: MailPlus, shortcut: "⌘4" },
              { labelKey: "navPlatformAccess", href: "/preview/platform/access", icon: KeyRound, shortcut: "⌘5" },
            ],
          },
        ]
      : space === "company"
        ? [
            {
              titleKey: "navGroupCompany",
              items: [
                { labelKey: "navCompanyHome", href: "/preview/company/home", icon: Home },
                { labelKey: "navStructure", href: "/preview/company/structure/sites", icon: Layers, count: sites.length },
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
    if (href === "/preview/company/home" && pathname === "/") {
      return true
    }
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
    setPersonaDrawerOpen(false)
  }

  const railWorkspaces: { id: SpaceId; label: string; href: string; icon: LucideIcon; visible: boolean }[] = [
    {
      id: "platform",
      label: t(lang, "spacePlatform"),
      href: "/preview/platform/overview",
      icon: Globe2,
      visible: capabilities.canAccessPlatform,
    },
    {
      id: "company",
      label: t(lang, "spaceCompany"),
      href: "/preview/company/home",
      icon: Building2,
      visible: capabilities.canAccessCompanyWorkspace,
    },
    {
      id: "hse",
      label: t(lang, "spaceHse"),
      href: "/preview/hse/overview",
      icon: Shield,
      visible: capabilities.canAccessHseWorkspace,
    },
  ]

  const utilityRail = (
    <div className="flex h-full w-[56px] shrink-0 flex-col items-center justify-between border-e border-[#1E232B] bg-[#0E1013] py-3.5 text-[#94A3B8]">
      <div className="flex w-full flex-col items-center gap-4">
        <Link
          href={persona.defaultRoute}
          onClick={() => setMobileOpen(false)}
          title="SENTRIQ"
          className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] transition-opacity hover:opacity-90"
        >
          <SentriqMark size={26} />
        </Link>

        <div className="h-px w-6 bg-[#1F242D]" aria-hidden="true" />

        <nav
          aria-label={lang === "ar" ? "تبديل مساحة العمل" : "Workspace switcher"}
          className="flex w-full flex-col items-center gap-1.5"
        >
          {railWorkspaces
            .filter((item) => item.visible)
            .map((item) => {
              const Icon = item.icon
              const active = space === item.id
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  title={item.label}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-9 w-9 items-center justify-center rounded-[6px] transition-colors ${
                    active
                      ? "bg-[#1B2028] text-[#FAF8F4]"
                      : "text-[#8C95A6] hover:bg-[#161A20] hover:text-[#E5E7EB]"
                  }`}
                >
                  {active ? (
                    <span
                      className="absolute start-0 top-1.5 bottom-1.5 w-[2px] rounded-e-sm bg-[#D9461F]"
                      aria-hidden="true"
                    />
                  ) : null}
                  <Icon className="h-[17px] w-[17px]" aria-hidden="true" />
                </Link>
              )
            })}
        </nav>
      </div>

      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => setPersonaDrawerOpen((v) => !v)}
          title={t(lang, "protoLabel")}
          aria-label={t(lang, "protoLabel")}
          className={`flex h-9 w-9 items-center justify-center rounded-[6px] transition-colors ${
            personaDrawerOpen
              ? "bg-[#1B2028] text-[#FAF8F4]"
              : "text-[#8C95A6] hover:bg-[#161A20] hover:text-[#F7F5F0]"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        </button>

        <Link
          href="/preview/signin"
          onClick={() => setMobileOpen(false)}
          title={t(lang, "protoSignIn")}
          aria-label={t(lang, "protoSignIn")}
          className="flex h-9 w-9 items-center justify-center rounded-[6px] text-[#8C95A6] transition-colors hover:bg-[#161A20] hover:text-[#F7F5F0]"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </Link>

        <div
          title={`${pick(persona.name, lang)} — ${pick(persona.roleLabel, lang)}`}
          className="grid h-8 w-8 place-items-center rounded-full border border-[#2A303B] bg-[#161A20] font-mono text-[11px] font-medium text-[#FAF8F4]"
        >
          {initialsFrom(pick(persona.name, lang))}
        </div>
      </div>
    </div>
  )

  const contextualSidebar = (
    <div className="flex h-full w-[216px] shrink-0 flex-col border-e border-[#DDD7CA] bg-[#F5F2EB] text-[#14171D]">
      {/* Brand + Workspace Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#DDD7CA] px-4">
        <div className="min-w-0">
          <bdi dir="ltr" className="block text-[13.5px] font-semibold tracking-[0.14em] text-[#14171D]">
            SENTRIQ
          </bdi>
          <p
            className={`mt-0.5 truncate text-[#7A756A] ${
              lang === "ar"
                ? "text-[11px] font-normal"
                : "font-mono text-[10px] font-normal uppercase tracking-[0.09em]"
            }`}
          >
            {spaceSubLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label={t(lang, "close")}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] text-[#5B564D] hover:bg-[#ECE8DF] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Unified Calm Editorial Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label={spaceTitle}>
        {navGroups.map((group) => (
          <div key={group.titleKey} className="space-y-1">
            <p
              className={`px-2.5 pb-1 text-[#7A756A] ${
                lang === "ar"
                  ? "text-[11.5px] font-medium"
                  : "text-[11px] font-medium uppercase tracking-[0.07em]"
              }`}
            >
              {t(lang, group.titleKey)}
            </p>
            <ul className="m-0 list-none space-y-0.5 p-0">
              {group.items.map((item) => {
                const active = isNavActive(item.href)
                return (
                  <li key={item.href} className="m-0 list-none p-0">
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex min-h-[34px] items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-[13.5px] transition-colors ${
                        active
                          ? "bg-[#ECE8DF] font-semibold text-[#14171D]"
                          : item.planned
                            ? "font-normal text-[#7A756A] hover:bg-[#ECE8DF]/65 hover:text-[#14171D]"
                            : "font-normal text-[#3D424D] hover:bg-[#ECE8DF]/65 hover:text-[#14171D]"
                      }`}
                    >
                      {active ? (
                        <span
                          className="absolute start-0 top-1.5 bottom-1.5 w-[2px] rounded-e-sm bg-[#D9461F]"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="truncate">{t(lang, item.labelKey)}</span>

                      {item.planned ? (
                        <span className="shrink-0 text-[11px] font-normal text-[#7A756A]">
                          {t(lang, "plannedTag")}
                        </span>
                      ) : item.shortcut ? (
                        <bdi dir="ltr" className="shrink-0 font-mono text-[11px] text-[#7A756A]">
                          {item.shortcut}
                        </bdi>
                      ) : item.count !== undefined && item.count > 0 ? (
                        <span className="shrink-0 font-mono text-[11.5px] tabular-nums text-[#7A756A]">
                          {String(item.count).padStart(2, "0")}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}

        {/* Subtle Contextual Workspace Switch Links */}
        {(space === "company" && capabilities.canAccessHseWorkspace) ||
        (space === "hse" && capabilities.canAccessCompanyWorkspace) ||
        (space !== "platform" && capabilities.canAccessPlatform) ? (
          <div className="space-y-1 border-t border-[#DDD7CA] pt-4">
            {space === "company" && capabilities.canAccessHseWorkspace ? (
              <Link
                href="/preview/hse/overview"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-between rounded-[5px] px-2.5 py-1.5 text-[12.5px] font-medium text-[#14171D] transition-colors hover:bg-[#ECE8DF]"
              >
                <span className="truncate">{t(lang, "openHseWorkspace")}</span>
                <DirectionalArrow lang={lang} className="h-3.5 w-3.5 shrink-0 text-[#5B564D]" />
              </Link>
            ) : null}

            {space === "hse" && capabilities.canAccessCompanyWorkspace ? (
              <Link
                href="/preview/company/home"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-between rounded-[5px] px-2.5 py-1.5 text-[12.5px] font-medium text-[#5B564D] transition-colors hover:bg-[#ECE8DF] hover:text-[#14171D]"
              >
                <span className="truncate">{t(lang, "backToCompany")}</span>
                <DirectionalArrow lang={lang} className="h-3.5 w-3.5 shrink-0 text-[#7A756A]" />
              </Link>
            ) : null}

            {capabilities.canAccessPlatform ? (
              <Link
                href="/preview/platform/overview"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-between rounded-[5px] px-2.5 py-1.5 text-[12.5px] font-medium text-[#925B0D] transition-colors hover:bg-[#FBF1DF]"
              >
                <span className="truncate">{t(lang, "returnToPlatform")}</span>
                <DirectionalArrow lang={lang} className="h-3.5 w-3.5 shrink-0" />
              </Link>
            ) : null}
          </div>
        ) : null}
      </nav>

      {/* Bottom Governance & Persona Switcher */}
      <div className="space-y-2.5 border-t border-[#DDD7CA] px-4 py-3">
        {personaDrawerOpen ? (
          <div className="space-y-2 rounded-[6px] border border-[#C9C1B2] bg-[#FAF8F4] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-[#5B564D] ${
                  lang === "ar"
                    ? "text-[11px] font-medium"
                    : "text-[11px] font-medium uppercase tracking-[0.06em]"
                }`}
              >
                {t(lang, "protoLabel")}
              </span>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[#DDD7CA] px-1.5 py-0.5 text-[11px] font-medium text-[#5B564D] hover:bg-[#ECE8DF]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                {t(lang, "protoReset")}
              </button>
            </div>
            <label htmlFor="sidebar-persona-select" className="sr-only">
              {t(lang, "protoLabel")}
            </label>
            <select
              id="sidebar-persona-select"
              value={persona.id}
              onChange={(e) => handlePersonaChange(e.target.value as PersonaId)}
              className="w-full rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-2 py-1.5 text-[12px] font-medium text-[#14171D] focus:border-[#14171D] focus:outline-none"
            >
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {pick(p.roleLabel, lang)} — {pick(p.name, lang)}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#147A5E]" aria-hidden="true" />
            <p className="truncate text-[12px] font-medium text-[#14171D]">
              {space === "platform"
                ? lang === "ar"
                  ? "عزل RLS نشط"
                  : "RLS isolation: Active"
                : lang === "ar"
                  ? "حالة الموقع: طبيعي"
                  : "Site status: Normal"}
            </p>
          </div>
          <p
            className={`ps-3.5 text-[#7A756A] ${
              lang === "ar"
                ? "text-[11px]"
                : "font-mono text-[10.5px] tracking-[0.04em]"
            }`}
          >
            {space === "platform"
              ? lang === "ar"
                ? "ديسمبر 2026"
                : "DEC 2026"
              : lang === "ar"
                ? `${sites.length} مواقع · ديسمبر 2026`
                : `${sites.length} SITES · DEC 2026`}
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#F2EFE8] text-[#14171D]">
      {/* Desktop Dual-Rail Sidebar */}
      <aside className="hidden shrink-0 lg:block">
        <div className="sticky top-0 flex h-screen">
          {utilityRail}
          {contextualSidebar}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="flex shrink-0 shadow-xl">
            {utilityRail}
            {contextualSidebar}
          </div>
          <button
            type="button"
            className="flex-1 bg-[#0E1013]/55"
            aria-label={t(lang, "close")}
            onClick={() => setMobileOpen(false)}
          />
        </div>
      ) : null}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Unified Architectural Paper Top Bar */}
        {!hideDefaultTopBar ? (
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#DDD7CA] bg-[#EFECE5] px-4 text-[#14171D] sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border border-[#D4CEBF] bg-[#FAF8F4] text-[#14171D] hover:bg-[#E7E2D7] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              {lightHeaderLeft ? (
                lightHeaderLeft
              ) : (
                <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
                  <span className="truncate font-normal text-[#7A756A] whitespace-nowrap">
                    {spaceTitle}
                  </span>
                  {breadcrumbs?.map((crumb, idx) => (
                    <React.Fragment key={idx}>
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0 text-[#B8B0A0] rtl:rotate-180"
                        aria-hidden="true"
                      />
                      {crumb.href ? (
                        <Link
                          href={crumb.href}
                          className="truncate font-normal text-[#5B564D] transition-colors hover:text-[#14171D] whitespace-nowrap"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span className="truncate font-medium text-[#14171D] whitespace-nowrap">
                          {crumb.label}
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </nav>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {!lightHeaderLeft && space !== "platform" && availableCompanies.length > 0 ? (
                availableCompanies.length > 1 ? (
                  <div className="hidden sm:block">
                    <label htmlFor="topbar-company-select" className="sr-only">
                      {t(lang, "switchCompany")}
                    </label>
                    <select
                      id="topbar-company-select"
                      value={activeCompany.id}
                      onChange={(e) => setActiveCompanyId(e.target.value)}
                      className="h-8 rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] px-2.5 text-[12.5px] font-medium text-[#14171D] focus:border-[#14171D] focus:outline-none"
                    >
                      {availableCompanies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {pick(c.name, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <span className="hidden items-center gap-1.5 rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] px-2.5 py-1 text-[12px] font-medium text-[#3D424D] sm:inline-flex">
                    <Building2 className="h-3.5 w-3.5 text-[#7A756A]" aria-hidden="true" />
                    <span className="max-w-[160px] truncate">{pick(activeCompany.name, lang)}</span>
                  </span>
                )
              ) : null}

              {lightHeaderRight}

              <button
                type="button"
                onClick={() => setLang(lang === "en" ? "ar" : "en")}
                aria-label={t(lang, "langSwitchAria")}
                className="inline-flex h-8 items-center rounded-[5px] px-2.5 text-[13px] font-medium text-[#14171D] transition-colors hover:bg-[#E5E0D5] whitespace-nowrap"
              >
                <span lang={lang === "en" ? "ar" : "en"}>{t(lang, "langToggle")}</span>
              </button>

              {topBarRight}
            </div>
          </header>
        ) : null}

        {/* Optional Flush Header Band */}
        {commandDeck ? <div className="w-full shrink-0">{commandDeck}</div> : null}

        {/* Main Warm Architectural Stone Workspace */}
        <main
          className={
            fullBleed
              ? "w-full min-w-0 flex-1"
              : "mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7"
          }
        >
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
              className={`flex items-center justify-between gap-3 rounded-[6px] border px-4 py-3 text-[13.5px] font-medium shadow-md ${
                toast.tone === "error"
                  ? "border-[#F2C3B5] bg-[#FCEAE4] text-[#9A2E12]"
                  : toast.tone === "warning"
                    ? "border-[#E7CFA1] bg-[#FBF1DF] text-[#784A0A]"
                    : toast.tone === "info"
                      ? "border-[#2A303B] bg-[#14171D] text-[#FAF8F4]"
                      : "border-[#B6E0D1] bg-[#E4F4EE] text-[#0F5D47]"
              }`}
            >
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label={t(lang, "close")}
                className="rounded p-1 opacity-75 hover:opacity-100"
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
    <div className="flex flex-wrap items-center gap-1 border-b border-[#DDD7CA]" role="tablist">
      {tabs.map((tab) => {
        const active = pathname === tab.href
        return (
          <Link
            key={tab.href}
            href={tab.href}
            role="tab"
            aria-selected={active}
            className={`inline-flex min-h-[40px] items-center gap-2 border-b-2 px-3.5 text-[13.5px] transition-colors whitespace-nowrap ${
              active
                ? "border-[#D9461F] font-semibold text-[#14171D]"
                : "border-transparent font-medium text-[#5B564D] hover:border-[#C9C1B2] hover:text-[#14171D]"
            }`}
          >
            <span>{tab.label}</span>
            <span className="font-mono text-[11.5px] tabular-nums text-[#7A756A]">{tab.count}</span>
          </Link>
        )
      })}
    </div>
  )
}
