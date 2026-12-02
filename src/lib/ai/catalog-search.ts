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
  limit?: number;
}

const KNOWN_BRANDS = [
  "milwaukee",
  "dewalt",
  "makita",
  "bosch",
  "stanley",
  "ingco",
  "total",
  "dong cheng",
  "dongcheng",
  "truper",
  "sata",
  "bahco",
  "toptul",
  "kamasa",
  "emtop",
  "dca",
  "wagner",
  "tramontina",
  "kaili",
  "ferrawyy",
  "jadever",
];

const STOP_WORDS = new Set([
  "el", "la", "los", "las", "un", "una", "unos", "unas", "de", "del", "para",
  "por", "con", "cual", "cuales", "es", "son", "que", "quiero", "necesito",
  "busco", "tienen", "tienes", "hay", "precio", "precios", "costo", "cuanto",
  "cuesta", "vale", "recomiendas", "recomienda", "recomendacion", "mejor",
  "mejores", "algo", "usar", "hacer", "trabajo", "como", "ver", "mostrar",
  "dame", "buscando", "comprar", "cotizar", "oferta", "ofertas", "promo",
  "promocion", "menos", "hasta", "soles", "maximo", "presupuesto", "entre",
  "ver", "filtrar", "modelo", "modelos", "mas", "economico", "economicos",
  "economica", "economicas", "barato", "baratos", "barata", "baratas",
  "herramienta", "herramientas", "maquina", "maquinas", "equipo", "equipos",
  "producto", "productos", "articulo", "articulos",
]);

const SYNONYM_MAP: Record<string, string[]> = {
  combos: ["combo"],
  taladros: ["taladro"],
  rotomartillos: ["rotomartillo"],
  amoladoras: ["amoladora"],
  esmeriles: ["amoladora"],
  sierras: ["sierra"],
  atornilladores: ["atornillador"],
  llaves: ["llave"],
  baterias: ["bateria"],
  cargadores: ["cargador"],
  repuestos: ["repuesto"],
  esmeril: ["amoladora"],
  pulidora: ["amoladora", "pulidora"],
  rotopercutor: ["rotomartillo"],
  martillo: ["rotomartillo", "demoledor", "martillo"],
  cemento: ["rotomartillo", "percutor"],
  concreto: ["rotomartillo", "percutor"],
  pared: ["rotomartillo", "percutor"],
  mecanica: ["impacto", "llave", "dados", "sata"],
  automotriz: ["impacto", "llave", "sata", "toptul"],
  madera: ["sierra", "caladora", "lijadora", "taladro"],
  carpinteria: ["sierra", "lijadora", "fresadora", "caladora"],
  metal: ["amoladora", "corte", "tronzadora"],
  drywall: ["atornillador", "taladro"],
  milwauke: ["milwaukee"],
  milwakee: ["milwaukee"],
  dewal: ["dewalt"],
  dongcheng: ["dong cheng", "dongcheng"],
  dong: ["dong cheng"],
  cheng: ["dong cheng"],
  bateria: ["bateria", "cargador"],
  inalambrico: ["inalambrico", "inalambrica"],
  inalambrica: ["inalambrica", "inalambrico"],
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

export function tokenizeQuery(rawQuery: string): string[] {
  const norm = normalizeText(rawQuery);
  const rawTokens = norm.split(/\s+/).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  const expanded: string[] = [];
  for (const tok of rawTokens) {
    const mapped = SYNONYM_MAP[tok];
    if (mapped) {
      expanded.push(mapped[0]);
    } else if (!/^\d+$/.test(tok) || tok.length >= 3) {
      expanded.push(tok);
    }
  }
  return Array.from(new Set(expanded)).slice(0, 5);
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
  const groq = `*[_type == "product" && !(_id in path("drafts.**")) && coalesce(isActive, true) == true && (${conditions})][0...36] ${PRODUCT_PROJECTION}`;
  const params: Record<string, string> = {};
  tokens.forEach((tok, i) => {
    params[`t${i}`] = `*${tok}*`;
  });
  return (await client.fetch(groq, params)) || [];
}

function normalizeProductRecord(p: any): AIProduct {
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

  return {
    _id: p._id,
    name: cleanDisplayText(p.name),
    slug: p.slug || "",
    sku: p.sku || "",
    brand: cleanDisplayText(p.brand),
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

export async function searchCatalogForAI(options: CatalogSearchOptions): Promise<AIProduct[]> {
  const limit = options.limit ?? 4;
  const tokens = tokenizeQuery(options.query);
  const brandHint = options.brandFilter || extractDetectedBrand(normalizeText(options.query));
  if (brandHint && !tokens.includes(brandHint)) {
    tokens.push(brandHint);
  }
  if (tokens.length === 0) return [];

  let raw = await fetchByTokens(tokens, "AND");
  if (raw.length < 3 && tokens.length > 1) {
    const orResults = await fetchByTokens(tokens, "OR");
    const existingIds = new Set(raw.map((r: any) => r._id));
    for (const item of orResults) {
      if (!existingIds.has(item._id)) {
        raw.push(item);
        existingIds.add(item._id);
      }
    }
  }

  const seen = new Set<string>();
  const normalized = raw
    .map(normalizeProductRecord)
    .filter((p) => p.slug && p.price > 0)
    .filter((p) => {
      if (options.maxPrice && p.price > options.maxPrice) return false;
      const key = (p.sku || p.slug || p._id).trim().toUpperCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  normalized.sort((a, b) => {
    const aText = normalizeText(`${a.name} ${a.brand || ""} ${a.category || ""}`);
    const bText = normalizeText(`${b.name} ${b.brand || ""} ${b.category || ""}`);
    const aMatches = tokens.filter((t) => aText.includes(t)).length;
    const bMatches = tokens.filter((t) => bText.includes(t)).length;
    if (bMatches !== aMatches) return bMatches - aMatches;

    if (options.sortCheapest) {
      return a.price - b.price;
    }

    const aScore = (a.image ? 4 : 0) + (a.stock > 0 ? 3 : 0) + (a.discountPct ? 2 : 0);
    const bScore = (b.image ? 4 : 0) + (b.stock > 0 ? 3 : 0) + (b.discountPct ? 2 : 0);
    return bScore - aScore;
  });

  return normalized.slice(0, limit);
}
