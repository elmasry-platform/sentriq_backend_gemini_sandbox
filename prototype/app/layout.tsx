import type { Metadata, Viewport } from "next"
import "./globals.css"
import { PrototypeProvider } from "@/lib/store"

export const metadata: Metadata = {
  title: "SENTRIQ — HSE Management Platform (UX Redesign Prototype)",
  description:
    "Interactive sandbox prototype for the SENTRIQ QHSE UX redesign covering Platform Administration, Company Workspace, Operational Structure, Forms Library, Inspections, Findings, Corrective Actions, and Reports.",
}

export const viewport: Viewport = {
  themeColor: "#0E1013",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body>
        <PrototypeProvider>{children}</PrototypeProvider>
      </body>
    </html>
  )
}
