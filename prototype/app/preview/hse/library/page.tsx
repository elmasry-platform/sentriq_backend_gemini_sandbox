"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Copy, Eye } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import {
  InfoBanner,
  Modal,
  PageHeader,
  SecondaryLinkButton,
  btnPrimary,
  btnSecondary,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { FormTemplate } from "@/lib/types"

const CATEGORY_LABELS: Record<FormTemplate["category"], { en: string; ar: string }> = {
  equipment: { en: "Equipment Inspections", ar: "فحص المعدات" },
  chemical_safety: { en: "Chemical Safety", ar: "السلامة الكيميائية" },
  storage_handling: { en: "Storage & Handling", ar: "التخزين والمناولة" },
  work_at_height: { en: "Work at Height", ar: "العمل على ارتفاع" },
  work_activities: { en: "Work Activities", ar: "أنشطة العمل" },
}

export default function FormsLibraryPage() {
  const router = useRouter()
  const { lang, capabilities, activeCompany, publicTemplates, companyForms, copyPublicTemplate } =
    usePrototype()

  const [category, setCategory] = useState<string>("all")
  const [query, setQuery] = useState("")
  const [copyTarget, setCopyTarget] = useState<FormTemplate | null>(null)

  const filtered = publicTemplates.filter((tpl) => {
    if (category !== "all" && tpl.category !== category) return false
    const q = query.trim().toLowerCase()
    if (!q) return true
    return `${tpl.title.en} ${tpl.title.ar} ${tpl.purpose.en}`.toLowerCase().includes(q)
  })

  const confirmCopy = () => {
    if (!copyTarget) return
    const created = copyPublicTemplate(copyTarget.id)
    setCopyTarget(null)
    if (created) {
      router.push(`/preview/hse/forms/${created.id}/builder`)
    }
  }

  return (
    <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navFormsLibrary") }]}>
      <div className="space-y-6">
        <PageHeader
          title={t(lang, "navFormsLibrary")}
          subtitle={t(lang, "formsLibrarySubtitle")}
          action={
            <SecondaryLinkButton href="/preview/hse/forms">
              <span>
                {t(lang, "navMyForms")} ({companyForms.length})
              </span>
            </SecondaryLinkButton>
          }
        />

        <InfoBanner
          title={t(lang, "disclaimerTitle")}
          body={t(lang, "disclaimerBody")}
          tone="amber"
        />

        {/* Category Filter Tabs + Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-[5px] border border-[#DDD7CA] bg-[#ECE8DF] p-1">
            {(["all", "equipment", "storage_handling", "chemical_safety"] as const).map((cat) => {
              const active = category === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[36px] rounded px-3 text-[13px] font-medium transition-colors whitespace-nowrap ${
                    active ? "bg-[#FAF8F4] text-[#14171D] shadow-sm" : "text-[#5B564D] hover:text-[#14171D]"
                  }`}
                >
                  {cat === "all" ? t(lang, "all") : pick(CATEGORY_LABELS[cat], lang)}
                </button>
              )
            })}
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

        {/* Five Initial Templates List */}
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((tpl) => {
            const qCount = tpl.sections.reduce((acc, s) => acc + s.questions.length, 0)
            return (
              <article
                key={tpl.id}
                className="flex flex-col justify-between rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-6"
              >
                <div className="space-y-3">
                  <p className="text-[13px] text-[#7A756A]">
                    {pick(CATEGORY_LABELS[tpl.category], lang)} · EN / AR ·{" "}
                    <span className="tabular-nums">
                      {tpl.sections.length} {lang === "ar" ? "أقسام" : "sections"} · {qCount}{" "}
                      {lang === "ar" ? "أسئلة" : "questions"}
                    </span>
                  </p>
                  <h2 className="text-[19px] font-semibold leading-snug text-[#14171D]">
                    {pick(tpl.title, lang)}
                  </h2>
                  <p className="text-[15px] leading-relaxed text-[#5B564D]">
                    {pick(tpl.purpose, lang)}
                  </p>
                  <p className="text-[13px] text-[#7A756A]">
                    <span className="font-medium text-[#3D424D]">
                      {lang === "ar" ? "المستخدمون النموذجيون:" : "Typical users:"}
                    </span>{" "}
                    {pick(tpl.typicalUsers, lang)}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#DDD7CA] pt-4">
                  <Link
                    href={`/preview/hse/library/${tpl.id}`}
                    className={btnSecondary}
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>{t(lang, "preview")}</span>
                  </Link>
                  {capabilities.canCopyTemplates ? (
                    <button
                      type="button"
                      onClick={() => setCopyTarget(tpl)}
                      className={btnPrimary}
                    >
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>{t(lang, "copyToCompany")}</span>
                    </button>
                  ) : (
                    <span className="text-[13px] text-[#7A756A]">{t(lang, "restrictedAction")}</span>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <Modal
        open={copyTarget !== null}
        onClose={() => setCopyTarget(null)}
        title={t(lang, "copyConfirmTitle")}
        description={
          copyTarget ? `${pick(copyTarget.title, lang)} → ${pick(activeCompany.name, lang)}` : undefined
        }
        footer={
          <>
            <button type="button" onClick={() => setCopyTarget(null)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="button" onClick={confirmCopy} className={btnPrimary}>
              {t(lang, "copyToCompany")}
            </button>
          </>
        }
      >
        <div className="space-y-3 text-[15px] text-[#3D424D]">
          <p>{t(lang, "copyConfirmBody")}</p>
          <p className="text-[13px] text-[#7A756A]">{t(lang, "simulatedNote")}</p>
        </div>
      </Modal>
    </PrototypeShell>
  )
}
