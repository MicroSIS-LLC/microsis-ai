"use client";

import React from "react";
import ResponsiveHeroBanner from "./ui/responsive-hero-banner";
import MeadowRiseFooter from "./ui/meadow-rise-footer";
import DataRain from "./ui/data-rain";

/**
 * 1. DataRain Demo (Subtle Fluid-Dynamics Stream Background)
 */
export function DataRainDemo() {
  return (
    <div className="relative w-full h-[520px] overflow-hidden rounded-3xl">
      <DataRain
        fullscreen={false}
        count={1400}
        flowSpeed={0.85}
        obstacleRadius={64}
        palette={{ calm: "#2997FF", mid: "#5E5CE6", hot: "#64D2FF" }}
      />
    </div>
  );
}

/**
 * 2. MeadowRiseFooter Demo (Configured for MicroSIS Applied Intelligence)
 */
export function MeadowRiseFooterDemo() {
  return (
    <div className="w-full">
      <MeadowRiseFooter
        name="MicroSIS"
        brandHref="#home"
        heading={"Engineer *deterministic*\nintelligence today."}
        subheading="Deploy sovereign multi-agent infrastructure across regulated financial, clinical, and defense enclaves."
        cta={{ label: "Schedule Architecture Briefing", href: "#demo" }}
        tagline="Applied intelligence infrastructure engineered for determinism, coordinate provenance, and zero data egress."
        placeholder="Enter institutional email"
        successMessage="Subscribed. You will receive MicroSIS architecture dispatches."
        columns={[
          {
            title: "Capabilities",
            links: [
              { label: "DocMind", href: "#products" },
              { label: "VoiceForge", href: "#products" },
              { label: "ComplianceAI", href: "#products" },
              { label: "PredictFlow", href: "#products" },
              { label: "GuardNet", href: "#products" },
            ],
          },
          {
            title: "Platform",
            links: [
              { label: "Solution Finder", href: "#finder" },
              { label: "Coordinate X-Ray", href: "#xray" },
              { label: "Live Workbench", href: "#playground" },
              { label: "OpenClaw Council", href: "#architecture" },
              { label: "Impact Estimator", href: "#roi" },
            ],
          },
          {
            title: "Institution",
            links: [
              { label: "About MicroSIS", href: "#about" },
              { label: "Schedule Briefing", href: "#demo" },
              { label: "Direct Inquiry", href: "#contact" },
              { label: "Security & Trust", href: "#security" },
            ],
          },
        ]}
        legal={[
          { label: "Privacy Policy", href: "#security" },
          { label: "Terms of Use", href: "#security" },
          { label: "SOC 2 & HIPAA BAA", href: "#security" },
        ]}
      />
    </div>
  );
}

/**
 * 3. ResponsiveHeroBanner Demo
 */
export function HeroDemo() {
  return (
    <ResponsiveHeroBanner
      logoUrl="/logo/microsis-logo-white.svg"
      backgroundImageUrl="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2072&q=85"
      badgeLabel="OpenClaw v4.2"
      badgeText="Deterministic 7-Agent Consensus · SOC 2 Type II & HIPAA BAA"
      title="Intelligence Built for"
      titleLine2="Institutional Precision"
      description="MicroSIS engineers deterministic AI systems for regulated organizations. Five specialized engines unified under coordinate-verified provenance."
      primaryButtonText="Explore Capabilities"
      secondaryButtonText="Launch Live Workbench"
      ctaButtonText="Schedule Briefing"
      partnersTitle="Deployed across regulated financial, clinical, and sovereign cloud enclaves"
    />
  );
}

export default DataRainDemo;

import GlassFolder from "./ui/glass-folder-cards";

/**
 * 4. GlassFolderCards Demo (MicroSIS Sovereign Evidence & Dossier Vault)
 */
export function GlassFolderCardsDemo() {
  return (
    <div
      className="relative flex w-full flex-col items-center justify-center overflow-hidden bg-background px-6 py-16"
      style={{ minHeight: "100svh" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 text-foreground opacity-[0.13]"
        style={{
          backgroundImage: "radial-gradient(currentColor 1.1px, transparent 1.4px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="relative grid max-w-[1180px] grid-cols-1 items-end justify-items-center gap-x-14 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
        <GlassFolder
          label="DocMind Dossier"
          art="aurora"
          seed={3}
          appearDelay={0}
          files={[
            {
              name: "Series_C_MSA_Redline.pdf",
              meta: "PDF · 4.8 MB",
              art: "ember",
              image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=640&q=80",
            },
            { name: "ISDA_Schedule_B.json", meta: "SHA-256 Verified", art: "dusk" },
            { name: "Q4_10K_Audit.pdf", meta: "PDF · 1.2 MB" },
          ]}
        />
        <GlassFolder
          label="Compliance Vault"
          art="none"
          action="more"
          labelPlacement="top-left"
          appearDelay={140}
          files={[
            {
              name: "SOC2_Type_II_Report",
              meta: "38 controls",
              art: "dusk",
              image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=640&q=80",
            },
            { name: "HIPAA_BAA_Enclave", meta: "12 attestations" },
            { name: "EU_AI_Act_Annex_IV", meta: "JSON · 2.1 MB", art: "ember" },
            { name: "ISO_42001_Cert.pdf", meta: "PDF · 320 KB" },
          ]}
          menu={[{ label: "Verify SHA-256 Digest" }, { label: "Export Audit Bundle…" }, { label: "Revoke Snapshot", danger: true }]}
        />
        <GlassFolder
          label="GuardNet Captures"
          meta="Zero Egress"
          tone="dark"
          art="ember"
          seed={11}
          action="none"
          labelPlacement="top-right"
          appearDelay={280}
          files={[
            {
              name: "MITRE_ATLAS_Vectors",
              meta: "64 signatures",
              art: "verdant",
              image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=640&q=80",
            },
            { name: "PII_Egress_Rules.txt", meta: "TXT · 4 KB" },
            { name: "Inline_Proxy_Trace", meta: "PCAP · 18 MB", art: "aurora" },
          ]}
        />
      </div>
      <p className="relative mt-14 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
        Hover to lean · Click to open · + to add
      </p>
    </div>
  );
}

import { LiquidNavbar, NimbusIcons } from "./ui/liquid-glass-navbar";

/**
 * 5. LiquidNavbar Demo (Nimbus UI "Waterline" WebGL Liquid Glass Navbar)
 */
export function LiquidNavbarDemo() {
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        padding: "0 16px",
        background: "#DCEBF5",
      }}
    >
      <LiquidNavbar
        tone="light"
        defaultActive={0}
        sound={false}
        items={[
          { label: "Home", href: "#home", icon: NimbusIcons.home, fx: "glow" },
          { label: "Capabilities", href: "#products", icon: NimbusIcons.globe, fx: "spin" },
          { label: "X-Ray", href: "#xray", icon: NimbusIcons.plane, fx: "plane" },
          { label: "Workbench", href: "#playground", icon: NimbusIcons.drop, fx: "drop" },
          { label: "Briefing", href: "#demo", icon: NimbusIcons.user, fx: "wave" },
        ]}
      />
    </div>
  );
}

/**
 * 6. Liquid Glass Logo Reveal Demos (21st.dev & MicroSIS.ai Orbital Mark)
 */
export {
  GlassReveal21stDemo,
  MicroSISGlassRevealDemo,
  MicroSISGlassRevealDarkDemo,
} from "./demos/liquid-glass-logo-reveal-demo";

/**
 * 7. 4-Column Enterprise Footer Demo (Footer4Col)
 */
export { default as Footer4ColDemo } from "./demos/footer-column-demo";

/**
 * 8. Liquid Sculpture Hero Demos (WebGL2 100k GPGPU Particle Sculpture)
 */
export {
  default as SculptureHeroDemo,
  MicroSISSculptureHeroDemo,
} from "./demos/liquid-sculpture-hero-demo";

/**
 * 9. Skewed Gradient Card Projects Showcase Demo (SkewCards)
 */
export { DemoOne as SkewCardsDemo } from "./demos/gradient-card-showcase-demo";

