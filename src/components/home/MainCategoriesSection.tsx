"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";

interface DealTileItem {
  _id?: string;
  title?: string;
  href?: string;
  order?: number;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
}

interface MainCategoriesSectionProps {
  categories?: unknown[];
  dealTiles?: DealTileItem[];
  homeSettings?: { mainCategoriesTitle?: string };
  title?: string;
}

const fallbackCombos: DealTileItem[] = [
  { _id: "deal-tile-duo-1", title: "Herramientas Eléctricas", href: "/categoria/herramientas-electricas" },
  { _id: "deal-tile-duo-2", title: "Herramientas Inalámbricas", href: "/categoria/herramientas-inalambricas" },
  { _id: "deal-tile-duo-3", title: "Herramientas Manuales", href: "/categoria/herramientas-manuales" },
  { _id: "deal-tile-duo-4", title: "Equipos Especializados", href: "/categoria/equipos-especializados" },
];

export function MainCategoriesSection({ dealTiles, homeSettings, title }: MainCategoriesSectionProps) {
  const slides = useMemo(() => {
    const valid = (dealTiles || []).filter(
      (t) =>
        t?._id !== "deal-tile-duo-countdown" &&
        t?._id !== "drafts.deal-tile-duo-countdown" &&
        Boolean(t?.image?.asset?.url || t?.imageMobile?.asset?.url)
    );
    if (valid.length === 0) return fallbackCombos;

    // Keep deal-tile-duo-1..4 in order first, then any extra dealTiles added in Sanity
    return [...valid].sort((a, b) => {
      const aDuo = a._id?.startsWith("deal-tile-duo-") ? 0 : 1;
      const bDuo = b._id?.startsWith("deal-tile-duo-") ? 0 : 1;
      if (aDuo !== bDuo) return aDuo - bDuo;
      return (a.order ?? 999) - (b.order ?? 999);
    });
  }, [dealTiles]);

  const [startIndex, setStartIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setStartIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  const handlePrev = () => {
    if (slides.length <= 1) return;
    setStartIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    if (slides.length <= 1) return;
    setStartIndex((prev) => (prev + 1) % slides.length);
  };

  // Show up to 4 cards on Desktop (lg), 2 cards visible on Mobile/Tablet via responsive visibility
  const visibleCount = Math.min(4, slides.length);
  const visibleSlides = Array.from({ length: visibleCount }, (_, offset) => {
    return slides[(startIndex + offset) % slides.length];
  });

  const sectionTitle = title || homeSettings?.mainCategoriesTitle || "PROMOS EXPRESS";

  return (
    <section
      className="py-4 md:py-6"
      id="categorias-principales"
      data-section="Categorías Principales"
      data-sanity-doc="dealTile"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-6">
        {/* Section Title — 100% editable desde Sanity CMS */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[#E60000] font-black text-lg tracking-tighter">▶▶</span>
            <h2
              {...getSanityAttr("homeSettings", "homeSettings", "mainCategoriesTitle")}
              className="text-base sm:text-lg font-black text-[#1A1A1A] dark:text-white uppercase tracking-wider cursor-pointer hover:text-[#E60000] transition-colors"
            >
              {sectionTitle}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Promos Express anterior"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-[#E60000] hover:text-white hover:border-[#E60000] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Promos Express siguiente"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-[#E60000] hover:text-white hover:border-[#E60000] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Carousel Track with side arrows overlay */}
        <div className="relative group">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Anterior"
            className="absolute -left-1.5 sm:left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/55 hover:bg-[#E60000] text-white flex items-center justify-center shadow-md transition-all cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Siguiente"
            className="absolute -right-1.5 sm:right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/55 hover:bg-[#E60000] text-white flex items-center justify-center shadow-md transition-all cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {visibleSlides.map((tile, idx) => {
              const tileId = tile._id || `deal-tile-duo-${idx + 1}`;
              const tileSanityAttr = getSanityAttr(tileId, "dealTile", "image");
              const imgUrl = tile.image?.asset?.url || "/banners/sections/dongcheng-combo.webp";
              const mobImgUrl = tile.imageMobile?.asset?.url;

              return (
                <Link
                  key={`${tileId}-${idx}`}
                  href={tile.href || "/ofertas"}
                  {...tileSanityAttr}
                  className={`group/card relative rounded-xl overflow-hidden shadow-sm border border-[#E0E0E0] dark:border-[#333] transition-transform duration-300 hover:scale-[1.01] bg-[#0047AB] ${
                    idx >= 2 ? "hidden lg:block" : ""
                  }`}
                >
                  <div className="relative w-full aspect-square sm:aspect-[600/520]">
                    <picture className="w-full h-full block">
                      {mobImgUrl && <source media="(max-width: 640px)" srcSet={mobImgUrl} />}
                      <img
                        src={imgUrl}
                        alt={tile.title || "Promo Express"}
                        className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-500"
                      />
                    </picture>
                  </div>
                </Link>
              );
            })}
          </div>

          {slides.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 mt-3">
              {slides.map((s, idx) => (
                <button
                  key={s._id || idx}
                  type="button"
                  onClick={() => setStartIndex(idx)}
                  aria-label={`Promo Express ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === startIndex % slides.length ? "w-5 bg-[#E60000]" : "w-1.5 bg-gray-300 dark:bg-gray-700"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
