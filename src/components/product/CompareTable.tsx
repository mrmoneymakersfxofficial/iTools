"use client";

import Link from "next/link";
import { useMemo } from "react";
import { X, ShoppingCart, CheckCircle2 } from "lucide-react";
import { useCompareStore, type CompareProduct } from "@/stores/compare-store";
import { useCartStore } from "@/stores/cart-store";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";

function normalizeProductSpecs(raw: unknown): Record<string, string> {
  if (!raw) return {};
  if (Array.isArray(raw)) {
    const out: Record<string, string> = {};
    for (const entry of raw) {
      if (entry && typeof entry === "object") {
        const obj = entry as Record<string, unknown>;
        const k = String(obj.key || obj.name || "").trim();
        const v = String(obj.value ?? "").trim();
        if (k && v) out[k] = v;
      }
    }
    return out;
  }
  if (typeof raw === "object") {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (v !== null && v !== undefined && String(v).trim()) {
        out[k] = typeof v === "object" ? JSON.stringify(v) : String(v);
      }
    }
    return out;
  }
  return {};
}

interface CompareTableProps {
  onNavigate?: () => void;
}

export function CompareTable({ onNavigate }: CompareTableProps) {
  const { items, removeItem } = useCompareStore();
  const addToCart = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  const specKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const item of items) {
      Object.keys(normalizeProductSpecs(item.specs)).forEach((k) => keys.add(k));
    }
    return Array.from(keys);
  }, [items]);

  const handleQuickCart = (item: CompareProduct) => {
    addToCart(
      {
        id: item.id || item.slug,
        _id: item.id || item.slug,
        name: item.name,
        slug: item.slug,
        price: item.price,
        comparePrice: item.comparePrice || null,
        image: item.image || "/icon.png",
        brand: { id: item.brand || "itools", name: item.brand || "iTools", slug: "" },
        stock: item.inStock === false ? 0 : 10,
      } as never,
      1
    );
    openCart();
  };

  if (items.length === 0) return null;

  return (
    <table className="w-full border-collapse text-left min-w-[540px]">
      <thead>
        <tr className="border-b border-border bg-neutral-50/70 dark:bg-[#161616]">
          <th className="w-36 sm:w-48 p-3 sm:p-4 text-xs font-bold uppercase tracking-wider text-muted-foreground align-top sticky left-0 z-10 bg-neutral-50 dark:bg-[#161616] border-r border-border">
            Producto
          </th>
          {items.map((item) => (
            <th key={item.slug} className="p-3 sm:p-4 align-top min-w-[185px] w-1/4 border-r border-border last:border-r-0">
              <div className="relative flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => removeItem(item.slug)}
                  aria-label={`Quitar ${item.name}`}
                  className="absolute top-0 right-0 w-6 h-6 rounded-full bg-neutral-100 dark:bg-neutral-800 hover:bg-[#E60000] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <Link
                  href={`/producto/${item.slug}`}
                  onClick={onNavigate}
                  className="block w-full aspect-square max-w-[104px] mx-auto bg-white rounded-xl p-2 border border-border"
                >
                  <img src={item.image || "/icon.png"} alt={item.name} className="w-full h-full object-contain" />
                </Link>
                {item.brand && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0056D2]">
                    {item.brand}
                  </span>
                )}
                <Link
                  href={`/producto/${item.slug}`}
                  onClick={onNavigate}
                  className="text-xs font-bold text-foreground hover:text-[#0056D2] line-clamp-2 uppercase leading-snug"
                >
                  {item.name}
                </Link>
                {item.sku && (
                  <span className="text-[11px] font-mono font-bold text-muted-foreground uppercase">
                    SKU: {item.sku}
                  </span>
                )}
              </div>
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border text-xs sm:text-sm">
        <tr>
          <td className="p-3 sm:p-4 font-bold text-foreground sticky left-0 z-10 bg-white dark:bg-[#111111] border-r border-border">
            Precio
          </td>
          {items.map((item) => (
            <td key={item.slug} className="p-3 sm:p-4 border-r border-border last:border-r-0">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-base sm:text-lg font-extrabold text-[#E60000]">
                  {formatPrice(item.price)}
                </span>
                {item.comparePrice && item.comparePrice > item.price && (
                  <span className="text-xs text-gray-400 line-through">
                    {formatPrice(item.comparePrice)}
                  </span>
                )}
              </div>
            </td>
          ))}
        </tr>

        <tr>
          <td className="p-3 sm:p-4 font-bold text-foreground sticky left-0 z-10 bg-white dark:bg-[#111111] border-r border-border">
            Disponibilidad
          </td>
          {items.map((item) => (
            <td key={item.slug} className="p-3 sm:p-4 border-r border-border last:border-r-0">
              {item.inStock !== false ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 className="w-3 h-3" /> Disponible
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
                  Agotado
                </span>
              )}
            </td>
          ))}
        </tr>

        <tr>
          <td className="p-3 sm:p-4 font-bold text-foreground align-top sticky left-0 z-10 bg-white dark:bg-[#111111] border-r border-border">
            Características
          </td>
          {items.map((item) => (
            <td key={item.slug} className="p-3 sm:p-4 align-top border-r border-border last:border-r-0 text-xs text-muted-foreground">
              {item.features && item.features.length > 0 ? (
                <ul className="space-y-1 list-disc pl-4">
                  {item.features.slice(0, 4).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              ) : (
                <span>{item.shortDescription || "Ver ficha técnica del producto"}</span>
              )}
            </td>
          ))}
        </tr>

        {specKeys.map((specKey) => (
          <tr key={specKey}>
            <td className="p-3 sm:p-4 font-semibold text-muted-foreground sticky left-0 z-10 bg-white dark:bg-[#111111] border-r border-border">
              {specKey}
            </td>
            {items.map((item) => {
              const normalized = normalizeProductSpecs(item.specs);
              return (
                <td key={item.slug} className="p-3 sm:p-4 text-xs font-medium text-foreground border-r border-border last:border-r-0">
                  {normalized[specKey] || "—"}
                </td>
              );
            })}
          </tr>
        ))}

        <tr className="bg-neutral-50/70 dark:bg-[#161616]">
          <td className="p-3 sm:p-4 font-bold text-foreground sticky left-0 z-10 bg-neutral-50 dark:bg-[#161616] border-r border-border">
            Acciones
          </td>
          {items.map((item) => (
            <td key={item.slug} className="p-3 sm:p-4 border-r border-border last:border-r-0">
              <Button
                type="button"
                disabled={item.inStock === false}
                onClick={() => handleQuickCart(item)}
                className="w-full h-9 bg-[#E60000] hover:bg-[#CC0000] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Agregar</span>
              </Button>
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
