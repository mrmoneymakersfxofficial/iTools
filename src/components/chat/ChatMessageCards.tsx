"use client";

import Link from "next/link";
import { Package, MessageCircle, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { AIProduct } from "@/lib/ai/catalog-search";

export function buildWhatsAppLink(baseUrl: string, text?: string): string {
  const cleanBase = baseUrl || "https://wa.me/51936085056";
  if (!text) return cleanBase;
  const separator = cleanBase.includes("?") ? "&" : "?";
  return `${cleanBase}${separator}text=${encodeURIComponent(text)}`;
}

export function FormattedAdvisorText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <div className="whitespace-pre-wrap text-[13px] leading-relaxed">
      {parts.map((part, idx) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={idx} className="font-bold">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </div>
  );
}

export function ChatProductList({
  products,
  onSelectProduct,
}: {
  products: AIProduct[];
  onSelectProduct: () => void;
}) {
  return (
    <div className="mt-2.5 flex flex-col gap-2">
      {products.map((p) => (
        <Link
          href={`/producto/${p.slug}`}
          key={p._id}
          onClick={onSelectProduct}
          className="flex items-center gap-2.5 p-2 rounded-xl bg-gray-50 hover:bg-red-50/40 transition-colors border border-gray-200/80 group"
        >
          <div className="w-12 h-12 rounded-lg bg-white shrink-0 overflow-hidden border border-gray-200 flex items-center justify-center">
            {p.image ? (
              <img src={p.image} alt={p.name} className="w-full h-full object-contain p-1" />
            ) : (
              <Package className="w-5 h-5 text-gray-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              {p.brand && (
                <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-gray-200 text-gray-700">
                  {p.brand}
                </span>
              )}
              {!!p.discountPct && p.discountPct > 0 && (
                <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#E60000] text-white">
                  -{p.discountPct}%
                </span>
              )}
              <span
                className={`text-[9px] font-semibold ${
                  p.stock > 0 ? "text-emerald-600" : "text-amber-600"
                }`}
              >
                {p.stock > 0 ? `Stock: ${p.stock} u.` : "Consultar"}
              </span>
            </div>
            <p className="text-[11px] font-bold text-gray-900 line-clamp-2 leading-snug group-hover:text-[#D1001C]">
              {p.name}
            </p>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xs font-black text-[#D1001C]">{formatPrice(p.price)}</span>
              {p.comparePrice && p.comparePrice > p.price && (
                <span className="text-[10px] text-gray-400 line-through">
                  {formatPrice(p.comparePrice)}
                </span>
              )}
            </div>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#D1001C] shrink-0" />
        </Link>
      ))}
    </div>
  );
}

export function WhatsAppHandoffButton({
  whatsappUrl,
  prefill,
}: {
  whatsappUrl: string;
  prefill?: string;
}) {
  return (
    <a
      href={buildWhatsAppLink(whatsappUrl, prefill)}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2.5 flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold shadow-sm transition-colors"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span>Hablar con Asesor Real (WhatsApp)</span>
    </a>
  );
}

export function SuggestionChips({
  suggestions,
  onPick,
  disabled,
}: {
  suggestions: string[];
  onPick: (text: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {suggestions.map((item) => (
        <button
          key={item}
          type="button"
          disabled={disabled}
          onClick={() => onPick(item)}
          className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-gray-100 hover:bg-[#D1001C] hover:text-white text-gray-700 border border-gray-200 transition-colors cursor-pointer disabled:opacity-50"
        >
          {item}
        </button>
      ))}
    </div>
  );
}
