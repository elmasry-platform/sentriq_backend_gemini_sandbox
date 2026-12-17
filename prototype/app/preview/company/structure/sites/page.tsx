"use client"

import React, { useState } from "react"
import { Link2, Plus } from "lucide-react"
import { PrototypeShell, StructureSubNav } from "@/components/shell"
import {
  EmptyState,
  InfoBanner,
  Modal,
  PageHeader,
  RestrictedNotice,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { Site } from "@/lib/types"

export default function CompanySitesPage() {
  const { lang, capabilities, sites, orgUnits, people, addSite, updateSiteLinks } = usePrototype()

  const [addOpen, setAddOpen] = useState(false)
  const [nameEn, setNameEn] = useState("")
  const [nameAr, setNameAr] = useState("")
  const [code, setCode] = useState("")
  const [locationEn, setLocationEn] = useState("")
  const [selectedOuIds, setSelectedOuIds] = useState<string[]>([])
  const [formError, setFormError] = useState("")

  const [linkingSite, setLinkingSite] = useState<Site | null>(null)
  const [editOuIds, setEditOuIds] = useState<string[]>([])

  const toggleIn = (arr: string[], id: string) =>
    arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]

  const handleAddSite = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nameEn.trim()) {
      setFormError(lang === "ar" ? "اسم الموقع مطلوب." : "Site name is required.")
      return
    }
    addSite({
      nameEn,
      nameAr: nameAr || nameEn,
      code: code || `MF-${sites.length + 1}`,
      locationEn,
      locationAr: locationEn,
      orgUnitIds: selectedOuIds,
    })
    setNameEn("")
    setNameAr("")
    setCode("")
    setLocationEn("")
    setSelectedOuIds([])
    setFormError("")
    setAddOpen(false)
  }

  const openLinkModal = (site: Site) => {
    setLinkingSite(site)
    setEditOuIds(site.orgUnitIds)
  }

  const saveLinks = () => {
    if (!linkingSite) return
    updateSiteLinks(linkingSite.id, editOuIds)
    setLinkingSite(null)
  }

  return (
    <PrototypeShell
      space="company"
      breadcrumbs={[
        { label: t(lang, "navStructure"), href: "/preview/company/structure/sites" },
        { label: t(lang, "navSites") },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          title={t(lang, "navStructure")}
          subtitle={t(lang, "structureSubtitle")}
          action={
            capabilities.canManageSites ? (
              <button type="button" onClick={() => setAddOpen(true)} className={btnPrimary}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "addSite")}</span>
              </button>
            ) : null
          }
        />

        <StructureSubNav />

        <InfoBanner
          title={t(lang, "noUuidNote")}
          body={`${t(lang, "manyToManyNote")} ${t(lang, "simulatedNote")}.`}
        />

        {!capabilities.canManageSites ? (
          <RestrictedNotice
            lang={lang}
            title={t(lang, "restrictedAction")}
            detail={
              lang === "ar"
                ? "يمكنك عرض المواقع فقط؛ إدارة المواقع وربطها متاحة للمدير الأعلى أو المدير المفوّض."
                : "Read-only view for your role. Adding or linking Sites requires Company Superadmin or delegated Site management access."
            }
          />
        ) : null}

        {sites.length === 0 ? (
          <EmptyState
            title={t(lang, "emptySiteTitle")}
            description={t(lang, "emptySiteDesc")}
            action={
              capabilities.canManageSites ? (
                <button type="button" onClick={() => setAddOpen(true)} className={btnPrimary}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t(lang, "addSite")}</span>
                </button>
              ) : null
            }
          />
        ) : (
          <div className="overflow-hidden rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-start">
                <thead>
                  <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
                    <th className="px-5 py-3.5 text-start">{t(lang, "navSites")}</th>
                    <th className="px-5 py-3.5 text-start">{t(lang, "siteLocation")}</th>
                    <th className="px-5 py-3.5 text-start">{t(lang, "linkedOrgUnits")}</th>
                    <th className="px-5 py-3.5 text-start">{t(lang, "navPeople")}</th>
                    <th className="px-5 py-3.5 text-start">{t(lang, "filterByStatus")}</th>
                    <th className="px-5 py-3.5 text-end">{lang === "ar" ? "إجراء" : "Action"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
                  {sites.map((site) => {
                    const linkedUnits = orgUnits.filter((ou) => site.orgUnitIds.includes(ou.id))
                    const assignedPeopleCount = people.filter((p) => p.siteIds.includes(site.id)).length
                    return (
                      <tr key={site.id} className="hover:bg-[#F5F2EB]/70">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#14171D]">{pick(site.name, lang)}</p>
                          <p className="text-[13px] text-[#7A756A] tabular-nums">
                            <bdi dir="ltr">{site.code}</bdi>
                          </p>
                        </td>
                        <td className="px-5 py-4 text-[#3D424D]">{pick(site.location, lang)}</td>
                        <td className="px-5 py-4 text-[#3D424D]">
                          {linkedUnits.length > 0
                            ? linkedUnits.map((u) => pick(u.name, lang)).join(" · ")
                            : t(lang, "none")}
                        </td>
                        <td className="px-5 py-4 tabular-nums text-[#3D424D]">{assignedPeopleCount}</td>
                        <td className="px-5 py-4">
                          <StatusLabel status={site.status} lang={lang} />
                        </td>
                        <td className="px-5 py-4 text-end">
                          {capabilities.canManageSites ? (
                            <button
                              type="button"
                              onClick={() => openLinkModal(site)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] px-3 text-[13px] font-medium text-[#3D424D] hover:border-[#121519] hover:text-[#D9461F]"
                            >
                              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t(lang, "manageLinks")}</span>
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

            {/* Mobile Stacked List */}
            <div className="divide-y divide-[#E7E2D7] md:hidden">
              {sites.map((site) => {
                const linkedUnits = orgUnits.filter((ou) => site.orgUnitIds.includes(ou.id))
                return (
                  <div key={site.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[16px] font-semibold text-[#14171D]">{pick(site.name, lang)}</p>
                        <p className="text-[13px] text-[#7A756A]">
                          <bdi dir="ltr">{site.code}</bdi> · {pick(site.location, lang)}
                        </p>
                      </div>
                      <StatusLabel status={site.status} lang={lang} />
                    </div>
                    <p className="text-[14px] text-[#3D424D]">
                      <span className="font-medium text-[#7A756A]">{t(lang, "linkedOrgUnits")}: </span>
                      {linkedUnits.length > 0
                        ? linkedUnits.map((u) => pick(u.name, lang)).join(" · ")
                        : t(lang, "none")}
                    </p>
                    {capabilities.canManageSites ? (
                      <button
                        type="button"
                        onClick={() => openLinkModal(site)}
                        className={btnSecondary}
                      >
                        <Link2 className="h-4 w-4" aria-hidden="true" />
                        <span>{t(lang, "manageLinks")}</span>
                      </button>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Add Site Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={t(lang, "addSite")}
        description={t(lang, "noUuidNote")}
        footer={
          <>
            <button type="button" onClick={() => setAddOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="add-site-form" className={btnPrimary}>
              {t(lang, "save")}
            </button>
          </>
        }
      >
        <form id="add-site-form" onSubmit={handleAddSite} className="space-y-4">
          <div>
            <label htmlFor="site-name-en" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
              {t(lang, "siteNameEn")} *
            </label>
            <input
              id="site-name-en"
              type="text"
              value={nameEn}
              onChange={(e) => {
                setNameEn(e.target.value)
                setFormError("")
              }}
              placeholder="e.g. Main Factory"
              className={inputCls}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="site-name-ar" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {t(lang, "siteNameAr")}
              </label>
              <input
                id="site-name-ar"
                type="text"
                dir="rtl"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder="مثال: المصنع الرئيسي"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="site-code" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
                {t(lang, "siteCode")}
              </label>
              <input
                id="site-code"
                type="text"
                dir="ltr"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="MF-01"
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label htmlFor="site-location" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
              {t(lang, "siteLocation")}
            </label>
            <input
              id="site-location"
              type="text"
              value={locationEn}
              onChange={(e) => setLocationEn(e.target.value)}
              placeholder="North Industrial Block, Gate 1"
              className={inputCls}
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-[14px] font-semibold text-[#3D424D]">
              {t(lang, "linkedOrgUnits")} ({t(lang, "optional")})
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {orgUnits.map((ou) => (
                <label
                  key={ou.id}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[5px] border border-[#DDD7CA] px-3 py-2.5 text-[14px] hover:bg-[#F5F2EB]"
                >
                  <input
                    type="checkbox"
                    checked={selectedOuIds.includes(ou.id)}
                    onChange={() => setSelectedOuIds((prev) => toggleIn(prev, ou.id))}
                    className="h-4 w-4 accent-[#121519]"
                  />
                  <span>{pick(ou.name, lang)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {formError ? (
            <p role="alert" className="text-[14px] font-medium text-[#B53717]">
              {formError}
            </p>
          ) : null}
        </form>
      </Modal>

      {/* Link Site <-> Org Units Modal */}
      <Modal
        open={linkingSite !== null}
        onClose={() => setLinkingSite(null)}
        title={
          linkingSite
            ? `${t(lang, "manageLinks")} — ${pick(linkingSite.name, lang)}`
            : t(lang, "manageLinks")
        }
        description={t(lang, "manyToManyNote")}
        footer={
          <>
            <button type="button" onClick={() => setLinkingSite(null)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="button" onClick={saveLinks} className={btnPrimary}>
              {t(lang, "save")}
            </button>
          </>
        }
      >
        <div className="space-y-2.5">
          {orgUnits.map((ou) => (
            <label
              key={ou.id}
              className="flex cursor-pointer items-start gap-3 rounded-[5px] border border-[#DDD7CA] p-3.5 hover:bg-[#F5F2EB]"
            >
              <input
                type="checkbox"
                checked={editOuIds.includes(ou.id)}
                onChange={() => setEditOuIds((prev) => toggleIn(prev, ou.id))}
                className="mt-1 h-4 w-4 accent-[#121519]"
              />
              <div>
                <p className="text-[15px] font-semibold text-[#14171D]">{pick(ou.name, lang)}</p>
                <p className="text-[13px] text-[#5B564D]">{pick(ou.description, lang)}</p>
              </div>
            </label>
          ))}
        </div>
      </Modal>
    </PrototypeShell>
  )
}
