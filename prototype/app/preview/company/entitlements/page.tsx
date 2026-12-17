"use client"

import React from "react"
import { PrototypeShell } from "@/components/shell"
import { InfoBanner, PageHeader, StatusLabel } from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"

export default function CompanyEntitlementsPage() {
  const { lang, activeCompany, entitlements, people } = usePrototype()

  const companySubs = entitlements.filter((e) => e.kind === "company_subscription")
  const personalExceptions = entitlements.filter((e) => e.kind === "personal_exception")

  return (
    <PrototypeShell space="company" breadcrumbs={[{ label: t(lang, "navEntitlements") }]}>
      <div className="space-y-8">
        <PageHeader
          meta={<span>{pick(activeCompany.name, lang)}</span>}
          title={t(lang, "navEntitlements")}
          subtitle={t(lang, "entitlementsSubtitle")}
        />

        <InfoBanner
          title={
            lang === "ar"
              ? "الفرق بين اشتراك الشركة والاستثناء الفردي"
              : "Company Subscriptions vs. Personal Exceptions"
          }
          body={
            lang === "ar"
              ? "اشتراك الوحدة يحدد ما هو متاح للشركة بالكامل (مثل HSE دون Copilot). أما الاستثناء الفردي فيمنح صلاحية مؤقتة لعضو محدد بتواريخ واضحة ومراجعة."
              : "A company module subscription governs what is available across the tenant (for example, HSE active while Copilot is not subscribed). Personal exceptions grant time-bounded delegated access to a specific member."
          }
        />

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#14171D]">
            {t(lang, "companySubscriptions")}
          </h2>
          <div className="divide-y divide-[#E7E2D7] rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
            {companySubs.map((ent) => (
              <div key={ent.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="text-[16px] font-semibold text-[#14171D]">{pick(ent.moduleName, lang)}</p>
                  <p className="text-[14px] text-[#5B564D]">{ent.reason}</p>
                  <p className="text-[13px] text-[#7A756A] tabular-nums">
                    {ent.durationDays
                      ? `${lang === "ar" ? "المدة القابلة للتعديل" : "Configurable duration"}: ${ent.durationDays} ${lang === "ar" ? "يوم" : "days"}`
                      : lang === "ar"
                        ? "غير مفعل حالياً"
                        : "Not currently active"}
                    {ent.expiresAt ? (
                      <>
                        {" "}
                        · {lang === "ar" ? "ينتهي في" : "Expires"} <bdi dir="ltr">{ent.expiresAt}</bdi>
                      </>
                    ) : null}
                  </p>
                </div>
                <StatusLabel status={ent.status} lang={lang} />
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-[#14171D]">
            {t(lang, "personalExceptions")}
          </h2>
          <div className="divide-y divide-[#E7E2D7] rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
            {personalExceptions.length === 0 ? (
              <p className="p-5 text-[14px] text-[#7A756A]">{t(lang, "noResults")}</p>
            ) : (
              personalExceptions.map((ent) => {
                const member = people.find((p) => p.id === ent.memberId)
                return (
                  <div key={ent.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <p className="text-[16px] font-semibold text-[#14171D]">
                        {pick(ent.moduleName, lang)}
                      </p>
                      <p className="text-[14px] text-[#3D424D]">
                        {lang === "ar" ? "العضو:" : "Member:"}{" "}
                        <strong>{member ? pick(member.displayName, lang) : "—"}</strong> · {ent.reason}
                      </p>
                      {ent.expiresAt ? (
                        <p className="text-[13px] text-[#7A756A] tabular-nums">
                          {lang === "ar" ? "تاريخ الانتهاء:" : "Expires:"} <bdi dir="ltr">{ent.expiresAt}</bdi>
                        </p>
                      ) : null}
                    </div>
                    <StatusLabel status={ent.status} lang={lang} />
                  </div>
                )
              })
            )}
          </div>
        </section>
      </div>
    </PrototypeShell>
  )
}
