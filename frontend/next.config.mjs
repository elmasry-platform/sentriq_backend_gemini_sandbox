import { PHASE_PRODUCTION_BUILD } from "next/constants.js"
import { assertPublicEnv, missingPublicEnv } from "./lib/portal/env-check.mjs"

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  images: {
    unoptimized: true,
  },
}

export default (phase) => {
  if (phase === PHASE_PRODUCTION_BUILD) {
    if (process.env.STRICT_PUBLIC_ENV === "1") {
      assertPublicEnv(process.env)
    } else {
      const missing = missingPublicEnv(process.env)
      if (missing.length > 0) {
        console.warn(`[SENTRIQ] Missing public environment variables: ${missing.join(", ")}`)
      }
    }
  }
  return nextConfig
}
