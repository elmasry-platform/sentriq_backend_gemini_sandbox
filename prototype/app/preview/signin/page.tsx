"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, Mail } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { PersonaId } from "@/lib/types"
import { DirectionalArrow } from "@/components/ui"

function SignInBrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 2.2L28.2 9.2V22.8L16 29.8L3.8 22.8V9.2L16 2.2Z"
        fill="#14171D"
      />
      <path
        d="M21.2 11.2H13.4C11.9 11.2 10.8 12.2 10.8 13.5C10.8 14.9 11.9 15.8 13.4 15.8H18.6C20.1 15.8 21.2 16.8 21.2 18.2C21.2 19.6 20.1 20.8 18.6 20.8H10.8"
        stroke="#FAF8F4"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
    </svg>
  )
}

export default function SignInPreviewPage() {
  const router = useRouter()
  const { lang, setLang, personas, persona, setPersonaId } = usePrototype()
  const [selectedId, setSelectedId] = useState<PersonaId>(persona.id)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("••••••••••••")
  const [expiredPreview, setExpiredPreview] = useState(false)
  const [infoNotice, setInfoNotice] = useState<string | null>(null)

  const selectedPersona = personas.find((p) => p.id === selectedId) ?? personas[2]
  const isAr = lang === "ar"

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault()
    setPersonaId(selectedId)
    router.push(selectedPersona.defaultRoute)
  }

  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-[#F6F3EC] text-[#14171D] lg:grid-cols-2">
      {/* Editorial Warm Ivory Sign-In Column */}
      <main className="flex min-h-screen flex-col justify-between px-6 py-6 sm:px-10 lg:px-12 lg:py-8">
        {/* Top Bar: Brand Mark + Language Toggle */}
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <SignInBrandMark size={26} />
            <bdi dir="ltr" className="text-[18px] font-semibold tracking-[0.04em] text-[#14171D]">
              SENTRIQ
            </bdi>
          </div>

          <button
            type="button"
            onClick={() => setLang(isAr ? "en" : "ar")}
            aria-label={t(lang, "langSwitchAria")}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D4CEC2] bg-[#FAF8F4] px-4 text-[12px] font-medium text-[#14171D] transition-colors hover:bg-[#ECE8DF]"
          >
            <span className={!isAr ? "font-semibold text-[#14171D]" : "text-[#7A756A]"}>EN</span>
            <span className="text-[#B8B0A2]" aria-hidden="true">/</span>
            <span lang="ar" className={isAr ? "font-semibold text-[#14171D]" : "text-[#7A756A]"}>
              العربية
            </span>
          </button>
        </header>

        {/* Centered Editorial Form Stack */}
        <div className="mx-auto my-10 w-full max-w-[392px]">
          <p
            className={
              isAr
                ? "text-[12px] font-medium text-[#5B564D]"
                : "font-mono text-[11px] uppercase tracking-[0.12em] text-[#5B564D]"
            }
          >
            {isAr ? "الوصول للنظام · حوكمة المنصة" : "SYSTEM ACCESS · PLATFORM GOVERNANCE"}
          </p>

          <h1
            className={
              isAr
                ? "mt-3 text-[30px] font-semibold leading-[1.2] text-[#14171D]"
                : "mt-3 text-[32px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#14171D]"
            }
          >
            {isAr ? "تسجيل الدخول إلى مساحة العمل" : "Sign in to your workspace"}
          </h1>

          <p className="mt-2.5 text-[14px] leading-relaxed text-[#5B564D]">
            {isAr
              ? "حوكمة المنصة وعمليات السلامة الصناعية"
              : "Platform governance & site safety operations"}
          </p>

          {expiredPreview ? (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-[4px] border border-[#F2C3B5] bg-[#FCEAE4] p-3 text-[13px] text-[#9A2E12]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B53717]" aria-hidden="true" />
              <div>
                <p className="font-medium">{t(lang, "sessionExpiredTitle")}</p>
                <p className="mt-0.5 text-[12.5px] opacity-90">{t(lang, "sessionExpiredDesc")}</p>
              </div>
            </div>
          ) : null}

          {infoNotice ? (
            <p className="mt-5 rounded-[4px] border border-[#DDD7CA] bg-[#FAF8F4] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#3D424D]">
              {infoNotice}
            </p>
          ) : null}

          <form onSubmit={handleContinue} className="mt-8 space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="signin-email" className="block text-[12.5px] font-medium text-[#14171D]">
                {isAr ? "البريد الإلكتروني للعمل" : "Work Email"}
              </label>
              <div dir="ltr" className="relative">
                <input
                  id="signin-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="h-[44px] w-full rounded-[4px] border border-[#CCC5B8] bg-[#FAF8F4] px-3.5 pe-10 text-[13.5px] text-[#14171D] placeholder:text-[#8E887C] transition-colors focus:border-[#14171D] focus:outline-none"
                />
                <Mail
                  className="pointer-events-none absolute top-1/2 end-3.5 h-4 w-4 -translate-y-1/2 text-[#7A756A]"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="signin-password" className="block text-[12.5px] font-medium text-[#14171D]">
                  {isAr ? "كلمة المرور" : "Password"}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setInfoNotice(null)
                    setExpiredPreview((v) => !v)
                  }}
                  className="text-[12px] text-[#5B564D] underline underline-offset-4 transition-colors hover:text-[#14171D]"
                >
                  {isAr ? "نسيت كلمة المرور؟" : "Forgot?"}
                </button>
              </div>
              <input
                id="signin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-[44px] w-full rounded-[4px] border border-[#CCC5B8] bg-[#FAF8F4] px-3.5 text-[13.5px] text-[#14171D] transition-colors focus:border-[#14171D] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[4px] bg-[#14171D] px-4 text-[13.5px] font-medium text-[#FAF8F4] transition-colors hover:bg-[#1F242D]"
            >
              <span>{isAr ? "المتابعة" : "Continue"}</span>
              <DirectionalArrow lang={lang} className="h-4 w-4" />
            </button>

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  setExpiredPreview(false)
                  setInfoNotice(
                    isAr
                      ? "تسجيل الدخول الموحد (SAML 2.0 SSO) متاح للمستأجرين المفعلين على مستوى المؤسسة."
                      : "Enterprise SAML 2.0 SSO redirects to your tenant identity provider when configured."
                  )
                }}
                className="text-[12.5px] font-medium text-[#5B564D] underline underline-offset-4 transition-colors hover:text-[#14171D]"
              >
                {isAr ? "تسجيل الدخول الموحد (SAML SSO)" : "Sign in with SSO (SAML)"}
              </button>
            </div>

            {/* Discreet Prototype Role Evaluation Selector */}
            <div className="border-t border-[#E5DFD3] pt-4">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="signin-persona"
                  className="shrink-0 text-[11.5px] font-medium text-[#7A756A]"
                >
                  {isAr ? "دور المعاينة" : "Preview role"}
                </label>
                <select
                  id="signin-persona"
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value as PersonaId)}
                  className="h-8 min-w-0 flex-1 rounded-[4px] border border-[#DDD7CA] bg-[#FAF8F4] px-2.5 text-[12px] font-medium text-[#3D424D] focus:border-[#14171D] focus:outline-none"
                >
                  {personas.map((p) => (
                    <option key={p.id} value={p.id}>
                      {pick(p.roleLabel, lang)} — {pick(p.name, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </form>
        </div>

        {/* Bottom Architectural Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[#5B564D]">
          <span
            className={
              isAr
                ? "text-[11px] font-medium"
                : "font-mono text-[10.5px] uppercase tracking-[0.08em]"
            }
          >
            {isAr
              ? "ISO 45001 · مصادقة AAL2 · تتبع متكامل"
              : "ISO 45001 · AAL2 VERIFIED · END-TO-END TRACEABLE"}
          </span>
          <bdi dir="ltr" className="font-mono text-[10.5px] tracking-[0.06em]">
            SENTRIQ® SYSTEM v4.12
          </bdi>
        </footer>
      </main>

      {/* Right Full-Bleed Architectural Industrial Photograph + Floating Telemetry Card */}
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#1B2028] lg:block">
        <img
          src="/images/signin-facility.jpg"
          alt={
            isAr
              ? "منشأة صناعية وممر فولاذي مرتفع للسلامة التشغيلية"
              : "Industrial facility steel walkway and process pipe rack"
          }
          className="h-full w-full object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/35 via-black/10 to-transparent"
          aria-hidden="true"
        />

        {/* Grounded Site Status Card */}
        <div className="absolute bottom-7 start-7 z-10 w-[308px] overflow-hidden rounded-[4px] bg-[#1C1C1B]/92 text-[#FAF8F4] shadow-[0_14px_34px_rgba(0,0,0,0.28)] ring-1 ring-white/10">
          <div className="h-[3px] w-full bg-[#D9461F]" aria-hidden="true" />
          <div className="px-4 py-3.5">
            <p
              className={
                isAr
                  ? "text-[11.5px] font-medium text-[#C8C3B8]"
                  : "font-mono text-[10.5px] uppercase tracking-[0.11em] text-[#C8C3B8]"
              }
            >
              {isAr
                ? "المصنع الرئيسي للموقع الشمالي · NSM-01"
                : "NORTH SITE MAIN PLANT · NSM-01"}
            </p>
            <div className="mt-1.5 flex items-center gap-2 text-[13.5px] font-medium text-[#FAF8F4] tabular-nums">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#22C58B]" aria-hidden="true" />
              <span>
                {isAr
                  ? "امتثال 94.2% · 0 ملاحظات حرجة مفتوحة"
                  : "94.2% Compliance · 0 Critical Open"}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}
