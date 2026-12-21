"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";

interface DealTileExtraSlide {
  _key?: string;
  title?: string;
  link?: string;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
}

interface DealTileItem {
  _id?: string;
  title?: string;
  href?: string;
  order?: number;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
  extraSlides?: DealTileExtraSlide[];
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

    // Keep deal-tile-duo-1..4 in order first, then any extra dealTiles added in Sanity, and expand extraSlides
    const ordered = [...valid].sort((a, b) => {
      const aDuo = a._id?.startsWith("deal-tile-duo-") ? 0 : 1;
      const bDuo = b._id?.startsWith("deal-tile-duo-") ? 0 : 1;
      if (aDuo !== bDuo) return aDuo - bDuo;
      return (a.order ?? 999) - (b.order ?? 999);
    });

    const expanded: DealTileItem[] = [];
    for (const tile of ordered) {
      expanded.push(tile);
      if (Array.isArray(tile.extraSlides)) {
        tile.extraSlides.forEach((extra, idx) => {
          if (extra?.image?.asset?.url || extra?.imageMobile?.asset?.url) {
            expanded.push({
              _id: tile._id ? `${tile._id}-extra-${extra._key || idx}` : `deal-extra-${idx}`,
              title: extra.title || tile.title,
              href: extra.link || tile.href,
              image: extra.image,
              imageMobile: extra.imageMobile,
            });
          }
        });
      }
    }
    return expanded;
  }, [dealTiles]);

  const [startIndex, setStartIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const swipeStartX = useRef<number | null>(null);
  const didSwipe = useRef(false);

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
      className="py-4 sm:py-5 lg:py-6"
      id="categorias-principales"
      data-section="Categorías Principales"
      data-sanity-doc="dealTile"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-6">
        {/* Section Title — 100% editable desde Sanity CMS */}
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
          <div className="flex items-center gap-2">
            <span className="text-[#E60000] font-black text-base sm:text-lg tracking-tighter shrink-0">▶▶</span>
            <h2
              {...getSanityAttr("homeSettings", "homeSettings", "mainCategoriesTitle")}
              className="text-[15px] sm:text-lg font-black text-[#1A1A1A] dark:text-white uppercase tracking-wider leading-tight cursor-pointer hover:text-[#E60000] transition-colors"
            >
              {sectionTitle}
            </h2>
          </div>
        </div>

        {/* Carousel Track with side arrows overlay & finger swipe */}
        <div
          className="relative group touch-pan-y overscroll-x-contain select-none"
          onTouchStart={(e) => {
            swipeStartX.current = e.touches[0].clientX;
            didSwipe.current = false;
          }}
          onTouchEnd={(e) => {
            if (swipeStartX.current === null || slides.length <= 1) {
              swipeStartX.current = null;
              return;
            }
            const delta = e.changedTouches[0].clientX - swipeStartX.current;
            swipeStartX.current = null;
            if (Math.abs(delta) >= 40) {
              didSwipe.current = true;
              if (delta < 0) handleNext();
              else handlePrev();
            }
          }}
        >
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Anterior"
            className="touch-manipulation absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/55 hover:bg-[#E60000] text-white flex items-center justify-center shadow-md transition-all cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Siguiente"
            className="touch-manipulation absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/55 hover:bg-[#E60000] text-white flex items-center justify-center shadow-md transition-all cursor-pointer"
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
                  onClick={(e) => {
                    if (didSwipe.current) {
                      e.preventDefault();
                      didSwipe.current = false;
                    }
                  }}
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
