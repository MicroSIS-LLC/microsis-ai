"use client"

import { GlassReveal21st, MicroSISGlassReveal } from "@/components/ui/liquid-glass-logo-reveal"

export function GlassReveal21stDemo() {
  return <GlassReveal21st className="h-svh min-h-[420px] w-full" />
}

/** MicroSIS.ai orbital mark in glass. Light page: #FBFBFD backdrop. Use look="dark" with background="#000000" on dark. */
export function MicroSISGlassRevealDemo() {
  return <MicroSISGlassReveal className="h-svh min-h-[420px] w-full" />
}

export function MicroSISGlassRevealDarkDemo() {
  return (
    <MicroSISGlassReveal
      look="dark"
      background="#000000"
      logoColor="#2997FF"
      className="h-svh min-h-[420px] w-full"
    />
  )
}

export default GlassReveal21stDemo
