import {
  extractDetectedBrand,
  normalizeText,
  searchCatalogForAI,
  type AIProduct,
} from "./catalog-search";

export interface AdvisorContext {
  lastBrand?: string;
  lastCategoryQuery?: string;
}

export interface AdvisorResponse {
  type: "text" | "products";
  text: string;
  products?: AIProduct[];
  suggestions?: string[];
  whatsappHandoff?: boolean;
  whatsappPrefill?: string;
  context?: AdvisorContext;
}

interface ToolFamily {
  id: string;
  label: string;
  triggers: string[];
  searchQuery: string;
  coreNouns: string[];
  tip: string;
}

const TOOL_FAMILIES: ToolFamily[] = [
  {
    id: "pistola_calor",
    label: "Pistolas de Calor",
    triggers: ["pistola de calor", "decapador"],
    searchQuery: "pistola calor",
    coreNouns: ["pistola", "calor"],
    tip: "Las **Pistolas de Calor** (2000W) permiten regular flujo y temperatura para termoencogible, decapado o soldadura plástica.",
  },
  {
    id: "pistola_pintar",
    label: "Pistolas de Pintar",
    triggers: ["pistola de pintar", "pistola pintar", "pulverizador", "soplete"],
    searchQuery: "pistola pintar",
    coreNouns: ["pistola", "pintar"],
    tip: "Disponemos de **Pistolas de Pintar** eléctricas y a batería (HVLP) para acabados uniformes en madera, metal y muros.",
  },
  {
    id: "pistola_impacto",
    label: "Pistolas / Llaves de Impacto",
    triggers: ["pistola de impacto", "pistola impacto", "llave de impacto", "llaves de impacto", "atornillador de impacto"],
    searchQuery: "impacto",
    coreNouns: ["impacto"],
    tip: "Las **Llaves/Pistolas de Impacto** (cuadrante 1/2\" o 1/4\") entregan alto torque de arranque ideal para mecánica, pernos y fijaciones pesadas.",
  },
  {
    id: "rotomartillo",
    label: "Rotomartillos SDS",
    triggers: ["rotomartillo", "rotomartillos", "rotopercutor", "demoledor", "cincelador", "sds", "concreto", "cemento"],
    searchQuery: "rotomartillo",
    coreNouns: ["rotomartillo", "demoledor"],
    tip: "Para concreto y demolición elige **Rotomartillos SDS Plus/Max** con energía de impacto en Joules (J) sin sobrecargar el motor.",
  },
  {
    id: "taladro",
    label: "Taladros / Atornilladores",
    triggers: ["taladro", "taladros", "taladro percutor", "taladro atornillador", "atornillador", "atornilladores"],
    searchQuery: "taladro",
    coreNouns: ["taladro", "atornillador"],
    tip: "En **Taladros y Atornilladores**, los modelos Brushless 18V/20V ofrecen +30% de autonomía y torque superior.",
  },
  {
    id: "amoladora",
    label: "Amoladoras / Esmeriles",
    triggers: ["amoladora", "amoladoras", "esmeril", "esmeriles", "pulidora"],
    searchQuery: "amoladora",
    coreNouns: ["amoladora", "esmeril", "pulidora"],
    tip: "Las **Amoladoras Angulares** de 4-1/2\" destacan en corte ágil y las de 7\"/9\" en desbaste pesado continuo.",
  },
  {
    id: "sierra",
    label: "Sierras",
    triggers: ["sierra", "sierras", "caladora", "ingletadora", "tronzadora"],
    searchQuery: "sierra",
    coreNouns: ["sierra", "caladora", "ingletadora", "tronzadora"],
    tip: "Contamos con **Sierras Circulares, Caladoras e Ingletadoras** para cortes rectos o curvos en madera, melamina y metal.",
  },
  {
    id: "bateria",
    label: "Baterías",
    triggers: ["bateria", "baterias"],
    searchQuery: "bateria",
    coreNouns: ["bateria"],
    tip: "Verifica siempre la **plataforma de voltaje y amperaje (Ah)** compatible con tus equipos (ej. M18/M12 Milwaukee o 20V).",
  },
  {
    id: "cargador",
    label: "Cargadores",
    triggers: ["cargador", "cargadores"],
    searchQuery: "cargador",
    coreNouns: ["cargador"],
    tip: "Nuestros **Cargadores Rápidos** optimizan el tiempo de carga entre 4Ah y 8Ah protegiendo las celdas de litio.",
  },
  {
    id: "combo",
    label: "Combos / Kits",
    triggers: ["combo", "combos", "kit combo"],
    searchQuery: "combo",
    coreNouns: ["combo", "kit"],
    tip: "Los **Combos / Kits** combinan herramientas + baterías y reducen hasta 30% frente a comprarlos por separado.",
  },
  {
    id: "soldadora",
    label: "Soldadoras",
    triggers: ["soldadora", "soldadoras", "inverter"],
    searchQuery: "soldador",
    coreNouns: ["soldador", "soldadora"],
    tip: "Nuestras **Soldadoras Inverter** estabilizan el arco con menor consumo eléctrico para trabajos continuos.",
  },
  {
    id: "compresor",
    label: "Compresores",
    triggers: ["compresor", "compresora", "compresores"],
    searchQuery: "compresor",
    coreNouns: ["compresor"],
    tip: "Elige el **Compresor** según los litros del tanque y CFM requeridos para pintura o herramientas neumáticas.",
  },
  {
    id: "hidrolavadora",
    label: "Hidrolavadoras",
    triggers: ["hidrolavadora", "hidrolavadoras"],
    searchQuery: "hidrolavadora",
    coreNouns: ["hidrolavadora"],
    tip: "Evalúa presión (PSI/bar) y caudal para limpieza residencial, vehículos o mantenimiento industrial.",
  },
];

function extractBudget(normalized: string): { maxPrice?: number; sortCheapest: boolean } {
  const numMatch = normalized.match(/(?:menos de|hasta|maximo|presupuesto(?: de)?|s\/?\s*)\s*(\d{2,5})/);
  return {
    maxPrice: numMatch ? Number(numMatch[1]) : undefined,
    sortCheapest: /(barato|economico|economica|precio bajo|mas barato)/.test(normalized),
  };
}

function detectToolFamilies(normalized: string): ToolFamily[] {
  const matched: ToolFamily[] = [];
  for (const fam of TOOL_FAMILIES) {
    if (fam.id === "taladro" && normalized.includes("atornillador de impacto") && !normalized.includes("taladro")) {
      continue;
    }
    if (fam.triggers.some((t) => normalized.includes(t))) {
      matched.push(fam);
    }
  }
  return matched;
}

function dedupeProducts(lists: AIProduct[][], maxTotal: number): AIProduct[] {
  const seen = new Set<string>();
  const merged: AIProduct[] = [];
  const maxLen = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < maxLen && merged.length < maxTotal; i++) {
    for (const list of lists) {
      const p = list[i];
      if (!p) continue;
      const key = (p.sku || p.slug || p._id).toUpperCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(p);
        if (merged.length >= maxTotal) break;
      }
    }
  }
  return merged;
}

function summarizeResults(products: AIProduct[], labelPrefix: string): string {
  const inStock = products.filter((p) => p.stock > 0).length;
  const prices = products.map((p) => p.price).filter((n) => n > 0);
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const range = minP === maxP ? `S/ ${minP.toFixed(2)}` : `entre S/ ${minP.toFixed(2)} y S/ ${maxP.toFixed(2)}`;
  const stockMsg = inStock > 0 ? `${inStock} con stock inmediato` : "consulta disponibilidad de reposición inmediata";
  return `${labelPrefix} (precios ${range}; ${stockMsg}). Si deseas cotizar el pack completo o consultar otra variante, te conecto con un asesor por WhatsApp.`;
}

export async function buildAdvisorReply(
  rawMessage: string,
  prevContext: AdvisorContext = {}
): Promise<AdvisorResponse> {
  const msg = rawMessage.trim();
  const norm = normalizeText(msg);

  // 1. Direct WhatsApp Human Handoff
  if (
    /(humano|persona real|asesor real|hablar con|comunicarme|vendedor|whatsapp|wsp|atencion al cliente|llamar|cotizacion formal|por mayor|mayorista|factura.*empresa|empresa.*ruc)/.test(
      norm
    )
  ) {
    return {
      type: "text",
      text: "Con gusto te conecto ahora mismo con un **asesor técnico comercial humano de iTools Perú** por WhatsApp para cotizaciones, pedidos especiales o compras corporativas.",
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, vengo desde Toolsito IA y solicito atención de un asesor humano sobre: "${msg}"`,
      suggestions: ["Ver combos en oferta", "Consultar envíos a provincia"],
      context: prevContext,
    };
  }

  // 2. Greeting / Courtesy
  if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|saludos|hey|hi|hello)[!.,\s]*$/.test(norm)) {
    return {
      type: "text",
      text: "¡Hola! Soy **Toolsito IA**, asesor especialista de iTools Perú. Puedes pedirme un producto, comparar marcas o consultar **varios equipos a la vez** (ej. *taladro + pistola de impacto* o *baterías Milwaukee*).",
      suggestions: ["Baterías Milwaukee", "Pistola de calor", "Taladro + pistola de impacto", "Hablar con asesor WhatsApp"],
      context: prevContext,
    };
  }

  if (/^(gracias|muchas gracias|ok|perfecto|listo|excelente|genial)[!.,\s]*$/.test(norm)) {
    return {
      type: "text",
      text: "¡Con mucho gusto! Recuerda que tienes **envío gratis desde S/ 400** en el carrito o atención inmediata por WhatsApp si deseas cerrar tu compra.",
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, estoy revisando opciones en la web y deseo cerrar mi compra.",
      context: prevContext,
    };
  }

  // 3. Store / Shipping / Warranty / Payments
  if (/(donde estan|direccion|tienda fisica|local|los olivos|horario)/.test(norm)) {
    return {
      type: "text",
      text: "Nuestra tienda está en **Av. Universitaria 4974, Los Olivos – Lima** (Tel: **01 607 0022**), con despachos garantizados a todo el Perú.",
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, quiero consultar sobre recojo en tienda o envío.",
      suggestions: ["Taladros disponibles", "Combos en oferta"],
      context: prevContext,
    };
  }

  if (/(envio|delivery|provincia|reparto|cuanto tarda|llega)/.test(norm) && !/(taladro|sierra|milwaukee|dewalt|bosch|makita|ingco|combo|bateria|pistola)/.test(norm)) {
    return {
      type: "text",
      text: "🚚 **Envíos a todo el Perú**: **Gratis desde S/ 400** • Lima 24–48h hábiles • Provincias 2–4 días hábiles vía courier certificado.",
      suggestions: ["Baterías Milwaukee", "Combos en oferta", "Hablar con asesor"],
      context: prevContext,
    };
  }

  if (/(garantia|original|servicio tecnico|reparacion|repuesto)/.test(norm)) {
    return {
      type: "text",
      text: "🛡️ Productos **100% originales con garantía oficial de marca** en Perú y **Servicio Técnico autorizado** (**936 085 056**). Si necesitas diagnóstico o repuestos específicos, contáctanos por WhatsApp:",
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, consulto por garantía o servicio técnico: "${msg}"`,
      context: prevContext,
    };
  }

  if (/(yape|plin|tarjeta|cuotas|metodo de pago|forma de pago|factura|boleta)/.test(norm)) {
    return {
      type: "text",
      text: "💳 Aceptamos **Tarjetas de crédito/débito, Yape, Plin y transferencias**, con **Boleta o Factura (RUC)** directa en el checkout o vía WhatsApp.",
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, quiero coordinar el pago o factura de un pedido.",
      context: prevContext,
    };
  }

  // 4. Multi-Item or Single-Item Catalog Advisory Search
  const detectedBrand = extractDetectedBrand(norm);
  const { maxPrice, sortCheapest } = extractBudget(norm);
  const families = detectToolFamilies(norm);
  const wantsCombo = families.some((f) => f.id === "combo");

  // Case A: 2+ distinct products/families mentioned in the same prompt
  if (families.length >= 2) {
    const nonComboFamilies = families.filter((f) => f.id !== "combo");
    const targetFamilies = nonComboFamilies.length > 0 ? nonComboFamilies : families;

    const searchTasks = targetFamilies.map((f) =>
      searchCatalogForAI({
        query: `${f.searchQuery} ${detectedBrand || ""}`.trim(),
        brandFilter: detectedBrand,
        coreNouns: f.coreNouns,
        maxPrice,
        sortCheapest,
        allowCombo: wantsCombo,
        limit: 2,
      })
    );

    if (wantsCombo) {
      searchTasks.unshift(
        searchCatalogForAI({
          query: `combo ${targetFamilies.map((f) => f.searchQuery).slice(0, 2).join(" ")} ${detectedBrand || ""}`.trim(),
          brandFilter: detectedBrand,
          coreNouns: ["combo", ...targetFamilies.flatMap((f) => f.coreNouns)],
          maxPrice,
          allowCombo: true,
          limit: 2,
        })
      );
    }

    const lists = await Promise.all(searchTasks);
    const merged = dedupeProducts(lists, 6);

    if (merged.length > 0) {
      const requestedLabels = families.map((f) => `**${f.label}**`).join(" + ");
      return {
        type: "products",
        text: `Identifiqué tu búsqueda combinada (${requestedLabels}). ${summarizeResults(
          merged,
          "Aquí tienes opciones reales para cada equipo"
        )}`,
        products: merged,
        whatsappHandoff: true,
        whatsappPrefill: `Hola iTools, quiero cotizar varios equipos: "${msg}"`,
        suggestions: ["Filtrar en Milwaukee", "Filtrar en DeWalt", "Cotizar todo por WhatsApp"],
        context: {
          lastBrand: detectedBrand || prevContext.lastBrand,
          lastCategoryQuery: targetFamilies[0].searchQuery,
        },
      };
    }
  }

  // Case B: Follow-up brand/budget filter ("en milwaukee", "menos de 500")
  const isFilterFollowUp =
    Boolean(prevContext.lastCategoryQuery) &&
    (Boolean(detectedBrand) || Boolean(maxPrice) || sortCheapest) &&
    families.length === 0 &&
    norm.split(/\s+/).length <= 4;

  const primaryFamily = families[0];
  const effectiveQuery = isFilterFollowUp
    ? `${prevContext.lastCategoryQuery} ${detectedBrand || ""}`.trim()
    : msg;

  let products = await searchCatalogForAI({
    query: effectiveQuery,
    brandFilter: detectedBrand || (isFilterFollowUp ? prevContext.lastBrand : undefined),
    coreNouns: primaryFamily?.coreNouns,
    maxPrice,
    sortCheapest,
    allowCombo: wantsCombo,
    limit: 4,
  });

  // Fallback inside the SAME requested tool family (e.g., requested "pistola de calor" in brand X -> show available "pistola de calor")
  let notePrefix = "";
  if (products.length === 0 && primaryFamily && detectedBrand) {
    products = await searchCatalogForAI({
      query: primaryFamily.searchQuery,
      coreNouns: primaryFamily.coreNouns,
      maxPrice,
      sortCheapest,
      allowCombo: wantsCombo,
      limit: 4,
    });
    if (products.length > 0) {
      notePrefix = `No encontré **${primaryFamily.label}** en **${detectedBrand.toUpperCase()}** publicados en web, pero sí estas alternativas disponibles:\n\n`;
    }
  }

  const nextContext: AdvisorContext = {
    lastBrand: detectedBrand || prevContext.lastBrand,
    lastCategoryQuery: primaryFamily?.searchQuery || (isFilterFollowUp ? prevContext.lastCategoryQuery : msg),
  };

  if (products.length > 0) {
    const requestedWirelessMissing =
      /(inalambric|bateria)/.test(norm) &&
      !products.some((p) => /inalambr|20v|18v|12v|m18|m12|bateria/.test(normalizeText(p.name)));

    const intro = primaryFamily
      ? `${notePrefix}${primaryFamily.tip}${
          requestedWirelessMissing
            ? "\n\n⚠️ *Nota:* Los modelos disponibles en línea para este ítem son con cable/220V. Si buscas versión a batería bajo pedido, consúltanos por WhatsApp."
            : ""
        }`
      : detectedBrand
        ? `Opciones disponibles en **${detectedBrand.toUpperCase()}**:`
        : `Resultados encontrados para **"${msg}"**:`;

    return {
      type: "products",
      text: `${intro}\n\n${summarizeResults(products, "Resumen del catálogo")}`,
      products,
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, consulto por ${products[0].name} (SKU: ${products[0].sku || "web"})`,
      suggestions: detectedBrand
        ? ["Ver más económicos", "Hablar con asesor WhatsApp"]
        : ["Filtrar Milwaukee", "Filtrar DeWalt", "Filtrar Ingco / Económico"],
      context: nextContext,
    };
  }

  // 5. Honest No-Match + Instant Human Escalation
  return {
    type: "text",
    text: `No encontré un ítem exacto publicado en línea para **"${msg}"** (o podría encontrarse disponible en almacén / bajo pedido especial).\n\nEscríbele directo a nuestro **asesor humano por WhatsApp** para confirmarte stock y precio al instante:`,
    whatsappHandoff: true,
    whatsappPrefill: `Hola iTools, busco "${msg}" y necesito cotización o disponibilidad en almacén.`,
    suggestions: ["Baterías Milwaukee", "Pistola de calor", "Rotomartillos", "Combos en oferta"],
    context: nextContext,
  };
}
