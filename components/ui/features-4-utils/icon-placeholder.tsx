import * as React from "react";
import {
  Users,
  MessageCircle,
  History,
  Flashlight,
  Bot,
  Timer,
  ShieldCheck,
  Key,
  Fingerprint,
  Braces,
  GitBranch,
  type LucideIcon,
} from "lucide-react";

export interface IconPlaceholderProps extends React.SVGProps<SVGSVGElement> {
  lucide?: string;
  tabler?: string;
  hugeicons?: string;
  phosphor?: string;
  remixicon?: string;
  className?: string;
  size?: number | string;
}

const LUCIDE_ICON_MAP: Record<string, LucideIcon> = {
  Group: Users,
  Users: Users,
  MessageCircle: MessageCircle,
  History: History,
  Flashlight: Flashlight,
  Bot: Bot,
  Timer: Timer,
  ShieldCheck: ShieldCheck,
  Key: Key,
  Fingerprint: Fingerprint,
  Braces: Braces,
  GitBranch: GitBranch,
};

export function IconPlaceholder({
  lucide = "Braces",
  tabler: _tabler,
  hugeicons: _hugeicons,
  phosphor: _phosphor,
  remixicon: _remixicon,
  className,
  size,
  ...rest
}: IconPlaceholderProps) {
  const IconComponent = LUCIDE_ICON_MAP[lucide] || Braces;
  return <IconComponent className={className} size={size} {...rest} />;
}
