"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { CompanyEntitlement } from "@/lib/types"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  EmptyState,
  Modal,
  PageHeader,
  RestrictedNotice,
  SecondaryLinkButton,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
  selectCls,
} from "@/components/ui"

export default function PlatformCompanyDetailPage() {
  const params = useParams<{ companyId: string }>()
  const router = useRouter()
  const {
    lang,
    capabilities,
    companies,
    allEntitlements,
    updateEntitlement,
    setActiveCompanyId,
  } = usePrototype()

  const [editing, setEditing] = useState<CompanyEntitlement | null>(null)
  const [status, setStatus] = useState<CompanyEntitlement["status"]>("active")
  const [durationDays, setDurationDays] = useState<string>("365")
  const [reason, setReason] = useState<string>("")

  if (!capabilities.canAccessPlatform) {
    return (
      <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformCompanies"), href: "/preview/platform/companies" }]}>
        <div className="space-y-6">
          <PageHeader title={t(lang, "spacePlatform")} />
          <RestrictedNotice
            lang={lang}
            title={t(lang, "restrictedAction")}
            detail={
              lang === "ar"
                ? "إدارة اشتراكات الشركة مخصصة لمشغّلي المنصة فقط."
                : "Managing tenant entitlements is restricted to Platform Operators."
            }
          />
        </div>
      </PrototypeShell>
    )
  }

  const company = companies.find((c) => c.id === params.companyId)
  if (!company) {
    return (
      <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformCompanies"), href: "/preview/platform/companies" }]}>
        <EmptyState
          title={lang === "ar" ? "الشركة غير موجودة" : "Company not found"}
          description={
            lang === "ar"
              ? "تعذّر العثور على الشركة المطلوبة."
              : "The requested company could not be located."
          }
          action={
            <SecondaryLinkButton href="/preview/platform/companies">
              {t(lang, "navPlatformCompanies")}
            </SecondaryLinkButton>
          }
        />
      </PrototypeShell>
    )
  }

  const companyGrants = allEntitlements.filter(
    (e) => e.companyId === company.id && e.kind === "company_subscription"
  )
  const personalExceptions = allEntitlements.filter(
    (e) => e.companyId === company.id && e.kind === "personal_exception"
  )

  const openEdit = (ent: CompanyEntitlement) => {
    setEditing(ent)
    setStatus(ent.status)
    setDurationDays(ent.durationDays ? String(ent.durationDays) : "365")
    setReason(ent.reason)
  }

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    const days = Number(durationDays)
    updateEntitlement(editing.id, {
      status,
      durationDays: Number.isFinite(days) && days > 0 ? days : null,
      reason: reason.trim() || editing.reason,
    })
    setEditing(null)
  }

  const enterWorkspace = () => {
    setActiveCompanyId(company.id)
    router.push("/preview/company/home")
  }

  return (
    <PrototypeShell
      space="platform"
      breadcrumbs={[
        { label: t(lang, "navPlatformCompanies"), href: "/preview/platform/companies" },
        { label: pick(company.name, lang) },
      ]}
    >
      <div className="space-y-6">
      <PageHeader
        meta={
          <div className="flex items-center gap-2 text-[13px]">
            <Link href="/preview/platform/companies" className="text-[#121519] hover:underline">
              {t(lang, "navPlatformCompanies")}
            </Link>
            <span>/</span>
            <bdi dir="ltr" className="font-mono text-[#5B564D]">
              {company.code}
            </bdi>
          </div>
        }
        title={pick(company.name, lang)}
        subtitle={`${pick(company.industry, lang)} · ${pick(company.region, lang)} · ${company.superadminEmail}`}
        secondaryAction={<StatusLabel status={company.status} lang={lang} />}
        action={
          <button type="button" onClick={enterWorkspace} className={btnPrimary}>
            {t(lang, "enterCompanyWorkspace")}
            <DirectionalArrow lang={lang} />
          </button>
        }
      />

      {/* Company Subscriptions */}
      <section className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
        <div className="border-b border-[#DDD7CA] px-5 py-4">
          <h2 className="text-[17px] font-semibold text-[#14171D]">
            {t(lang, "companySubscriptions")}
          </h2>
          <p className="mt-0.5 text-[14px] text-[#5B564D]">
            {lang === "ar"
              ? "مدة الاشتراك قابلة للتخصيص لكل وحدة وليست محددة بقيمة ثابتة."
              : "Module grant durations are configurable per tenant agreement — never fixed to a single duration."}
          </p>
        </div>

        <div className="divide-y divide-[#E7E2D7]">
          {companyGrants.map((grant) => (
            <div
              key={grant.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[15px] font-semibold text-[#14171D]">
                    {pick(grant.moduleName, lang)}
                  </span>
                  <StatusLabel status={grant.status} lang={lang} />
                </div>
                <p className="text-[13px] text-[#5B564D]">{grant.reason}</p>
                <p className="text-[12px] text-[#7A756A]">
                  {lang === "ar" ? "المدة: " : "Duration: "}
                  {grant.durationDays
                    ? `${grant.durationDays} ${lang === "ar" ? "يوم" : "days"}`
                    : lang === "ar"
                      ? "مفتوحة / غير محددة"
                      : "Custom / N/A"}
                  {grant.expiresAt ? (
                    <>
                      {" "}
                      · {lang === "ar" ? "ينتهي: " : "Expires: "}
                      <bdi dir="ltr">{grant.expiresAt}</bdi>
                    </>
                  ) : null}
                </p>
              </div>
              <button type="button" onClick={() => openEdit(grant)} className={btnSecondary}>
                {t(lang, "edit")}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Personal Exceptions */}
      <section className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
        <div className="border-b border-[#DDD7CA] px-5 py-4">
          <h2 className="text-[17px] font-semibold text-[#14171D]">
            {t(lang, "personalExceptions")}
          </h2>
          <p className="mt-0.5 text-[14px] text-[#5B564D]">
            {lang === "ar"
              ? "استثناءات فردية منفصلة بوضوح عن اشتراك الشركة العام."
              : "Individual scoped exceptions tracked separately from company-wide module subscriptions."}
          </p>
        </div>
        {personalExceptions.length === 0 ? (
          <p className="px-5 py-5 text-[14px] text-[#7A756A]">
            {lang === "ar"
              ? "لا توجد استثناءات فردية مسجّلة لهذه الشركة."
              : "No personal exceptions recorded for this company."}
          </p>
        ) : (
          <div className="divide-y divide-[#E7E2D7]">
            {personalExceptions.map((exc) => (
              <div key={exc.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="text-[15px] font-semibold text-[#14171D]">
                    {pick(exc.moduleName, lang)}
                  </p>
                  <p className="text-[13px] text-[#5B564D]">{exc.reason}</p>
                </div>
                <StatusLabel status={exc.status} lang={lang} />
              </div>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? pick(editing.moduleName, lang) : ""}
        description={
          lang === "ar"
            ? "تحديث حالة اشتراك الوحدة ومدتها وسبب المنح (محاكاة)."
            : "Update module grant status, configurable duration, and governance reason (simulated)."
        }
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="edit-grant-form" className={btnPrimary}>
              {t(lang, "save")}
            </button>
          </>
        }
      >
        <form id="edit-grant-form" onSubmit={saveEdit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {t(lang, "filterByStatus")}
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CompanyEntitlement["status"])}
              className={`${selectCls} w-full`}
            >
              <option value="active">{t(lang, "statusActive")}</option>
              <option value="restricted">{t(lang, "statusRestricted")}</option>
              <option value="expired">{t(lang, "statusExpired")}</option>
              <option value="not_subscribed">{t(lang, "statusNotSubscribed")}</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "المدة بالأيام (قابلة للتعديل)" : "Configurable Duration (days)"}
            </label>
            <input
              type="number"
              min={7}
              max={1825}
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "سبب المنح أو التعديل" : "Governance Reason"}
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={inputCls}
            />
          </div>
        </form>
      </Modal>
      </div>
    </PrototypeShell>
  )
}
