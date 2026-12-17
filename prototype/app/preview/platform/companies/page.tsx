"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  Modal,
  PageHeader,
  RestrictedNotice,
  SecondaryLinkButton,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
} from "@/components/ui"

export default function PlatformCompaniesPage() {
  const router = useRouter()
  const {
    lang,
    capabilities,
    companies,
    allEntitlements,
    createCompany,
    toggleCompanyStatus,
    setActiveCompanyId,
  } = usePrototype()

  const [modalOpen, setModalOpen] = useState(false)
  const [nameEn, setNameEn] = useState("")
  const [nameAr, setNameAr] = useState("")
  const [industryEn, setIndustryEn] = useState("Industrial Manufacturing")
  const [regionEn, setRegionEn] = useState("Riyadh")
  const [superadminEmail, setSuperadminEmail] = useState("")

  if (!capabilities.canAccessPlatform) {
    return (
      <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformCompanies") }]}>
        <div className="space-y-6">
          <PageHeader title={t(lang, "navPlatformCompanies")} />
          <RestrictedNotice
            lang={lang}
            title={t(lang, "restrictedAction")}
            detail={
              lang === "ar"
                ? "إدارة الشركات المستأجرة مخصصة لمشغّلي المنصة فقط."
                : "Tenant management is available only in Platform Administration."
            }
          />
          <SecondaryLinkButton href="/preview/company/home">
            {t(lang, "navCompanyHome")}
          </SecondaryLinkButton>
        </div>
      </PrototypeShell>
    )
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nameEn.trim() || !superadminEmail.trim()) return
    createCompany({
      nameEn,
      nameAr,
      industryEn,
      superadminEmail,
      regionEn,
    })
    setNameEn("")
    setNameAr("")
    setSuperadminEmail("")
    setModalOpen(false)
  }

  const openWorkspace = (companyId: string) => {
    setActiveCompanyId(companyId)
    router.push("/preview/company/home")
  }

  return (
    <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformCompanies") }]}>
      <div className="space-y-6">
      <PageHeader
        title={t(lang, "navPlatformCompanies")}
        subtitle={
          lang === "ar"
            ? "إنشاء شركات جديدة، إدارة حالة التشغيل، وتخصيص اشتراكات الوحدات لكل مستأجر بشكل معزول."
            : "Provision customer tenants, manage company lifecycle status, and enter isolated Company Workspaces."
        }
        action={
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t(lang, "createCompany")}
          </button>
        }
      />

      <div className="overflow-x-auto rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
        <table className="w-full min-w-[720px] border-collapse text-start">
          <thead>
            <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
              <th className="px-4 py-3 text-start">{lang === "ar" ? "الشركة" : "Company"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "المدير الأعلى" : "Superadmin"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "الوحدات النشطة" : "Active Modules"}</th>
              <th className="px-4 py-3 text-start">{t(lang, "filterByStatus")}</th>
              <th className="px-4 py-3 text-end">{lang === "ar" ? "إجراءات" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
            {companies.map((company) => {
              const activeMods = allEntitlements.filter(
                (e) =>
                  e.companyId === company.id &&
                  e.kind === "company_subscription" &&
                  e.status === "active"
              ).length
              return (
                <tr key={company.id} className="hover:bg-[#F5F2EB]/70">
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/preview/platform/companies/${company.id}`}
                      className="font-semibold text-[#14171D] hover:text-[#D9461F]"
                    >
                      {pick(company.name, lang)}
                    </Link>
                    <p className="text-[12px] text-[#7A756A]">
                      <bdi dir="ltr">{company.code}</bdi> · {pick(company.industry, lang)} ·{" "}
                      {pick(company.region, lang)}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-[#3D424D]">
                    <bdi dir="ltr">{company.superadminEmail}</bdi>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-[#3D424D]">{activeMods}</td>
                  <td className="px-4 py-3.5">
                    <StatusLabel status={company.status} lang={lang} />
                  </td>
                  <td className="px-4 py-3.5 text-end">
                    <div className="inline-flex flex-wrap items-center justify-end gap-2">
                      <Link
                        href={`/preview/platform/companies/${company.id}`}
                        className="rounded border border-[#C9C1B2] bg-[#FAF8F4] px-2.5 py-1.5 text-[13px] font-medium text-[#3D424D] hover:bg-[#F5F2EB]"
                      >
                        {t(lang, "grantModule")}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleCompanyStatus(company.id)}
                        className="rounded border border-[#C9C1B2] bg-[#FAF8F4] px-2.5 py-1.5 text-[13px] font-medium text-[#3D424D] hover:bg-[#F5F2EB]"
                      >
                        {company.status === "active"
                          ? lang === "ar"
                            ? "تعليق"
                            : "Suspend"
                          : lang === "ar"
                            ? "تفعيل"
                            : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openWorkspace(company.id)}
                        className="inline-flex items-center gap-1 rounded bg-[#121519] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#1B2028]"
                      >
                        {t(lang, "enterCompanyWorkspace")}
                        <DirectionalArrow lang={lang} className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t(lang, "createCompany")}
        description={
          lang === "ar"
            ? "يؤدي إنشاء الشركة إلى إصدار اشتراك أولي لوحدة HSE ودعوة للمدير الأعلى (محاكاة)."
            : "Creating a company provisions an initial HSE module grant and Superadmin invitation (simulated)."
        }
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="create-company-form" className={btnPrimary}>
              {t(lang, "createCompany")}
            </button>
          </>
        }
      >
        <form id="create-company-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "اسم الشركة (إنجليزي)" : "Company Name (English)"}
            </label>
            <input
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="Red Sea Energy Services"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "اسم الشركة (عربي)" : "Company Name (Arabic)"}
            </label>
            <input
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              placeholder="خدمات طاقة البحر الأحمر"
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
                {lang === "ar" ? "القطاع" : "Industry"}
              </label>
              <input
                value={industryEn}
                onChange={(e) => setIndustryEn(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
                {lang === "ar" ? "المنطقة" : "Region"}
              </label>
              <input
                value={regionEn}
                onChange={(e) => setRegionEn(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "بريد المدير الأعلى الأولي" : "Initial Superadmin Email"}
            </label>
            <input
              type="email"
              required
              value={superadminEmail}
              onChange={(e) => setSuperadminEmail(e.target.value)}
              placeholder="superadmin@company.example"
              className={inputCls}
            />
          </div>
        </form>
      </Modal>
      </div>
    </PrototypeShell>
  )
}
