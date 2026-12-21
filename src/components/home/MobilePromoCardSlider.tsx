"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface MobilePromoCardItem {
  id: string;
  href: string;
  alt: string;
  imageUrl: string;
  imageMobileUrl?: string;
  sanityAttr?: Record<string, string>;
}

interface MobilePromoCardSliderProps {
  cards: MobilePromoCardItem[];
  autoPlayMs?: number;
  ariaLabel: string;
}

/**
 * Horizontal peek carousel for mobile/tablet promo card groups.
 * Supports automatic sliding with manual swipe, prev/next buttons, and dot markers.
 */
export function MobilePromoCardSlider({
  cards,
  autoPlayMs = 4500,
  ariaLabel,
}: MobilePromoCardSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [statusText, setStatusText] = useState("");
  const settledTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const total = cards.length;

  const scrollToSlide = (targetIndex: number) => {
    const track = trackRef.current;
    if (!track || total <= 1) return;
    const clamped = ((targetIndex % total) + total) % total;
    const targetChild = track.children[clamped] as HTMLElement | undefined;
    if (!targetChild) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    setActiveIndex(clamped);
    track.scrollTo({
      left: targetChild.offsetLeft - track.offsetLeft,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const interval = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % total;
        const track = trackRef.current;
        const child = track?.children[next] as HTMLElement | undefined;
        if (track && child) {
          track.scrollTo({
            left: child.offsetLeft - track.offsetLeft,
            behavior: "smooth",
          });
        }
        return next;
      });
    }, autoPlayMs);

    return () => clearInterval(interval);
  }, [total, isPaused, autoPlayMs]);

  useEffect(() => {
    return () => {
      if (settledTimerRef.current) clearTimeout(settledTimerRef.current);
    };
  }, []);

  const syncActiveFromScroll = (announce: boolean) => {
    const track = trackRef.current;
    if (!track || total === 0) return;
    const scrollLeft = track.scrollLeft;
    let nearestIdx = 0;
    let nearestDist = Infinity;

    for (let i = 0; i < track.children.length; i++) {
      const child = track.children[i] as HTMLElement;
      const dist = Math.abs(child.offsetLeft - track.offsetLeft - scrollLeft);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = i;
      }
    }

    setActiveIndex((prev) => {
      if (announce && prev !== nearestIdx) {
        setStatusText(`Promoción ${nearestIdx + 1} de ${total}`);
      }
      return nearestIdx;
    });
  };

  const handleTrackScroll = () => {
    syncActiveFromScroll(false);
    if (settledTimerRef.current) clearTimeout(settledTimerRef.current);
    settledTimerRef.current = setTimeout(() => {
      syncActiveFromScroll(true);
    }, 140);
  };

  if (total === 0) return null;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className="relative group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex - 1)}
            aria-label="Banner anterior"
            className="touch-manipulation absolute left-1.5 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-black/60 hover:bg-[#E60000] text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex + 1)}
            aria-label="Banner siguiente"
            className="touch-manipulation absolute right-1.5 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-black/60 hover:bg-[#E60000] text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}

      <div
        ref={trackRef}
        onScroll={handleTrackScroll}
        tabIndex={0}
        role="group"
        aria-label="Promociones deslizables"
        className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory overscroll-x-contain touch-pan-x no-scrollbar scroll-smooth"
      >
        {cards.map((card, idx) => (
          <div
            key={card.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} de ${total}`}
            className="shrink-0 w-[86%] sm:w-[49%] snap-start"
          >
            <Link
              href={card.href}
              {...(card.sanityAttr || {})}
              className={`group/card relative block w-full ${
                card.imageMobileUrl ? "aspect-[5/4]" : "h-[168px]"
              } rounded-xl overflow-hidden shadow-sm border border-[#E0E0E0] dark:border-[#333]`}
            >
              <picture className="w-full h-full block">
                {card.imageMobileUrl && (
                  <source media="(max-width: 640px)" srcSet={card.imageMobileUrl} />
                )}
                <img
                  src={card.imageUrl}
                  alt={card.alt}
                  draggable={false}
                  className="w-full h-full object-cover group-hover/card:scale-[1.02] transition-transform duration-300 select-none"
                />
              </picture>
            </Link>
          </div>
        ))}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {statusText}
      </p>

      {total > 1 && (
        <div className="flex items-center justify-center gap-1 mt-2.5" role="navigation" aria-label="Elegir banner">
          {cards.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`Ir al banner ${idx + 1}`}
              aria-current={idx === activeIndex ? "true" : undefined}
              className="touch-manipulation p-1.5 flex items-center justify-center cursor-pointer"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "w-5 bg-[#E60000]"
                    : "w-1.5 bg-gray-300 dark:bg-gray-700"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
