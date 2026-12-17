"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus, Copy } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import {
  Modal,
  PageHeader,
  SecondaryLinkButton,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
  selectCls,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { FormTemplate } from "@/lib/types"

export default function CompanyFormsPage() {
  const router = useRouter()
  const {
    lang,
    capabilities,
    companyForms,
    createBlankForm,
    cloneCompanyForm,
  } = usePrototype()

  const [statusFilter, setStatusFilter] = useState("all")
  const [query, setQuery] = useState("")
  const [createOpen, setCreateOpen] = useState(false)
  const [titleEn, setTitleEn] = useState("")
  const [titleAr, setTitleAr] = useState("")
  const [category, setCategory] = useState<FormTemplate["category"]>("equipment")

  const filtered = companyForms.filter((f) => {
    if (statusFilter !== "all" && f.status !== statusFilter) return false
    const q = query.trim().toLowerCase()
    if (!q) return true
    return `${f.title.en} ${f.title.ar}`.toLowerCase().includes(q)
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!titleEn.trim()) return
    const created = createBlankForm({ titleEn, titleAr: titleAr || titleEn, category })
    setTitleEn("")
    setTitleAr("")
    setCreateOpen(false)
    router.push(`/preview/hse/forms/${created.id}/builder`)
  }

  return (
    <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navMyForms") }]}>
      <div className="space-y-6">
        <PageHeader
          title={t(lang, "navMyForms")}
          subtitle={t(lang, "myFormsSubtitle")}
          secondaryAction={
            <SecondaryLinkButton href="/preview/hse/library">
              {t(lang, "navFormsLibrary")}
            </SecondaryLinkButton>
          }
          action={
            capabilities.canEditForms ? (
              <button type="button" onClick={() => setCreateOpen(true)} className={btnPrimary}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "createBlankForm")}</span>
              </button>
            ) : null
          }
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-[5px] border border-[#DDD7CA] bg-[#ECE8DF] p-1">
            {(["all", "draft", "in_review", "published", "retired"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[36px] rounded px-3 text-[13px] font-medium whitespace-nowrap ${
                  statusFilter === st ? "bg-[#FAF8F4] text-[#14171D] shadow-sm" : "text-[#5B564D] hover:text-[#14171D]"
                }`}
              >
                {st === "all"
                  ? t(lang, "all")
                  : t(
                      lang,
                      st === "draft"
                        ? "statusDraft"
                        : st === "in_review"
                          ? "statusInReview"
                          : st === "published"
                            ? "statusPublished"
                            : "statusRetired"
                    )}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, "search")}
            aria-label={t(lang, "search")}
            className="min-h-[42px] w-full rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3.5 text-[14px] sm:w-72"
          />
        </div>

        <div className="overflow-hidden rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
                  <th className="px-5 py-3.5 text-start">{lang === "ar" ? "النموذج" : "Form Template"}</th>
                  <th className="px-5 py-3.5 text-start">{lang === "ar" ? "الإصدار" : "Version"}</th>
                  <th className="px-5 py-3.5 text-start">{t(lang, "filterByStatus")}</th>
                  <th className="px-5 py-3.5 text-start">{lang === "ar" ? "آخر تحديث" : "Updated"}</th>
                  <th className="px-5 py-3.5 text-end">{lang === "ar" ? "الإجراء" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
                {filtered.map((form) => {
                  const qCount = form.sections.reduce((acc, s) => acc + s.questions.length, 0)
                  return (
                    <tr key={form.id} className="hover:bg-[#F5F2EB]/70">
                      <td className="px-5 py-4">
                        <Link
                          href={`/preview/hse/forms/${form.id}/builder`}
                          className="font-semibold text-[#14171D] hover:text-[#D9461F]"
                        >
                          {pick(form.title, lang)}
                        </Link>
                        <p className="mt-0.5 text-[13px] text-[#7A756A]">
                          {form.sections.length} {lang === "ar" ? "أقسام" : "sections"} · {qCount}{" "}
                          {lang === "ar" ? "أسئلة" : "questions"}
                          {form.sourceTemplateId
                            ? ` · ${lang === "ar" ? "منسوخ من المكتبة" : "Copied from Library"}`
                            : ""}
                        </p>
                      </td>
                      <td className="px-5 py-4 tabular-nums text-[#3D424D]">v{form.version}</td>
                      <td className="px-5 py-4">
                        <StatusLabel status={form.status} lang={lang} />
                      </td>
                      <td className="px-5 py-4 tabular-nums text-[#5B564D]">
                        <bdi dir="ltr">{form.updatedAt}</bdi>
                      </td>
                      <td className="px-5 py-4 text-end">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/preview/hse/forms/${form.id}/builder`}
                            className="inline-flex min-h-[36px] items-center rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] px-3 text-[13px] font-medium text-[#3D424D] hover:border-[#121519] hover:text-[#D9461F]"
                          >
                            {capabilities.canEditForms ? t(lang, "edit") : t(lang, "preview")}
                          </Link>
                          {capabilities.canEditForms ? (
                            <button
                              type="button"
                              onClick={() => {
                                const c = cloneCompanyForm(form.id)
                                if (c) router.push(`/preview/hse/forms/${c.id}/builder`)
                              }}
                              title={t(lang, "cloneForm")}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] px-2.5 text-[13px] text-[#3D424D] hover:bg-[#F5F2EB]"
                            >
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t(lang, "cloneForm")}</span>
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-[#7A756A]">
                      {t(lang, "noResults")}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t(lang, "createBlankForm")}
        footer={
          <>
            <button type="button" onClick={() => setCreateOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="create-form" className={btnPrimary}>
              {t(lang, "create")}
            </button>
          </>
        }
      >
        <form id="create-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="cf-en" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
              {lang === "ar" ? "عنوان النموذج (بالإنجليزية)" : "Form Title (English)"} *
            </label>
            <input id="cf-en" required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="cf-ar" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
              {lang === "ar" ? "عنوان النموذج (بالعربية)" : "Form Title (Arabic)"}
            </label>
            <input id="cf-ar" dir="rtl" value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="cf-cat" className="mb-1.5 block text-[14px] font-semibold text-[#3D424D]">
              {lang === "ar" ? "الفئة" : "Category"}
            </label>
            <select
              id="cf-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as FormTemplate["category"])}
              className={`${selectCls} w-full`}
            >
              <option value="equipment">{lang === "ar" ? "فحص المعدات" : "Equipment Inspections"}</option>
              <option value="storage_handling">{lang === "ar" ? "التخزين والمناولة" : "Storage & Handling"}</option>
              <option value="chemical_safety">{lang === "ar" ? "السلامة الكيميائية" : "Chemical Safety"}</option>
              <option value="work_at_height">{lang === "ar" ? "العمل على ارتفاع" : "Work at Height"}</option>
              <option value="work_activities">{lang === "ar" ? "أنشطة العمل" : "Work Activities"}</option>
            </select>
          </div>
        </form>
      </Modal>
    </PrototypeShell>
  )
}
