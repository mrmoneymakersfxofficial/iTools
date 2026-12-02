import type { AIProduct } from "./catalog-search";
import type { AdvisorContext, AdvisorResponse } from "./sales-advisor";

export type { AIProduct, AdvisorContext, AdvisorResponse };

export async function loadAICatalog() {
  return Promise.resolve();
}

export async function generateHeuristicResponse(
  msg: string,
  context: AdvisorContext = {}
): Promise<AdvisorResponse> {
  try {
    const res = await fetch("/api/catalog-ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg, context }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as AdvisorResponse;
    if (data && data.text) {
      return data;
    }
    throw new Error("Empty advisor payload");
  } catch {
    return {
      type: "text",
      text: "En este momento no pude consultar el catálogo automático. Para darte precios, stock y asesoría inmediata, comunícate con un asesor real por WhatsApp:",
      whatsappHandoff: true,
      whatsappPrefill: `Hola iTools, quiero asesoría sobre: "${msg}"`,
      context,
    };
  }
}
