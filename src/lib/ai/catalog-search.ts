import { client } from "@/sanity/client";

export interface AIProduct {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  brand?: string;
  category?: string;
  price: number;
  salePrice: number;
  comparePrice?: number | null;
  discountPct?: number;
  stock: number;
  shortDescription?: string;
  specs?: Array<{ key?: string; value?: string }>;
  image: string;
}

export interface CatalogSearchOptions {
  query: string;
  brandFilter?: string;
  maxPrice?: number;
  sortCheapest?: boolean;
  onlyInStock?: boolean;
  limit?: number;
  coreNouns?: string[];
  allowCombo?: boolean;
}

const KNOWN_BRANDS = [
  "milwaukee", "dewalt", "makita", "bosch", "stanley", "ingco", "total",
  "dong cheng", "dongcheng", "truper", "sata", "bahco", "toptul", "kamasa",
  "emtop", "dca", "wagner", "tramontina", "kaili", "ferrawyy", "jadever",
];

const STOP_WORDS = new Set([
  "el", "la", "los", "las", "un", "una", "unos", "unas", "de", "del", "para",
  "por", "con", "y", "e", "o", "u", "al", "en", "cual", "cuales", "es", "son",
  "que", "quiero", "necesito", "busco", "tienen", "tienes", "hay", "precio",
  "precios", "costo", "cuanto", "cuesta", "vale", "recomiendas", "recomienda",
  "recomendacion", "mejor", "mejores", "algo", "usar", "hacer", "trabajo",
  "como", "ver", "mostrar", "dame", "buscando", "comprar", "cotizar", "oferta",
  "ofertas", "promo", "promocion", "menos", "hasta", "soles", "maximo",
  "presupuesto", "entre", "filtrar", "modelo", "modelos", "mas", "economico",
  "economicos", "economica", "economicas", "barato", "baratos", "barata",
  "baratas", "herramienta", "herramientas", "maquina", "maquinas", "equipo",
  "equipos", "producto", "productos", "articulo", "articulos", "ademas",
  "tambien", "stock", "disponible", "disponibles", "ayuda",
]);

const MODIFIER_WORDS = new Set([
  "inalambrico", "inalambrica", "inalambricos", "inalambricas",
  "electrico", "electrica", "profesional", "industrial", "compacto",
  "compacta", "brushless", "carbones", "baretolls", "baretools", "baretool",
]);

const SYNONYM_MAP: Record<string, string> = {
  combos: "combo",
  taladros: "taladro",
  rotomartillos: "rotomartillo",
  rotopercutor: "rotomartillo",
  amoladoras: "amoladora",
  esmeriles: "amoladora",
  esmeril: "amoladora",
  pulidora: "amoladora",
  sierras: "sierra",
  atornilladores: "atornillador",
  llaves: "llave",
  baterias: "bateria",
  cargadores: "cargador",
  pistolas: "pistola",
  repuestos: "repuesto",
  soldadoras: "soldadora",
  compresores: "compresor",
  compresora: "compresor",
  hidrolavadoras: "hidrolavadora",
  lijadoras: "lijadora",
  brocas: "broca",
  discos: "disco",
  milwauke: "milwaukee",
  milwakee: "milwaukee",
  dewal: "dewalt",
  dongcheng: "dong cheng",
  dong: "dong cheng",
  cheng: "dong cheng",
};

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function cleanDisplayText(text?: string | null): string {
  if (!text) return "";
  return text
    .replace(/â„¢/g, "™")
    .replace(/Â®/g, "®")
    .replace(/Ã¡/g, "á")
    .replace(/Ã©/g, "é")
    .replace(/Ã­/g, "í")
    .replace(/Ã³/g, "ó")
    .replace(/Ãº/g, "ú")
    .replace(/Ã±/g, "ñ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractDetectedBrand(normalized: string): string | undefined {
  for (const b of KNOWN_BRANDS) {
    if (normalized.includes(b)) {
      return b === "dongcheng" ? "dong cheng" : b;
    }
  }
  return undefined;
}

export function tokenizeQuery(rawQuery: string, dropModifiers = false): string[] {
  const norm = normalizeText(rawQuery);
  const rawTokens = norm.split(/\s+/).filter((t) => {
    if (t.length < 2 || STOP_WORDS.has(t)) return false;
    if (dropModifiers && MODIFIER_WORDS.has(t)) return false;
    return true;
  });
  const expanded = rawTokens
    .map((tok) => SYNONYM_MAP[tok] || tok)
    .filter((tok) => !/^\d+$/.test(tok) || tok.length >= 2);
  return Array.from(new Set(expanded)).slice(0, 6);
}

const PRODUCT_PROJECTION = `{
  _id,
  name,
  "slug": slug.current,
  sku,
  "brand": brand->name,
  "category": category->name,
  price,
  salePrice,
  comparePrice,
  stock,
  shortDescription,
  specs[0...3] { key, value },
  "image": coalesce(image.asset->url, images[0].asset->url)
}`;

function buildTermClause(paramKey: string): string {
  return `(name match $${paramKey} || brand->name match $${paramKey} || category->name match $${paramKey} || sku match $${paramKey} || shortDescription match $${paramKey})`;
}

async function fetchByTokens(tokens: string[], mode: "AND" | "OR"): Promise<any[]> {
  if (tokens.length === 0) return [];
  const joiner = mode === "AND" ? " && " : " || ";
  const conditions = tokens.map((_, i) => buildTermClause(`t${i}`)).join(joiner);
  const groq = `*[_type == "product" && !(_id in path("drafts.**")) && coalesce(isActive, true) == true && (${conditions})][0...40] ${PRODUCT_PROJECTION}`;
  const params: Record<string, string> = {};
  tokens.forEach((tok, i) => {
    params[`t${i}`] = `*${tok}*`;
  });
  return (await client.fetch(groq, params)) || [];
}

export function normalizeProductRecord(p: any): AIProduct {
  const basePrice = typeof p.price === "number" ? p.price : 0;
  const hasExplicitCompare = Boolean(p.comparePrice && p.comparePrice > basePrice);
  const effectivePrice = hasExplicitCompare
    ? basePrice
    : p.salePrice && p.salePrice > 0 && p.salePrice < basePrice
      ? p.salePrice
      : basePrice;
  const comparePrice = hasExplicitCompare
    ? p.comparePrice
    : p.salePrice && p.salePrice > 0 && p.salePrice < basePrice
      ? basePrice
      : null;
  const discountPct =
    comparePrice && comparePrice > effectivePrice && effectivePrice > 0
      ? Math.round(((comparePrice - effectivePrice) / comparePrice) * 100)
      : 0;

  const cleanName = cleanDisplayText(p.name);
  const detectedBrand = cleanDisplayText(p.brand) || extractDetectedBrand(normalizeText(cleanName))?.toUpperCase() || "";

  return {
    _id: p._id,
    name: cleanName,
    slug: p.slug || "",
    sku: p.sku || "",
    brand: detectedBrand,
    category: cleanDisplayText(p.category),
    price: effectivePrice,
    salePrice: effectivePrice,
    comparePrice,
    discountPct,
    stock: typeof p.stock === "number" ? p.stock : 0,
    shortDescription: cleanDisplayText(p.shortDescription),
    specs: Array.isArray(p.specs) ? p.specs : [],
    image: p.image || "",
  };
}

function scoreProduct(p: AIProduct, coreNouns: string[], tokens: string[], allowCombo: boolean): number {
  const normName = normalizeText(p.name);
  const firstWords = normName.split(/\s+/).slice(0, 4).join(" ");
  const normCat = normalizeText(p.category || "");
  const fullText = `${normName} ${normalizeText(p.brand || "")} ${normCat}`;

  let score = tokens.filter((t) => fullText.includes(t)).length * 6;
  for (const noun of coreNouns) {
    if (firstWords.includes(noun)) score += 30;
    else if (normCat.includes(noun)) score += 18;
    else if (normName.includes(noun)) score += 8;
  }

  if (!allowCombo) {
    if (normName.startsWith("combo ")) score -= 18;
    if (normName.startsWith("adaptador ") && !coreNouns.includes("adaptador")) score -= 20;
    if (normName.startsWith("kit de sujecion") && !coreNouns.includes("sujecion")) score -= 16;
  }

  score += (p.stock > 0 ? 5 : 0) + (p.image ? 4 : 0) + (p.discountPct ? 2 : 0);
  return score;
}

export async function fetchFeaturedDealsInStock(limit = 4, onlyOffers = false): Promise<AIProduct[]> {
  const dealClause = onlyOffers ? "defined(salePrice) && salePrice > 0 && salePrice < price" : "price > 0";
  const groq = `*[_type == "product" && !(_id in path("drafts.**")) && coalesce(isActive, true) == true && stock > 0 && ${dealClause}] | order(defined(image.asset) desc, showInBestSellers desc, stock desc)[0...24] ${PRODUCT_PROJECTION}`;
  const raw = (await client.fetch(groq)) || [];
  const seen = new Set<string>();
  return raw
    .map(normalizeProductRecord)
    .filter((p: AIProduct) => {
      if (!p.slug || p.price <= 0 || p.stock <= 0) return false;
      const key = (p.sku || p.slug || p._id).toUpperCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a: AIProduct, b: AIProduct) => {
      const aScore = (a.image ? 8 : 0) + (a.discountPct || 0) * 0.4 + Math.min(a.stock, 20) * 0.2;
      const bScore = (b.image ? 8 : 0) + (b.discountPct || 0) * 0.4 + Math.min(b.stock, 20) * 0.2;
      return bScore - aScore;
    })
    .slice(0, limit);
}

export async function searchCatalogForAI(options: CatalogSearchOptions): Promise<AIProduct[]> {
  const limit = options.limit ?? 4;
  const fullTokens = tokenizeQuery(options.query, false);
  const coreTokens = tokenizeQuery(options.query, true);
  const brandHint = options.brandFilter || extractDetectedBrand(normalizeText(options.query));
  if (brandHint && !fullTokens.includes(brandHint)) fullTokens.push(brandHint);
  if (brandHint && !coreTokens.includes(brandHint)) coreTokens.push(brandHint);

  if (fullTokens.length === 0) return [];

  let raw = await fetchByTokens(fullTokens, "AND");
  if (raw.length === 0 && coreTokens.length > 0 && coreTokens.length < fullTokens.length) {
    raw = await fetchByTokens(coreTokens, "AND");
  }

  const nounsToVerify = options.coreNouns?.length
    ? options.coreNouns
    : coreTokens.filter((t) => !KNOWN_BRANDS.includes(t) && t !== "dong cheng");

  const seen = new Set<string>();
  const normalized = raw
    .map(normalizeProductRecord)
    .filter((p: AIProduct) => p.slug && p.price > 0)
    .filter((p: AIProduct) => {
      if (options.onlyInStock && p.stock <= 0) return false;
      if (options.maxPrice && p.price > options.maxPrice) return false;
      if (nounsToVerify.length > 0) {
        const hay = normalizeText(`${p.name} ${p.category || ""}`);
        if (!nounsToVerify.some((n) => hay.includes(n))) return false;
      }
      const key = (p.sku || p.slug || p._id).trim().toUpperCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  const allowCombo = options.allowCombo ?? /combo|kit/.test(normalizeText(options.query));
  normalized.sort((a: AIProduct, b: AIProduct) => {
    if (options.sortCheapest) return a.price - b.price;
    return scoreProduct(b, nounsToVerify, coreTokens, allowCombo) - scoreProduct(a, nounsToVerify, coreTokens, allowCombo);
  });

  return normalized.slice(0, limit);
}
