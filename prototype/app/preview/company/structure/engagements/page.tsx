"use client"

import React, { useState } from "react"
import { Plus } from "lucide-react"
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
import { pick, t, type CopyKey } from "@/lib/i18n"
import type { EngagementType } from "@/lib/types"

const ENGAGEMENT_TYPE_KEYS: Record<EngagementType, CopyKey> = {
  direct_employee: "engDirectEmployee",
  contractor_worker: "engContractorWorker",
  temporary_worker: "engTemporaryWorker",
  consultant: "engConsultant",
  intern: "engIntern",
  seconded: "engSeconded",
}

export default function CompanyEngagementsPage() {
  const { lang, capabilities, activeCompany, engagements, people, sites, orgUnits, addEngagement } =
    usePrototype()

  const [open, setOpen] = useState(false)
  const [personId, setPersonId] = useState(people[0]?.id ?? "")
  const [type, setType] = useState<EngagementType>("contractor_worker")
  const [isPrimary, setIsPrimary] = useState(false)
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "")
  const [orgUnitId, setOrgUnitId] = useState(orgUnits[0]?.id ?? "")
  const [contractorCompany, setContractorCompany] = useState("")
  const [supervisorId, setSupervisorId] = useState("")
  const [startDate, setStartDate] = useState("2026-12-14")
  const [endDate, setEndDate] = useState("")
  const [errors, setErrors] = useState<string[]>([])

  const errorText = (code: string) => {
    if (code === "contractor_company_required") {
      return lang === "ar"
        ? "اسم شركة المقاول إلزامي لارتباط عامل المقاول."
        : "Contractor company is required for contractor_worker engagements."
    }
    if (code === "multiple_primary_engagements") {
      return lang === "ar"
        ? "يمتلك هذا الشخص بالفعل ارتباطاً أساسياً نشطاً. يُسمح بارتباط أساسي واحد فقط في نفس الوقت."
        : "This person already has an active Primary Engagement. A worker may have at most one Primary Engagement at a time."
    }
    return lang === "ar" ? "يرجى استكمال الحقول المطلوبة." : "Please complete all required fields."
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const res = addEngagement({
      companyId: activeCompany.id,
      personId: personId || people[0]?.id || "",
      type,
      isPrimary,
      siteId: siteId || sites[0]?.id || "",
      orgUnitId: orgUnitId || orgUnits[0]?.id || "",
      contractorCompany: type === "contractor_worker" ? contractorCompany : undefined,
      internalSupervisorId: supervisorId || undefined,
      startDate,
      endDate: endDate || undefined,
      status: "active",
    })
    if (!res.ok) {
      setErrors(res.errors)
      return
    }
    setErrors([])
    setContractorCompany("")
    setEndDate("")
    setOpen(false)
  }

  return (
    <PrototypeShell
      space="company"
      breadcrumbs={[
        { label: t(lang, "navStructure"), href: "/preview/company/structure/sites" },
        { label: t(lang, "navEngagements") },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          title={t(lang, "navStructure")}
          subtitle={t(lang, "structureSubtitle")}
          action={
            capabilities.canManagePeopleLifecycle || capabilities.canManageSites ? (
              <button
                type="button"
                onClick={() => {
                  setPersonId(people[0]?.id ?? "")
                  setSiteId(sites[0]?.id ?? "")
                  setOrgUnitId(orgUnits[0]?.id ?? "")
                  setErrors([])
                  setOpen(true)
                }}
                className={btnPrimary}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "addEngagement")}</span>
              </button>
            ) : null
          }
        />

        <StructureSubNav />

        <InfoBanner
          title={t(lang, "personIdentityNote")}
          body={`${t(lang, "internalSupervisor")}: ${t(lang, "supervisorAccessHint")}.`}
        />

        <div className="overflow-hidden rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
                  <th className="px-5 py-3.5 text-start">{t(lang, "navPeople")}</th>
                  <th className="px-5 py-3.5 text-start">{lang === "ar" ? "نوع الارتباط" : "Engagement Type"}</th>
                  <th className="px-5 py-3.5 text-start">{lang === "ar" ? "الموقع والوحدة" : "Site & Org Unit"}</th>
                  <th className="px-5 py-3.5 text-start">{t(lang, "internalSupervisor")}</th>
                  <th className="px-5 py-3.5 text-start">{lang === "ar" ? "الفترة" : "Dates"}</th>
                  <th className="px-5 py-3.5 text-start">{t(lang, "filterByStatus")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
                {engagements.map((eng) => {
                  const person = people.find((p) => p.id === eng.personId)
                  const site = sites.find((s) => s.id === eng.siteId)
                  const ou = orgUnits.find((o) => o.id === eng.orgUnitId)
                  const sup = people.find((p) => p.id === eng.internalSupervisorId)
                  return (
                    <tr key={eng.id} className="hover:bg-[#F5F2EB]/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#14171D]">
                          {person ? pick(person.displayName, lang) : "—"}
                        </p>
                        <p className="text-[13px] text-[#7A756A]">
                          {eng.isPrimary ? t(lang, "primaryEngagement") : t(lang, "secondaryEngagement")}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#3D424D]">{t(lang, ENGAGEMENT_TYPE_KEYS[eng.type])}</p>
                        {eng.contractorCompany ? (
                          <p className="text-[13px] text-[#7A756A]">
                            {t(lang, "contractorCompany")}: {eng.contractorCompany}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 text-[#3D424D]">
                        {site ? pick(site.name, lang) : "—"} · {ou ? pick(ou.name, lang) : "—"}
                      </td>
                      <td className="px-5 py-4">
                        {sup ? (
                          <div>
                            <p className="font-medium text-[#3D424D]">{pick(sup.displayName, lang)}</p>
                            <p className="text-[12px] text-[#7A756A]">{t(lang, "supervisorAccessHint")}</p>
                          </div>
                        ) : (
                          <span className="text-[#7A756A]">{t(lang, "none")}</span>
                        )}
                      </td>
                      <td className="px-5 py-4 tabular-nums text-[13px] text-[#5B564D]">
                        <bdi dir="ltr">
                          {eng.startDate} {eng.endDate ? `→ ${eng.endDate}` : ""}
                        </bdi>
                      </td>
                      <td className="px-5 py-4">
                        <StatusLabel status={eng.status} lang={lang} />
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
        open={open}
        onClose={() => setOpen(false)}
        title={t(lang, "addEngagement")}
        description={t(lang, "personIdentityNote")}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="add-eng-form" className={btnPrimary}>
              {t(lang, "save")}
            </button>
          </>
        }
      >
        <form id="add-eng-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="eng-person" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {t(lang, "navPeople")} *
              </label>
              <select
                id="eng-person"
                value={personId}
                onChange={(e) => setPersonId(e.target.value)}
                className={`${selectCls} w-full`}
              >
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {pick(p.displayName, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="eng-type" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {lang === "ar" ? "نوع الارتباط" : "Engagement Type"} *
              </label>
              <select
                id="eng-type"
                value={type}
                onChange={(e) => setType(e.target.value as EngagementType)}
                className={`${selectCls} w-full`}
              >
                {(Object.keys(ENGAGEMENT_TYPE_KEYS) as EngagementType[]).map((k) => (
                  <option key={k} value={k}>
                    {t(lang, ENGAGEMENT_TYPE_KEYS[k])}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {type === "contractor_worker" ? (
            <div>
              <label htmlFor="eng-contractor" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {t(lang, "contractorCompany")} *
              </label>
              <input
                id="eng-contractor"
                type="text"
                value={contractorCompany}
                onChange={(e) => setContractorCompany(e.target.value)}
                placeholder="e.g. Gulf Industrial Mechanical Services"
                className={inputCls}
              />
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="eng-site" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {t(lang, "filterBySite")} *
              </label>
              <select
                id="eng-site"
                value={siteId}
                onChange={(e) => setSiteId(e.target.value)}
                className={`${selectCls} w-full`}
              >
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {pick(s.name, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="eng-ou" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {t(lang, "navOrgUnits")} *
              </label>
              <select
                id="eng-ou"
                value={orgUnitId}
                onChange={(e) => setOrgUnitId(e.target.value)}
                className={`${selectCls} w-full`}
              >
                {orgUnits.map((ou) => (
                  <option key={ou.id} value={ou.id}>
                    {pick(ou.name, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="eng-sup" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
              {t(lang, "internalSupervisor")} ({t(lang, "optional")})
            </label>
            <select
              id="eng-sup"
              value={supervisorId}
              onChange={(e) => setSupervisorId(e.target.value)}
              className={`${selectCls} w-full`}
            >
              <option value="">{t(lang, "none")}</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {pick(p.displayName, lang)}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[13px] text-[#7A756A]">{t(lang, "supervisorAccessHint")}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="eng-start" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {lang === "ar" ? "تاريخ البدء" : "Start Date"}
              </label>
              <input id="eng-start" type="date" dir="ltr" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="eng-end" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {lang === "ar" ? "تاريخ الانتهاء" : "End Date"} ({t(lang, "optional")})
              </label>
              <input id="eng-end" type="date" dir="ltr" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputCls} />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[#3D424D]">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="h-4 w-4 accent-[#121519]"
            />
            <span>{t(lang, "primaryEngagement")}</span>
          </label>

          {errors.length > 0 ? (
            <div role="alert" className="rounded-[5px] border border-[#F2C3B5] bg-[#FCEAE4] p-3.5 text-[14px] text-red-900 space-y-1">
              {errors.map((err) => (
                <p key={err}>{errorText(err)}</p>
              ))}
            </div>
          ) : null}
        </form>
      </Modal>
    </PrototypeShell>
  )
}
