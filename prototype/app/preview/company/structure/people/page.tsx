"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Plus, Lock } from "lucide-react"
import { PrototypeShell, StructureSubNav } from "@/components/shell"
import {
  InfoBanner,
  Modal,
  PageHeader,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
  selectCls,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { Person } from "@/lib/types"

export default function CompanyPeoplePage() {
  const { lang, capabilities, people, sites, orgUnits, engagements, addPerson, togglePersonStatus } =
    usePrototype()

  const [query, setQuery] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [displayNameEn, setDisplayNameEn] = useState("")
  const [displayNameAr, setDisplayNameAr] = useState("")
  const [email, setEmail] = useState("")
  const [jobTitleEn, setJobTitleEn] = useState("")
  const [role, setRole] = useState<Person["membershipRole"]>("employee")
  const [selectedSites, setSelectedSites] = useState<string[]>([])

  const roleLabels: Record<Person["membershipRole"], { en: string; ar: string }> = {
    company_superadmin: { en: "Company Superadmin", ar: "مدير أعلى للشركة" },
    company_admin: { en: "Company Admin", ar: "مدير شركة" },
    employee: { en: "Employee", ar: "موظف" },
  }

  const filtered = people.filter((p) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return `${p.displayName.en} ${p.displayName.ar} ${p.email} ${p.jobTitle.en}`.toLowerCase().includes(q)
  })

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!displayNameEn.trim() || !email.trim()) return
    addPerson({
      displayNameEn,
      displayNameAr: displayNameAr || displayNameEn,
      email,
      membershipRole: role,
      jobTitleEn,
      jobTitleAr: jobTitleEn,
      siteIds: selectedSites,
    })
    setDisplayNameEn("")
    setDisplayNameAr("")
    setEmail("")
    setJobTitleEn("")
    setSelectedSites([])
    setAddOpen(false)
  }

  return (
    <PrototypeShell
      space="company"
      breadcrumbs={[
        { label: t(lang, "navStructure"), href: "/preview/company/structure/sites" },
        { label: t(lang, "navPeople") },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          title={t(lang, "navStructure")}
          subtitle={t(lang, "structureSubtitle")}
          action={
            capabilities.canManagePeopleLifecycle ? (
              <button type="button" onClick={() => setAddOpen(true)} className={btnPrimary}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "addPerson")}</span>
              </button>
            ) : null
          }
        />

        <StructureSubNav />

        <InfoBanner
          title={t(lang, "personIdentityNote")}
          body={
            capabilities.canManagePeopleLifecycle
              ? t(lang, "simulatedNote")
              : lang === "ar"
                ? "لا يملك مدير الشركة المفوّض صلاحية تفعيل أو تعليق حسابات المستخدمين ما لم تُمنح صلاحية صريحة لذلك."
                : "Company Admin cannot activate or deactivate company users unless an explicitly authorized capability exists."
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, "search")}
            aria-label={t(lang, "search")}
            className="min-h-[42px] w-full max-w-sm rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3.5 text-[14px]"
          />
          <Link
            href="/preview/company/structure/engagements"
            className="text-[14px] font-semibold text-[#121519] hover:underline"
          >
            {lang === "ar" ? "إدارة الارتباطات الوظيفية ←" : "Manage worker Engagements →"}
          </Link>
        </div>

        <div className="overflow-hidden rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
                  <th className="px-5 py-3.5 text-start">{t(lang, "navPeople")}</th>
                  <th className="px-5 py-3.5 text-start">{lang === "ar" ? "الدور في الشركة" : "Membership Role"}</th>
                  <th className="px-5 py-3.5 text-start">{t(lang, "primaryEngagement")}</th>
                  <th className="px-5 py-3.5 text-start">{t(lang, "navSites")}</th>
                  <th className="px-5 py-3.5 text-start">{t(lang, "filterByStatus")}</th>
                  <th className="px-5 py-3.5 text-end">{lang === "ar" ? "الإدارة" : "Lifecycle"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
                {filtered.map((person) => {
                  const personEngs = engagements.filter((e) => e.personId === person.id && e.status === "active")
                  const primary = personEngs.find((e) => e.isPrimary)
                  const primaryOu = orgUnits.find((o) => o.id === primary?.orgUnitId)
                  const assignedSites = sites.filter((s) => person.siteIds.includes(s.id))
                  return (
                    <tr key={person.id} className="hover:bg-[#F5F2EB]/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#14171D]">{pick(person.displayName, lang)}</p>
                        <p className="text-[13px] text-[#7A756A]">
                          {pick(person.jobTitle, lang)} · <bdi dir="ltr">{person.email}</bdi>
                        </p>
                      </td>
                      <td className="px-5 py-4 text-[#3D424D]">{pick(roleLabels[person.membershipRole], lang)}</td>
                      <td className="px-5 py-4 text-[#3D424D]">
                        {primary ? (
                          <div>
                            <p className="font-medium text-[#3D424D]">
                              {primaryOu ? pick(primaryOu.name, lang) : "—"}
                            </p>
                            <p className="text-[13px] text-[#7A756A] tabular-nums">
                              {personEngs.length}{" "}
                              {lang === "ar" ? "ارتباط نشط" : `active engagement${personEngs.length === 1 ? "" : "s"}`}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[#7A756A]">{t(lang, "none")}</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-[#3D424D]">
                        {assignedSites.length > 0
                          ? assignedSites.map((s) => pick(s.name, lang)).join(" · ")
                          : t(lang, "none")}
                      </td>
                      <td className="px-5 py-4">
                        <StatusLabel status={person.status} lang={lang} />
                      </td>
                      <td className="px-5 py-4 text-end">
                        {capabilities.canManagePeopleLifecycle ? (
                          <button
                            type="button"
                            onClick={() => togglePersonStatus(person.id)}
                            className="inline-flex min-h-[36px] items-center rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] px-3 text-[13px] font-medium text-[#3D424D] hover:bg-[#F5F2EB]"
                          >
                            {person.status === "active"
                              ? lang === "ar"
                                ? "تعليق"
                                : "Suspend"
                              : lang === "ar"
                                ? "تفعيل"
                                : "Activate"}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[13px] text-[#7A756A]">
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{lang === "ar" ? "للمدير الأعلى" : "Superadmin only"}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={t(lang, "addPerson")}
        footer={
          <>
            <button type="button" onClick={() => setAddOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="add-person-form" className={btnPrimary}>
              {t(lang, "save")}
            </button>
          </>
        }
      >
        <form id="add-person-form" onSubmit={handleAdd} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-en" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {lang === "ar" ? "الاسم الكامل (بالإنجليزية)" : "Display Name (English)"} *
              </label>
              <input id="p-en" required value={displayNameEn} onChange={(e) => setDisplayNameEn(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="p-ar" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {lang === "ar" ? "الاسم الكامل (بالعربية)" : "Display Name (Arabic)"}
              </label>
              <input id="p-ar" dir="rtl" value={displayNameAr} onChange={(e) => setDisplayNameAr(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-email" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {lang === "ar" ? "البريد الإلكتروني" : "Email"} *
              </label>
              <input id="p-email" type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="p-role" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {lang === "ar" ? "الدور في الشركة" : "Company Role"}
              </label>
              <select
                id="p-role"
                value={role}
                onChange={(e) => setRole(e.target.value as Person["membershipRole"])}
                className={`${selectCls} w-full`}
              >
                <option value="employee">{pick(roleLabels.employee, lang)}</option>
                <option value="company_admin">{pick(roleLabels.company_admin, lang)}</option>
                <option value="company_superadmin">{pick(roleLabels.company_superadmin, lang)}</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="p-title" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
              {lang === "ar" ? "المسمى التشغيلي" : "Operational Job Title"}
            </label>
            <input id="p-title" value={jobTitleEn} onChange={(e) => setJobTitleEn(e.target.value)} className={inputCls} />
          </div>
          <fieldset className="space-y-2">
            <legend className="text-[14px] font-semibold text-[#3D424D]">{t(lang, "navSites")}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {sites.map((s) => (
                <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#DDD7CA] px-3 py-2 text-[14px]">
                  <input
                    type="checkbox"
                    checked={selectedSites.includes(s.id)}
                    onChange={() =>
                      setSelectedSites((prev) =>
                        prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id]
                      )
                    }
                    className="h-4 w-4 accent-[#121519]"
                  />
                  <span>{pick(s.name, lang)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </form>
      </Modal>
    </PrototypeShell>
  )
}
