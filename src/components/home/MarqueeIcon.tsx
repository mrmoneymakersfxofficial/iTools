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

export type MarqueeIconKey =
  | "plane"
  | "truck"
  | "store"
  | "flame"
  | "headset"
  | "wrench"
  | "help"
  | "tag"
  | "shield"
  | "star"
  | "zap"
  | "phone"
  | "gift"
  | "clock"
  | "bag"
  | "sparkles";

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

export const MARQUEE_ICON_OPTIONS: Array<{ title: string; value: MarqueeIconKey }> = [
  { title: "✈️ Avión (Envíos)", value: "plane" },
  { title: "🚚 Camión (Despacho)", value: "truck" },
  { title: "🏪 Tienda (Recojos)", value: "store" },
  { title: "🔥 Llama (Oferta)", value: "flame" },
  { title: "🎧 Audífonos (Atención al Cliente)", value: "headset" },
  { title: "🔧 Llave (Servicio Técnico)", value: "wrench" },
  { title: "❓ Ayuda (Signo de Pregunta)", value: "help" },
  { title: "🏷️ Etiqueta (Descuento / Promo)", value: "tag" },
  { title: "🛡️ Escudo (Garantía)", value: "shield" },
  { title: "⭐ Estrella (Destacado)", value: "star" },
  { title: "⚡ Rayo (Express / Potencia)", value: "zap" },
  { title: "📞 Teléfono (Contacto)", value: "phone" },
  { title: "🎁 Regalo (Bonus / Combo)", value: "gift" },
  { title: "⏱️ Reloj (24H / Rápido)", value: "clock" },
  { title: "🛍️ Bolsa (Compra)", value: "bag" },
  { title: "✨ Destellos (Nuevo / VIP)", value: "sparkles" },
];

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
