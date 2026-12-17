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
    <div className="flex min-h-screen items-center justify-center bg-[#F2EFE8] text-[14px] text-[#5B564D]">
      Opening SENTRIQ workspace...
    </div>
  )
}
