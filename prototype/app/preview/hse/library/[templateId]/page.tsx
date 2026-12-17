"use client"

import React, { use } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Copy } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import { InfoBanner, PageHeader, SecondaryLinkButton, btnPrimary, btnSecondary } from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"

export default function TemplatePreviewPage({
  params,
}: {
  params: Promise<{ templateId: string }>
}) {
  const { templateId } = use(params)
  const router = useRouter()
  const { lang, capabilities, publicTemplates, copyPublicTemplate } = usePrototype()

  const template = publicTemplates.find((tpl) => tpl.id === templateId)

  if (!template) {
    return (
      <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navFormsLibrary"), href: "/preview/hse/library" }]}>
        <p className="text-[15px] text-[#5B564D]">{t(lang, "noResults")}</p>
      </PrototypeShell>
    )
  }

  const handleCopy = () => {
    const created = copyPublicTemplate(template.id)
    if (created) router.push(`/preview/hse/forms/${created.id}/builder`)
  }

  return (
    <PrototypeShell
      space="hse"
      breadcrumbs={[
        { label: t(lang, "navFormsLibrary"), href: "/preview/hse/library" },
        { label: pick(template.title, lang) },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          meta={
            <span>
              {lang === "ar" ? "نموذج مكتبة عام · للقراءة فقط" : "Public Library Starter · Read-only"} · v
              {template.version} · <bdi dir="ltr">{template.updatedAt}</bdi>
            </span>
          }
          title={pick(template.title, lang)}
          subtitle={pick(template.purpose, lang)}
          secondaryAction={
            <SecondaryLinkButton href="/preview/hse/library">{t(lang, "back")}</SecondaryLinkButton>
          }
          action={
            capabilities.canCopyTemplates ? (
              <button type="button" onClick={handleCopy} className={btnPrimary}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, "copyToCompany")}</span>
              </button>
            ) : null
          }
        />

        <InfoBanner
          title={t(lang, "disclaimerTitle")}
          body={template.disclaimerNote ? pick(template.disclaimerNote, lang) : t(lang, "disclaimerBody")}
          tone="amber"
        />

        <div className="space-y-5">
          {template.sections.map((section, sIdx) => (
            <section key={section.id} className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
              <div className="border-b border-[#DDD7CA] px-5 py-4">
                <p className="text-[13px] font-medium text-[#7A756A]">
                  {t(lang, "sectionOf")} {sIdx + 1} {t(lang, "ofWord")} {template.sections.length}
                </p>
                <h2 className="mt-0.5 text-[18px] font-semibold text-[#14171D]">
                  {pick(section.title, lang)}
                </h2>
                {section.description ? (
                  <p className="mt-1 text-[14px] text-[#5B564D]">{pick(section.description, lang)}</p>
                ) : null}
              </div>
              <ol className="divide-y divide-[#E7E2D7]">
                {section.questions.map((q, qIdx) => (
                  <li key={q.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-[15px] font-medium text-[#14171D]">
                        <span className="tabular-nums text-[#7A756A]">{qIdx + 1}. </span>
                        {pick(q.label, lang)}
                        {q.required ? <span className="text-red-600"> *</span> : null}
                      </p>
                      <span className="text-[13px] text-[#7A756A]">
                        {q.type.replace("_", " ")}
                        {q.triggersFindingWhen
                          ? ` · ${lang === "ar" ? "يستخرج ملاحظة عند الإجابة غير الآمنة" : "Derives Finding if unsafe"}`
                          : ""}
                      </span>
                    </div>
                    {q.helpText ? (
                      <p className="mt-1 text-[13px] text-[#7A756A]">{pick(q.helpText, lang)}</p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        <div className="flex justify-end">
          <Link href="/preview/hse/library" className={btnSecondary}>
            {t(lang, "back")}
          </Link>
        </div>
      </div>
    </PrototypeShell>
  )
}
