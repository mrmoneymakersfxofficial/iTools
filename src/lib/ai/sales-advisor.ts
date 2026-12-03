import {
  extractDetectedBrand,
  fetchFeaturedDealsInStock,
  normalizeText,
  searchCatalogForAI,
  type AIProduct,
} from "./catalog-search";
import { TOOL_FAMILIES, TRADE_PROFILES, type ToolFamily } from "./tool-families";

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
  const stockMsg =
    inStock > 0
      ? `${inStock} con **stock inmediato** para envío hoy`
      : "te confirmamos reposición inmediata por WhatsApp";
  return `${labelPrefix} (${range}; ${stockMsg}). Haz clic en cualquier tarjeta para comprarlo en 1 paso o escríbenos por WhatsApp si deseas cerrar con descuento especial.`;
}

export async function buildAdvisorReply(
  rawMessage: string,
  prevContext: AdvisorContext = {}
): Promise<AdvisorResponse> {
  const msg = rawMessage.trim();
  const norm = normalizeText(msg);

  // 1. Direct WhatsApp Human Handoff
  if (/(humano|persona real|asesor real|hablar con|comunicarme|vendedor|whatsapp|wsp|atencion al cliente|llamar|cotizacion formal|por mayor|mayorista|factura.*empresa|empresa.*ruc)/.test(norm)) {
    return {
      type: "text",
      text: "Con gusto te conecto ahora mismo con un **asesor técnico comercial humano de iTools Perú** para cotizaciones, descuentos por volumen o cierre directo por WhatsApp:",
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, vengo desde Toolsito IA y deseo hablar con un asesor sobre: "${msg}"`,
      suggestions: ["Ofertas con stock", "Combos en oferta"],
      context: prevContext,
    };
  }

  // 2. Greetings & Open Help ("hola", "ayuda", "que haces", "orientame")
  if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|saludos|hey|hi|hello|ayuda|help|que vendes|que tienes|orientame|asesoria)[!.,\s]*$/.test(norm)) {
    return {
      type: "text",
      text: "¡Hola! Soy **Toolsito IA**, tu asesor comercial experto en herramientas profesionales de **iTools Perú**.\n\nPara recomendarte el equipo ideal y ayudarte a cerrar tu compra al mejor precio, dime:\n• ¿Qué herramienta o código SKU buscas? (ej. *baterías Milwaukee*, *pistola de calor*, *taladro + impacto*)\n• O cuéntame en qué trabajas (*construcción, mecánica, carpintería, electricidad*).",
      suggestions: ["Ofertas con descuento", "Ver productos en stock", "Equipar taller mecánica", "Hablar con asesor WhatsApp"],
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, necesito asesoría para elegir herramientas.",
      context: prevContext,
    };
  }

  // 3. Courtesy / Checkout Help
  if (/^(gracias|muchas gracias|ok|perfecto|listo|excelente|genial)[!.,\s]*$/.test(norm)) {
    return {
      type: "text",
      text: "¡Para servirte! Aprovecha **envío GRATIS desde S/ 400** comprando directo en la web, o escríbenos por WhatsApp para coordinar tu despacho hoy mismo.",
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, estoy listo para cerrar mi compra.",
      context: prevContext,
    };
  }

  if (/(yape|plin|tarjeta|cuotas|metodo de pago|forma de pago|factura|boleta|como compro|quiero comprar|descuento adicional|mejor precio)/.test(norm)) {
    return {
      type: "text",
      text: "💳 **Compra rápida y segura**: entra al producto, presiona **Agregar al Carrito** y paga con **Tarjeta, Yape, Plin o transferencia** (emitimos **Boleta o Factura RUC**). Si llevas varios equipos o buscas precio especial por paquete, cotízalo directo con un asesor:",
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, quiero cerrar compra / consultar descuento sobre: "${prevContext.lastCategoryQuery || msg}"`,
      suggestions: ["Ofertas con descuento", "Ver productos en stock"],
      context: prevContext,
    };
  }

  if (/(donde estan|direccion|tienda fisica|local|los olivos|horario)/.test(norm)) {
    return {
      type: "text",
      text: "📍 Nuestra tienda principal está en **Av. Universitaria 4974, Los Olivos – Lima** (Tel: **01 607 0022**), con envíos garantizados a todo el Perú.",
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, consulto por recojo en tienda o despacho.",
      suggestions: ["Ver productos en stock", "Ofertas con descuento"],
      context: prevContext,
    };
  }

  if (/(garantia|original|servicio tecnico|reparacion|repuesto)/.test(norm) && !/(broca|disco|interruptor|carbon)/.test(norm)) {
    return {
      type: "text",
      text: "🛡️ Todas nuestras herramientas son **100% originales con garantía oficial en Perú** y respaldo de **Servicio Técnico Autorizado** (**936 085 056**).",
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, consulto por garantía o servicio técnico: "${msg}"`,
      context: prevContext,
    };
  }

  const detectedBrand = extractDetectedBrand(norm);
  const { maxPrice, sortCheapest } = extractBudget(norm);
  const families = detectToolFamilies(norm);
  const wantsCombo = families.some((f) => f.id === "combo");

  // 4. Stock Intent ("stock", "tienen stock?", "ver productos en stock")
  if (/(stock|disponible|disponibles|almacen|entrega hoy|inmediato)/.test(norm) && families.length === 0 && !detectedBrand) {
    if (prevContext.lastCategoryQuery) {
      const inStockMatches = await searchCatalogForAI({
        query: prevContext.lastCategoryQuery,
        brandFilter: prevContext.lastBrand,
        onlyInStock: true,
        limit: 4,
      });
      if (inStockMatches.length > 0) {
        return {
          type: "products",
          text: `✅ ¡Sí! Aquí tienes las opciones de **${prevContext.lastCategoryQuery}** con **stock físico disponible para despacho inmediato**:\n\n${summarizeResults(inStockMatches, "Stock verificado")}`,
          products: inStockMatches,
          whatsappHandoff: true,
          whatsappPrefill: `Hola iTools, quiero separar stock de: ${inStockMatches[0].name}`,
          suggestions: ["Cómo comprar", "Hablar con asesor WhatsApp"],
          context: prevContext,
        };
      }
    }
    const stockHighlights = await fetchFeaturedDealsInStock(4, false);
    if (stockHighlights.length > 0) {
      return {
        type: "products",
        text: "✅ Trabajamos con **stock real sincronizado con Bsale**. Aquí tienes 4 productos listos para envío hoy mismo (escríbeme el modelo exacto que buscas para verificar sus unidades o sepáralo por WhatsApp):",
        products: stockHighlights,
        whatsappHandoff: true,
        whatsappPrefill: "Hola iTools, quiero confirmar stock de una herramienta.",
        suggestions: ["Taladros Milwaukee", "Baterías Milwaukee", "Combos en oferta"],
        context: prevContext,
      };
    }
  }

  // 5. Offers / Promotions / Popular ("ofertas", "descuentos", "promociones", "recomendados")
  if (/(oferta|ofertas|descuento|descuentos|promocion|promociones|mas vendidos|recomendado|recomendados)/.test(norm) && families.length === 0 && !detectedBrand) {
    const hotDeals = await fetchFeaturedDealsInStock(4, true);
    if (hotDeals.length > 0) {
      return {
        type: "products",
        text: `🔥 **Ofertas destacadas con stock inmediato** en iTools Perú:\n\n${summarizeResults(hotDeals, "Oportunidades activas")}`,
        products: hotDeals,
        whatsappHandoff: true,
        whatsappPrefill: `Hola iTools, me interesa aprovechar la oferta de: ${hotDeals[0].name}`,
        suggestions: ["Combos en oferta", "Taladros Milwaukee", "Hablar con asesor WhatsApp"],
        context: prevContext,
      };
    }
  }

  // 6. Trade / Occupation Consultation (mecánica, construcción, carpintería, electricidad)
  const matchedTrade = families.length === 0 ? TRADE_PROFILES.find((tr) => tr.triggers.some((t) => norm.includes(t))) : undefined;
  if (matchedTrade) {
    const tradeLists = await Promise.all(
      matchedTrade.searchQueries.map((sq) =>
        searchCatalogForAI({
          query: `${sq.query} ${detectedBrand || ""}`.trim(),
          brandFilter: detectedBrand,
          coreNouns: sq.coreNouns,
          limit: 2,
        })
      )
    );
    const merged = dedupeProducts(tradeLists, 4);
    if (merged.length > 0) {
      return {
        type: "products",
        text: `🛠️ **Recomendación para ${matchedTrade.label}**: ${matchedTrade.advice}\n\n${summarizeResults(merged, "Kit sugerido")}`,
        products: merged,
        whatsappHandoff: true,
        whatsappPrefill: `Hola iTools, quiero cotizar herramientas para ${matchedTrade.label}.`,
        suggestions: ["Combos en oferta", "Cotizar todo por WhatsApp"],
        context: { lastBrand: detectedBrand, lastCategoryQuery: matchedTrade.searchQueries[0].query },
      };
    }
  }

  // 7. Brand Catalog Overview ("marcas", "que marcas manejan")
  if (/^(marcas|marca|que marcas|todas las marcas)$/.test(norm)) {
    return {
      type: "text",
      text: "🏆 Somos distribuidores oficiales en Perú de **Milwaukee, DeWalt, Makita, Bosch, Stanley, Ingco, Total, Dong Cheng, Truper, SATA, Bahco, Toptul, Emtop, DCA, Tramontina, Kamasa, Wagner y Kaili**.\n\nDime qué marca o herramienta prefieres y te muestro modelos con precio y stock:",
      suggestions: ["Baterías Milwaukee", "Taladros Bosch", "Rotomartillos Dong Cheng", "Combos Ingco"],
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, quiero cotizar herramientas por marca.",
      context: prevContext,
    };
  }

  // 8. Multi-Product Request
  if (families.length >= 2) {
    const nonCombo = families.filter((f) => f.id !== "combo");
    const targetFams = nonCombo.length > 0 ? nonCombo : families;
    const tasks = targetFams.map((f) =>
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
      tasks.unshift(
        searchCatalogForAI({
          query: `combo ${targetFams.map((f) => f.searchQuery).slice(0, 2).join(" ")} ${detectedBrand || ""}`.trim(),
          brandFilter: detectedBrand,
          coreNouns: ["combo", ...targetFams.flatMap((f) => f.coreNouns)],
          maxPrice,
          allowCombo: true,
          limit: 2,
        })
      );
    }
    const merged = dedupeProducts(await Promise.all(tasks), 6);
    if (merged.length > 0) {
      const labels = families.map((f) => `**${f.label}**`).join(" + ");
      return {
        type: "products",
        text: `Identifiqué tu búsqueda combinada (${labels}). ${summarizeResults(merged, "Opciones recomendadas para cada equipo")}`,
        products: merged,
        whatsappHandoff: true,
        whatsappPrefill: `Hola iTools, quiero cotizar: "${msg}"`,
        suggestions: ["Filtrar Milwaukee", "Filtrar DeWalt", "Cotizar todo por WhatsApp"],
        context: { lastBrand: detectedBrand || prevContext.lastBrand, lastCategoryQuery: targetFams[0].searchQuery },
      };
    }
  }

  // 9. Single Product / Brand / Follow-up Filter Search
  const isFollowUp =
    Boolean(prevContext.lastCategoryQuery) &&
    (Boolean(detectedBrand) || Boolean(maxPrice) || sortCheapest) &&
    families.length === 0 &&
    norm.split(/\s+/).length <= 4;

  const primaryFamily = families[0];
  const effectiveQuery = isFollowUp ? `${prevContext.lastCategoryQuery} ${detectedBrand || ""}`.trim() : msg;

  let products = await searchCatalogForAI({
    query: effectiveQuery,
    brandFilter: detectedBrand || (isFollowUp ? prevContext.lastBrand : undefined),
    coreNouns: primaryFamily?.coreNouns,
    maxPrice,
    sortCheapest,
    onlyInStock: /(solo con stock|en stock|con stock|entrega hoy)/.test(norm),
    allowCombo: wantsCombo,
    limit: 4,
  });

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
      notePrefix = `No encontré **${primaryFamily.label}** en **${detectedBrand.toUpperCase()}** publicados en web, pero sí estas excelentes alternativas:\n\n`;
    }
  }

  const nextContext: AdvisorContext = {
    lastBrand: detectedBrand || prevContext.lastBrand,
    lastCategoryQuery: primaryFamily?.searchQuery || (isFollowUp ? prevContext.lastCategoryQuery : msg),
  };

  if (products.length > 0) {
    const intro = primaryFamily
      ? `${notePrefix}${primaryFamily.tip}`
      : detectedBrand
        ? `Opciones recomendadas en **${detectedBrand.toUpperCase()}**:`
        : `Opciones encontradas para **"${msg}"**:`;
    return {
      type: "products",
      text: `${intro}\n\n${summarizeResults(products, "Resumen del catálogo")}`,
      products,
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, quiero asesoría para comprar: ${products[0].name} (SKU: ${products[0].sku || "web"})`,
      suggestions: detectedBrand ? ["Ver más económicos", "Solo con stock"] : ["Filtrar Milwaukee", "Filtrar DeWalt", "Solo con stock"],
      context: nextContext,
    };
  }

  // 10. Consultative Fallback -> WhatsApp Specialist
  return {
    type: "text",
    text: `Manejamos más de **7,500 ítems y repuestos** entre web y almacén central. El modelo exacto **"${msg}"** no figuró en línea, pero nuestro **asesor humano por WhatsApp** puede confirmarte disponibilidad o cotización en segundos:`,
    whatsappHandoff: true,
    whatsappPrefill: `Hola iTools, busco "${msg}" y necesito confirmación de stock/precio.`,
    suggestions: ["Ofertas con descuento", "Ver productos en stock", "Baterías Milwaukee"],
    context: prevContext,
  };
}
