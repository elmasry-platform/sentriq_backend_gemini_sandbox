"use client"

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  Check,
  ChevronRight,
  Download,
  FileText,
  GitBranch,
  Lock,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { PriorityLevel } from "@/lib/types"
import { computeSlaChronograph, formatEliteTimestamp, formatEnumLabel } from "@/lib/elite-format"
import { PrototypeShell } from "@/components/shell"
import {
  DirectionalArrow,
  EmptyState,
  Modal,
  PriorityLabel,
  RestrictedNotice,
  SecondaryLinkButton,
  StatusLabel,
  btnPrimary,
  btnSecondary,
  inputCls,
  selectCls,
} from "@/components/ui"

const REFERENCE_ISO = "2026-12-17T09:41:00Z"

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "SQ"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function SlaChronographDial({
  dueDateIso,
  isClosed,
  lang,
}: {
  dueDateIso: string | null | undefined
  isClosed: boolean
  lang: "en" | "ar"
}) {
  const sla = computeSlaChronograph(dueDateIso ?? "2026-12-17", REFERENCE_ISO, 10)
  const effectiveSeverity = isClosed ? "healthy" : sla.severity
  const accentStroke =
    effectiveSeverity === "critical"
      ? "#D9461F"
      : effectiveSeverity === "warning"
        ? "#C47D15"
        : "#147A5E"

  const cx = 110
  const cy = 110
  const rOuter = 88
  const ticks = Array.from({ length: 60 }, (_, i) => i)
  const activeCount = isClosed ? 60 : Math.max(4, sla.filledTicks)
  const arcCircumference = 2 * Math.PI * rOuter
  const arcFilled = (activeCount / 60) * arcCircumference

  const dd = String(sla.days).padStart(2, "0")
  const hh = String(sla.hours).padStart(2, "0")
  const mm = String(sla.minutes).padStart(2, "0")

  const statusHeadline = isClosed
    ? lang === "ar"
      ? "تم الإغلاق والتحقق"
      : "VERIFIED CLOSED · SLA MET"
    : sla.overdue
      ? lang === "ar"
        ? "متأخر عن الموعد · SLA حرج"
        : "OVERDUE · CRITICAL SLA"
      : sla.days === 0
        ? lang === "ar"
          ? "مستحق اليوم · SLA حرج"
          : "DUE TODAY · CRITICAL SLA"
        : lang === "ar"
          ? "نافذة الاستجابة نشطة"
          : "ACTIVE RESPONSE WINDOW"

  return (
    <div className="border-b border-[#DDD7CA] bg-[#F5F2EB] px-5 pb-5 pt-5 text-[#14171D]">
      <p
        className={`text-center text-[11px] font-medium text-[#5B564D] ${
          lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.12em]"
        }`}
      >
        {lang === "ar" ? "مؤقت اتفاقية مستوى الخدمة" : "SLA RESPONSE CHRONOGRAPH"}
      </p>

      <div className="relative mx-auto mt-3 flex h-[196px] w-[196px] items-center justify-center">
        <svg viewBox="0 0 220 220" className="h-full w-full" role="img" aria-label="Chronograph SLA Timer">
          {/* Subtle architectural base dial ring */}
          <circle cx={cx} cy={cy} r={rOuter} fill="none" stroke="#DDD7CA" strokeWidth="2.2" />

          {/* 60 radial precision ticks */}
          {ticks.map((idx) => {
            const angle = (idx / 60) * Math.PI * 2 - Math.PI / 2
            const isMajor = idx % 5 === 0
            const r1 = isMajor ? 73 : 77
            const r2 = 82
            const x1 = (cx + Math.cos(angle) * r1).toFixed(2)
            const y1 = (cy + Math.sin(angle) * r1).toFixed(2)
            const x2 = (cx + Math.cos(angle) * r2).toFixed(2)
            const y2 = (cy + Math.sin(angle) * r2).toFixed(2)
            const isLit = idx < activeCount
            return (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isLit ? accentStroke : "#CFC9BB"}
                strokeWidth={isMajor ? 1.6 : 1}
                strokeOpacity={isLit ? (isMajor ? 0.95 : 0.72) : 0.75}
                strokeLinecap="round"
              />
            )
          })}

          {/* Crisp flat outer chronograph arc */}
          <circle
            cx={cx}
            cy={cy}
            r={rOuter}
            fill="none"
            stroke={accentStroke}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray={`${arcFilled} ${arcCircumference}`}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
        </svg>

        {/* Center digital readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {isClosed ? (
            <>
              <span className="text-[17px] font-semibold tracking-tight text-[#0F5D47]">
                {lang === "ar" ? "مغلق" : "CLOSED"}
              </span>
              <span className="mt-1 font-mono text-[11px] text-[#5B564D]">100% SLA</span>
            </>
          ) : (
            <>
              <bdi
                dir="ltr"
                className="font-mono text-[17px] font-medium leading-none tracking-[-0.03em] text-[#14171D] tabular-nums"
              >
                {sla.overdue ? "-" : ""}
                {dd}
                <span className="text-[11px] font-normal text-[#7A756A]">d</span>:{hh}
                <span className="text-[11px] font-normal text-[#7A756A]">h</span>:{mm}
                <span className="text-[11px] font-normal text-[#7A756A]">m</span>
              </bdi>
              <span
                className={`mt-1.5 text-[11px] text-[#5B564D] ${
                  lang === "ar" ? "font-sans" : "font-mono tabular-nums"
                }`}
              >
                {sla.overdue
                  ? lang === "ar"
                    ? "تجاوز المهلة"
                    : "BREACHED"
                  : "32s"}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="mt-2 text-center">
        <p
          className={`text-[11px] font-semibold ${
            lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.08em]"
          }`}
          style={{
            color:
              effectiveSeverity === "critical"
                ? "#B53717"
                : effectiveSeverity === "warning"
                  ? "#925B0D"
                  : "#0F5D47",
          }}
        >
          {statusHeadline}
        </p>
        <p className="mt-1 text-[11px] text-[#5B564D] tabular-nums">
          {lang === "ar" ? "الموعد المستهدف: " : "Target: "}
          <bdi dir="ltr" className="font-mono text-[#3D424D]">
            {formatEliteTimestamp(dueDateIso ?? "2026-12-17", lang)}
          </bdi>
        </p>
      </div>
    </div>
  )
}

function ForensicIndustrialViewport({
  imageUrl,
  fileName,
  siteCode,
  label,
  metaLine,
  lang,
}: {
  imageUrl?: string
  fileName: string
  siteCode: string
  label: string
  metaLine: string
  lang: "en" | "ar"
}) {
  return (
    <div className="relative overflow-hidden rounded-[6px] border border-[#DDD7CA] bg-[#111418]">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#121519]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={fileName}
            className="h-full w-full object-cover opacity-90"
          />
        ) : (
          /* High-craft dark industrial optical schematic of rotating machinery coupling & guard mount */
          <svg
            viewBox="0 0 800 450"
            className="h-full w-full object-cover"
            role="img"
            aria-label={label}
          >
            <defs>
              <linearGradient id="sqMetalBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1B2028" />
                <stop offset="55%" stopColor="#121519" />
                <stop offset="100%" stopColor="#0B0D10" />
              </linearGradient>
              <linearGradient id="sqSteelCylinder" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5D6673" />
                <stop offset="28%" stopColor="#949EAA" />
                <stop offset="55%" stopColor="#434B57" />
                <stop offset="100%" stopColor="#1C2027" />
              </linearGradient>
              <linearGradient id="sqMotorHousing" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4B5662" />
                <stop offset="45%" stopColor="#2F3742" />
                <stop offset="100%" stopColor="#171B21" />
              </linearGradient>
              <radialGradient id="sqLoupeBg" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#2E3540" />
                <stop offset="100%" stopColor="#12161C" />
              </radialGradient>
              <pattern id="sqOpticGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
              </pattern>
            </defs>

            <rect width="800" height="450" fill="url(#sqMetalBg)" />
            <rect width="800" height="450" fill="url(#sqOpticGrid)" />

            {/* Industrial support rails */}
            <polygon points="0,330 800,365 800,450 0,450" fill="#0D1014" />
            <line x1="0" y1="330" x2="800" y2="365" stroke="#2D3440" strokeWidth="2" />
            <rect x="40" y="90" width="720" height="10" fill="#1F252E" opacity="0.7" />
            <rect x="610" y="40" width="90" height="22" rx="2" fill="#8C6726" opacity="0.28" />

            {/* Gearbox / drive housing (left) */}
            <g transform="translate(80, 92)">
              <rect x="0" y="34" width="190" height="162" rx="8" fill="url(#sqMotorHousing)" stroke="#525D6B" strokeWidth="1.5" />
              {/* Cooling fins */}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect key={i} x={18 + i * 24} y="52" width="10" height="122" rx="2" fill="#1B2129" stroke="#3B4452" strokeWidth="0.8" />
              ))}
              {/* Flange plate */}
              <ellipse cx="194" cy="116" rx="24" ry="62" fill="#39424E" stroke="#687382" strokeWidth="1.5" />
              <ellipse cx="206" cy="116" rx="18" ry="44" fill="#2A313B" stroke="#5D6775" strokeWidth="1.2" />
            </g>

            {/* Exposed rotating drive shaft */}
            <rect x="285" y="182" width="380" height="52" fill="url(#sqSteelCylinder)" />

            {/* Exposed coupling flange (hazard focal point) */}
            <g transform="translate(362, 152)">
              <rect x="0" y="0" width="16" height="112" rx="3" fill="url(#sqSteelCylinder)" stroke="#7F8A99" strokeWidth="1.2" />
              <rect x="20" y="0" width="16" height="112" rx="3" fill="url(#sqSteelCylinder)" stroke="#7F8A99" strokeWidth="1.2" />
              {[18, 42, 70, 94].map((y) => (
                <g key={y}>
                  <rect x="-5" y={y - 4} width="46" height="8" rx="1.5" fill="#9CA6B3" stroke="#222730" strokeWidth="1" />
                </g>
              ))}
            </g>

            {/* Missing guard mounting brackets highlighted subtly in vermilion */}
            <rect x="296" y="294" width="180" height="16" rx="2" fill="#1E242C" stroke="#D9461F" strokeDasharray="5 3" strokeWidth="1.3" />
            <circle cx="314" cy="302" r="3" fill="#D9461F" />
            <circle cx="458" cy="302" r="3" fill="#D9461F" />

            {/* Precision optical crosshair & vernier ticks */}
            <g stroke="rgba(255,255,255,0.42)" strokeWidth="1">
              <line x1="380" y1="36" x2="380" y2="396" />
              <line x1="170" y1="208" x2="620" y2="208" />
              {Array.from({ length: 19 }, (_, idx) => {
                const x = 236 + idx * 16
                return <line key={`vx-${idx}`} x1={x} y1={idx % 3 === 0 ? 201 : 204} x2={x} y2={idx % 3 === 0 ? 215 : 212} />
              })}
              {Array.from({ length: 15 }, (_, idx) => {
                const y = 96 + idx * 16
                return <line key={`vy-${idx}`} x1={idx % 3 === 0 ? 373 : 376} y1={y} x2={idx % 3 === 0 ? 387 : 384} y2={y} />
              })}
              <circle cx="380" cy="208" r="30" fill="none" stroke="rgba(217,70,31,0.75)" strokeWidth="1.5" />
              <circle cx="380" cy="208" r="44" fill="none" stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />
            </g>

            {/* Magnified 2.8x optical detail loupe (right side) */}
            <g transform="translate(575, 204)">
              <circle cx="0" cy="0" r="98" fill="url(#sqLoupeBg)" stroke="rgba(255,255,255,0.75)" strokeWidth="1.6" />
              <clipPath id="sqLoupeClip">
                <circle cx="0" cy="0" r="95" />
              </clipPath>
              <g clipPath="url(#sqLoupeClip)">
                <rect x="-105" y="-34" width="210" height="68" fill="url(#sqSteelCylinder)" />
                <ellipse cx="-14" cy="0" rx="22" ry="74" fill="#6F7A88" stroke="#B6C0CC" strokeWidth="2" />
                <ellipse cx="14" cy="0" rx="22" ry="74" fill="#515B67" stroke="#A6B0BD" strokeWidth="2" />
                {[-48, -18, 18, 48].map((by) => (
                  <g key={by}>
                    <rect x="-26" y={by - 7} width="52" height="14" rx="3" fill="#C7D0DB" stroke="#1E232B" strokeWidth="1.5" />
                    <circle cx="24" cy={by} r="5" fill="#7D8794" stroke="#1E232B" strokeWidth="1" />
                  </g>
                ))}
              </g>
              {/* Loupe telemetry leader */}
              <path d="M 48 -84 L 74 -116 L 112 -116" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
              <rect x="116" y="-128" width="42" height="2.5" fill="rgba(255,255,255,0.65)" />
              <rect x="116" y="-122" width="28" height="2.5" fill="rgba(255,255,255,0.4)" />
              <rect x="116" y="-116" width="36" height="2.5" fill="#D9461F" />
            </g>

            {/* Connector from crosshair to loupe */}
            <line x1="410" y1="208" x2="477" y2="204" stroke="rgba(255,255,255,0.5)" strokeDasharray="3 3" strokeWidth="1" />
          </svg>
        )}

        {/* Corner framing brackets */}
        <span className="pointer-events-none absolute start-3 top-3 h-4 w-4 border-s border-t border-white/40" />
        <span className="pointer-events-none absolute end-3 top-3 h-4 w-4 border-e border-t border-white/40" />

        {/* Bottom optical telemetry overlay */}
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 bg-[#0E1014]/88 px-4 py-2.5">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#FAF8F4]">
              <span className="text-[#F0643F]">{siteCode || "ZONE A"}</span>
              <span className="mx-1.5 text-white/40">·</span>
              <bdi dir="ltr">{fileName}</bdi>
            </p>
            <p
              className={`mt-0.5 text-[11px] text-[#B6BAC2] ${
                lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.06em]"
              }`}
            >
              {lang === "ar" ? "تكبير 2.8× · فحص تفصيلي" : `MAG: 2.8X // DETAIL VIEW // ${label.slice(0, 34).toUpperCase()}`}
            </p>
          </div>
          <p className="font-mono text-[11px] text-[#B6BAC2] tabular-nums">
            <bdi dir="ltr">{metaLine}</bdi>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function FindingDetailPage() {
  const params = useParams<{ findingId: string }>()
  const router = useRouter()
  const {
    lang,
    findings,
    sites,
    inspections,
    companyForms,
    actions,
    people,
    capabilities,
    createCorrectiveAction,
  } = usePrototype()

  const finding = findings.find((f) => f.id === params.findingId)

  const defaultAssignee =
    people.find((p) => p.email.includes("omar"))?.id ?? people[0]?.id ?? ""

  const [registrySearch, setRegistrySearch] = useState("")
  const [selectedEvidenceIdx, setSelectedEvidenceIdx] = useState(0)
  const [shareCopied, setShareCopied] = useState(false)
  const [attachNotice, setAttachNotice] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [titleEn, setTitleEn] = useState(finding ? `Resolve: ${finding.title.en}` : "")
  const [titleAr, setTitleAr] = useState(finding ? `معالجة: ${finding.title.ar}` : "")
  const [descriptionEn, setDescriptionEn] = useState(
    finding ? `Address safety observation raised during inspection: ${finding.description.en}` : ""
  )
  const [assigneeId, setAssigneeId] = useState(defaultAssignee)
  const [priority, setPriority] = useState<PriorityLevel>(finding?.priority ?? "high")
  const [responseDueDate, setResponseDueDate] = useState("2026-12-16")
  const [planDueDate, setPlanDueDate] = useState("2026-12-18")
  const [closureDueDate, setClosureDueDate] = useState("2026-12-22")

  const filteredRegistry = useMemo(() => {
    const q = registrySearch.trim().toLowerCase()
    if (!q) return findings
    return findings.filter((item) => {
      const siteMatch = sites.find((s) => s.id === item.siteId)
      return (
        item.referenceCode.toLowerCase().includes(q) ||
        item.title.en.toLowerCase().includes(q) ||
        item.title.ar.toLowerCase().includes(q) ||
        (siteMatch ? siteMatch.name.en.toLowerCase().includes(q) : false)
      )
    })
  }, [findings, registrySearch, sites])

  const criticalCount = findings.filter((f) => f.priority === "critical").length

  if (!finding) {
    return (
      <PrototypeShell space="hse" breadcrumbs={[{ label: t(lang, "navFindings"), href: "/preview/hse/findings" }]}>
        <EmptyState
          title={lang === "ar" ? "الملاحظة غير موجودة" : "Finding not found"}
          description={
            lang === "ar"
              ? "قد تكون هذه الملاحظة تابعة لشركة أخرى أو تمت إعادة ضبط البيانات التجريبية."
              : "This finding may belong to another tenant or sample data was reset."
          }
          action={<SecondaryLinkButton href="/preview/hse/findings">{t(lang, "navFindings")}</SecondaryLinkButton>}
        />
      </PrototypeShell>
    )
  }

  const site = sites.find((s) => s.id === finding.siteId)
  const inspection = inspections.find((i) => i.id === finding.inspectionId)
  const template = inspection ? companyForms.find((tpl) => tpl.id === inspection.templateId) : undefined
  const linkedAction = actions.find((a) => a.id === finding.linkedActionId)
  const linkedAssignee = linkedAction ? people.find((p) => p.id === linkedAction.assigneePersonId) : null
  const reviewerPerson = people.find(
    (p) => p.id !== linkedAssignee?.id && (p.membershipRole === "company_superadmin" || p.membershipRole === "company_admin")
  ) ?? people.find((p) => p.id !== linkedAssignee?.id)

  const activeEvidence = finding.evidence[selectedEvidenceIdx] ?? finding.evidence[0] ?? null
  const isCritical = finding.priority === "critical"
  const isResolved = finding.status === "resolved" || linkedAction?.status === "closed"
  const severityTonePill = isCritical
    ? "bg-[#FCEAE4] text-[#B83211] border-[#F4C2B3]"
    : finding.priority === "high"
      ? "bg-[#FBF1DF] text-[#9A5E08] border-[#EAD2A5]"
      : "bg-[#ECE8DF] text-[#3B424D] border-[#DDD7CA]"

  const openCreateModal = () => {
    setTitleEn(`Resolve: ${finding.title.en}`)
    setTitleAr(`معالجة: ${finding.title.ar}`)
    setDescriptionEn(`Corrective work required for: ${finding.description.en}`)
    setAssigneeId(defaultAssignee)
    setPriority(finding.priority)
    setModalOpen(true)
  }

  const handleCreateAction = (e: React.FormEvent) => {
    e.preventDefault()
    if (!titleEn.trim() || !assigneeId) return
    const created = createCorrectiveAction({
      findingId: finding.id,
      titleEn,
      titleAr,
      descriptionEn,
      descriptionAr: descriptionEn,
      assigneePersonId: assigneeId,
      priority,
      responseDueDate,
      planDueDate,
      closureDueDate,
    })
    setModalOpen(false)
    if (created) {
      router.push(`/preview/hse/actions/${created.id}`)
    }
  }

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {})
    }
    setShareCopied(true)
    setTimeout(() => setShareCopied(false), 2200)
  }

  const auditEntries = [
    {
      id: "recorded",
      label: lang === "ar" ? "التسجيل:" : "Recorded:",
      timestamp: formatEliteTimestamp(finding.raisedAt, lang),
      actor: pick(finding.raisedBy, lang),
      detail: lang === "ar" ? "مفتش سلامة ميداني — توقيع SHA-256 موثق" : "Field HSE Inspector — SHA-256 Verified",
    },
    {
      id: "triaged",
      label: lang === "ar" ? "الفرز:" : "Triaged:",
      timestamp: formatEliteTimestamp(inspection?.submittedAt ?? finding.raisedAt, lang),
      actor: reviewerPerson ? pick(reviewerPerson.displayName, lang) : "HSE Governance",
      detail: `${lang === "ar" ? "تصنيف" : "Verified"} ${formatEnumLabel(finding.priority, lang)}`,
    },
    ...(linkedAction
      ? [
          {
            id: "action",
            label: lang === "ar" ? "الإجراء:" : "Assigned:",
            timestamp: formatEliteTimestamp(linkedAction.createdAt, lang),
            actor: linkedAssignee ? pick(linkedAssignee.displayName, lang) : "—",
            detail: `${linkedAction.referenceCode} · ${formatEnumLabel(linkedAction.status, lang)}`,
          },
        ]
      : []),
  ]

  const topBarActions = (
    <div className="flex items-center gap-2">
      {linkedAction ? (
        <Link
          href={`/preview/hse/actions/${linkedAction.id}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-[5px] bg-[#14171D] px-3 text-[12px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#232832]"
        >
          <span>{t(lang, "openActionDetail")}</span>
          <DirectionalArrow lang={lang} className="h-3.5 w-3.5" />
        </Link>
      ) : capabilities.canCreateAction ? (
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-8 items-center gap-1.5 rounded-[5px] bg-[#14171D] px-3 text-[12px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#232832]"
        >
          <Plus className="h-3.5 w-3.5 text-[#D9461F]" aria-hidden="true" />
          <span>{t(lang, "createCorrectiveAction")}</span>
        </button>
      ) : null}
      <button
        type="button"
        onClick={() => typeof window !== "undefined" && window.print()}
        className="hidden h-8 items-center gap-1.5 rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-2.5 text-[12px] font-medium text-[#14171D] transition-colors hover:bg-[#ECE8DF] sm:inline-flex"
      >
        <Download className="h-3.5 w-3.5 text-[#5B564D]" aria-hidden="true" />
        <span>{lang === "ar" ? "تصدير الملف (PDF)" : "Export Dossier (PDF)"}</span>
      </button>
      <button
        type="button"
        onClick={handleShare}
        className="hidden h-8 items-center gap-1.5 rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] px-2.5 text-[12px] font-medium text-[#14171D] transition-colors hover:bg-[#ECE8DF] md:inline-flex"
      >
        {shareCopied ? <Check className="h-3.5 w-3.5 text-[#0F5D47]" aria-hidden="true" /> : <Share2 className="h-3.5 w-3.5 text-[#5B564D]" aria-hidden="true" />}
        <span>{shareCopied ? (lang === "ar" ? "تم النسخ" : "Copied") : lang === "ar" ? "مشاركة" : "Share"}</span>
      </button>
    </div>
  )

  return (
    <PrototypeShell
      space="hse"
      fullBleed
      topBarRight={topBarActions}
      breadcrumbs={[
        { label: t(lang, "navFindings"), href: "/preview/hse/findings" },
        { label: finding.referenceCode },
      ]}
    >
      <div className="flex min-h-[calc(100vh-52px)] flex-col bg-[#F2EFE8] xl:flex-row">
        {/* Left Warm-Stone Searchable Findings Registry */}
        <aside className="w-full shrink-0 border-b border-[#DDD7CA] bg-[#F5F2EB] xl:w-[252px] xl:border-b-0 xl:border-e">
          <div className="flex items-center justify-between border-b border-[#DDD7CA] px-4 py-3">
            <span
              className={`text-[11px] font-medium text-[#5B564D] ${
                lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.08em]"
              }`}
            >
              {lang === "ar" ? "سجل الملاحظات" : "FINDINGS REGISTRY"}
            </span>
            <span className="rounded-[4px] border border-[#DDD7CA] bg-[#FAF8F4] px-2 py-0.5 text-[11px] font-medium text-[#5B564D] tabular-nums">
              {lang === "ar" ? `حرج (${criticalCount})` : `CRITICAL (${criticalCount})`}
            </span>
          </div>

          <div className="p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A756A]" aria-hidden="true" />
              <input
                type="search"
                value={registrySearch}
                onChange={(e) => setRegistrySearch(e.target.value)}
                placeholder={lang === "ar" ? "بحث في الملاحظات..." : "Search findings..."}
                className="h-8 w-full rounded-[5px] border border-[#C9C1B2] bg-[#FAF8F4] pe-2.5 ps-8 text-[12px] text-[#14171D] placeholder:text-[#7A756A] focus:border-[#14171D] focus:outline-none"
              />
            </div>

            <ul className="mt-3 list-none space-y-1 p-0 m-0">
              {filteredRegistry.map((item) => {
                const isSelected = item.id === finding.id
                const itemSite = sites.find((s) => s.id === item.siteId)
                return (
                  <li key={item.id}>
                    <Link
                      href={`/preview/hse/findings/${item.id}`}
                      className={`relative block rounded-[5px] px-3 py-2.5 transition-colors ${
                        isSelected
                          ? "border border-[#DDD7CA] bg-[#FAF8F4]"
                          : "border border-transparent hover:bg-[#ECE8DF]"
                      }`}
                    >
                      {isSelected ? (
                        <span className="absolute inset-y-2 start-0 w-[2px] bg-[#D9461F]" aria-hidden="true" />
                      ) : null}
                      <div className="flex items-center justify-between gap-2">
                        <bdi dir="ltr" className="font-mono text-[11px] font-medium text-[#5B564D]">
                          {item.referenceCode}
                        </bdi>
                        {item.priority === "critical" ? (
                          <span className="h-2 w-2 rounded-full bg-[#D9461F]" aria-hidden="true" />
                        ) : item.priority === "high" ? (
                          <span className="h-2 w-2 rounded-full bg-[#C47D15]" aria-hidden="true" />
                        ) : null}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[13px] font-medium leading-snug text-[#14171D]">
                        {pick(item.title, lang)}
                      </p>
                      <p className="mt-1 truncate text-[11px] text-[#7A756A]">
                        {itemSite ? pick(itemSite.name, lang) : item.siteId}
                      </p>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>

        {/* Main Forensic Dossier + Right Chronograph Rail */}
        <div className="flex-1 p-5 lg:p-6">
          {/* Sub-header context strip */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <Link href="/preview/hse/findings" className="font-medium text-[#5B564D] hover:text-[#14171D]">
                {t(lang, "navFindings")}
              </Link>
              <span className="text-[#9E988C]">/</span>
              <bdi dir="ltr" className="font-mono font-medium text-[#14171D]">
                {finding.referenceCode}
              </bdi>
              <span
                className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-[11px] font-medium ${
                  lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.05em]"
                } ${severityTonePill}`}
              >
                {isCritical
                  ? lang === "ar"
                    ? "عدم مطابقة حرج"
                    : "CRITICAL NON-CONFORMANCE"
                  : `${formatEnumLabel(finding.priority, lang)} ${lang === "ar" ? "ملاحظة" : "NON-CONFORMANCE"}`}
              </span>
              <StatusLabel status={finding.status} lang={lang} />
            </div>

            <div className="flex items-center gap-2 xl:hidden">
              <SecondaryLinkButton href="/preview/hse/findings">{t(lang, "back")}</SecondaryLinkButton>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Center Column: 01 Evidence Viewport + 02 Traceability Chain + 03 Immutable Audit Ledger */}
            <div className="space-y-5 lg:col-span-8">
              {/* 01 // Primary Observation & Optical Evidence Viewport */}
              <section className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-5">
                <p
                  className={`text-[11px] font-medium ${
                    lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.08em]"
                  }`}
                  style={{ color: isCritical ? "#B53717" : "#925B0D" }}
                >
                  <bdi dir="ltr" className="font-mono">{finding.referenceCode}</bdi> ·{" "}
                  {isCritical
                    ? lang === "ar"
                      ? "عدم مطابقة حرج"
                      : "CRITICAL NON-CONFORMANCE"
                    : formatEnumLabel(finding.priority, lang)}
                </p>

                <h1 className="mt-1.5 text-[22px] font-semibold leading-tight tracking-[-0.015em] text-[#14171D]">
                  {pick(finding.title, lang)}
                </h1>

                <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#5A616C]">
                  <span className="font-medium text-[#121519]">{site ? pick(site.name, lang) : "—"}</span>
                  <span>·</span>
                  <bdi dir="ltr">{formatEliteTimestamp(finding.raisedAt, lang)}</bdi>
                  <span>·</span>
                  <span>
                    {lang === "ar" ? "رُصد بواسطة " : "Filed by "}
                    {pick(finding.raisedBy, lang)}
                  </span>
                  <span>·</span>
                  <PriorityLabel priority={finding.priority} lang={lang} />
                </p>

                <p className="mt-3 text-[14px] leading-relaxed text-[#333A45]">
                  {pick(finding.description, lang)}
                </p>

                {/* Forensic Evidence Viewport */}
                <div className="mt-4">
                  <ForensicIndustrialViewport
                    imageUrl={activeEvidence?.dataUrl}
                    fileName={activeEvidence?.fileName ?? `${finding.referenceCode}_EVIDENCE.RAW`}
                    siteCode={site?.code ?? "ZONE A"}
                    label={pick(finding.title, lang)}
                    metaLine={
                      activeEvidence
                        ? `${activeEvidence.sizeLabel} · ${formatEliteTimestamp(activeEvidence.uploadedAt, lang)}`
                        : "3840×2560 RAW · ISO 400 · 1/250s"
                    }
                    lang={lang}
                  />
                </div>

                {/* Thumbnail Strip + Attach Evidence Slot */}
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  {(finding.evidence.length > 0
                    ? finding.evidence
                    : [
                        {
                          id: "synthetic-primary",
                          fileName: `${finding.referenceCode}_01.RAW`,
                          sizeLabel: "4.2 MB",
                          uploadedAt: finding.raisedAt,
                          dataUrl: undefined,
                        },
                      ]
                  ).map((ev, idx) => {
                    const selected = idx === selectedEvidenceIdx
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedEvidenceIdx(idx)}
                        className={`group relative h-[62px] w-[108px] overflow-hidden rounded-[6px] border text-start transition-all ${
                          selected
                            ? "border-[#121519] ring-1 ring-[#121519]"
                            : "border-[#DDD7CA] opacity-80 hover:opacity-100"
                        }`}
                      >
                        {ev.dataUrl ? (
                          <img src={ev.dataUrl} alt={ev.fileName} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#181C22]">
                            <div className="h-6 w-12 rounded-sm border border-white/20 bg-gradient-to-r from-[#2D3540] via-[#4C5663] to-[#232933]" />
                          </div>
                        )}
                        <span className="absolute inset-x-0 bottom-0 truncate bg-black/75 px-1.5 py-0.5 font-mono text-[9px] text-white">
                          <bdi dir="ltr">{ev.fileName}</bdi>
                        </span>
                      </button>
                    )
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setAttachNotice(true)
                      setTimeout(() => setAttachNotice(false), 3000)
                    }}
                    className="flex h-[62px] w-[112px] flex-col items-center justify-center gap-1 rounded-[6px] border border-dashed border-[#C9C1B2] bg-[#F5F2EB] text-[11px] font-medium text-[#5A616C] transition-colors hover:border-[#121519] hover:text-[#121519]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === "ar" ? "إرفاق دليل" : "Attach Evidence"}</span>
                  </button>
                </div>

                {attachNotice ? (
                  <p className="mt-2 font-mono text-[11px] text-[#147A5E]">
                    {lang === "ar"
                      ? "تُرفع المرفقات الميدانية الجديدة من صفحة الإجراء التصحيحي أو التفتيش المصدر."
                      : "Additional field attachments are cryptographically hashed via the linked Corrective Action or Source Inspection."}
                  </p>
                ) : null}
              </section>

              {/* 02 // Traceability Chain */}
              <section className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4 text-[#5B564D]" aria-hidden="true" />
                    <h2 className="text-[14px] font-semibold text-[#14171D]">
                      <bdi dir="ltr" className="font-mono text-[12px] font-normal text-[#7A756A]">02 //</bdi>{" "}
                      {lang === "ar" ? "سلسلة التتبع المصدرية" : "Traceability Chain"}
                    </h2>
                  </div>
                  <span
                    className={`rounded-[4px] border border-[#DDD7CA] bg-[#ECE8DF] px-2 py-0.5 text-[11px] font-medium text-[#3D424D] ${
                      lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.06em]"
                    }`}
                  >
                    {lang === "ar" ? "إخفاق امتثال" : "FAILED COMPLIANCE"}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
                  {/* Node 1: Inspection */}
                  <div className="flex items-center justify-between rounded-[5px] border border-[#E7E2D7] bg-[#F5F2EB] px-3 py-2.5">
                    <div className="min-w-0">
                      {inspection ? (
                        <Link
                          href={`/preview/hse/inspections/${inspection.id}`}
                          className="inline-flex items-center gap-1 font-mono text-[12px] font-medium text-[#14171D] hover:text-[#D9461F]"
                        >
                          <bdi dir="ltr">{inspection.referenceCode}</bdi>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </Link>
                      ) : (
                        <span className="font-mono text-[12px] font-medium text-[#14171D]">—</span>
                      )}
                      <p className="mt-0.5 text-[11px] text-[#5B564D]">{lang === "ar" ? "التفتيش" : "Inspection"}</p>
                    </div>
                    <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-[#9E988C] sm:block rtl:rotate-180" aria-hidden="true" />
                  </div>

                  {/* Node 2: Form Template */}
                  <div className="flex items-center justify-between rounded-[5px] border border-[#E7E2D7] bg-[#F5F2EB] px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[12px] font-medium text-[#14171D]">
                        <bdi dir="ltr">
                          {template ? `${template.id.toUpperCase().slice(0, 7)} Rev ${template.version}` : "FRM-014 Rev 4"}
                        </bdi>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5B564D]">{lang === "ar" ? "النموذج" : "Checklist"}</p>
                    </div>
                    <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-[#9E988C] sm:block rtl:rotate-180" aria-hidden="true" />
                  </div>

                  {/* Node 3: Site / Section */}
                  <div className="flex items-center justify-between rounded-[5px] border border-[#E7E2D7] bg-[#F5F2EB] px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[12px] font-medium text-[#14171D]">
                        <bdi dir="ltr">{site?.code ?? "SEC-02"}</bdi>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5B564D]">{lang === "ar" ? "الموقع / القسم" : "Site / Section"}</p>
                    </div>
                    <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-[#9E988C] sm:block rtl:rotate-180" aria-hidden="true" />
                  </div>

                  {/* Node 4: Failure Node */}
                  <div className="rounded-[5px] border border-[#F2C3B5] bg-[#FCEAE4]/70 px-3 py-2.5">
                    <p className="truncate text-[12px] font-semibold text-[#B53717]">
                      {pick(finding.recordedAnswer, lang)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8F3722]">{lang === "ar" ? "نقطة الإخفاق" : "Failure Node"}</p>
                  </div>
                </div>

                {/* Source question detail box */}
                <div className="mt-3.5 rounded-[5px] border border-[#E7E2D7] bg-[#F5F2EB] px-3.5 py-2.5 text-[13px]">
                  <span
                    className={`text-[11px] font-medium text-[#5B564D] ${
                      lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.05em]"
                    }`}
                  >
                    {lang === "ar" ? "سؤال التفتيش المصدري: " : "Triggering Question: "}
                  </span>
                  <span className="font-medium text-[#14171D]">{pick(finding.questionLabel, lang)}</span>
                </div>
              </section>

              {/* 03 // Immutable Audit Ledger */}
              <section className="rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E2D7] pb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#5B564D]" aria-hidden="true" />
                    <h2 className="text-[14px] font-semibold text-[#14171D]">
                      <bdi dir="ltr" className="font-mono text-[12px] font-normal text-[#7A756A]">03 //</bdi>{" "}
                      {lang === "ar" ? "سجل التدقيق غير القابل للتعديل" : "Immutable Audit Ledger"}
                    </h2>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-[4px] border border-[#B6E0D1] bg-[#E4F4EE] px-2 py-0.5 text-[11px] font-medium text-[#0F5D47] ${
                      lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.06em]"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#147A5E]" />
                    {lang === "ar" ? "سجل موثق" : "IMMUTABLE LEDGER · VERIFIED"}
                  </span>
                </div>

                <ol className="mt-3 list-none space-y-2.5 p-0 m-0">
                  {auditEntries.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex flex-col gap-1 border-b border-[#ECE8DF] pb-2.5 last:border-b-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-3"
                    >
                      <span className="w-[84px] shrink-0 text-[12px] font-medium text-[#5B564D]">{entry.label}</span>
                      <p className="text-[12.5px] text-[#14171D]">
                        <bdi dir="ltr" className="font-mono text-[12px] font-medium text-[#3D424D]">
                          {entry.timestamp}
                        </bdi>
                        <span className="mx-1.5 text-[#9E988C]">—</span>
                        <span className="font-medium text-[#14171D]">{entry.actor}</span>
                        <span className="mx-1.5 text-[#9E988C]">·</span>
                        <span className="text-[#5B564D]">{entry.detail}</span>
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            {/* Right Rail: Unified Chronograph SLA + Ownership + Linked Action + Dual-Signature 4-Eye Lock */}
            <aside className="lg:col-span-4">
              <div className="overflow-hidden rounded-[6px] border border-[#DDD7CA] bg-[#FAF8F4]">
                {/* Warm Stone Chronograph SLA Panel */}
                <SlaChronographDial
                  dueDateIso={linkedAction?.closureDueDate ?? "2026-12-17"}
                  isClosed={isResolved}
                  lang={lang}
                />

                {/* Ownership */}
                <div className="p-5">
                  <h3 className="text-[13px] font-semibold text-[#14171D]">
                    {lang === "ar" ? "المسؤولية" : "Ownership"}
                  </h3>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border border-[#DDD7CA] bg-[#14171D] font-mono text-[11px] font-medium text-[#FAF8F4]">
                        {initialsOf(pick(finding.raisedBy, lang))}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-[#14171D]">
                          {pick(finding.raisedBy, lang)}
                        </p>
                        <p className="truncate text-[12px] text-[#5B564D]">
                          {site ? pick(site.name, lang) : lang === "ar" ? "عمليات السلامة" : "HSE Operations"}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-[4px] border border-[#DDD7CA] bg-[#F5F2EB] px-2 py-0.5 text-[11px] font-medium text-[#3D424D]">
                      {lang === "ar" ? "مُعيّن" : "Owner Assigned"}
                    </span>
                  </div>
                </div>

                {/* Linked Action */}
                <div className="border-t border-[#E7E2D7] p-5">
                  <h3 className="text-[13px] font-semibold text-[#14171D]">{t(lang, "linkedAction")}</h3>
                  {linkedAction ? (
                    <Link
                      href={`/preview/hse/actions/${linkedAction.id}`}
                      className="mt-2.5 block rounded-[5px] border border-[#DDD7CA] bg-[#F5F2EB] p-3.5 transition-colors hover:border-[#14171D]"
                    >
                      <p className="text-[13px] font-medium leading-snug text-[#14171D]">
                        <bdi dir="ltr" className="font-mono text-[#B53717]">
                          {linkedAction.referenceCode}:
                        </bdi>{" "}
                        {pick(linkedAction.title, lang)}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-[4px] border border-[#DDD7CA] bg-[#FAF8F4] px-2 py-0.5 text-[11px] font-medium text-[#3D424D]">
                          {formatEnumLabel(linkedAction.status, lang)} · {formatEnumLabel(linkedAction.priority, lang)}
                        </span>
                      </div>
                    </Link>
                  ) : (
                    <div className="mt-2.5 space-y-3">
                      <p className="text-[13px] leading-relaxed text-[#5B564D]">{t(lang, "noActionYet")}</p>
                      {capabilities.canCreateAction ? (
                        <button
                          type="button"
                          onClick={openCreateModal}
                          className={`${btnPrimary} w-full`}
                        >
                          <Plus className="h-4 w-4 text-[#D9461F]" aria-hidden="true" />
                          {t(lang, "createCorrectiveAction")}
                        </button>
                      ) : (
                        <RestrictedNotice
                          lang={lang}
                          title={t(lang, "restrictedAction")}
                          detail={
                            lang === "ar"
                              ? "يتطلب إنشاء إجراء تصحيحي صلاحية مدير أو مسؤول سلامة."
                              : "Creating Corrective Actions requires Company Admin, Superadmin, or HSE Reviewer role."
                          }
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Dual-Signature 4-Eye Governance Lock */}
                <div className="border-t border-[#E7E2D7] p-5">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#0F5D47]" aria-hidden="true" />
                    <h3
                      className={`text-[11px] font-semibold text-[#14171D] ${
                        lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.08em]"
                      }`}
                    >
                      {lang === "ar" ? "قفل الحوكمة المزدوج (4 عيون)" : "DUAL-SIGNATURE GOVERNANCE LOCK"}
                    </h3>
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#5B564D]">
                    {lang === "ar"
                      ? "المُنفّذ ≠ مراجع الإغلاق · فصل الصلاحيات مفعل ومُتحقق منه."
                      : "Assignee ≠ Closure Reviewer · Verified Separation of Duties"}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <div className="rounded-[5px] border border-[#DDD7CA] bg-[#F5F2EB] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-[#5B564D]">
                          {lang === "ar" ? "المُنفّذ:" : "Assignee:"}{" "}
                          <strong className="font-semibold text-[#14171D]">
                            {linkedAssignee ? pick(linkedAssignee.displayName, lang).split(" ")[0] : "—"}
                          </strong>
                        </span>
                        <Check className="h-3.5 w-3.5 text-[#0F5D47]" aria-hidden="true" />
                      </div>
                      <p className="mt-2 truncate text-[13px] font-medium text-[#14171D]">
                        {linkedAssignee ? pick(linkedAssignee.displayName, lang) : pick(finding.raisedBy, lang)}
                      </p>
                      <p className="mt-1.5 text-[11px] text-[#5B564D]">
                        {lang === "ar" ? "مُوثّق " : "Verified "}
                        <bdi dir="ltr" className="font-mono">{formatEliteTimestamp(finding.raisedAt, lang)}</bdi>
                      </p>
                    </div>

                    <div className="rounded-[5px] border border-[#DDD7CA] bg-[#F5F2EB] p-3">
                      <div className="flex items-center justify-between">
                        <span className="truncate text-[11px] font-medium text-[#5B564D]">
                          {lang === "ar" ? "المراجع:" : "Reviewer:"}{" "}
                          <strong className="font-semibold text-[#14171D]">
                            {reviewerPerson ? pick(reviewerPerson.displayName, lang).split(" ")[0] : "HSE"}
                          </strong>
                        </span>
                        <Lock className="h-3 w-3 text-[#7A756A]" aria-hidden="true" />
                      </div>
                      <div
                        className={`mt-2 inline-flex items-center gap-1 rounded-[4px] border border-[#DDD7CA] bg-[#FAF8F4] px-2 py-0.5 text-[10.5px] font-medium text-[#3D424D] ${
                          lang === "ar" ? "font-sans" : "font-mono uppercase tracking-[0.04em]"
                        }`}
                      >
                        <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>
                          {isResolved
                            ? lang === "ar"
                              ? "مُعتمد"
                              : "APPROVED"
                            : lang === "ar"
                              ? "قيد المراجعة"
                              : "PENDING REVIEW"}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] text-[#5B564D]">
                        {lang === "ar" ? "مبدأ العينين المزدوجتين" : "4-Eye Principle Enforced"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Create Corrective Action Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t(lang, "createCorrectiveAction")}
        description={
          lang === "ar"
            ? `مرتبط مباشرة بالملاحظة ${finding.referenceCode} في الموقع ${site ? pick(site.name, lang) : ""}.`
            : `Directly linked to ${finding.referenceCode} at ${site ? pick(site.name, lang) : ""}.`
        }
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              {t(lang, "cancel")}
            </button>
            <button type="submit" form="create-action-form" className={btnPrimary}>
              {t(lang, "createCorrectiveAction")}
            </button>
          </>
        }
      >
        <form id="create-action-form" onSubmit={handleCreateAction} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-[#121519]">
              {lang === "ar" ? "عنوان الإجراء (إنجليزي)" : "Action Title (English)"}
            </label>
            <input required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-[#121519]">
              {lang === "ar" ? "عنوان الإجراء (عربي)" : "Action Title (Arabic)"}
            </label>
            <input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className={inputCls} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-[#121519]">
                {t(lang, "filterByAssignee")}
              </label>
              <select required value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className={`${selectCls} w-full`}>
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {pick(person.displayName, lang)} — {pick(person.jobTitle, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-[#121519]">
                {t(lang, "filterByPriority")}
              </label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as PriorityLevel)} className={`${selectCls} w-full`}>
                <option value="critical">{t(lang, "priorityCritical")}</option>
                <option value="high">{t(lang, "priorityHigh")}</option>
                <option value="medium">{t(lang, "priorityMedium")}</option>
                <option value="low">{t(lang, "priorityLow")}</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-[#121519]">
              {lang === "ar" ? "نطاق العمل التصحيحي" : "Corrective Work Scope"}
            </label>
            <textarea rows={3} required value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} className={inputCls} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#5A616C]">{t(lang, "responseDue")}</label>
              <input type="date" required value={responseDueDate} onChange={(e) => setResponseDueDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#5A616C]">{t(lang, "planDue")}</label>
              <input type="date" required value={planDueDate} onChange={(e) => setPlanDueDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#5A616C]">{t(lang, "closureDue")}</label>
              <input type="date" required value={closureDueDate} onChange={(e) => setClosureDueDate(e.target.value)} className={inputCls} />
            </div>
          </div>
        </form>
      </Modal>
    </PrototypeShell>
  )
}
