"use client"

/**
 * Gradient Card Showcase (SkewCards) · MicroSIS.ai projects
 *
 * Mechanics kept from the source component:
 *  - a skewed gradient panel plus a blurred glow copy of it behind each card
 *  - on hover (and keyboard :focus-within) the panels unskew and widen
 *  - two floating glass blobs drift in from opposite corners
 *  - the glass content card shifts left and grows its vertical padding
 *
 * Changes for MicroSIS.ai:
 *  - prop driven (`cards`, `heading`, `className`), max 5 cards
 *  - transparent wrapper: the page provides the section and background
 *  - restrained Apple-style gradients, opaque-enough glass so all text
 *    meets WCAG AA in light and dark themes ([data-theme="dark"] on <html>)
 *  - "Read More" becomes a neutral "View project" pill
 *  - touch devices get a lighter version of the hovered state by default
 *  - blob animation pauses offscreen and is removed under reduced motion
 *
 * Dependencies: react, lucide-react, Tailwind CSS v4.
 */

import * as React from "react"
import {
  ArrowRight,
  AudioWaveform,
  FileSearch,
  Scale,
  ShieldCheck,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export interface ShowcaseCard {
  title: string
  /** Short label above the title, e.g. product and council nodes. */
  eyebrow: string
  desc: string
  tags?: string[]
  href: string
  /** Gradient start colour for the skewed panel (315deg, as in the source). */
  gradientFrom: string
  /** Gradient end colour for the skewed panel. */
  gradientTo: string
  icon?: LucideIcon
  /** Pill label, defaults to "View project". */
  ctaLabel?: string
}

export interface SkewCardsProps {
  cards?: ShowcaseCard[]
  /** Optional heading rendered above the grid. Omit when the page section has its own intro. */
  heading?: React.ReactNode
  className?: string
}

export const MAX_SHOWCASE_CARDS = 5

/** Default projects, built only from content already published on microsis.ai. */
export const microsisProjects: ShowcaseCard[] = [
  {
    title: "Coordinate-verified contract intelligence",
    eyebrow: "DocMind · Arjuna + Vidura",
    desc: "Commercial MSAs and invoices parsed into typed fields, each value anchored to SHA-256 page coordinates so reviewers can trace it back to the source PDF.",
    tags: ["99.7% field precision", "284 ms", "SHA-256 anchored"],
    href: "#xray",
    gradientFrom: "#0071E3",
    gradientTo: "#5856D6",
    icon: FileSearch,
  },
  {
    title: "Bilingual clinical intake",
    eyebrow: "VoiceForge + DocMind · HL7 FHIR",
    desc: "Spoken intake and clinical faxes routed to Draupadi and Arjuna inside the HIPAA enclave, then structured into an HL7 FHIR R4 bundle.",
    tags: ["38 ms time-to-first-audio", "HL7 FHIR R4", "HIPAA BAA"],
    href: "#playground",
    gradientFrom: "#00C6FF",
    gradientTo: "#0071E3",
    icon: AudioWaveform,
  },
  {
    title: "Continuous regulatory alignment",
    eyebrow: "ComplianceAI · Vidura",
    desc: "Regulatory updates mapped to the internal control matrix as they publish, with audit evidence collected for SOX, SEC and Basel III reviews.",
    tags: ["10,000+ statutory feeds", "70% less audit prep", "Air-gapped option"],
    href: "#products",
    gradientFrom: "#5856D6",
    gradientTo: "#AF52DE",
    icon: Scale,
  },
  {
    title: "Causal demand forecasting",
    eyebrow: "PredictFlow · Sahadeva",
    desc: "Forecasts scored in-warehouse on Snowflake or Databricks with native SHAP attribution, so planners can see which drivers moved each number.",
    tags: ["<45 ms scoring", "SHAP native", "85% fewer stockouts"],
    href: "#roi",
    gradientFrom: "#34C759",
    gradientTo: "#00C6FF",
    icon: TrendingUp,
  },
  {
    title: "Inline agent firewall",
    eyebrow: "GuardNet · Bheem + Vidura",
    desc: "Every copilot query and agent tool call inspected inline before it reaches a model or a system of record, at the edge or in an air-gapped SOC.",
    tags: ["14 ms inline inspection", "Edge proxy", "Air-gapped SOC"],
    href: "#security",
    gradientFrom: "#FF9F0A",
    gradientTo: "#FF375F",
    icon: ShieldCheck,
  },
]

/* Shared class strings (static so Tailwind can detect them). */
const PANEL =
  "absolute top-0 left-[50px] h-full w-1/2 rounded-[18px] skew-x-[15deg] " +
  "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none " +
  "group-hover:left-[20px] group-hover:w-[calc(100%-90px)] group-hover:skew-x-0 " +
  "group-focus-within:left-[20px] group-focus-within:w-[calc(100%-90px)] group-focus-within:skew-x-0 " +
  "[@media(hover:none)]:left-[20px] [@media(hover:none)]:w-[calc(100%-90px)] [@media(hover:none)]:skew-x-0"

const BLOB =
  "gcs-blob absolute h-0 w-0 rounded-[18px] opacity-0 border border-white/25 bg-[var(--gcs-blob)] " +
  "backdrop-blur-[10px] shadow-[0_5px_15px_rgba(0,0,0,0.08)] motion-reduce:hidden " +
  "[@media(hover:none)]:hidden group-hover:h-[100px] group-hover:w-[100px] group-hover:opacity-100 " +
  "group-focus-within:h-[100px] group-focus-within:w-[100px] group-focus-within:opacity-100"

const SCOPED_CSS = `
.gcs-root {
  --gcs-glass: rgba(255, 255, 255, 0.80);
  --gcs-glass-solid: rgba(255, 255, 255, 0.94);
  --gcs-border: rgba(0, 0, 0, 0.06);
  --gcs-rim: rgba(255, 255, 255, 0.90);
  --gcs-ink: #1D1D1F;
  --gcs-ink-2: #3A3A3C;
  --gcs-eyebrow: #0058B0;
  --gcs-tag-bg: rgba(0, 0, 0, 0.05);
  --gcs-tag-ink: #3A3A3C;
  --gcs-pill-bg: #1D1D1F;
  --gcs-pill-ink: #FFFFFF;
  --gcs-pill-bg-hover: #000000;
  --gcs-focus: #0066CC;
  --gcs-blob: rgba(255, 255, 255, 0.35);
  --gcs-glow: 0.45;
  --gcs-shadow: 0 12px 36px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04);
}
[data-theme="dark"] .gcs-root {
  --gcs-glass: rgba(22, 22, 24, 0.80);
  --gcs-glass-solid: rgba(22, 22, 24, 0.95);
  --gcs-border: rgba(255, 255, 255, 0.10);
  --gcs-rim: rgba(255, 255, 255, 0.10);
  --gcs-ink: #F5F5F7;
  --gcs-ink-2: #C7C7CC;
  --gcs-eyebrow: #69B4FF;
  --gcs-tag-bg: rgba(255, 255, 255, 0.08);
  --gcs-tag-ink: #D1D1D6;
  --gcs-pill-bg: #F5F5F7;
  --gcs-pill-ink: #1D1D1F;
  --gcs-pill-bg-hover: #FFFFFF;
  --gcs-focus: #2997FF;
  --gcs-blob: rgba(255, 255, 255, 0.10);
  --gcs-glow: 0.55;
  --gcs-shadow: 0 16px 44px rgba(0, 0, 0, 0.55);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .gcs-root { --gcs-glass: var(--gcs-glass-solid); }
}
@keyframes gcs-blob {
  0%, 100% { transform: translateY(10px); }
  50% { transform: translate(-10px); }
}
.gcs-blob { animation: gcs-blob 2s ease-in-out infinite; }
.gcs-blob-delay { animation-delay: -1s; }
.gcs-root[data-paused] .gcs-blob { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) {
  .gcs-blob { animation: none; }
}
`

export default function SkewCards({ cards = microsisProjects, heading, className }: SkewCardsProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const items = cards.slice(0, MAX_SHOWCASE_CARDS)

  // Pause the blob animation while the grid is offscreen.
  React.useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.removeAttribute("data-paused")
        else el.setAttribute("data-paused", "")
      },
      { rootMargin: "120px 0px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={rootRef} className={cn("gcs-root relative w-full bg-transparent", className)}>
      {heading ? (
        <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight text-[var(--gcs-ink)]">
          {heading}
        </h2>
      ) : null}

      <ul role="list" className="m-0 flex list-none flex-wrap justify-center gap-x-12 gap-y-14 px-0 py-6">
        {items.map(({ title, eyebrow, desc, tags, href, gradientFrom, gradientTo, icon: Icon, ctaLabel }, idx) => {
          const gradient = `linear-gradient(315deg, ${gradientFrom}, ${gradientTo})`
          const titleId = `gcs-title-${idx}`
          return (
            <li
              key={`${title}-${idx}`}
              className="w-full max-w-[360px] md:w-[calc((100%-3rem)/2)] xl:w-[calc((100%-6rem)/3)]"
            >
              <div className="group relative flex min-h-[440px] items-center transition-all duration-500 motion-reduce:transition-none">
                {/* Skewed gradient panels */}
                <span aria-hidden="true" className={PANEL} style={{ background: gradient }} />
                <span
                  aria-hidden="true"
                  className={cn(PANEL, "blur-[30px] opacity-[var(--gcs-glow)]")}
                  style={{ background: gradient }}
                />

                {/* Floating glass blobs */}
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
                  <span
                    className={cn(
                      BLOB,
                      "top-0 left-0 transition-all duration-100 group-hover:top-[-50px] group-hover:left-[50px] group-focus-within:top-[-50px] group-focus-within:left-[50px]"
                    )}
                  />
                  <span
                    className={cn(
                      BLOB,
                      "gcs-blob-delay right-0 bottom-0 transition-all duration-500 group-hover:right-[50px] group-hover:bottom-[-50px] group-focus-within:right-[50px] group-focus-within:bottom-[-50px]"
                    )}
                  />
                </span>

                {/* Glass content card */}
                <div
                  className={cn(
                    "relative z-20 w-full rounded-[18px] border border-[var(--gcs-border)] bg-[var(--gcs-glass)] px-8 py-7",
                    "shadow-[var(--gcs-shadow)] backdrop-blur-[20px] backdrop-saturate-150",
                    "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    "group-hover:-translate-x-[25px] group-hover:py-10 group-focus-within:-translate-x-[25px] group-focus-within:py-10"
                  )}
                >
                  <div className="mb-3.5 flex items-center gap-2.5">
                    {Icon ? (
                      <span
                        aria-hidden="true"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-white"
                        style={{ background: gradient }}
                      >
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                      </span>
                    ) : null}
                    <p className="m-0 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--gcs-eyebrow)]">
                      {eyebrow}
                    </p>
                  </div>

                  <h3
                    id={titleId}
                    className="m-0 mb-2 text-[1.375rem] font-semibold leading-tight tracking-[-0.016em] text-[var(--gcs-ink)]"
                  >
                    {title}
                  </h3>
                  <p className="m-0 mb-4 text-[0.9375rem] leading-normal text-[var(--gcs-ink-2)]">{desc}</p>

                  {tags && tags.length > 0 ? (
                    <ul role="list" className="m-0 mb-5 flex list-none flex-wrap gap-1.5 p-0">
                      {tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full bg-[var(--gcs-tag-bg)] px-2.5 py-1 font-mono text-xs tabular-nums text-[var(--gcs-tag-ink)]"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <a
                    href={href}
                    aria-describedby={titleId}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold no-underline",
                      "bg-[var(--gcs-pill-bg)] text-[var(--gcs-pill-ink)] transition-colors duration-150 hover:bg-[var(--gcs-pill-bg-hover)]",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gcs-focus)]"
                    )}
                  >
                    {ctaLabel ?? "View project"}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                  </a>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <style>{SCOPED_CSS}</style>
    </div>
  )
}

export { SkewCards }
