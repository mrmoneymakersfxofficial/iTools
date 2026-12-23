"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface BrandImageSlide {
  _key?: string;
  title?: string;
  link?: string;
  imageUrl: string;
  mobileImageUrl?: string;
}

interface BrandImageSliderProps {
  slides: BrandImageSlide[];
  defaultLink: string;
  defaultAlt: string;
  ariaLabel: string;
  containerClassName?: string;
  imgClassName?: string;
  autoPlayMs?: number;
  sanityAttr?: Record<string, string>;
}

/**
 * Pure image slider for brand pages: no overlaid headlines, buttons, or gradients.
 * Supports automatic interval cycling plus manual arrow, dot, and swipe navigation.
 */
export function BrandImageSlider({
  slides,
  defaultLink,
  defaultAlt,
  ariaLabel,
  containerClassName = "h-auto sm:h-full",
  imgClassName = "w-full h-auto sm:h-full object-cover object-center block",
  autoPlayMs = 5000,
  sanityAttr,
}: BrandImageSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const swipeStartX = useRef<number | null>(null);
  const didSwipe = useRef(false);
  const total = slides.length;

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % total);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [total, isPaused, autoPlayMs]);

  if (total === 0) return null;

  const activeIdx = currentIndex % total;
  const activeSlide = slides[activeIdx];
  const href = activeSlide?.link || defaultLink;
  const alt = activeSlide?.title || defaultAlt;

  const goPrev = () => setCurrentIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setCurrentIndex((prev) => (prev + 1) % total);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      {...(sanityAttr || {})}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => {
        swipeStartX.current = e.touches[0].clientX;
        didSwipe.current = false;
        setIsPaused(true);
      }}
      onTouchEnd={(e) => {
        setIsPaused(false);
        if (swipeStartX.current === null || total <= 1) {
          swipeStartX.current = null;
          return;
        }
        const delta = e.changedTouches[0].clientX - swipeStartX.current;
        swipeStartX.current = null;
        if (Math.abs(delta) >= 40) {
          didSwipe.current = true;
          if (delta < 0) goNext();
          else goPrev();
        }
      }}
      className={`group relative w-full rounded-2xl overflow-hidden shadow-lg border border-white/10 touch-pan-y overscroll-x-contain select-none ${containerClassName}`}
    >
      <Link
        href={href}
        onClick={(e) => {
          if (didSwipe.current) {
            e.preventDefault();
            didSwipe.current = false;
          }
        }}
        className="block w-full h-full"
      >
        <picture className="w-full h-full block">
          {activeSlide.mobileImageUrl && (
            <source media="(max-width: 639px)" srcSet={activeSlide.mobileImageUrl} />
          )}
          <img
            src={activeSlide.imageUrl}
            alt={alt}
            draggable={false}
            className={imgClassName}
          />
        </picture>
      </Link>

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Slide anterior"
            className="touch-manipulation absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center shadow-md opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Siguiente slide"
            className="touch-manipulation absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center shadow-md opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-black/45 px-2.5 py-1 rounded-full backdrop-blur-xs">
            {slides.map((slide, i) => (
              <button
                key={slide._key || i}
                type="button"
                onClick={() => setCurrentIndex(i)}
                aria-label={`Ir al slide ${i + 1}`}
                aria-current={i === activeIdx ? "true" : undefined}
                className={`touch-manipulation h-1.5 rounded-full transition-all cursor-pointer ${
                  i === activeIdx ? "w-5 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
