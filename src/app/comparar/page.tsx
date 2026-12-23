"use client";

import Link from "next/link";
import { GitCompare, ArrowLeft, Trash2 } from "lucide-react";
import { useCompareStore } from "@/stores/compare-store";
import { CompareTable } from "@/components/product/CompareTable";
import { Button } from "@/components/ui/button";

export default function ComparePage() {
  const { items, clearAll } = useCompareStore();

  return (
    <main className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <GitCompare className="w-6 h-6 text-[#0056D2]" />
            <div>
              <h1 className="text-xl sm:text-2xl font-black uppercase text-foreground">
                Comparador de Productos
              </h1>
              <p className="text-xs text-muted-foreground">
                Compara hasta 4 herramientas en precio, características y datos técnicos
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={clearAll}
              className="text-xs font-semibold gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpiar comparación
            </Button>
          )}
        </div>

        {items.length > 0 ? (
          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-border overflow-x-auto shadow-sm">
            <CompareTable />
          </div>
        ) : (
          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-border p-10 text-center space-y-4">
            <GitCompare className="w-10 h-10 text-muted-foreground mx-auto opacity-50" />
            <p className="text-sm font-semibold text-foreground">
              Aún no has agregado productos para comparar.
            </p>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Ingresa a cualquier producto y presiona el botón &ldquo;Comparar&rdquo; para evaluar precios y especificaciones lado a lado.
            </p>
            <Link href="/buscar">
              <Button className="bg-[#0056D2] hover:bg-[#0044AD] text-white text-xs font-bold gap-1.5">
                <ArrowLeft className="w-3.5 h-3.5" />
                Explorar catálogo
              </Button>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
