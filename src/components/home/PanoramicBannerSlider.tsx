"use client";

import { useState, useEffect, useRef, useId } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";

export interface PanoramicExtraSlide {
  _key?: string;
  title?: string;
  link?: string;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
}

export interface PanoramicSlideItem {
  _id?: string;
  _type?: string;
  section?: string;
  title?: string;
  link?: string;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
  extraSlides?: PanoramicExtraSlide[];
}

interface PanoramicBannerSliderProps {
  slides: PanoramicSlideItem[];
  defaultId: string;
  defaultAlt: string;
  defaultLink: string;
  defaultImage: string;
  desktopHeightClass?: string;
  mobileAspectClass?: string;
  mobileFixedHeightClass?: string;
  autoPlayMs?: number;
  ariaLabel?: string;
  externalLink?: boolean;
}

export function collectBannerSlides(
  banners: PanoramicSlideItem[] | undefined,
  primaryIds: string[],
  sectionKey: string,
  fallbackBanner?: PanoramicSlideItem
): PanoramicSlideItem[] {
  const result: PanoramicSlideItem[] = [];
  const seen = new Set<string>();

  const pushIfValid = (item?: PanoramicSlideItem, parentDefaults?: { _id?: string; link?: string; title?: string }) => {
    if (!item) return;
    const hasMedia = Boolean(item.image?.asset?.url || item.imageMobile?.asset?.url);
    if (!hasMedia) return;
    const key = item._id || item.image?.asset?.url || item.imageMobile?.asset?.url || "";
    if (key && seen.has(key)) return;
    if (key) seen.add(key);
    result.push({
      ...item,
      _id: item._id || parentDefaults?._id,
      link: item.link || parentDefaults?.link,
      title: item.title || parentDefaults?.title,
    });

    if (Array.isArray(item.extraSlides)) {
      item.extraSlides.forEach((extra, idx) => {
        const extraHasMedia = Boolean(extra?.image?.asset?.url || extra?.imageMobile?.asset?.url);
        if (!extraHasMedia) return;
        const extraKey = extra._key || extra.image?.asset?.url || extra.imageMobile?.asset?.url || `${key}-extra-${idx}`;
        if (seen.has(extraKey)) return;
        seen.add(extraKey);
        result.push({
          _id: item._id,
          _type: item._type,
          section: item.section,
          title: extra.title || item.title,
          link: extra.link || item.link,
          image: extra.image,
          imageMobile: extra.imageMobile,
        });
      });
    }
  };

  for (const id of primaryIds) {
    pushIfValid(banners?.find((b) => b._id === id));
  }
  pushIfValid(fallbackBanner);
  for (const item of banners || []) {
    if (item.section === sectionKey) {
      pushIfValid(item);
    }
  }
  return result;
}

export function PanoramicBannerSlider({
  slides,
  defaultId,
  defaultAlt,
  defaultLink,
  defaultImage,
  desktopHeightClass = "sm:h-[130px] md:h-[150px]",
  mobileAspectClass = "aspect-[4/3]",
  mobileFixedHeightClass = "h-[110px]",
  autoPlayMs = 5500,
  ariaLabel = "Carrusel de banners promocionales",
  externalLink = false,
}: PanoramicBannerSliderProps) {
  const safeSlides: PanoramicSlideItem[] =
    slides.length > 0
      ? slides
      : [
          {
            _id: defaultId,
            title: defaultAlt,
            link: defaultLink,
            image: { asset: { url: defaultImage } },
          },
        ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);
  const didSwipe = useRef(false);
  const sliderId = useId();

  const total = safeSlides.length;

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % total);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [total, isPaused, autoPlayMs]);

  const activeIndex = currentIndex % total;
  const activeSlide = safeSlides[activeIndex];
  const imgUrl = activeSlide?.image?.asset?.url || defaultImage;
  const mobImgUrl = activeSlide?.imageMobile?.asset?.url;
  const href = activeSlide?.link || defaultLink;
  const isExternalHref = externalLink || /^https?:\/\//i.test(href);
  const sanityAttr = getSanityAttr(activeSlide?._id || defaultId, "promoBanner", "image");

  const goPrev = () => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % total);
  };

  const handleTouchStart = (clientX: number) => {
    dragStartX.current = clientX;
    didSwipe.current = false;
  };

  const handleTouchEnd = (clientX: number) => {
    if (dragStartX.current === null || total <= 1) {
      dragStartX.current = null;
      return;
    }
    const delta = clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) >= 40) {
      didSwipe.current = true;
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const heightClasses = mobImgUrl
    ? `${mobileAspectClass} sm:aspect-auto ${desktopHeightClass}`
    : `${mobileFixedHeightClass} ${desktopHeightClass}`;

  const mediaContent = (
    <picture className="w-full h-full block pointer-events-none select-none">
      {mobImgUrl && <source media="(max-width: 640px)" srcSet={mobImgUrl} />}
      <img
        src={imgUrl}
        alt={activeSlide?.title || defaultAlt}
        draggable={false}
        className="w-full h-full object-cover object-center"
      />
    </picture>
  );

  const linkClassName = `group relative block w-full ${heightClasses} rounded-xl overflow-hidden shadow-sm border border-[#E0E0E0] dark:border-[#333] transition-transform duration-300 hover:scale-[1.003]`;

  return (
    <div
      id={sliderId}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className="relative group touch-pan-y overscroll-x-contain select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => handleTouchStart(e.touches[0].clientX)}
      onTouchEnd={(e) => handleTouchEnd(e.changedTouches[0].clientX)}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse") handleTouchStart(e.clientX);
      }}
      onPointerUp={(e) => {
        if (e.pointerType === "mouse") handleTouchEnd(e.clientX);
      }}
    >
      {isExternalHref ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          {...sanityAttr}
          onClick={(e) => {
            if (didSwipe.current) {
              e.preventDefault();
              didSwipe.current = false;
            }
          }}
          className={linkClassName}
        >
          {mediaContent}
        </a>
      ) : (
        <Link
          href={href}
          {...sanityAttr}
          onClick={(e) => {
            if (didSwipe.current) {
              e.preventDefault();
              didSwipe.current = false;
            }
          }}
          className={linkClassName}
        >
          {mediaContent}
        </Link>
      )}

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Banner anterior"
            className="touch-manipulation absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/55 hover:bg-[#E60000] text-white flex items-center justify-center shadow-md opacity-85 hover:opacity-100 transition-all cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Siguiente banner"
            className="touch-manipulation absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/55 hover:bg-[#E60000] text-white flex items-center justify-center shadow-md opacity-85 hover:opacity-100 transition-all cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 bg-black/45 px-2.5 py-1 rounded-full backdrop-blur-sm">
            {safeSlides.map((s, idx) => (
              <button
                key={s._id || idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Ir al banner ${idx + 1} de ${total}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                className={`h-2 rounded-full transition-all cursor-pointer touch-manipulation ${
                  idx === activeIndex ? "w-5 bg-[#E60000] ring-1 ring-white/80" : "w-2 bg-white/65 hover:bg-white"
                }`}
              />
            ))}
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            Banner {activeIndex + 1} de {total}
          </p>
        </>
      )}
    </div>
  );
}
