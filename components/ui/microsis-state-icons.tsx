"use client";

/**
 * MicroSIS.ai themed state icons — built with the same pattern as
 * components/ui/animated-state-icons.tsx (40×40 viewBox, currentColor strokes,
 * two meaningful states toggled on a loop via useAutoToggle).
 *
 *  DocVerifyIcon        DocMind       — page scans, then fields verify
 *  VoiceWaveIcon        VoiceForge    — idle bars → live speech equalizer
 *  ComplianceShieldIcon ComplianceAI  — partial shield → attested shield + check
 *  ForecastTrendIcon    PredictFlow   — forecast line draws to its target point
 *  ThreatBlockIcon      GuardNet      — threat approaches → blocked at the shield
 *  CouncilNodesIcon     OpenClaw      — 5 agents link to the consensus core
 *  IntegrationLinkIcon  Integrations  — two systems snap together
 */

import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

interface StateIconProps {
  size?: number;
  color?: string;
  className?: string;
  duration?: number;
}

const EASE = [0.32, 0.72, 0, 1] as const;

function useAutoToggle(interval: number) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setOn((v) => !v), interval);
    return () => clearInterval(id);
  }, [interval]);
  return on;
}

const SHIELD = "M20 5l12 4.5v9.5c0 7.5-5.2 12.6-12 15.5-6.8-2.9-12-8-12-15.5V9.5L20 5z";

/* ─── DocMind ─── document scans, then extracted fields are verified */
export function DocVerifyIcon({ size = 40, color = "currentColor", className, duration = 2600 }: StateIconProps) {
  const verified = useAutoToggle(duration);
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("", className)} style={{ width: size, height: size }}>
      <path d="M12 6h12l6 6v20a2 2 0 01-2 2H12a2 2 0 01-2-2V8a2 2 0 012-2z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <path d="M24 6v6h6" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <motion.g animate={{ opacity: verified ? 0.15 : 0.5 }} transition={{ duration: 0.3 }}>
        <line x1="14" y1="17" x2="26" y2="17" stroke={color} strokeWidth={2} strokeLinecap="round" />
        <line x1="14" y1="22" x2="26" y2="22" stroke={color} strokeWidth={2} strokeLinecap="round" />
        <line x1="14" y1="27" x2="22" y2="27" stroke={color} strokeWidth={2} strokeLinecap="round" />
      </motion.g>
      {!verified && (
        <motion.line x1="11" x2="29" stroke={color} strokeWidth={2} strokeLinecap="round"
          initial={{ y1: 10, y2: 10 }}
          animate={{ y1: [10, 31, 10], y2: [10, 31, 10] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <motion.path d="M14 21l4 4 8-9" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
        animate={verified ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: 0.4, delay: verified ? 0.15 : 0 }}
      />
    </svg>
  );
}

/* ─── VoiceForge ─── idle bars come alive as a speech equalizer */
export function VoiceWaveIcon({ size = 40, color = "currentColor", className, duration = 2400 }: StateIconProps) {
  const speaking = useAutoToggle(duration);
  const bars = [
    { x: 8.5, peak: [0.35, 0.7, 0.45, 0.85, 0.35] },
    { x: 14, peak: [0.5, 1, 0.6, 0.9, 0.5] },
    { x: 19.5, peak: [0.7, 0.55, 1, 0.65, 0.7] },
    { x: 25, peak: [0.5, 0.9, 0.55, 1, 0.5] },
    { x: 30.5, peak: [0.35, 0.8, 0.4, 0.7, 0.35] },
  ];
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("", className)} style={{ width: size, height: size }}>
      {bars.map((b, i) => (
        <motion.rect key={b.x} x={b.x} y="8" width="3" height="24" rx="1.5" fill={color}
          animate={speaking ? { scaleY: b.peak, opacity: 1 } : { scaleY: 0.25, opacity: 0.55 }}
          transition={speaking
            ? { duration: 0.9, repeat: Infinity, ease: "easeInOut", delay: i * 0.08 }
            : { duration: 0.3, ease: EASE }}
          style={{ transformOrigin: "20px 20px" }}
        />
      ))}
    </svg>
  );
}

/* ─── ComplianceAI / SOC 2 ─── control coverage completes, attestation checks */
export function ComplianceShieldIcon({ size = 40, color = "currentColor", className, duration = 2600 }: StateIconProps) {
  const attested = useAutoToggle(duration);
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("", className)} style={{ width: size, height: size }}>
      <motion.path d={SHIELD} stroke={color} strokeWidth={2} strokeLinejoin="round"
        animate={attested ? { pathLength: 1, opacity: 1 } : { pathLength: 0.7, opacity: 0.45 }}
        transition={{ duration: 0.5, ease: EASE }}
      />
      <motion.path d="M14.5 19.5l4 4 7-8" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
        animate={attested ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: 0.4, delay: attested ? 0.25 : 0 }}
      />
    </svg>
  );
}

/* ─── PredictFlow ─── forecast line draws out to its target point */
export function ForecastTrendIcon({ size = 40, color = "currentColor", className, duration = 2400 }: StateIconProps) {
  const forecast = useAutoToggle(duration);
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("", className)} style={{ width: size, height: size }}>
      <path d="M8 7v25h25" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />
      <motion.path d="M11 27l6-6 5 4 9-11" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
        animate={forecast ? { pathLength: 1, opacity: 1 } : { pathLength: 0.15, opacity: 0.5 }}
        transition={{ duration: 0.6, ease: EASE }}
      />
      <motion.circle cx="31" cy="14" r="3" fill={color}
        animate={forecast ? { scale: [0, 1.35, 1], opacity: 1 } : { scale: 0, opacity: 0 }}
        transition={{ duration: 0.4, delay: forecast ? 0.45 : 0, ease: EASE }}
        style={{ transformOrigin: "31px 14px" }}
      />
    </svg>
  );
}

/* ─── GuardNet ─── a threat approaches and is blocked at the shield */
export function ThreatBlockIcon({ size = 40, color = "currentColor", className, duration = 2400 }: StateIconProps) {
  const blocked = useAutoToggle(duration);
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("", className)} style={{ width: size, height: size }}>
      <motion.path d={SHIELD} stroke={color} strokeWidth={2} strokeLinejoin="round"
        animate={blocked ? { scale: [1, 1.08, 1] } : { scale: 1 }}
        transition={{ duration: 0.4, ease: EASE }}
        style={{ transformOrigin: "20px 20px" }}
      />
      <AnimatePresence mode="wait">
        {blocked ? (
          <motion.path key="check" d="M14.5 19.5l4 4 7-8" stroke={color} strokeWidth={2.5}
            strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} exit={{ pathLength: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        ) : (
          <motion.circle key="threat" cy="19" r="2.75" fill="#EF4444"
            initial={{ cx: 2, opacity: 0 }} animate={{ cx: 7, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            style={{ transformOrigin: "7px 19px" }}
          />
        )}
      </AnimatePresence>
    </svg>
  );
}

/* ─── OpenClaw Council ─── five agents link to the consensus core */
export function CouncilNodesIcon({ size = 40, color = "currentColor", className, duration = 2600 }: StateIconProps) {
  const linked = useAutoToggle(duration);
  const nodes = [
    [20, 8],
    [31.4, 16.3],
    [27.1, 29.7],
    [12.9, 29.7],
    [8.6, 16.3],
  ];
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("", className)} style={{ width: size, height: size }}>
      {nodes.map(([x, y], i) => (
        <motion.path key={`l${i}`} d={`M20 20L${x} ${y}`} stroke={color} strokeWidth={1.75} strokeLinecap="round"
          animate={linked ? { pathLength: 1, opacity: 0.8 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 0.3, delay: linked ? i * 0.07 : 0 }}
        />
      ))}
      {nodes.map(([x, y], i) => (
        <motion.circle key={`n${i}`} cx={x} cy={y} r="3" fill={color}
          animate={linked ? { opacity: 1, scale: 1 } : { opacity: 0.45, scale: 0.8 }}
          transition={{ duration: 0.3, delay: linked ? i * 0.07 : 0 }}
          style={{ transformOrigin: `${x}px ${y}px` }}
        />
      ))}
      <motion.circle cx="20" cy="20" r="4" stroke={color} strokeWidth={2}
        animate={linked ? { scale: [1, 1.3, 1], fill: color } : { scale: 1, fill: "rgba(0,0,0,0)" }}
        transition={{ duration: 0.45, delay: linked ? 0.35 : 0, ease: EASE }}
        style={{ transformOrigin: "20px 20px" }}
      />
    </svg>
  );
}

/* ─── Integrations ─── two systems snap together over a verified link */
export function IntegrationLinkIcon({ size = 40, color = "currentColor", className, duration = 2200 }: StateIconProps) {
  const linked = useAutoToggle(duration);
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("", className)} style={{ width: size, height: size }}>
      <motion.rect x="5" y="13" width="11" height="14" rx="3" stroke={color} strokeWidth={2}
        animate={{ x: linked ? 0 : -2 }} transition={{ duration: 0.35, ease: EASE }} />
      <motion.rect x="24" y="13" width="11" height="14" rx="3" stroke={color} strokeWidth={2}
        animate={{ x: linked ? 0 : 2 }} transition={{ duration: 0.35, ease: EASE }} />
      <motion.path d="M16 20h8" stroke={color} strokeWidth={2.5} strokeLinecap="round"
        animate={linked ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        transition={{ duration: 0.25, delay: linked ? 0.25 : 0 }}
      />
      <motion.circle cx="20" cy="20" r="2" fill={color}
        animate={linked ? { scale: [0, 1.6, 0], opacity: [0, 1, 0] } : { scale: 0, opacity: 0 }}
        transition={{ duration: 0.5, delay: linked ? 0.4 : 0 }}
        style={{ transformOrigin: "20px 20px" }}
      />
    </svg>
  );
}

export const MICROSIS_PRODUCT_ICONS = {
  docmind: DocVerifyIcon,
  voiceforge: VoiceWaveIcon,
  complianceai: ComplianceShieldIcon,
  predictflow: ForecastTrendIcon,
  guardnet: ThreatBlockIcon,
} as const;
