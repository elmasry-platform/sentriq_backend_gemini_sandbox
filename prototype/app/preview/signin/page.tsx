"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Languages, AlertCircle } from "lucide-react"
import { usePrototype } from "@/lib/store"
import { pick, t } from "@/lib/i18n"
import type { PersonaId } from "@/lib/types"
import { DirectionalArrow, SentriqLogo, btnPrimary, btnSecondary } from "@/components/ui"

export default function SignInPreviewPage() {
  const router = useRouter()
  const { lang, setLang, personas, persona, setPersonaId } = usePrototype()
  const [selectedId, setSelectedId] = useState<PersonaId>(persona.id)
  const [expiredPreview, setExpiredPreview] = useState(false)

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault()
    setPersonaId(selectedId)
    const next = personas.find((p) => p.id === selectedId) ?? personas[2]
    router.push(next.defaultRoute)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FA]">
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-[#132230] px-6">
        <SentriqLogo />
        <button
          type="button"
          onClick={() => setLang(lang === "en" ? "ar" : "en")}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-white/20 bg-white/5 px-3 text-[14px] font-medium text-white hover:bg-white/10"
        >
          <Languages className="h-4 w-4" aria-hidden="true" />
          <span lang={lang === "en" ? "ar" : "en"}>{t(lang, "langToggle")}</span>
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-10">
        <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          <p className="text-[13px] font-medium text-amber-800">{t(lang, "protoBadge")}</p>
          <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-slate-900">
            {t(lang, "signInTitle")}
          </h1>
          <p className="mt-1.5 text-[15px] text-slate-600">{t(lang, "signInSubtitle")}</p>

          {expiredPreview ? (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 p-4 text-[14px] text-amber-950"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="font-semibold">{t(lang, "sessionExpiredTitle")}</p>
                <p className="mt-0.5 text-amber-900">{t(lang, "sessionExpiredDesc")}</p>
              </div>
            </div>
          ) : null}

          <p className="mt-5 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-[14px] text-slate-600">
            {t(lang, "signInDemoNote")}
          </p>

          <form onSubmit={handleContinue} className="mt-6 space-y-5">
            <fieldset className="space-y-2.5">
              <legend className="text-[14px] font-semibold text-slate-900">
                {t(lang, "protoLabel")}
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {personas.map((p) => {
                  const checked = selectedId === p.id
                  return (
                    <label
                      key={p.id}
                      className={`flex cursor-pointer flex-col gap-1 rounded-md border p-3.5 transition-colors ${
                        checked
                          ? "border-[#2554C7] bg-blue-50/40"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="persona"
                          value={p.id}
                          checked={checked}
                          onChange={() => setSelectedId(p.id)}
                          className="h-4 w-4 accent-[#2554C7]"
                        />
                        <span className="text-[14px] font-semibold text-slate-900">
                          {pick(p.roleLabel, lang)}
                        </span>
                      </span>
                      <span className="ps-6 text-[13px] font-medium text-slate-700">
                        {pick(p.name, lang)}
                      </span>
                      <span className="ps-6 text-[13px] leading-snug text-slate-500">
                        {pick(p.description, lang)}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={() => setExpiredPreview((v) => !v)}
                className={btnSecondary}
              >
                {t(lang, "simulateExpired")}
              </button>
              <button type="submit" className={btnPrimary}>
                <span>{t(lang, "continueAsRole")}</span>
                <DirectionalArrow lang={lang} />
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
