"use client"

import React, { useState } from "react"
import { Link2, Plus } from "lucide-react"
import { PrototypeShell, StructureSubNav } from "@/components/shell"
import {
  InfoBanner,
  Modal,
  PageHeader,
  btnPrimary,
  btnSecondary,
  inputCls,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { OrgUnit } from "@/lib/types"

export default function CompanyOrgUnitsPage() {
  const { lang, capabilities, orgUnits, sites, engagements, addOrgUnit, updateOrgUnitLinks } =
    usePrototype()

  const [addOpen, setAddOpen] = useState(false)
  const [nameEn, setNameEn] = useState("")
  const [nameAr, setNameAr] = useState("")
  const [code, setCode] = useState("")
  const [desc, setDesc] = useState("")
  const [selectedSites, setSelectedSites] = useState<string[]>([])

  const [editingUnit, setEditingUnit] = useState<OrgUnit | null>(null)
  const [editSites, setEditSites] = useState<string[]>([])

  const toggle = (arr: string[], id: string) =>
    arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nameEn.trim()) return
    addOrgUnit({
      nameEn,
      nameAr: nameAr || nameEn,
      code: code || `OU-${orgUnits.length + 1}`,
      descriptionEn: desc,
      siteIds: selectedSites,
    })
    setNameEn("")
    setNameAr("")
    setCode("")
    setDesc("")
    setSelectedSites([])
    setAddOpen(false)
  }

  return (
    <PrototypeShell
      space="company"
      breadcrumbs={[
        { label: t(lang, "navStructure"), href: "/preview/company/structure/sites" },
        { label: t(lang, "navOrgUnits") },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          title={t(lang, "navStructure")}
          subtitle={t(lang, "structureSubtitle")}
          action={
            capabilities.canManageOrgUnits ? (
              <button type="button" onClick={() => setAddOpen(true)} className={btnPrimary}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "addOrgUnit")}</span>
              </button>
            ) : null
          }
        />

        <StructureSubNav />

        <InfoBanner
          title={t(lang, "manyToManyNote")}
          body={
            lang === "ar"
              ? "يمكن ربط الوحدة التنظيمية الواحدة بعدة مواقع، ويمكن للموقع الواحد احتواء عدة وحدات تنظيمية دون فرض هيكل شجري جامد."
              : "An Organizational Unit can operate across multiple Sites, and a Site can host multiple Organizational Units."
          }
        />

        <div className="overflow-hidden rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
                  <th className="px-5 py-3.5 text-start">{t(lang, "navOrgUnits")}</th>
                  <th className="px-5 py-3.5 text-start">{t(lang, "linkedSites")}</th>
                  <th className="px-5 py-3.5 text-start">{t(lang, "navEngagements")}</th>
                  <th className="px-5 py-3.5 text-end">{lang === "ar" ? "إجراء" : "Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
                {orgUnits.map((ou) => {
                  const linkedSites = sites.filter((s) => ou.siteIds.includes(s.id))
                  const engCount = engagements.filter((e) => e.orgUnitId === ou.id && e.status === "active").length
                  return (
                    <tr key={ou.id} className="hover:bg-[#F5F2EB]/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#14171D]">
                          {pick(ou.name, lang)}{" "}
                          <span className="font-normal text-[13px] text-[#7A756A]">
                            · <bdi dir="ltr">{ou.code}</bdi>
                          </span>
                        </p>
                        <p className="mt-0.5 text-[13px] text-[#5B564D]">{pick(ou.description, lang)}</p>
                      </td>
                      <td className="px-5 py-4 text-[#3D424D]">
                        {linkedSites.length > 0
                          ? linkedSites.map((s) => pick(s.name, lang)).join(" · ")
                          : t(lang, "none")}
                      </td>
                      <td className="px-5 py-4 tabular-nums text-[#3D424D]">{engCount}</td>
                      <td className="px-5 py-4 text-end">
                        {capabilities.canManageOrgUnits ? (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUnit(ou)
                              setEditSites(ou.siteIds)
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] px-3 text-[13px] font-medium text-[#3D424D] hover:border-[#121519] hover:text-[#D9461F]"
                          >
                            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t(lang, "linkedSites")}</span>
                          </button>
                        ) : (
                          <span className="text-[13px] text-[#7A756A]">—</span>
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
        title={t(lang, "addOrgUnit")}
        footer={
          <>
            <button type="button" onClick={() => setAddOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="add-ou-form" className={btnPrimary}>
              {t(lang, "save")}
            </button>
          </>
        }
      >
        <form id="add-ou-form" onSubmit={handleAdd} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ou-en" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {t(lang, "orgUnitNameEn")} *
              </label>
              <input
                id="ou-en"
                type="text"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Quality Control"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="ou-ar" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {t(lang, "orgUnitNameAr")}
              </label>
              <input
                id="ou-ar"
                type="text"
                dir="rtl"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder="مثال: ضبط الجودة"
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label htmlFor="ou-code" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
              {lang === "ar" ? "الرمز المرجعي" : "Unit Code"}
            </label>
            <input
              id="ou-code"
              type="text"
              dir="ltr"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="OU-QC"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="ou-desc" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
              {lang === "ar" ? "الوصف" : "Description"}
            </label>
            <input
              id="ou-desc"
              type="text"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className={inputCls}
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="text-[14px] font-semibold text-[#3D424D]">{t(lang, "linkedSites")}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {sites.map((s) => (
                <label
                  key={s.id}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[5px] border border-[#DDD7CA] px-3 py-2.5 text-[14px]"
                >
                  <input
                    type="checkbox"
                    checked={selectedSites.includes(s.id)}
                    onChange={() => setSelectedSites((prev) => toggle(prev, s.id))}
                    className="h-4 w-4 accent-[#121519]"
                  />
                  <span>{pick(s.name, lang)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </form>
      </Modal>

      <Modal
        open={editingUnit !== null}
        onClose={() => setEditingUnit(null)}
        title={
          editingUnit
            ? `${t(lang, "linkedSites")} — ${pick(editingUnit.name, lang)}`
            : t(lang, "linkedSites")
        }
        footer={
          <>
            <button type="button" onClick={() => setEditingUnit(null)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button
              type="button"
              onClick={() => {
                if (editingUnit) updateOrgUnitLinks(editingUnit.id, editSites)
                setEditingUnit(null)
              }}
              className={btnPrimary}
            >
              {t(lang, "save")}
            </button>
          </>
        }
      >
        <div className="space-y-2.5">
          {sites.map((s) => (
            <label
              key={s.id}
              className="flex cursor-pointer items-center justify-between rounded-[5px] border border-[#DDD7CA] p-3.5 hover:bg-[#F5F2EB]"
            >
              <span className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={editSites.includes(s.id)}
                  onChange={() => setEditSites((prev) => toggle(prev, s.id))}
                  className="h-4 w-4 accent-[#121519]"
                />
                <span className="font-semibold text-[#14171D]">{pick(s.name, lang)}</span>
              </span>
              <span className="text-[13px] text-[#7A756A]">
                <bdi dir="ltr">{s.code}</bdi>
              </span>
            </label>
          ))}
        </div>
      </Modal>
    </PrototypeShell>
  )
}
