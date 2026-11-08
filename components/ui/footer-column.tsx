/**
 * Footer4Col · MicroSIS.ai site footer
 * Ported from mvpblocks "footer-4col" (footer-column.tsx).
 *
 * Changes from the source:
 * - `next/link` has been replaced with a plain <a>, because this codebase is not
 *   Next.js. If the app ever moves to Next.js, swap `FooterLink` back to
 *   `import Link from 'next/link'` (and pass `prefetch={false}` as in the original).
 * - mvpblocks placeholder data replaced with MicroSIS.ai content (passed in as the
 *   default `data` prop, so every string and link can be overridden).
 * - The logo is a wide wordmark, so it renders as an h-10 w-auto image instead of
 *   a 32px rounded avatar. A light and dark variant are swapped via the
 *   [data-theme="dark"] attribute on <html> (Tailwind v4 `in-data-*` variant).
 * - Restrained surface: hairline top border, no rounded-t-xl tinted panel.
 */
import * as React from "react";
import { Github, Linkedin, Mail, MapPin, Phone, Twitter, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type FooterLinkItem = {
  text: string;
  href: string;
  /** Shows the live "ping" indicator next to the label. */
  hasIndicator?: boolean;
  /** Optional data-product slug, used by the live site to open a product sheet. */
  product?: string;
};

export type FooterContactItem = {
  icon: LucideIcon;
  text: string;
  href?: string;
  isAddress?: boolean;
};

export type FooterSocialItem = {
  icon: LucideIcon;
  label: string;
  href: string;
};

export type FooterColumn = {
  title: string;
  links: FooterLinkItem[];
};

export type FooterData = {
  company: {
    name: string;
    description: string;
    logo: string;
    logoDark?: string;
  };
  columns: FooterColumn[];
  contactTitle: string;
  contact: FooterContactItem[];
  social: FooterSocialItem[];
  copyright: string;
  legal: { text: string; href: string }[];
};

export const microsisFooterData: FooterData = {
  company: {
    name: "MicroSIS.ai",
    description:
      "Applied intelligence infrastructure for regulated institutions. Engineered for determinism, provenance, and sovereignty.",
    logo: "/logo/microsis-mark.svg",
  },
  columns: [
    {
      title: "About Us",
      links: [
        { text: "About MicroSIS.ai", href: "/security.html#about" },
        { text: "Deployed Projects", href: "/projects.html#projects" },
        { text: "OpenClaw Architecture", href: "/architecture.html#architecture" },
        { text: "Security & BAA", href: "/security.html#security" },
      ],
    },
    {
      title: "Capabilities",
      links: [
        { text: "DocMind", href: "/capabilities.html#products", product: "docmind" },
        { text: "VoiceForge", href: "/capabilities.html#products", product: "voiceforge" },
        { text: "ComplianceAI", href: "/capabilities.html#products", product: "complianceai" },
        { text: "PredictFlow", href: "/capabilities.html#products", product: "predictflow" },
        { text: "GuardNet", href: "/capabilities.html#products", product: "guardnet" },
      ],
    },
    {
      title: "Helpful Links",
      links: [
        { text: "Solution Finder", href: "/workbench.html#finder" },
        { text: "Coordinate X-Ray", href: "/workbench.html#xray" },
        { text: "Interactive Workbench", href: "/workbench.html#playground" },
        { text: "Schedule Briefing", href: "/contact.html#demo", hasIndicator: true },
      ],
    },
  ],
  contactTitle: "Contact Us",
  contact: [
    {
      icon: Mail,
      text: "engineering@microsis.ai",
      href: "mailto:engineering@microsis.ai",
    },
    {
      icon: Phone,
      text: "+1 (800) 642-7674",
      href: "tel:+18006427674",
    },
    {
      icon: MapPin,
      text: "US & EU Sovereign Enclaves",
      isAddress: true,
    },
  ],
  social: [
    { icon: Github, label: "GitHub", href: "https://github.com/MicroSIS-LLC" },
    { icon: Twitter, label: "Twitter", href: "https://twitter.com" },
    { icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
  ],
  copyright: "\u00A9 2026 MicroSIS.ai \u00B7 MicroSIS LLC. All rights reserved.",
  legal: [
    { text: "Privacy", href: "/security.html#security" },
    { text: "Terms", href: "/security.html#security" },
    { text: "Security & BAA", href: "/security.html#security" },
  ],
};

type FooterLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

/** Plain anchor stand-in for `next/link`. */
function FooterLink({ href, children, ...rest }: FooterLinkProps) {
  const isExternal = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children}
    </a>
  );
}

const linkClass =
  "text-foreground/60 transition-colors hover:text-foreground rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 in-data-[theme=dark]:focus-visible:ring-[#2997FF]";

export type Footer4ColProps = {
  data?: FooterData;
  className?: string;
};

export function Footer4Col({
  data = microsisFooterData,
  className,
}: Footer4ColProps) {
  return (
    <footer
      className={cn(
        "bg-secondary dark:bg-secondary/20 border-foreground/10 mt-16 w-full place-self-end rounded-t-xl border-t",
        className,
      )}
    >
      <div className="mx-auto max-w-screen-xl px-4 pt-16 pb-6 sm:px-6 lg:px-8 lg:pt-24">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div>
            <div className="text-foreground flex items-center justify-center gap-2.5 sm:justify-start">
              <img
                src={data.company.logo}
                alt={data.company.name}
                width={38}
                height={38}
                loading="lazy"
                className="h-9 w-9 rounded-lg"
              />
              <span className="text-2xl font-bold tracking-tight">
                {data.company.name}
              </span>
            </div>

            <p className="text-foreground/60 mt-6 max-w-md text-center text-sm leading-relaxed sm:max-w-xs sm:text-left">
              {data.company.description}
            </p>

            <ul className="mt-8 flex justify-center gap-6 sm:justify-start md:gap-8">
              {data.social.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <FooterLink href={href} className={linkClass}>
                    <span className="sr-only">{label}</span>
                    <Icon className="size-5" aria-hidden="true" />
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4 lg:col-span-2">
            {data.columns.map((column) => (
              <div key={column.title} className="text-center sm:text-left">
                <p className="text-foreground text-sm font-semibold tracking-tight">
                  {column.title}
                </p>
                <ul className="mt-6 space-y-3 text-sm">
                  {column.links.map(({ text, href, hasIndicator, product }) => (
                    <li key={text}>
                      <FooterLink
                        href={href}
                        data-product={product}
                        className={cn(
                          linkClass,
                          hasIndicator &&
                            "group inline-flex items-center justify-center gap-1.5 sm:justify-start",
                        )}
                      >
                        <span>{text}</span>
                        {hasIndicator && (
                          <span
                            className="relative flex size-2"
                            aria-hidden="true"
                          >
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0071E3] opacity-75 motion-reduce:animate-none in-data-[theme=dark]:bg-[#2997FF]" />
                            <span className="relative inline-flex size-2 rounded-full bg-[#0071E3] in-data-[theme=dark]:bg-[#2997FF]" />
                          </span>
                        )}
                      </FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="text-center sm:text-left">
              <p className="text-foreground text-sm font-semibold tracking-tight">
                {data.contactTitle}
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {data.contact.map(({ icon: Icon, text, href, isAddress }) => {
                  const content = (
                    <>
                      <Icon
                        className="size-4 shrink-0 text-[#0071E3] in-data-[theme=dark]:text-[#2997FF]"
                        aria-hidden="true"
                      />
                      {isAddress ? (
                        <address className="-mt-0.5 flex-1 not-italic">
                          {text}
                        </address>
                      ) : (
                        <span className="min-w-0 flex-1 break-all">{text}</span>
                      )}
                    </>
                  );
                  return (
                    <li key={text}>
                      {href ? (
                        <FooterLink
                          href={href}
                          className={cn(
                            linkClass,
                            "flex items-center justify-center gap-1.5 sm:justify-start",
                          )}
                        >
                          {content}
                        </FooterLink>
                      ) : (
                        <div className="text-foreground/60 flex items-center justify-center gap-1.5 sm:justify-start">
                          {content}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        <div className="border-foreground/10 mt-12 border-t pt-6">
          <div className="text-center sm:flex sm:justify-between sm:text-left">
            <p className="text-foreground/60 text-xs">{data.copyright}</p>

            <ul className="mt-4 flex justify-center gap-5 text-xs sm:mt-0">
              {data.legal.map(({ text, href }) => (
                <li key={text}>
                  <FooterLink href={href} className={linkClass}>
                    {text}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer4Col;
