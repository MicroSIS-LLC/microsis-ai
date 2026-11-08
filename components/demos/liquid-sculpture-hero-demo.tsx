import SculptureHero from "@/components/ui/liquid-sculpture-hero"

/** Default demo, as shipped by the component (now with MicroSIS.ai defaults). */
export default function Demo() {
  return <SculptureHero />
}

/**
 * MicroSIS.ai page usage: the site already renders its own sticky nav and
 * theme toggle, so the hero hides its nav and sits under a 72px header.
 */
export function MicroSISSculptureHeroDemo({ theme = "light" }: { theme?: "light" | "dark" }) {
  return (
    <SculptureHero
      showNav={false}
      theme={theme}
      height="max(560px, calc(100svh - 72px))"
      loadFonts={false}
      headingFont="-apple-system, BlinkMacSystemFont, 'SF Pro Display', system-ui, sans-serif"
      bodyFont="-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif"
      accentFont="-apple-system, BlinkMacSystemFont, 'SF Pro Display', system-ui, sans-serif"
    />
  )
}

export { Demo }
