"use client"

import React, { useState } from "react"
import { ChevronDown, ChevronUp, ShieldAlert } from "lucide-react"
import { PrototypeShell } from "@/components/shell"
import { InfoBanner, PageHeader, RestrictedNotice } from "@/components/ui"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { evaluateEffectivePermission } from "@/lib/rules"
import type { PermissionState } from "@/lib/types"

export default function CompanyAccessPage() {
  const { lang, capabilities, people, permissions, updatePermissionState, todayIso } = usePrototype()
  const [selectedPersonId, setSelectedPersonId] = useState(
    people.find((p) => p.id === "person-layla")?.id ?? people[0]?.id ?? ""
  )
  const [showScopes, setShowScopes] = useState(false)

  const selectedPerson = people.find((p) => p.id === selectedPersonId) ?? people[0]
  const personRules = permissions.filter((r) => r.personId === selectedPerson?.id)

  const scopeLabels = {
    company: { en: "Company-wide", ar: "على مستوى الشركة" },
    site: { en: "Site-scoped", ar: "على مستوى الموقع" },
    org_unit: { en: "Org Unit-scoped", ar: "على مستوى الوحدة التنظيمية" },
    task: { en: "Task-scoped", ar: "على مستوى المهمة" },
  }

  return (
    <PrototypeShell space="company" breadcrumbs={[{ label: t(lang, "navCompanyAccess") }]}>
      <div className="space-y-6">
        <PageHeader title={t(lang, "navCompanyAccess")} subtitle={t(lang, "accessSubtitle")} />

        <InfoBanner title={t(lang, "taskDenyWarning")} body={t(lang, "serverAuthReminder")} tone="amber" />

        {!capabilities.canManageAccess ? (
          <RestrictedNotice
            lang={lang}
            title={t(lang, "restrictedAction")}
            detail={
              lang === "ar"
                ? "عرض الصلاحيات للقراءة فقط لهذا الدور. تعديل الصلاحيات متاح للمدير الأعلى للشركة."
                : "Read-only preview. Modifying access rules requires Company Superadmin authority."
            }
          />
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Person List */}
          <div className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
            <div className="border-b border-[#DDD7CA] px-4 py-3.5">
              <h2 className="text-[15px] font-semibold text-[#14171D]">{t(lang, "navPeople")}</h2>
            </div>
            <div className="divide-y divide-[#E7E2D7]">
              {people.map((person) => {
                const active = person.id === selectedPerson?.id
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setSelectedPersonId(person.id)}
                    aria-current={active ? "true" : undefined}
                    className={`w-full px-4 py-3.5 text-start transition-colors ${
                      active ? "bg-[#ECE8DF] text-[#121519]" : "hover:bg-[#F5F2EB]"
                    }`}
                  >
                    <p className="text-[15px] font-semibold">{pick(person.displayName, lang)}</p>
                    <p className="text-[13px] text-[#7A756A]">{pick(person.jobTitle, lang)}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Capability Editor */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] px-5 py-4">
              <div>
                <h2 className="text-[18px] font-semibold text-[#14171D]">
                  {selectedPerson ? pick(selectedPerson.displayName, lang) : "—"}
                </h2>
                <p className="text-[14px] text-[#5B564D]">
                  {selectedPerson ? pick(selectedPerson.jobTitle, lang) : ""} ·{" "}
                  <bdi dir="ltr">{selectedPerson?.email}</bdi>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowScopes((v) => !v)}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3.5 text-[14px] font-medium text-[#3D424D] hover:bg-[#F5F2EB]"
              >
                <span>{t(lang, "advancedScope")}</span>
                {showScopes ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            </div>

            {personRules.length === 0 ? (
              <div className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-6 text-[15px] text-[#5B564D]">
                {lang === "ar"
                  ? "يرث هذا العضو الصلاحيات الافتراضية لدوره دون استثناءات صريحة حالياً."
                  : "This member currently inherits default role permissions with no explicit overrides."}
              </div>
            ) : (
              <div className="divide-y divide-[#E7E2D7] rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
                {personRules.map((rule) => {
                  const effective = evaluateEffectivePermission(personRules, rule.capabilityKey, todayIso)
                  return (
                    <div key={rule.id} className="space-y-3 p-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <p className="text-[15px] font-semibold text-[#14171D]">{pick(rule.label, lang)}</p>
                          <p className="text-[13px] text-[#7A756A]">
                            {pick(scopeLabels[rule.scopeLevel], lang)}
                            {rule.scopeTargetName ? ` · ${pick(rule.scopeTargetName, lang)}` : ""}
                            {rule.expiresAt ? (
                              <>
                                {" "}
                                · {lang === "ar" ? "ينتهي" : "Expires"} <bdi dir="ltr">{rule.expiresAt}</bdi>
                              </>
                            ) : null}
                          </p>
                        </div>

                        {/* 3-State Segmented Control */}
                        <div className="inline-flex rounded-[5px] border border-[#DDD7CA] bg-[#ECE8DF] p-1 shrink-0">
                          {(["inherited", "allowed", "denied"] as PermissionState[]).map((st) => {
                            const active = rule.state === st
                            const lbl =
                              st === "inherited"
                                ? t(lang, "permInherited")
                                : st === "allowed"
                                  ? t(lang, "permAllowed")
                                  : t(lang, "permDenied")
                            return (
                              <button
                                key={st}
                                type="button"
                                disabled={!capabilities.canManageAccess}
                                onClick={() => updatePermissionState(rule.id, st)}
                                className={`min-h-[34px] rounded px-3 text-[13px] font-medium transition-colors whitespace-nowrap ${
                                  active
                                    ? st === "denied"
                                      ? "bg-red-700 text-white"
                                      : st === "allowed"
                                        ? "bg-[#121519] text-white"
                                        : "bg-[#FAF8F4] text-[#14171D] shadow-sm"
                                    : "text-[#5B564D] hover:text-[#14171D] disabled:opacity-50"
                                }`}
                              >
                                {lbl}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {/* Effective result explanation */}
                      <div className="flex flex-wrap items-center gap-2 text-[13px]">
                        <span className="font-medium text-[#5B564D]">
                          {lang === "ar" ? "النتيجة الفعلية:" : "Effective result:"}
                        </span>
                        <span
                          className={`font-semibold ${
                            effective.allowed ? "text-[#0F5D47]" : "text-[#B53717]"
                          }`}
                        >
                          {effective.allowed
                            ? lang === "ar"
                              ? "مسموح"
                              : "Allowed"
                            : lang === "ar"
                              ? "ممنوع / مقيّد"
                              : "Denied / Restricted"}
                        </span>
                        {effective.reasonKey === "task_deny_overrides_broader_allow" ? (
                          <span className="inline-flex items-center gap-1 text-[#B53717]">
                            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {lang === "ar"
                                ? "منع صريح على مستوى المهمة يتجاوز السماح الأوسع"
                                : "Task-level explicit deny overrides broader allow"}
                            </span>
                          </span>
                        ) : null}
                      </div>

                      {showScopes && rule.note ? (
                        <p className="rounded bg-[#F5F2EB] px-3 py-2 text-[13px] text-[#5B564D]">
                          {rule.note}
                        </p>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </PrototypeShell>
  )
}
