"use client"

import React, { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { MapPin } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  EmptyState,
  PageHeader,
  PrimaryLinkButton,
  RestrictedNotice,
  SecondaryLinkButton,
  btnPrimary,
  inputCls,
} from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"

function StartInspectionForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedTemplate = searchParams.get("template") ?? ""

  const { lang, capabilities, persona, sites, companyForms, startInspection } = usePrototype()

  const publishedTemplates = companyForms.filter((f) => f.status === "published")
  const [templateId, setTemplateId] = useState(
    publishedTemplates.find((f) => f.id === preselectedTemplate)?.id ??
      publishedTemplates[0]?.id ??
      ""
  )
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "")
  const [titleEn, setTitleEn] = useState("")

  if (!capabilities.canStartInspection) {
    return (
      <RestrictedNotice
        lang={lang}
        title={t(lang, "restrictedAction")}
        detail={
          lang === "ar"
            ? "دورك الحالي لا يملك صلاحية بدء عمليات تفتيش جديدة."
            : "Your current role cannot start new inspections."
        }
      />
    )
  }

  // Blueprint §25: Never show a raw Site UUID input fallback when no accessible Site exists!
  if (sites.length === 0) {
    return (
      <EmptyState
        title={t(lang, "noAccessibleSiteTitle")}
        description={t(lang, "noAccessibleSiteBody")}
        action={
          capabilities.canManageSites ? (
            <PrimaryLinkButton href="/preview/company/structure/sites">
              <span>{t(lang, "openOperationalStructure")}</span>
              <DirectionalArrow lang={lang} />
            </PrimaryLinkButton>
          ) : (
            <SecondaryLinkButton href="/preview/hse/inspections">
              {t(lang, "back")}
            </SecondaryLinkButton>
          )
        }
      />
    )
  }

  if (publishedTemplates.length === 0) {
    return (
      <EmptyState
        title={lang === "ar" ? "لا توجد نماذج منشورة بعد" : "No published templates available"}
        description={
          lang === "ar"
            ? "انسخ نموذجاً من مكتبة النماذج وانشره أولاً لبدء التفتيش."
            : "Copy a starter template from Forms Library and publish it before starting an inspection."
        }
        action={
          <PrimaryLinkButton href="/preview/hse/library">
            <span>{t(lang, "navFormsLibrary")}</span>
            <DirectionalArrow lang={lang} />
          </PrimaryLinkButton>
        }
      />
    )
  }

  const chosenTemplate = publishedTemplates.find((f) => f.id === templateId) ?? publishedTemplates[0]
  const chosenSite = sites.find((s) => s.id === siteId) ?? sites[0]

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chosenTemplate || !chosenSite) return
    const insp = startInspection({
      templateId: chosenTemplate.id,
      siteId: chosenSite.id,
      titleEn: titleEn.trim() || `${chosenTemplate.title.en} — ${chosenSite.name.en}`,
      titleAr: titleEn.trim() || `${chosenTemplate.title.ar} — ${chosenSite.name.ar}`,
    })
    router.push(`/preview/hse/inspections/${insp.id}`)
  }

  return (
    <form onSubmit={handleStart} className="max-w-3xl space-y-6">
      {/* Step 1: Published Template */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-[17px] font-semibold text-slate-900">{t(lang, "stepSelectTemplate")}</h2>
        <div className="space-y-2.5">
          {publishedTemplates.map((tpl) => {
            const active = tpl.id === chosenTemplate.id
            return (
              <label
                key={tpl.id}
                className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors ${
                  active ? "border-[#2554C7] bg-blue-50/40" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="template"
                  checked={active}
                  onChange={() => setTemplateId(tpl.id)}
                  className="mt-1 h-4 w-4 accent-[#2554C7]"
                />
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-slate-900">{pick(tpl.title, lang)}</p>
                  <p className="mt-0.5 text-[13px] text-slate-600">{pick(tpl.purpose, lang)}</p>
                  <p className="mt-1 text-[12px] text-slate-500">
                    v{tpl.version} · {tpl.sections.length}{" "}
                    {lang === "ar" ? "أقسام" : "sections"}
                  </p>
                </div>
              </label>
            )
          })}
        </div>
      </section>

      {/* Step 2: Accessible Site by Human-Readable Name */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[17px] font-semibold text-slate-900">{t(lang, "stepSelectSite")}</h2>
          {capabilities.canManageSites ? (
            <Link
              href="/preview/company/structure/sites"
              className="text-[13px] font-semibold text-[#2554C7] hover:underline"
            >
              {t(lang, "addSite")}
            </Link>
          ) : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {sites.map((site) => {
            const active = site.id === chosenSite.id
            return (
              <label
                key={site.id}
                className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors ${
                  active ? "border-[#2554C7] bg-blue-50/40" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="site"
                  checked={active}
                  onChange={() => setSiteId(site.id)}
                  className="mt-1 h-4 w-4 accent-[#2554C7]"
                />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[15px] font-semibold text-slate-900">
                    <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>{pick(site.name, lang)}</span>
                  </p>
                  <p className="mt-0.5 text-[13px] text-slate-500">
                    <bdi dir="ltr">{site.code}</bdi> · {pick(site.location, lang)}
                  </p>
                </div>
              </label>
            )
          })}
        </div>
      </section>

      {/* Step 3: Optional Title & Context */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-[17px] font-semibold text-slate-900">{t(lang, "stepInspectionDetails")}</h2>
        <div>
          <label htmlFor="insp-title" className="mb-1.5 block text-[14px] font-semibold text-slate-800">
            {lang === "ar" ? "عنوان / مرجع التفتيش (اختياري)" : "Inspection Title / Reference (Optional)"}
          </label>
          <input
            id="insp-title"
            type="text"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder={`${pick(chosenTemplate.title, lang)} — ${pick(chosenSite.name, lang)}`}
            className={inputCls}
          />
        </div>
        <p className="text-[14px] text-slate-600">
          {lang === "ar" ? "المفتش المسجّل:" : "Inspector context:"}{" "}
          <strong className="text-slate-900">{pick(persona.name, lang)}</strong> (
          {pick(persona.roleLabel, lang)})
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <SecondaryLinkButton href="/preview/hse/inspections">{t(lang, "cancel")}</SecondaryLinkButton>
        <button type="submit" className={btnPrimary}>
          <span>{t(lang, "startInspection")}</span>
          <DirectionalArrow lang={lang} />
        </button>
      </div>
    </form>
  )
}

export default function NewInspectionPage() {
  const { lang } = usePrototype()
  return (
    <PrototypeShell
      space="hse"
      breadcrumbs={[
        { label: t(lang, "navInspections"), href: "/preview/hse/inspections" },
        { label: t(lang, "startInspectionTitle") },
      ]}
    >
      <div className="space-y-6">
        <PageHeader
          title={t(lang, "startInspectionTitle")}
          subtitle={t(lang, "noUuidNote")}
        />
        <Suspense fallback={<p className="text-[15px] text-slate-600">Loading...</p>}>
          <StartInspectionForm />
        </Suspense>
      </div>
    </PrototypeShell>
  )
}
