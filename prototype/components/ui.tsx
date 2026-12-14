"use client"

import React, { useEffect } from "react"
import Link from "next/link"
import { X, AlertTriangle, Info, Lock, ArrowRight, ArrowLeft } from "lucide-react"
import type { Language, PriorityLevel } from "@/lib/types"
import { t, type CopyKey } from "@/lib/i18n"

export function SentriqLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        className="inline-grid h-8 w-8 place-items-center rounded-md border border-white/20 bg-white/5 text-white"
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" fill="none" className="h-5 w-5">
          <path
            d="M23.5 6.5H13.2a6.7 6.7 0 0 0 0 13.4h5.6a6.7 6.7 0 0 1 0 13.4H8.5"
            transform="translate(0 -3.9)"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="square"
          />
          <circle cx="24" cy="4.8" r="2.1" fill="#D46A43" />
        </svg>
      </span>
      {!compact && (
        <bdi dir="ltr" className="text-[17px] font-semibold tracking-[0.16em] text-white">
          SENTRIQ<span className="text-[#D46A43]">.</span>
        </bdi>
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
    <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1.5">
        {meta ? <div className="text-sm text-slate-500">{meta}</div> : null}
        <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-slate-900 sm:text-[30px] [text-wrap:balance]">
          {title}
        </h1>
        {subtitle ? (
          <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600">{subtitle}</p>
        ) : null}
      </div>
      {action || secondaryAction ? (
        <div className="flex flex-wrap items-center gap-3 shrink-0">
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
    active: "text-emerald-800 bg-emerald-50 border-emerald-200",
    published: "text-emerald-800 bg-emerald-50 border-emerald-200",
    approved: "text-emerald-800 bg-emerald-50 border-emerald-200",
    resolved: "text-emerald-800 bg-emerald-50 border-emerald-200",
    closed: "text-emerald-800 bg-emerald-50 border-emerald-200",
    accepted: "text-emerald-800 bg-emerald-50 border-emerald-200",
    in_progress: "text-blue-800 bg-blue-50 border-blue-200",
    submitted: "text-blue-800 bg-blue-50 border-blue-200",
    in_review: "text-blue-800 bg-blue-50 border-blue-200",
    action_assigned: "text-blue-800 bg-blue-50 border-blue-200",
    closure_requested: "text-amber-900 bg-amber-50 border-amber-200",
    pending: "text-amber-900 bg-amber-50 border-amber-200",
    open: "text-amber-900 bg-amber-50 border-amber-200",
    returned: "text-red-800 bg-red-50 border-red-200",
    suspended: "text-red-800 bg-red-50 border-red-200",
    revoked: "text-red-800 bg-red-50 border-red-200",
    expired: "text-red-800 bg-red-50 border-red-200",
    restricted: "text-slate-700 bg-slate-100 border-slate-200",
    not_subscribed: "text-slate-600 bg-slate-100 border-slate-200",
    draft: "text-slate-700 bg-slate-100 border-slate-200",
    retired: "text-slate-600 bg-slate-100 border-slate-200",
    inactive: "text-slate-600 bg-slate-100 border-slate-200",
  }

  const label = keyMap[status] ? t(lang, keyMap[status]) : status
  const tone = toneMap[status] ?? "text-slate-700 bg-slate-100 border-slate-200"

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className={`inline-flex items-center rounded border px-2 py-0.5 text-[13px] font-medium ${tone}`}>
        {label}
      </span>
      {overdue ? (
        <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-red-700">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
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
    critical: "text-red-800 font-semibold",
    high: "text-orange-800 font-semibold",
    medium: "text-amber-800 font-medium",
    low: "text-slate-600 font-medium",
  }
  return <span className={`text-[14px] whitespace-nowrap ${clsMap[priority]}`}>{t(lang, keyMap[priority])}</span>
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
    <div className="rounded-lg border border-slate-200 bg-white px-6 py-10 text-center">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-[15px] text-slate-600">{description}</p>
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
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
      <div className="flex items-start gap-3">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        <div className="space-y-1">
          <p className="text-[15px] font-semibold text-slate-900">{title}</p>
          <p className="text-[14px] text-slate-600">{detail}</p>
          <p className="text-[13px] text-slate-500">{t(lang, "serverAuthReminder")}</p>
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
      ? "border-amber-200 bg-amber-50/80 text-amber-950"
      : tone === "blue"
        ? "border-blue-200 bg-blue-50/70 text-slate-900"
        : "border-slate-200 bg-slate-50 text-slate-800"
  return (
    <div className={`rounded-lg border px-4 py-3.5 text-[14px] ${toneCls}`}>
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-0.5 leading-relaxed opacity-90">{body}</p>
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="modal-title" className="text-lg font-semibold text-slate-900">
              {title}
            </h2>
            {description ? <p className="mt-1 text-[14px] text-slate-600">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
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
      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#2554C7] px-4 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D44A6] whitespace-nowrap shrink-0"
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
      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-[14px] font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
    >
      {children}
    </Link>
  )
}

export const btnPrimary =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#2554C7] px-4 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D44A6] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"

export const btnSecondary =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-[14px] font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"

export const btnDanger =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-2 text-[14px] font-semibold text-red-800 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"

export const inputCls =
  "w-full min-h-[42px] rounded-md border border-slate-300 bg-white px-3.5 py-2 text-[15px] text-slate-900 placeholder:text-slate-400 focus:border-[#2554C7] focus:outline-none"

export const selectCls =
  "min-h-[42px] rounded-md border border-slate-300 bg-white px-3 py-2 text-[14px] text-slate-900 focus:border-[#2554C7] focus:outline-none"
