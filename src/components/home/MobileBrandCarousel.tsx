"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";
import { BRAND_CONFIGS } from "@/lib/constants/brands";

export interface BrandShowcaseCard {
  _id: string;
  name: string;
  slug: string;
  bgColor?: string;
  logo?: { asset?: { url?: string } };
  logoMobile?: { asset?: { url?: string } };
  localConfig?: (typeof BRAND_CONFIGS)[string];
}

interface MobileBrandCarouselProps {
  brands: BrandShowcaseCard[];
}

/**
 * Splits brands into 3-row vertical columns matching the 6x3 desktop showcase order:
 * Row 1: items 0..5, Row 2: items 6..11, Row 3: items 12..17.
 */
function buildBrandColumns(brands: BrandShowcaseCard[]): BrandShowcaseCard[][] {
  const colsCount = Math.max(1, Math.ceil(brands.length / 3));
  return Array.from({ length: colsCount }, (_, colIdx) =>
    [brands[colIdx], brands[colIdx + colsCount], brands[colIdx + colsCount * 2]].filter(
      Boolean
    ) as BrandShowcaseCard[]
  );
}

export function MobileBrandCarousel({ brands }: MobileBrandCarouselProps) {
  const columns = useMemo(() => buildBrandColumns(brands), [brands]);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeCol, setActiveCol] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const stepCount = Math.max(1, columns.length - 1);

  const scrollToColumn = (targetCol: number) => {
    const track = trackRef.current;
    if (!track || columns.length <= 2) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const colEl = track.children[targetCol] as HTMLElement | undefined;
    if (!colEl) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const left = Math.min(maxScroll, colEl.offsetLeft - track.offsetLeft);
    setActiveCol(targetCol);
    track.scrollTo({ left, behavior: prefersReduced ? "auto" : "smooth" });
  };

  useEffect(() => {
    if (columns.length <= 2 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const interval = setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 4) return;

      setActiveCol((prev) => {
        const atEnd = track.scrollLeft >= maxScroll - 8;
        const next = atEnd ? 0 : (prev + 1) % columns.length;
        const colEl = track.children[next] as HTMLElement | undefined;
        if (colEl) {
          const left = next === 0 ? 0 : Math.min(maxScroll, colEl.offsetLeft - track.offsetLeft);
          track.scrollTo({ left, behavior: "smooth" });
        }
        return next;
      });
    }, 3500);

    return () => clearInterval(interval);
  }, [columns.length, isPaused]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const colWidth = (track.children[0] as HTMLElement | undefined)?.offsetWidth || 120;
    const approxIdx = Math.round(track.scrollLeft / (colWidth + 6));
    setActiveCol(Math.min(columns.length - 1, Math.max(0, approxIdx)));
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Las mejores marcas"
      className="md:hidden relative bg-white dark:bg-[#1A1A1A] rounded-xl p-2 border border-[#EBEBEB] dark:border-[#2A2A2A] shadow-sm"
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex gap-1.5 overflow-x-auto snap-x snap-mandatory overscroll-x-contain touch-pan-x no-scrollbar scroll-smooth"
      >
        {columns.map((col, colIdx) => (
          <div
            key={`brand-col-${colIdx}`}
            className="shrink-0 w-[41%] sm:w-[27%] snap-start flex flex-col gap-1.5"
          >
            {col.map((brand) => {
              const slug = brand.slug.toLowerCase().trim();
              const config = brand.localConfig || BRAND_CONFIGS[slug];
              const cardBgColor = brand.bgColor || config?.bg;
              const hasCustomLogo = !!brand.logo?.asset?.url;
              const hasMobileLogo = !!brand.logoMobile?.asset?.url;
              const hasLocalImg = !hasCustomLogo && !!config;
              const imgSrc = hasCustomLogo
                ? brand.logo!.asset!.url
                : hasLocalImg
                  ? `/brands/transparent/${slug}.svg`
                  : null;
              const showImg = !!imgSrc || hasMobileLogo;
              const brandSanityAttr = getSanityAttr(
                brand._id || "brandShowcaseSettings",
                "brandShowcaseItem",
                "logo"
              );

              return (
                <Link
                  key={brand._id || slug}
                  href={`/marca/${slug || "#"}`}
                  {...brandSanityAttr}
                  className="flex items-center justify-center h-[58px] rounded-lg overflow-hidden transition-transform active:scale-95"
                  style={cardBgColor ? { backgroundColor: cardBgColor } : undefined}
                >
                  {showImg ? (
                    <picture className="w-full h-full flex items-center justify-center">
                      {hasMobileLogo && (
                        <source media="(max-width: 640px)" srcSet={brand.logoMobile!.asset!.url} />
                      )}
                      <img
                        src={imgSrc || brand.logoMobile!.asset!.url!}
                        alt={brand.name}
                        className="w-full h-full object-contain"
                        loading="lazy"
                      />
                    </picture>
                  ) : (
                    <span
                      className={`text-xs font-bold ${
                        config && !hasCustomLogo ? "text-white" : "text-gray-800 dark:text-white"
                      }`}
                    >
                      {brand.name}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Compact controls row: prev / dots / next */}
      {stepCount > 1 && (
        <div className="flex items-center justify-between gap-2 mt-2 px-0.5">
          <button
            type="button"
            onClick={() => scrollToColumn(activeCol <= 0 ? columns.length - 2 : activeCol - 1)}
            aria-label="Marcas anteriores"
            className="touch-manipulation h-6 w-6 rounded-full bg-gray-100 dark:bg-white/10 hover:bg-[#E60000] hover:text-white text-gray-700 dark:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-1" role="navigation" aria-label="Páginas de marcas">
            {columns.slice(0, Math.max(1, columns.length - 1)).map((_, idx) => (
              <button
                key={`dot-${idx}`}
                type="button"
                onClick={() => scrollToColumn(idx)}
                aria-label={`Ver columna de marcas ${idx + 1}`}
                aria-current={idx === activeCol ? "true" : undefined}
                className="touch-manipulation p-1 flex items-center justify-center cursor-pointer"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeCol ? "w-4 bg-[#E60000]" : "w-1.5 bg-gray-300 dark:bg-gray-600"
                  }`}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollToColumn((activeCol + 1) % (columns.length - 1))}
            aria-label="Siguientes marcas"
            className="touch-manipulation h-6 w-6 rounded-full bg-gray-100 dark:bg-white/10 hover:bg-[#E60000] hover:text-white text-gray-700 dark:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
