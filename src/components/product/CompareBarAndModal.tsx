"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GitCompare, X, Trash2, ExternalLink } from "lucide-react";
import { useCompareStore } from "@/stores/compare-store";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CompareTable } from "@/components/product/CompareTable";

export function CompareBarAndModal() {
  const { items, isModalOpen, openModal, closeModal, removeItem, clearAll } = useCompareStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || items.length === 0) return null;

  return (
    <>
      <div
        role="region"
        aria-label="Barra de comparación de productos"
        className="fixed bottom-[72px] lg:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-2xl bg-[#111111]/95 dark:bg-[#1A1A1A]/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-white/15 px-3 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between gap-2.5"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center -space-x-2 shrink-0">
            {items.map((item) => (
              <div
                key={item.slug}
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white border border-white/30 overflow-hidden shrink-0"
              >
                <img
                  src={item.image || "/icon.png"}
                  alt={item.name}
                  className="w-full h-full object-contain p-0.5"
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.slug)}
                  aria-label={`Quitar ${item.name}`}
                  className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-black/80 text-white flex items-center justify-center hover:bg-[#E60000] cursor-pointer"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold leading-tight truncate">
              Comparando ({items.length}/4)
            </p>
            <p className="text-[10px] text-gray-300 leading-tight hidden sm:block">
              Compara precios, características y datos técnicos
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={clearAll}
            aria-label="Vaciar comparación"
            className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <Button
            type="button"
            onClick={openModal}
            className="h-9 px-3 sm:px-4 bg-[#0056D2] hover:bg-[#0044AD] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>Comparar</span>
          </Button>
        </div>
      </div>

      <Dialog open={isModalOpen} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="w-[calc(100%-1rem)] !max-w-5xl max-h-[88vh] p-0 overflow-hidden bg-white dark:bg-[#111111] border border-border rounded-2xl flex flex-col overscroll-y-contain">
          <DialogHeader className="px-4 sm:px-6 py-4 border-b border-border flex flex-row items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-[#0056D2]" />
              <DialogTitle className="text-base sm:text-lg font-extrabold text-foreground">
                Comparación de Productos ({items.length}/4)
              </DialogTitle>
            </div>
            <div className="flex items-center gap-3 pr-6">
              <Link
                href="/comparar"
                onClick={closeModal}
                className="text-xs font-semibold text-[#0056D2] hover:underline hidden sm:inline-flex items-center gap-1"
              >
                <span>Ver página completa</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-gray-500 hover:text-[#E60000] transition-colors cursor-pointer"
              >
                Limpiar todo
              </button>
            </div>
          </DialogHeader>

          <div className="overflow-auto flex-1 overscroll-contain">
            <CompareTable onNavigate={closeModal} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
