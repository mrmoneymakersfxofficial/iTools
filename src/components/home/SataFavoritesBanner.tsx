"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";

interface FavoriteSlide {
  _id?: string;
  title?: string;
  link?: string;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
}

interface SataFavoritesBannerProps {
  banner?: FavoriteSlide;
  banners?: FavoriteSlide[];
  title?: string;
}

const fallbackSlide: FavoriteSlide = {
  _id: "promo-banner-sata-380",
  title: "SATA 380 piezas Listo para la chamba Carro de herramientas",
  link: "/marca/sata",
  image: { asset: { url: "/banners/sections/sata-380-piezas.webp" } },
};

export function SataFavoritesBanner({ banner, banners, title }: SataFavoritesBannerProps) {
  const slides = useMemo(() => {
    const rawList = banners?.length ? banners : banner ? [banner] : [];
    const valid = rawList.filter((b) => Boolean(b?.image?.asset?.url || b?.imageMobile?.asset?.url));
    return valid.length > 0 ? valid : [fallbackSlide];
  }, [banner, banners]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  const activeSlide = slides[currentIndex % slides.length];
  const imgUrl = activeSlide?.image?.asset?.url || "/banners/sections/sata-380-piezas.webp";
  const linkUrl = activeSlide?.link || "/marca/sata";
  const sanityAttr = getSanityAttr(activeSlide?._id || "promo-banner-sata-380", "promoBanner", "image");
  const titleAttr = getSanityAttr("homeSettings", "homeSettings", "sataFavoritesTitle");

  const handlePrev = () => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      id="favoritos-profesionales"
      className="py-4 md:py-6 w-full scroll-mt-20"
      data-section="Favoritos de los Profesionales"
      data-sanity-doc="promoBanner"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-6">
        {/* Title */}
        <div className="flex items-center gap-2 mb-4" {...titleAttr}>
          <span className="text-[#E60000] font-black text-lg tracking-tighter">▶▶</span>
          <h2 className="text-base sm:text-lg font-black text-[#1A1A1A] dark:text-white uppercase tracking-wider">
            {title || "FAVORITOS DE LOS PROFESIONALES"}
          </h2>
        </div>

        {/* Panoramic Banner Slider */}
        <div className="relative group">
          <Link
            href={linkUrl}
            {...sanityAttr}
            className={`relative block w-full ${
              activeSlide?.imageMobile?.asset?.url
                ? "aspect-[4/3] sm:aspect-auto sm:h-[150px] md:h-[180px]"
                : "h-[120px] sm:h-[150px] md:h-[180px]"
            } rounded-xl overflow-hidden shadow-sm border border-[#E0E0E0] dark:border-[#333] transition-transform duration-300 hover:scale-[1.005]`}
          >
            <picture className="w-full h-full block">
              {activeSlide?.imageMobile?.asset?.url && (
                <source
                  media="(max-width: 640px)"
                  srcSet={activeSlide.imageMobile.asset.url}
                />
              )}
              <img
                src={imgUrl}
                alt={activeSlide?.title || "SATA 380 piezas Listo para la chamba Carro de herramientas"}
                className="w-full h-full object-cover"
              />
            </picture>
          </Link>

          <button
            type="button"
            onClick={handlePrev}
            aria-label="Banner anterior"
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/55 hover:bg-[#E60000] text-white flex items-center justify-center shadow-md opacity-90 hover:opacity-100 transition-all cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Siguiente banner"
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/55 hover:bg-[#E60000] text-white flex items-center justify-center shadow-md opacity-90 hover:opacity-100 transition-all cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          {slides.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 mt-2.5">
              {slides.map((s, idx) => (
                <button
                  key={s._id || idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Ir al banner ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === currentIndex % slides.length ? "w-5 bg-[#E60000]" : "w-1.5 bg-gray-300 dark:bg-gray-700"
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
