"use client"

import React from "react"
import { ShieldAlert } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { t } from "@/lib/i18n"
import { PrototypeShell } from "@/components/shell"
import { InfoBanner, PageHeader, SecondaryLinkButton, btnSecondary } from "@/components/ui"

export default function HazardsRiskPlannedPage() {
  const { lang } = usePrototype()

  return (
    <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navHazardsRisk") }]}>
      <div className="space-y-6">
      <PageHeader
        meta={
          <span className="font-medium text-[#7A756A]">
            {lang === "ar" ? "المرحلة 4 · مخطط لاحقاً" : "Phase 4 · Planned Capability"}
          </span>
        }
        title={t(lang, "navHazardsRisk")}
        subtitle={
          lang === "ar"
            ? "سجل المخاطر وتقييم الضوابط ومصفوفة المخاطر المخطط إطلاقها في المرحلة الرابعة."
            : "Central hazard registers, risk matrices, and control verification workflows scheduled for Phase 4."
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
            ? "يُعرض هذا القسم لتوضيح توسّع مساحة عمل HSE دون خلطه بالوظائف التشغيلية النشطة حالياً (النماذج، التفتيش، الملاحظات، الإجراءات التصحيحية، والتقارير)."
            : "This placeholder shows how the HSE Workspace scales without crowding active Phase 1–3 workflows (Forms, Inspections, Findings, Corrective Actions, and Reports)."
        }
      />

      <div className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[#7A756A]" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-semibold text-[#14171D]">
          {lang === "ar" ? "سجل المخاطر والتقييم الميداني" : "Site Hazard Register & Risk Assessment"}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-[15px] text-[#5B564D]">
          {lang === "ar"
            ? "ستتيح هذه الوحدة ربط المخاطر بالمواقع والوحدات التنظيمية وتوليد إجراءات وقائية قابلة للتتبع."
            : "Planned capabilities include Site-scoped hazard registers, likelihood-by-severity scoring, hierarchy of controls, and preventive action tracking."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" disabled className={btnSecondary}>
            {lang === "ar" ? "تسجيل خطر جديد (المرحلة 4)" : "Log Hazard (Phase 4)"}
          </button>
          <button type="button" disabled className={btnSecondary}>
            {lang === "ar" ? "فتح مصفوفة المخاطر (المرحلة 4)" : "Open Risk Matrix (Phase 4)"}
          </button>
        </div>
      </div>
      </div>
    </PrototypeShell>
  )
}
