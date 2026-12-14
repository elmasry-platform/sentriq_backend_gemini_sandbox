"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { usePrototype } from "@/lib/store"

export default function PreviewIndexPage() {
  const router = useRouter()
  const { persona } = usePrototype()

  useEffect(() => {
    router.replace(persona.defaultRoute)
  }, [persona.defaultRoute, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F8FA] text-[15px] text-slate-600">
      Opening SENTRIQ workspace...
    </div>
  )
}
