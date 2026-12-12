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
