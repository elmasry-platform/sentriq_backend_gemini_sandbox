"use client"

import React from "react"
import { Siren } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { t } from "@/lib/i18n"
import { PrototypeShell } from "@/components/shell"
import { InfoBanner, PageHeader, SecondaryLinkButton, btnSecondary } from "@/components/ui"

export default function IncidentsPlannedPage() {
  const { lang } = usePrototype()

  return (
    <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navIncidents") }]}>
      <div className="space-y-6">
      <PageHeader
        meta={
          <span className="font-medium text-[#7A756A]">
            {lang === "ar" ? "المرحلة 5 · مخطط لاحقاً" : "Phase 5 · Planned Capability"}
          </span>
        }
        title={t(lang, "navIncidents")}
        subtitle={
          lang === "ar"
            ? "الإبلاغ عن الحوادث والحوادث الوشيكة وتحليل الأسباب الجذرية في المرحلة الخامسة."
            : "Incident and near-miss intake, investigation workflows, and root-cause corrective actions scheduled for Phase 5."
        }
        action={
          <SecondaryLinkButton href="/preview/hse/overview">
            {t(lang, "navHseOverview")}
          </SecondaryLinkButton>
        }
      />

      <InfoBanner
        tone="neutral"
        title={
          lang === "ar"
            ? "وحدة مستقبلية — غير مفعّلة في هذا الإصدار"
            : "Planned Future Module — Not Active in Current Release"
        }
        body={
          lang === "ar"
            ? "تمت إضافة هذا المسار بوضوح كعنصر «مخطط لاحقاً» حتى لا يُفهم أنه متاح تشغيلياً قبل اكتمال بنائه الخلفي."
            : "Clearly labeled as Planned so customers and evaluators can distinguish roadmap capabilities from live operational workflows."
        }
      />

      <div className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-8 text-center">
        <Siren className="mx-auto h-10 w-10 text-[#7A756A]" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-semibold text-[#14171D]">
          {lang === "ar" ? "الإبلاغ عن الحوادث والتحقيق" : "Incident Reporting & Investigation"}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-[15px] text-[#5B564D]">
          {lang === "ar"
            ? "ستشمل هذه المرحلة نماذج الإبلاغ الفوري، تصنيف الشدة، التحقيق، وربط الدروس المستفادة بالإجراءات التصحيحية."
            : "Planned capabilities include rapid near-miss reporting, severity classification, root-cause investigation timelines, and corrective action linkage."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" disabled className={btnSecondary}>
            {lang === "ar" ? "الإبلاغ عن حادث (المرحلة 5)" : "Report Incident (Phase 5)"}
          </button>
          <button type="button" disabled className={btnSecondary}>
            {lang === "ar" ? "بدء تحقيق (المرحلة 5)" : "Start Investigation (Phase 5)"}
          </button>
        </div>
      </div>
      </div>
    </PrototypeShell>
  )
}
