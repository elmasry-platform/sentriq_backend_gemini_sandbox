"use client"

import React, { useState } from "react"
import { Plus } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { PlatformInvitation } from "@/lib/types"
import { PrototypeShell } from "@/components/shell"
import {
  Modal,
  PageHeader,
  RestrictedNotice,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
  selectCls,
} from "@/components/ui"

export default function PlatformInvitationsPage() {
  const { lang, capabilities, companies, invitations, createInvitation, revokeInvitation } =
    usePrototype()
  const [modalOpen, setModalOpen] = useState(false)
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "")
  const [inviteeName, setInviteeName] = useState("")
  const [email, setEmail] = useState("")
  const [level, setLevel] = useState<PlatformInvitation["level"]>("company_superadmin")

  if (!capabilities.canAccessPlatform) {
    return (
      <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformInvitations") }]}>
        <div className="space-y-6">
          <PageHeader title={t(lang, "navPlatformInvitations")} />
          <RestrictedNotice
            lang={lang}
            title={t(lang, "restrictedAction")}
            detail={
              lang === "ar"
                ? "دعوات المنصة مخصصة لمشغّلي المنصة فقط."
                : "Platform invitations are managed exclusively in Platform Administration."
            }
          />
        </div>
      </PrototypeShell>
    )
  }

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault()
    if (!companyId || !email.trim() || !inviteeName.trim()) return
    createInvitation({ companyId, email, inviteeName, level })
    setInviteeName("")
    setEmail("")
    setModalOpen(false)
  }

  return (
    <PrototypeShell space="platform" breadcrumbs={[{ label: t(lang, "navPlatformInvitations") }]}>
      <div className="space-y-6">
      <PageHeader
        title={t(lang, "navPlatformInvitations")}
        subtitle={
          lang === "ar"
            ? "إصدار ومتابعة وإلغاء دعوات المديرين الأعلى والأعضاء عبر الشركات المستأجرة."
            : "Issue, monitor, and revoke company Superadmin and onboarding invitations."
        }
        action={
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t(lang, "inviteSuperadmin")}
          </button>
        }
      />

      <div className="overflow-x-auto rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
        <table className="w-full min-w-[680px] border-collapse text-start">
          <thead>
            <tr className="border-b border-[#DDD7CA] bg-[#F5F2EB] text-[13px] font-semibold text-[#5B564D]">
              <th className="px-4 py-3 text-start">{lang === "ar" ? "المدعو" : "Invitee"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "الشركة" : "Company"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "المستوى" : "Role Level"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "الانتهاء" : "Expires"}</th>
              <th className="px-4 py-3 text-start">{t(lang, "filterByStatus")}</th>
              <th className="px-4 py-3 text-end">{lang === "ar" ? "إجراء" : "Action"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E2D7] text-[14px]">
            {invitations.map((inv) => {
              const company = companies.find((c) => c.id === inv.companyId)
              return (
                <tr key={inv.id} className="hover:bg-[#F5F2EB]/70">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#14171D]">{inv.inviteeName}</p>
                    <p className="text-[13px] text-[#7A756A]">
                      <bdi dir="ltr">{inv.email}</bdi>
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-[#3D424D]">
                    {company ? pick(company.name, lang) : "—"}
                  </td>
                  <td className="px-4 py-3.5 text-[#3D424D]">
                    {inv.level === "company_superadmin"
                      ? lang === "ar"
                        ? "مدير الشركة الأعلى"
                        : "Company Superadmin"
                      : inv.level === "company_admin"
                        ? lang === "ar"
                          ? "مدير الشركة"
                          : "Company Admin"
                        : lang === "ar"
                          ? "موظف"
                          : "Employee"}
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-[#5B564D]">
                    <bdi dir="ltr">{inv.expiresAt}</bdi>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusLabel status={inv.status} lang={lang} />
                  </td>
                  <td className="px-4 py-3.5 text-end">
                    {inv.status === "pending" ? (
                      <button
                        type="button"
                        onClick={() => revokeInvitation(inv.id)}
                        className="rounded border border-[#F2C3B5] bg-[#FCEAE4] px-3 py-1.5 text-[13px] font-medium text-[#B53717] hover:bg-red-100"
                      >
                        {lang === "ar" ? "إلغاء الدعوة" : "Revoke"}
                      </button>
                    ) : (
                      <span className="text-[13px] text-[#7A756A]">—</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t(lang, "inviteSuperadmin")}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="issue-invite-form" className={btnPrimary}>
              {t(lang, "submit")}
            </button>
          </>
        }
      >
        <form id="issue-invite-form" onSubmit={handleIssue} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "الشركة" : "Company"}
            </label>
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className={`${selectCls} w-full`}
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {pick(c.name, lang)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "اسم المدعو" : "Invitee Name"}
            </label>
            <input
              required
              value={inviteeName}
              onChange={(e) => setInviteeName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "البريد الإلكتروني" : "Email Address"}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[14px] font-medium text-[#3D424D]">
              {lang === "ar" ? "مستوى الصلاحية" : "Role Level"}
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as PlatformInvitation["level"])}
              className={`${selectCls} w-full`}
            >
              <option value="company_superadmin">
                {lang === "ar" ? "مدير الشركة الأعلى" : "Company Superadmin"}
              </option>
              <option value="company_admin">
                {lang === "ar" ? "مدير الشركة" : "Company Admin"}
              </option>
              <option value="employee">{lang === "ar" ? "موظف" : "Employee"}</option>
            </select>
          </div>
        </form>
      </Modal>
      </div>
    </PrototypeShell>
  )
}
