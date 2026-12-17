"use client"

import React, { useEffect } from "react"
import Link from "next/link"
import { X, AlertTriangle, Info, Lock, ArrowRight, ArrowLeft } from "lucide-react"
import type { Language, PriorityLevel } from "@/lib/types"
import { t, type CopyKey } from "@/lib/i18n"
import { formatEnumLabel } from "@/lib/elite-format"

export function SentriqMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M16 2.2L28.2 9.2V22.8L16 29.8L3.8 22.8V9.2L16 2.2Z"
        fill="#D9461F"
        stroke="#EE5F39"
        strokeWidth="0.8"
      />
      <path
        d="M21.2 11.2H13.4C11.9 11.2 10.8 12.2 10.8 13.5C10.8 14.9 11.9 15.8 13.4 15.8H18.6C20.1 15.8 21.2 16.8 21.2 18.2C21.2 19.6 20.1 20.8 18.6 20.8H10.8"
        stroke="#FAF8F4"
        strokeWidth="2.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  )
}

export function SentriqLogo({
  compact = false,
  tone = "dark",
  subtitle,
}: {
  compact?: boolean
  tone?: "dark" | "light"
  subtitle?: string
}) {
  const titleCls = tone === "light" ? "text-[#14171D]" : "text-[#FAF8F4]"
  const subCls = tone === "light" ? "text-[#7A756A]" : "text-[#94A3B8]"
  return (
    <span className="inline-flex shrink-0 select-none items-center gap-2.5 whitespace-nowrap">
      <SentriqMark size={compact ? 26 : 28} />
      {!compact && (
        <span className="flex flex-col leading-none">
          <bdi
            dir="ltr"
            className={`text-[14.5px] font-semibold tracking-[0.14em] ${titleCls}`}
          >
            SENTRIQ
          </bdi>
          {subtitle ? (
            <span className={`mt-1 text-[10px] font-normal ${subCls}`}>
              {subtitle}
            </span>
          ) : null}
        </span>
      )}
    </span>
  )
}

export function PageHeader({
  title,
  subtitle,
  action,
  secondaryAction,
  meta,
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
  secondaryAction?: React.ReactNode
  meta?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#DDD7CA] pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1">
        {meta ? <div className="sq-kicker">{meta}</div> : null}
        <h1 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#14171D] sm:text-[26px] [text-wrap:balance]">
          {title}
        </h1>
        {subtitle ? (
          <p className="max-w-3xl text-[13.5px] leading-[1.55] text-[#5B564D]">{subtitle}</p>
        ) : null}
      </div>
      {action || secondaryAction ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {secondaryAction}
          {action}
        </div>
      ) : null}
    </div>
  )
}

export function StatusLabel({
  status,
  lang,
  overdue = false,
}: {
  status: string
  lang: Language
  overdue?: boolean
}) {
  const keyMap: Record<string, CopyKey> = {
    active: "statusActive",
    inactive: "statusInactive",
    suspended: "statusSuspended",
    draft: "statusDraft",
    in_review: "statusInReview",
    published: "statusPublished",
    retired: "statusRetired",
    in_progress: "statusInProgress",
    submitted: "statusSubmitted",
    approved: "statusApproved",
    returned: "statusReturned",
    open: "statusOpen",
    action_assigned: "statusActionAssigned",
    resolved: "statusResolved",
    closure_requested: "statusClosureRequested",
    closed: "statusClosed",
    pending: "statusPending",
    accepted: "statusAccepted",
    revoked: "statusRevoked",
    expired: "statusExpired",
    not_subscribed: "statusNotSubscribed",
    restricted: "statusRestricted",
  }

  const toneMap: Record<string, string> = {
    active: "text-[#0F5D47] bg-[#E4F4EE] border-[#B6E0D1]",
    published: "text-[#0F5D47] bg-[#E4F4EE] border-[#B6E0D1]",
    approved: "text-[#0F5D47] bg-[#E4F4EE] border-[#B6E0D1]",
    resolved: "text-[#0F5D47] bg-[#E4F4EE] border-[#B6E0D1]",
    closed: "text-[#0F5D47] bg-[#E4F4EE] border-[#B6E0D1]",
    accepted: "text-[#0F5D47] bg-[#E4F4EE] border-[#B6E0D1]",
    in_progress: "text-[#14171D] bg-[#ECE8DF] border-[#C9C1B2]",
    submitted: "text-[#14171D] bg-[#ECE8DF] border-[#C9C1B2]",
    in_review: "text-[#925B0D] bg-[#FBF1DF] border-[#E7CFA1]",
    under_review: "text-[#925B0D] bg-[#FBF1DF] border-[#E7CFA1]",
    action_assigned: "text-[#925B0D] bg-[#FBF1DF] border-[#E7CFA1]",
    closure_requested: "text-[#925B0D] bg-[#FBF1DF] border-[#E7CFA1]",
    pending: "text-[#925B0D] bg-[#FBF1DF] border-[#E7CFA1]",
    open: "text-[#B53717] bg-[#FCEAE4] border-[#F2C3B5]",
    returned: "text-[#B53717] bg-[#FCEAE4] border-[#F2C3B5]",
    suspended: "text-[#B53717] bg-[#FCEAE4] border-[#F2C3B5]",
    revoked: "text-[#B53717] bg-[#FCEAE4] border-[#F2C3B5]",
    expired: "text-[#B53717] bg-[#FCEAE4] border-[#F2C3B5]",
    restricted: "text-[#5B564D] bg-[#ECE8DF] border-[#DDD7CA]",
    not_subscribed: "text-[#5B564D] bg-[#ECE8DF] border-[#DDD7CA]",
    draft: "text-[#5B564D] bg-[#ECE8DF] border-[#DDD7CA]",
    retired: "text-[#7A756A] bg-[#ECE8DF] border-[#DDD7CA]",
    inactive: "text-[#7A756A] bg-[#ECE8DF] border-[#DDD7CA]",
  }

  const label = keyMap[status] ? t(lang, keyMap[status]) : formatEnumLabel(status, lang)
  const tone = toneMap[status] ?? "text-[#5B564D] bg-[#ECE8DF] border-[#DDD7CA]"

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span
        className={`inline-flex items-center rounded-[5px] border px-2 py-0.5 text-[12px] font-medium ${tone}`}
      >
        {label}
      </span>
      {overdue ? (
        <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#F2C3B5] bg-[#FCEAE4] px-2 py-0.5 text-[11.5px] font-medium text-[#B53717]">
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          {t(lang, "statusOverdue")}
        </span>
      ) : null}
    </span>
  )
}

export function PriorityLabel({ priority, lang }: { priority: PriorityLevel; lang: Language }) {
  const keyMap: Record<PriorityLevel, CopyKey> = {
    critical: "priorityCritical",
    high: "priorityHigh",
    medium: "priorityMedium",
    low: "priorityLow",
  }
  const clsMap: Record<PriorityLevel, string> = {
    critical: "rounded-[5px] border border-[#F2C3B5] bg-[#FCEAE4] px-2 py-0.5 text-[12px] font-medium text-[#B53717]",
    high: "rounded-[5px] border border-[#E7CFA1] bg-[#FBF1DF] px-2 py-0.5 text-[12px] font-medium text-[#925B0D]",
    medium: "rounded-[5px] border border-[#DDD7CA] bg-[#ECE8DF] px-2 py-0.5 text-[12px] font-medium text-[#3D424D]",
    low: "rounded-[5px] border border-[#DDD7CA] bg-[#FAF8F4] px-2 py-0.5 text-[12px] font-normal text-[#7A756A]",
  }
  return <span className={`inline-flex items-center whitespace-nowrap ${clsMap[priority]}`}>{t(lang, keyMap[priority])}</span>
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] px-6 py-10 text-center">
      <h2 className="text-[16px] font-semibold text-[#14171D]">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-xl text-[13.5px] leading-relaxed text-[#5B564D]">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  )
}

export function RestrictedNotice({
  title,
  detail,
  lang,
}: {
  title: string
  detail: string
  lang: Language
}) {
  return (
    <div className="rounded-[6px] border border-[#DDD7CA] bg-[#F5F2EB] p-5">
      <div className="flex items-start gap-3">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#5B564D]" aria-hidden="true" />
        <div className="space-y-1">
          <p className="text-[14.5px] font-semibold text-[#14171D]">{title}</p>
          <p className="text-[13.5px] text-[#5B564D]">{detail}</p>
          <p className="text-[12px] text-[#7A756A]">{t(lang, "serverAuthReminder")}</p>
        </div>
      </div>
    </div>
  )
}

export function InfoBanner({
  title,
  body,
  tone = "neutral",
}: {
  title: string
  body: string
  tone?: "neutral" | "amber" | "blue"
}) {
  const toneCls =
    tone === "amber"
      ? "border-[#E7CFA1] bg-[#FBF1DF] text-[#784A0A]"
      : tone === "blue"
        ? "border-[#C9C1B2] bg-[#F5F2EB] text-[#14171D]"
        : "border-[#DDD7CA] bg-[#F5F2EB] text-[#14171D]"
  return (
    <div className={`rounded-[6px] border px-4 py-3 text-[13.5px] ${toneCls}`}>
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
        <div>
          <p className="font-medium">{title}</p>
          <p className="mt-0.5 text-[13px] leading-relaxed opacity-90">{body}</p>
        </div>
      </div>
    </div>
  )
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1013]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-[8px] border border-[#C9C1B2] bg-[#FAF8F4] shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#DDD7CA] bg-[#F5F2EB] px-6 py-4">
          <div>
            <h2 id="modal-title" className="text-[16px] font-semibold text-[#14171D]">
              {title}
            </h2>
            {description ? <p className="mt-1 text-[13px] text-[#5B564D]">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-transparent text-[#5B564D] hover:border-[#C9C1B2] hover:bg-[#FAF8F4] hover:text-[#14171D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#DDD7CA] bg-[#F5F2EB] px-6 py-3.5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function DirectionalArrow({ lang, className = "h-4 w-4" }: { lang: Language; className?: string }) {
  return lang === "ar" ? (
    <ArrowLeft className={className} aria-hidden="true" />
  ) : (
    <ArrowRight className={className} aria-hidden="true" />
  )
}

export function PrimaryLinkButton({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[5px] bg-[#14171D] px-3.5 py-2 text-[13px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#232731]"
    >
      {children}
    </Link>
  )
}

export function VermilionLinkButton({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[5px] bg-[#D9461F] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#B83817]"
    >
      {children}
    </Link>
  )
}

export function SecondaryLinkButton({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3.5 py-2 text-[13px] font-medium text-[#14171D] transition-colors hover:bg-[#ECE8DF]"
    >
      {children}
    </Link>
  )
}

export const btnPrimary =
  "inline-flex min-h-[36px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[5px] bg-[#14171D] px-3.5 py-2 text-[13px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#232731] disabled:cursor-not-allowed disabled:opacity-45"

export const btnVermilion =
  "inline-flex min-h-[36px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[5px] bg-[#D9461F] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#B83817] disabled:cursor-not-allowed disabled:opacity-45"

export const btnSecondary =
  "inline-flex min-h-[36px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3.5 py-2 text-[13px] font-medium text-[#14171D] transition-colors hover:bg-[#ECE8DF] disabled:cursor-not-allowed disabled:opacity-45"

export const btnDanger =
  "inline-flex min-h-[36px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[5px] border border-[#F2C3B5] bg-[#FCEAE4] px-3.5 py-2 text-[13px] font-medium text-[#B53717] transition-colors hover:bg-[#F9D9CE] disabled:cursor-not-allowed disabled:opacity-45"

export const inputCls =
  "w-full min-h-[38px] rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3 py-2 text-[13.5px] text-[#14171D] placeholder:text-[#7A756A] focus:border-[#14171D] focus:outline-none"

export const selectCls =
  "min-h-[38px] rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-3 py-2 text-[13px] font-medium text-[#14171D] focus:border-[#14171D] focus:outline-none"
