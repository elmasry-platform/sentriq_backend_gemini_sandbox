"use client"

import React, { useState } from "react"
import { Plus, ShieldCheck } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import { PrototypeShell } from "@/components/shell"
import {
  InfoBanner,
  Modal,
  PageHeader,
  RestrictedNotice,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
} from "@/components/ui"

export default function PlatformOperatorsPage() {
  const { lang, capabilities, operators, addOperator, toggleOperatorStatus } = usePrototype()
  const [modalOpen, setModalOpen] = useState(false)
  const [nameEn, setNameEn] = useState("")
  const [nameAr, setNameAr] = useState("")
  const [email, setEmail] = useState("")

  if (!capabilities.canAccessPlatform) {
    return (
      <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformOperators") }]}>
        <div className="space-y-6">
          <PageHeader title={t(lang, "navPlatformOperators")} />
          <RestrictedNotice
            lang={lang}
            title={t(lang, "restrictedAction")}
            detail={
              lang === "ar"
                ? "إدارة مشغّلي المنصة غير متاحة لأدوار الشركات."
                : "Platform Operator management is restricted to Platform Administration."
            }
          />
        </div>
      </PrototypeShell>
    )
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nameEn.trim() || !email.trim()) return
    addOperator({ nameEn, nameAr, email })
    setNameEn("")
    setNameAr("")
    setEmail("")
    setModalOpen(false)
  }

  return (
    <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformOperators") }]}>
      <div className="space-y-6">
      <PageHeader
        title={t(lang, "navPlatformOperators")}
        subtitle={
          lang === "ar"
            ? "حسابات مالك المنصة والمالكين الفرعيين مع اشتراط المصادقة متعددة العوامل (AAL2/MFA) في الإنتاج."
            : "Platform Owner and Subowner operators. Production governance enforces MFA (AAL2) for all platform operators."
        }
        action={
          capabilities.canManagePlatformOperators ? (
            <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t(lang, "addSubowner")}
            </button>
          ) : null
        }
      />

      {!capabilities.canManagePlatformOperators ? (
        <InfoBanner
          tone="amber"
          title={t(lang, "restrictedAction")}
          body={t(lang, "ownerOnlyOperatorNote")}
        />
      ) : null}

      <div className="overflow-x-auto rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
        <table className="w-full min-w-[640px] border-collapse text-start">
          <thead>
            <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
              <th className="px-4 py-3 text-start">{lang === "ar" ? "المشغّل" : "Operator"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "الدور" : "Role"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "التحقق MFA" : "MFA (AAL2)"}</th>
              <th className="px-4 py-3 text-start">{t(lang, "filterByStatus")}</th>
              <th className="px-4 py-3 text-end">{lang === "ar" ? "إجراء" : "Action"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
            {operators.map((op) => (
              <tr key={op.id} className="hover:bg-[#F5F2EB]/70">
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-[#14171D]">{pick(op.name, lang)}</p>
                  <p className="text-[13px] text-[#7A756A]">
                    <bdi dir="ltr">{op.email}</bdi>
                  </p>
                </td>
                <td className="px-4 py-3.5 text-[#3D424D]">
                  {op.role === "owner"
                    ? lang === "ar"
                      ? "مالك المنصة"
                      : "Platform Owner"
                    : lang === "ar"
                      ? "مالك فرعي"
                      : "Platform Subowner"}
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center gap-1.5 text-[13px] text-[#3D424D]">
                    <ShieldCheck
                      className={`h-4 w-4 ${op.mfaVerified ? "text-[#0F5D47]" : "text-amber-600"}`}
                      aria-hidden="true"
                    />
                    {op.mfaVerified
                      ? lang === "ar"
                        ? "مفعّل (AAL2)"
                        : "Verified (AAL2)"
                      : lang === "ar"
                        ? "بانتظار الإعداد"
                        : "Setup pending"}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <StatusLabel status={op.status} lang={lang} />
                </td>
                <td className="px-4 py-3.5 text-end">
                  {op.role === "owner" ? (
                    <span className="text-[13px] text-[#7A756A]">
                      {lang === "ar" ? "المالك الأساسي" : "Primary owner"}
                    </span>
                  ) : capabilities.canManagePlatformOperators ? (
                    <button
                      type="button"
                      onClick={() => toggleOperatorStatus(op.id)}
                      className="rounded border border-[#C9C1B2] bg-[#FAF8F4] px-3 py-1.5 text-[13px] font-medium text-[#3D424D] hover:bg-[#F5F2EB]"
                    >
                      {op.status === "active"
                        ? lang === "ar"
                          ? "تعطيل"
                          : "Deactivate"
                        : lang === "ar"
                          ? "إعادة تفعيل"
                          : "Reactivate"}
                    </button>
                  ) : (
                    <span className="text-[13px] text-[#7A756A]">
                      {lang === "ar" ? "للمالك فقط" : "Owner only"}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t(lang, "addSubowner")}
        description={t(lang, "ownerOnlyOperatorNote")}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="add-subowner-form" className={btnPrimary}>
              {t(lang, "addSubowner")}
            </button>
          </>
        }
      >
        <form id="add-subowner-form" onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "الاسم (إنجليزي)" : "Full Name (English)"}
            </label>
            <input
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="Faisal Al-Otaibi"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "الاسم (عربي)" : "Full Name (Arabic)"}
            </label>
            <input
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              placeholder="فيصل العتيبي"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "البريد الإلكتروني" : "Operator Email"}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="faisal@sentriq.example"
              className={inputCls}
            />
          </div>
        </form>
      </Modal>
      </div>
    </PrototypeShell>
  )
}
