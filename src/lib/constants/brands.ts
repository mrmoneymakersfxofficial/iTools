export const VALID_LOCAL_BRANDS = [
  "bahco", "bosch", "dca", "dewalt", "dong-cheng", "emtop", 
  "ingco", "kaili", "kamasa", "makita", "milwaukee", "sata", 
  "stanley", "toptul", "total", "tramontina", "truper", "wagner",
  "wurth", "3m", "honda", "klein-tools", "toro", "ego",
  "metabo-hpt", "flex", "stihl", "fein", "skil", "festool",
  "jet", "knaack"
];

export const BRAND_SHOWCASE_ORDER = [
  "milwaukee", "bosch", "dewalt", "makita", "stanley", "ingco", 
  "truper", "total", "toptul", "dong-cheng", "kamasa", "bahco", 
  "tramontina", "wagner", "sata", "emtop", "dca", "kaili"
];

export const BRAND_CONFIGS: Record<string, { bg: string; logoExt: string }> = {
  "milwaukee": { bg: "#DB001A", logoExt: "svg" },
  "bosch": { bg: "#002A54", logoExt: "svg" },
  "dewalt": { bg: "#FEBD17", logoExt: "svg" },
  "makita": { bg: "#E4002B", logoExt: "svg" },
  "stanley": { bg: "#FFC20F", logoExt: "svg" },
  "ingco": { bg: "#F39200", logoExt: "svg" },
  "truper": { bg: "#F37021", logoExt: "svg" },
  "total": { bg: "#00828A", logoExt: "svg" },
  "toptul": { bg: "#E31837", logoExt: "svg" },
  "dong-cheng": { bg: "#0055A4", logoExt: "svg" },
  "kamasa": { bg: "#FFE000", logoExt: "svg" },
  "bahco": { bg: "#F57B20", logoExt: "svg" },
  "tramontina": { bg: "#001689", logoExt: "svg" },
  "wagner": { bg: "#FFCE00", logoExt: "svg" },
  "sata": { bg: "#006747", logoExt: "svg" },
  "emtop": { bg: "#E1001A", logoExt: "svg" },
  "dca": { bg: "#008554", logoExt: "svg" },
  "kaili": { bg: "#0059D6", logoExt: "svg" },
  "wurth": { bg: "#CC0000", logoExt: "svg" },
  "3m": { bg: "#E60000", logoExt: "svg" },
  "honda": { bg: "#E4002B", logoExt: "svg" },
  "klein-tools": { bg: "#F58220", logoExt: "svg" },
  "toro": { bg: "#C8102E", logoExt: "svg" },
  "ego": { bg: "#00843D", logoExt: "svg" },
  "metabo-hpt": { bg: "#007A3D", logoExt: "svg" },
  "flex": { bg: "#D32F2F", logoExt: "svg" },
  "stihl": { bg: "#F37021", logoExt: "svg" },
  "fein": { bg: "#C8102E", logoExt: "svg" },
  "skil": { bg: "#D71920", logoExt: "svg" },
  "festool": { bg: "#004F34", logoExt: "svg" },
  "jet": { bg: "#C8102E", logoExt: "svg" },
  "knaack": { bg: "#8B5A2B", logoExt: "svg" }
};

export interface BrandColorEntry {
  brandName?: string;
  brandSlug?: string;
  bgColor?: string;
}

export function normalizeHexColor(color?: string): string | undefined {
  if (!color || typeof color !== "string") return undefined;
  const trimmed = color.trim();
  if (!trimmed) return undefined;
  const normalized = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(normalized)
    ? normalized.toUpperCase()
    : undefined;
}

export function normalizeSlugKey(slug?: string): string {
  if (!slug || typeof slug !== "string") return "";
  return slug.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
}

export function findSanityBrand<
  T extends { _id?: string; slug?: string | { current?: string } }
>(items: T[] | undefined, targetSlug: string): T | undefined {
  if (!items?.length) return undefined;
  const cleanTarget = targetSlug.toLowerCase().trim();
  const compactTarget = normalizeSlugKey(cleanTarget);

  const getSlug = (item: T) =>
    (typeof item.slug === "string" ? item.slug : item.slug?.current || "")
      .toLowerCase()
      .trim();

  return (
    items.find((item) => getSlug(item) === cleanTarget) ||
    items.find((item) => normalizeSlugKey(getSlug(item)) === compactTarget) ||
    items.find(
      (item) =>
        item._id === `brand-${cleanTarget}` ||
        item._id === `drafts.brand-${cleanTarget}`
    )
  );
}

export function resolveBrandBgColor(
  slug: string,
  brandColors?: BrandColorEntry[],
  itemBgColor?: string
): string | undefined {
  const cleanSlug = slug.toLowerCase().trim();
  const settingsEntry = brandColors?.find(
    (entry) => entry?.brandSlug?.toLowerCase().trim() === cleanSlug
  );
  return (
    normalizeHexColor(settingsEntry?.bgColor) ||
    normalizeHexColor(itemBgColor) ||
    BRAND_CONFIGS[cleanSlug]?.bg
  );
}
