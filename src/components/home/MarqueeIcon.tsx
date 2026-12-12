"use client";

import {
  Plane,
  Truck,
  Store,
  Flame,
  Headset,
  Wrench,
  HelpCircle,
  Tag,
  ShieldCheck,
  Star,
  Zap,
  Phone,
  Gift,
  Clock,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import type { MarqueeIconKey } from "@/lib/constants/marquee";

const ICON_COMPONENTS: Record<MarqueeIconKey, React.ComponentType<{ className?: string }>> = {
  plane: Plane,
  truck: Truck,
  store: Store,
  flame: Flame,
  headset: Headset,
  wrench: Wrench,
  help: HelpCircle,
  tag: Tag,
  shield: ShieldCheck,
  star: Star,
  zap: Zap,
  phone: Phone,
  gift: Gift,
  clock: Clock,
  bag: ShoppingBag,
  sparkles: Sparkles,
};

export function MarqueeButtonIcon({
  customImageUrl,
  iconKey,
  defaultKey,
  alt,
}: {
  customImageUrl?: string | null;
  iconKey?: string | null;
  defaultKey: MarqueeIconKey;
  alt: string;
}) {
  if (customImageUrl) {
    return (
      <img
        src={customImageUrl}
        alt={alt}
        className="h-4 w-4 sm:h-5 sm:w-5 object-contain"
      />
    );
  }

  const normalized = (iconKey || defaultKey) as MarqueeIconKey;
  const IconComp = ICON_COMPONENTS[normalized] || ICON_COMPONENTS[defaultKey];

  return <IconComp className="h-4 w-4 sm:h-5 sm:w-5 text-white" />;
}
