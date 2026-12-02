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

interface TechnicalGuide {
  keywords: string[];
  searchQuery: string;
  expertTip: string;
}

const TECHNICAL_GUIDES: TechnicalGuide[] = [
  {
    keywords: ["concreto", "pared", "muro", "ladrillo", "cemento", "demoler", "rotomartillo", "sds"],
    searchQuery: "rotomartillo",
    expertTip:
      "Para concreto y albañilería exigente te recomiendo un **Rotomartillo SDS Plus** (tiene energía de impacto en Joules superior a un taladro percutor convencional y no quema el motor).",
  },
  {
    keywords: ["taladro", "perforar", "atornillar", "broca", "inalambrico", "inalambrica"],
    searchQuery: "taladro",
    expertTip:
      "Si buscas versatilidad diaria, prioriza un **Taladro Percutor Brushless** (sin carbones: +30% autonomía y mayor vida útil). Para obra continua elige 18V/20V; para instalaciones ligeras 12V.",
  },
  {
    keywords: ["mecanica", "automotriz", "tuerca", "llanta", "camion", "carro", "impacto", "torque"],
    searchQuery: "llave de impacto",
    expertTip:
      "En mecánica automotriz necesitas alto torque de arranque: **1/2\" (400–880 Nm)** cubre ruedas y suspensión ligera, y **3/4\" o 1\"** para camión y maquinaria pesada.",
  },
  {
    keywords: ["amoladora", "esmeril", "pulidora", "cortar metal", "fierro", "acero", "desbaste"],
    searchQuery: "amoladora",
    expertTip:
      "Para corte y desbaste en metal te conviene una **Amoladora Angular 4-1/2\"** (ágil a una mano) o **7\"/9\"** para jornadas industriales de corte grueso.",
  },
  {
    keywords: ["madera", "carpinteria", "melamina", "mueble", "sierra", "cortar madera"],
    searchQuery: "sierra",
    expertTip:
      "Para carpintería y melamina con acabado limpio, busca **Sierras Circulares o Caladoras** con control de profundidad y hoja de múltiples dientes.",
  },
  {
    keywords: ["combo", "kit", "empezar", "taller completo", "ahorrar"],
    searchQuery: "combo",
    expertTip:
      "Los **Combos / Kits con baterías incluidas** te ahorran hasta un 30% frente a comprar herramientas y cargador por separado.",
  },
];

function extractBudget(normalized: string): { maxPrice?: number; sortCheapest: boolean } {
  const numMatch = normalized.match(/(?:menos de|hasta|maximo|presupuesto(?: de)?|s\/?\s*)\s*(\d{2,5})/);
  const maxPrice = numMatch ? Number(numMatch[1]) : undefined;
  const sortCheapest = /(barato|economico|economica|precio bajo|mas barato)/.test(normalized);
  return { maxPrice, sortCheapest };
}

function buildClosingPrompt(products: AIProduct[], hasBrand: boolean): string {
  const first = products[0];
  const inStockCount = products.filter((p) => p.stock > 0).length;
  const stockNote =
    inStockCount > 0
      ? "Tenemos stock disponible para despacho inmediato (envío a todo el Perú)."
      : "Puedes revisar la ficha de cada modelo o confirmar reposición inmediata por WhatsApp.";
  const refineNote = hasBrand
    ? "¿Te gustaría que coticemos alguno con envío o prefieres hablar con un asesor por WhatsApp?"
    : `Si deseas, dime tu marca favorita (Milwaukee, DeWalt, Makita, Bosch, Ingco o Dong Cheng) o presiona sobre **${first.name.slice(0, 35)}...** para comprarlo ahora.`;
  return `${stockNote} ${refineNote}`;
}

export async function buildAdvisorReply(
  rawMessage: string,
  prevContext: AdvisorContext = {}
): Promise<AdvisorResponse> {
  const msg = rawMessage.trim();
  const norm = normalizeText(msg);

  // 1. Escalation / Human Advisor explicitly requested
  if (
    /(humano|persona real|asesor real|hablar con|comunicarme|vendedor|whatsapp|wsp|atencion al cliente|llamar|cotizacion formal|por mayor|mayorista|factura.*empresa|empresa.*ruc)/.test(
      norm
    )
  ) {
    return {
      type: "text",
      text: "Con gusto te conecto ahora mismo con un **asesor técnico comercial humano de iTools Perú** para atender tu cotización, venta corporativa o consulta especializada por WhatsApp.",
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, vengo desde Toolsito IA y solicito atención de un asesor humano sobre: "${msg}"`,
      suggestions: ["Ver combos en oferta", "Consultar envíos a provincia"],
      context: prevContext,
    };
  }

  // 2. Greeting
  if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|saludos|hey|hi|hello)[!.,\s]*$/.test(norm)) {
    return {
      type: "text",
      text: "¡Hola! Soy **Toolsito IA**, asesor técnico especialista de iTools Perú (+7,500 herramientas originales). Cuéntame qué trabajo vas a realizar o qué marca/modelo buscas y te recomiendo la mejor opción para tu presupuesto.",
      suggestions: [
        "Recomiéndame un taladro Milwaukee",
        "Busco rotomartillo para concreto",
        "Combos en oferta",
        "Hablar con asesor WhatsApp",
      ],
      context: prevContext,
    };
  }

  // 3. Thanks / Closing courtesy
  if (/^(gracias|muchas gracias|ok|perfecto|listo|excelente|genial)[!.,\s]*$/.test(norm)) {
    return {
      type: "text",
      text: "¡A ti por escribirnos! Cuando estés listo puedes añadir tu herramienta al carrito con **envío gratis desde S/ 400**, o escribirnos por WhatsApp si deseas cerrar tu pedido con un asesor.",
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, estoy revisando productos en la web y quiero cerrar mi compra.",
      context: prevContext,
    };
  }

  // 4. Shipping / Store location / Warranty / Payments
  if (/(donde estan|direccion|tienda fisica|local|los olivos|horario)/.test(norm)) {
    return {
      type: "text",
      text: "Nuestra tienda principal está en **Av. Universitaria 4974, Los Olivos – Lima** (Tel: **01 607 0022**), y despachamos con total garantía a todo el Perú. ¿Buscas alguna herramienta para recoger o enviar?",
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, quiero consultar por recojo en tienda o envío.",
      suggestions: ["Taladros disponibles", "Amoladoras", "Hablar con asesor"],
      context: prevContext,
    };
  }

  if (/(envio|delivery|provincia|reparto|cuanto tarda|llega)/.test(norm) && !/(taladro|sierra|milwaukee|dewalt|bosch|makita|ingco|combo)/.test(norm)) {
    return {
      type: "text",
      text: "🚚 **Envíos a todo el Perú**:\n• **Envío GRATIS** en compras mayores a **S/ 400**.\n• **Lima Metropolitana**: 24h a 48h hábiles.\n• **Provincias**: 2 a 4 días hábiles vía courier certificado.\n\n¿Qué herramienta deseas cotizar hoy?",
      suggestions: ["Taladros inalámbricos", "Combos en oferta", "Hablar con asesor"],
      context: prevContext,
    };
  }

  if (/(garantia|original|servicio tecnico|reparacion|repuesto)/.test(norm)) {
    return {
      type: "text",
      text: "🛡️ Todas nuestras herramientas son **100% originales con garantía oficial de marca** en Perú. Además contamos con **Servicio Técnico Oficial** (tel/WhatsApp **936 085 056**). Si buscas repuestos o diagnóstico específico, te derivo directo con un asesor técnico:",
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, necesito soporte sobre garantía / servicio técnico / repuestos: "${msg}"`,
      suggestions: ["Ver herramientas Milwaukee", "Ver repuestos"],
      context: prevContext,
    };
  }

  if (/(yape|plin|tarjeta|cuotas|metodo de pago|forma de pago|factura|boleta)/.test(norm)) {
    return {
      type: "text",
      text: "💳 Aceptamos **Tarjetas de crédito/débito, Yape, Plin y transferencias**, y emitimos **Boleta o Factura electrónica (RUC)** directamente en el checkout. ¿Quieres que te ayude a elegir un equipo o prefieres finalizar tu cotización por WhatsApp?",
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, quiero coordinar mi pago / factura para un pedido.",
      suggestions: ["Combos en oferta", "Llaves de impacto", "Asesor WhatsApp"],
      context: prevContext,
    };
  }

  // 5. Technical Advice + Live Catalog Search (with session context carry-over)
  const detectedBrand = extractDetectedBrand(norm);
  const { maxPrice, sortCheapest } = extractBudget(norm);
  const matchedGuide = TECHNICAL_GUIDES.find((g) => g.keywords.some((kw) => norm.includes(kw)));

  // Carry over previous category if user only replied with a brand/budget filter ("en milwaukee", "menos de 500")
  const isFilterFollowUp =
    Boolean(prevContext.lastCategoryQuery) &&
    (Boolean(detectedBrand) || Boolean(maxPrice) || sortCheapest) &&
    norm.split(/\s+/).length <= 4 &&
    !matchedGuide;

  const effectiveQuery = isFilterFollowUp
    ? `${prevContext.lastCategoryQuery} ${detectedBrand || ""}`.trim()
    : matchedGuide && norm.split(/\s+/).length >= 3 && !norm.includes(matchedGuide.searchQuery)
      ? `${matchedGuide.searchQuery} ${detectedBrand || ""}`.trim()
      : msg;

  let products = await searchCatalogForAI({
    query: effectiveQuery,
    brandFilter: detectedBrand || (isFilterFollowUp ? prevContext.lastBrand : undefined),
    maxPrice,
    sortCheapest,
    limit: 4,
  });

  // Fallback if brand + tight category yielded nothing: search by guide or brand alone
  if (products.length === 0 && detectedBrand) {
    products = await searchCatalogForAI({
      query: detectedBrand,
      maxPrice,
      sortCheapest,
      limit: 4,
    });
  } else if (products.length === 0 && matchedGuide) {
    products = await searchCatalogForAI({
      query: matchedGuide.searchQuery,
      maxPrice,
      sortCheapest,
      limit: 4,
    });
  }

  const nextContext: AdvisorContext = {
    lastBrand: detectedBrand || prevContext.lastBrand,
    lastCategoryQuery: matchedGuide?.searchQuery || (detectedBrand && isFilterFollowUp ? prevContext.lastCategoryQuery : msg),
  };

  if (products.length > 0) {
    const introParts: string[] = [];
    if (matchedGuide) {
      introParts.push(matchedGuide.expertTip);
    } else if (detectedBrand) {
      introParts.push(
        `Excelente elección en **${detectedBrand.toUpperCase()}**. Estas son las opciones más recomendadas de nuestro catálogo:`
      );
    } else {
      introParts.push(`Estas son las mejores opciones disponibles para **"${msg}"**:`);
    }
    introParts.push(buildClosingPrompt(products, Boolean(detectedBrand)));

    return {
      type: "products",
      text: introParts.join("\n\n"),
      products,
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, me interesa asesoría para comprar: ${products[0].name} (SKU: ${products[0].sku || "web"})`,
      suggestions: detectedBrand
        ? ["Ver modelos más económicos", "Ver combos en oferta", "Asesor por WhatsApp"]
        : ["Filtrar Milwaukee", "Filtrar DeWalt", "Filtrar Ingco / Económico"],
      context: nextContext,
    };
  }

  // 6. Fallback with direct Human Advisor / WhatsApp handoff — NEVER leave customer stuck
  return {
    type: "text",
    text: `No encontré un modelo exacto en línea para **"${msg}"**, o quizá requieres una medida/amperaje especial bajo pedido.\n\nTe recomiendo escribirle directo a nuestro **asesor humano por WhatsApp** para revisar stock de almacén y darte el mejor precio al instante:`,
    whatsappHandoff: true,
    whatsappPrefill: `Hola iTools, busco "${msg}" y no lo ubiqué en el catálogo web. ¿Me pueden ayudar?`,
    suggestions: ["Taladros Milwaukee", "Rotomartillos Bosch", "Amoladoras", "Combos en oferta"],
    context: prevContext,
  };
}
