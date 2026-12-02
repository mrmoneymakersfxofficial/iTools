import { NextRequest, NextResponse } from "next/server";
import { searchCatalogForAI } from "@/lib/ai/catalog-search";
import { buildAdvisorReply, type AdvisorContext } from "@/lib/ai/sales-advisor";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const query = req.nextUrl.searchParams.get("q")?.trim() || "";
    if (query.length < 2) {
      return NextResponse.json({ products: [] });
    }
    const products = await searchCatalogForAI({ query, limit: 6 });
    return NextResponse.json({ products });
  } catch (error) {
    console.error("[Catalog AI GET] Error:", error);
    return NextResponse.json({ products: [] }, { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      message?: string;
      context?: AdvisorContext;
    };
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json({
        type: "text",
        text: "¡Hola! Escríbeme qué herramienta o trabajo necesitas realizar y te recomiendo la mejor opción.",
        suggestions: ["Taladros Milwaukee", "Rotomartillo concreto", "Combos en oferta"],
      });
    }

    const reply = await buildAdvisorReply(message, body?.context || {});
    return NextResponse.json(reply);
  } catch (error) {
    console.error("[Catalog AI POST] Error:", error);
    return NextResponse.json({
      type: "text",
      text: "Tuve un inconveniente temporal consultando el catálogo en línea. Para atenderte sin demora, puedes hablar directo con un asesor real por WhatsApp:",
      whatsappHandoff: true,
      whatsappPrefill: "Hola iTools, necesito asesoría para elegir una herramienta.",
    });
  }
}
