"use client"

import React from "react"
import { Lock, ShieldCheck, Layers, Building2 } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { t } from "@/lib/i18n"
import { PrototypeShell } from "@/components/shell"
import { InfoBanner, PageHeader, RestrictedNotice } from "@/components/ui"

export default function PlatformAccessGovernancePage() {
  const { lang, capabilities } = usePrototype()

  if (!capabilities.canAccessPlatform) {
    return (
      <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformAccess") }]}>
        <div className="space-y-6">
          <PageHeader title={t(lang, "navPlatformAccess")} />
          <RestrictedNotice
            lang={lang}
            title={t(lang, "restrictedAction")}
            detail={
              lang === "ar"
                ? "حوكمة صلاحيات المنصة متاحة لمالك المنصة والمالك الفرعي فقط."
                : "Platform Access & Governance is restricted to Platform Owner and Subowner roles."
            }
          />
        </div>
      </PrototypeShell>
    )
  }

  const principles = [
    {
      icon: Building2,
      title: lang === "ar" ? "العزل الصارم بين المستأجرين (RLS)" : "Strict Multi-Tenant Isolation (RLS)",
      body:
        lang === "ar"
          ? "تُعزل جميع بيانات المواقع والأفراد والنماذج والتفتيش والملاحظات والإجراءات حسب معرّف الشركة. لا يرى أي مستخدم شركة سجلات شركة أخرى."
          : "All Sites, People, Forms, Inspections, Findings, and Actions are isolated by tenant company ID. Switching companies in this prototype demonstrates zero cross-tenant record bleed.",
    },
    {
      icon: ShieldCheck,
      title: lang === "ar" ? "إلزام المصادقة متعددة العوامل (AAL2)" : "Operator MFA (AAL2) Enforcement",
      body:
        lang === "ar"
          ? "تتطلب عمليات المنصة الحساسة مصادقة AAL2 في البيئة الإنتاجية. كما يقتصر إضافة أو تعطيل المالك الفرعي على مالك المنصة فقط."
          : "Production platform administration requires verified AAL2 MFA sessions. Only the Platform Owner can add or deactivate a Platform Subowner.",
    },
    {
      icon: Layers,
      title: lang === "ar" ? "أولوية المنع الصريح على السماح" : "Explicit Deny > Allow Precedence",
      body:
        lang === "ar"
          ? "في نظام صلاحيات الشركة، يتفوق المنع الصريح دائماً على السماح، ويتفوق المنع على مستوى المهمة على السماح الأوسع على مستوى الموقع أو الشركة."
          : "Within Company Access, Explicit Deny always overrides Allow, and a Task-level Deny overrides broader Site or Company Allow rules.",
    },
    {
      icon: Lock,
      title: lang === "ar" ? "الإنفاذ الفعلي على الخادم فقط" : "Server-Authoritative Enforcement",
      body:
        lang === "ar"
          ? "هذا النموذج التفاعلي يعرض حدود الصلاحيات بصرياً لتقييم تجربة المستخدم فقط؛ في الإنتاج يتحقق الخادم وقاعدة البيانات من كل طلب."
          : "UI visibility in this prototype illustrates role boundaries for UX review only. In production, PostgreSQL RLS and backend policies enforce every permission.",
    },
  ]

  return (
    <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformAccess") }]}>
      <div className="space-y-6">
      <PageHeader
        title={t(lang, "navPlatformAccess")}
        subtitle={
          lang === "ar"
            ? "الضوابط المعمارية المعتمدة لفصل صلاحيات المنصة عن صلاحيات الشركة وعمليات HSE."
            : "Architectural guardrails governing Platform Operators, Company Admins, and HSE operational roles."
        }
      />

      <InfoBanner
        tone="blue"
        title={
          lang === "ar"
            ? "مرجع حوكمة النموذج التفاعلي"
            : "Prototype Governance Summary"
        }
        body={t(lang, "protoAuthNote")}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {principles.map((item) => {
          const Icon = item.icon
          return (
            <section
              key={item.title}
              className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-6 space-y-2.5"
            >
              <div className="flex items-center gap-2.5 text-[#14171D]">
                <Icon className="h-5 w-5 text-[#121519]" aria-hidden="true" />
                <h2 className="text-[16px] font-semibold">{item.title}</h2>
              </div>
              <p className="text-[14px] leading-relaxed text-[#5B564D]">{item.body}</p>
            </section>
          )
        })}
      </div>
      </div>
    </PrototypeShell>
  )
}
