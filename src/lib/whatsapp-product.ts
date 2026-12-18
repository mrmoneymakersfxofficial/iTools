export const PUBLIC_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://i-tools-steel.vercel.app")
).replace(/\/$/, "");

export const ITOOLS_WHATSAPP_NUMBER = "51936085056";

export interface ProductPricingSummary {
  finalPrice: number;
  originalStrikethrough: number | null;
  discountPercent: number;
}

export function computeProductPricing(input: {
  price?: number | null;
  salePrice?: number | null;
  comparePrice?: number | null;
}): ProductPricingSummary {
  const regularPrice = typeof input.price === "number" ? input.price : 0;
  const compareVal = typeof input.comparePrice === "number" ? input.comparePrice : 0;
  const saleVal = typeof input.salePrice === "number" ? input.salePrice : 0;

  const hasExplicitCompare = compareVal > regularPrice;
  const promoPrice = !hasExplicitCompare && saleVal > 0 && saleVal < regularPrice ? saleVal : null;
  const finalPrice = hasExplicitCompare ? regularPrice : promoPrice || regularPrice;
  const originalStrikethrough = hasExplicitCompare ? compareVal : promoPrice ? regularPrice : null;
  const discountPercent =
    originalStrikethrough && originalStrikethrough > finalPrice
      ? Math.floor(((originalStrikethrough - finalPrice) / originalStrikethrough) * 100)
      : 0;

  return { finalPrice, originalStrikethrough, discountPercent };
}

export interface ProductWhatsAppPayload {
  name: string;
  brandName?: string | null;
  sku?: string | null;
  priceFormatted: string;
  originalPriceFormatted?: string | null;
  discountPercent?: number;
  quantity?: number;
  slug: string;
  origin?: string;
}

export function getProductCanonicalUrl(slug: string, origin?: string): string {
  const base = (origin || PUBLIC_SITE_URL).replace(/\/$/, "");
  const cleanSlug = slug.replace(/^\/+/, "");
  return `${base}/producto/${cleanSlug}`;
}

export function buildProductWhatsAppMessage({
  name,
  brandName,
  sku,
  priceFormatted,
  originalPriceFormatted,
  discountPercent = 0,
  quantity = 1,
  slug,
  origin,
}: ProductWhatsAppPayload): string {
  const productUrl = getProductCanonicalUrl(slug, origin);
  const priceLine = originalPriceFormatted
    ? `\u{1F4B0} Precio: *${priceFormatted}* | Antes: ~${originalPriceFormatted}~${discountPercent > 0 ? ` (-${discountPercent}%)` : ""}`
    : `\u{1F4B0} Precio: *${priceFormatted}*`;

  const lines = [
    "\u{1F44B} Hola, estoy interesado en este producto:",
    "",
    `\u{1F6E0}\u{FE0F} Producto: ${name}`,
    ...(brandName ? [`\u{1F3F7}\u{FE0F} Marca: ${brandName}`] : []),
    ...(sku ? [`\u{1F522} SKU: ${sku}`] : []),
    priceLine,
    `\u{1F4E6} Cantidad: ${quantity}`,
    "",
    "\u{1F517} Enlace:",
    productUrl,
    "",
    "Gracias.",
  ];
  return lines.join("\n");
}

export function buildProductWhatsAppUrl(
  payload: ProductWhatsAppPayload,
  phone: string = ITOOLS_WHATSAPP_NUMBER
): string {
  const message = buildProductWhatsAppMessage(payload);
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
}
