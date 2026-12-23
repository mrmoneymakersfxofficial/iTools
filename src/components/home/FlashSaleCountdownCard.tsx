"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";

interface CountdownSlide {
  _key?: string;
  title?: string;
  link?: string;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
}

interface CountdownTile {
  _id?: string;
  title?: string;
  subtitle?: string;
  href?: string;
  countdownEnabled?: boolean;
  countdownEnd?: string;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
  extraSlides?: CountdownSlide[];
}

interface FlashSaleCountdownCardProps {
  tile?: CountdownTile | null;
}

function calcTimeLeft(countdownEnd?: string) {
  if (countdownEnd) {
    const diff = new Date(countdownEnd).getTime() - Date.now();
    if (diff > 0) {
      return {
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      };
    }
  }
  return { hours: 12, minutes: 59, seconds: 41 };
}

export function FlashSaleCountdownCard({ tile }: FlashSaleCountdownCardProps) {
  const [timeLeft, setTimeLeft] = useState(() => calcTimeLeft(tile?.countdownEnd));

  useEffect(() => {
    setTimeLeft(calcTimeLeft(tile?.countdownEnd));
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (tile?.countdownEnd) {
          const diff = new Date(tile.countdownEnd).getTime() - Date.now();
          if (diff > 0) {
            return {
              hours: Math.floor(diff / (1000 * 60 * 60)),
              minutes: Math.floor((diff / 1000 / 60) % 60),
              seconds: Math.floor((diff / 1000) % 60),
            };
          }
        }
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 59, seconds: 41 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [tile?.countdownEnd]);

  const pad = (n: number) => n.toString().padStart(2, "0");
  const isCountdownEnabled = tile?.countdownEnabled !== false;
  const sanityAttr = getSanityAttr(tile?._id || "deal-tile-duo-countdown", "dealTile", "image");

  const bgSlides: CountdownSlide[] = [];
  if (tile?.image?.asset?.url || tile?.imageMobile?.asset?.url) {
    bgSlides.push({
      title: tile.title,
      link: tile.href,
      image: tile.image,
      imageMobile: tile.imageMobile,
    });
  }
  if (Array.isArray(tile?.extraSlides)) {
    for (const extra of tile.extraSlides) {
      if (extra?.image?.asset?.url || extra?.imageMobile?.asset?.url) {
        bgSlides.push(extra);
      }
    }
  }

  const [slideIdx, setSlideIdx] = useState(0);
  useEffect(() => {
    if (bgSlides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % bgSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [bgSlides.length]);

  const activeSlide = bgSlides.length > 0 ? bgSlides[slideIdx % bgSlides.length] : null;
  const bgImgUrl = activeSlide?.image?.asset?.url;
  const bgMobileUrl = activeSlide?.imageMobile?.asset?.url;
  const activeMobileBg = bgMobileUrl || bgImgUrl;

  return (
    <Link
      href={activeSlide?.link || tile?.href || "/categoria/combos"}
      {...sanityAttr}
      className="group relative block w-full rounded-xl lg:rounded-2xl overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-lg shadow-sm bg-[#004FD6]"
    >
      {/* Mobile strip: uses uploaded mobile/desktop background slider image with ONLY countdown boxes fixed on right */}
      {activeMobileBg ? (
        <div className="lg:hidden relative w-full min-h-[66px] flex items-center justify-end overflow-hidden">
          <img
            src={activeMobileBg}
            alt={activeSlide?.title || tile?.title || "Promos Express"}
            className="w-full h-auto min-h-[66px] object-cover object-left block"
          />

          {isCountdownEnabled && (
            <div className="absolute inset-y-0 right-2.5 sm:right-3 z-10 flex items-center justify-end w-[53%] max-w-[196px]">
              <div className="flex items-center justify-end gap-1 w-full">
                <div className="flex-1 max-w-[54px] bg-white text-neutral-900 rounded-lg py-1 px-1 shadow-md flex flex-col items-center justify-center border border-black/5">
                  <span
                    suppressHydrationWarning
                    className="text-sm font-black leading-none tracking-tight tabular-nums text-neutral-900"
                  >
                    {pad(timeLeft.hours)}
                  </span>
                  <span className="text-[7.5px] font-bold text-neutral-500 uppercase tracking-wider mt-0.5 leading-none">
                    HRS
                  </span>
                </div>

                <span className="text-white font-black text-sm leading-none select-none pb-0.5 drop-shadow-xs">
                  :
                </span>

                <div className="flex-1 max-w-[54px] bg-white text-neutral-900 rounded-lg py-1 px-1 shadow-md flex flex-col items-center justify-center border border-black/5">
                  <span
                    suppressHydrationWarning
                    className="text-sm font-black leading-none tracking-tight tabular-nums text-neutral-900"
                  >
                    {pad(timeLeft.minutes)}
                  </span>
                  <span className="text-[7.5px] font-bold text-neutral-500 uppercase tracking-wider mt-0.5 leading-none">
                    MIN
                  </span>
                </div>

                <span className="text-white font-black text-sm leading-none select-none pb-0.5 drop-shadow-xs">
                  :
                </span>

                <div className="flex-1 max-w-[54px] bg-white text-neutral-900 rounded-lg py-1 px-1 shadow-md flex flex-col items-center justify-center border border-black/5">
                  <span
                    suppressHydrationWarning
                    className="text-sm font-black leading-none tracking-tight tabular-nums text-neutral-900"
                  >
                    {pad(timeLeft.seconds)}
                  </span>
                  <span className="text-[7.5px] font-bold text-neutral-500 uppercase tracking-wider mt-0.5 leading-none">
                    SEG
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="lg:hidden flex items-center justify-between gap-2.5 px-3 py-2.5 bg-gradient-to-r from-[#0044BD] via-[#0052E0] to-[#0044BD]">
          <div className="flex flex-col items-center justify-center shrink-0">
            <div className="flex items-center gap-1 leading-none">
              <span className="text-white font-black text-sm tracking-tight uppercase">
                PROMOS
              </span>
              <span className="bg-[#E60000] text-white font-black text-xs px-1.5 py-0.5 rounded uppercase tracking-tight shadow-xs">
                EXPRESS
              </span>
            </div>
            <span className="text-[9px] font-bold text-white/95 uppercase tracking-wider mt-1 leading-none">
              ¡COMPRA AHORA!
            </span>
          </div>

          {isCountdownEnabled && (
            <div className="flex items-center justify-end gap-1.5 flex-1 min-w-0">
              <div className="flex-1 max-w-[56px] bg-white text-neutral-900 rounded-lg py-1.5 px-1 shadow-sm flex flex-col items-center justify-center border border-black/5">
                <span
                  suppressHydrationWarning
                  className="text-sm font-black leading-none tracking-tight tabular-nums text-neutral-900"
                >
                  {pad(timeLeft.hours)}
                </span>
                <span className="text-[7.5px] font-bold text-neutral-500 uppercase tracking-wider mt-0.5 leading-none">
                  HRS
                </span>
              </div>

              <span className="text-white font-black text-sm leading-none select-none pb-0.5">
                :
              </span>

              <div className="flex-1 max-w-[56px] bg-white text-neutral-900 rounded-lg py-1.5 px-1 shadow-sm flex flex-col items-center justify-center border border-black/5">
                <span
                  suppressHydrationWarning
                  className="text-sm font-black leading-none tracking-tight tabular-nums text-neutral-900"
                >
                  {pad(timeLeft.minutes)}
                </span>
                <span className="text-[7.5px] font-bold text-neutral-500 uppercase tracking-wider mt-0.5 leading-none">
                  MIN
                </span>
              </div>

              <span className="text-white font-black text-sm leading-none select-none pb-0.5">
                :
              </span>

              <div className="flex-1 max-w-[56px] bg-white text-neutral-900 rounded-lg py-1.5 px-1 shadow-sm flex flex-col items-center justify-center border border-black/5">
                <span
                  suppressHydrationWarning
                  className="text-sm font-black leading-none tracking-tight tabular-nums text-neutral-900"
                >
                  {pad(timeLeft.seconds)}
                </span>
                <span className="text-[7.5px] font-bold text-neutral-500 uppercase tracking-wider mt-0.5 leading-none">
                  SEG
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Desktop sidebar countdown card */}
      <div className="hidden lg:block">
        {bgImgUrl ? (
          <div className="relative w-full aspect-[600/365]">
            <picture className="w-full h-full block">
              {bgMobileUrl && <source media="(max-width: 640px)" srcSet={bgMobileUrl} />}
              <img
                src={bgImgUrl}
                alt={tile?.title || "Promos Express"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </picture>

            {/* Solo cuenta regresiva sobre la imagen de fondo (sin texto HTML encima) */}
            {isCountdownEnabled && (
              <div className="absolute inset-x-3 sm:inset-x-4 bottom-[10%] sm:bottom-[12%] z-10">
                <div className="flex items-center justify-center gap-1.5 sm:gap-2 w-full max-w-[290px] mx-auto">
                  <div className="flex-1 bg-white text-neutral-900 rounded-xl py-2 px-1 shadow-md flex flex-col items-center justify-center border border-black/5">
                    <span
                      suppressHydrationWarning
                      className="text-xl sm:text-[22px] font-black leading-none tracking-tight tabular-nums text-neutral-900"
                    >
                      {pad(timeLeft.hours)}
                    </span>
                    <span className="text-[8.5px] sm:text-[9px] font-bold text-neutral-500 uppercase tracking-wider mt-1">
                      HRS
                    </span>
                  </div>

                  <span className="text-white font-black text-lg sm:text-xl leading-none select-none pb-1 drop-shadow-sm">
                    :
                  </span>

                  <div className="flex-1 bg-white text-neutral-900 rounded-xl py-2 px-1 shadow-md flex flex-col items-center justify-center border border-black/5">
                    <span
                      suppressHydrationWarning
                      className="text-xl sm:text-[22px] font-black leading-none tracking-tight tabular-nums text-neutral-900"
                    >
                      {pad(timeLeft.minutes)}
                    </span>
                    <span className="text-[8.5px] sm:text-[9px] font-bold text-neutral-500 uppercase tracking-wider mt-1">
                      MIN
                    </span>
                  </div>

                  <span className="text-white font-black text-lg sm:text-xl leading-none select-none pb-1 drop-shadow-sm">
                    :
                  </span>

                  <div className="flex-1 bg-white text-neutral-900 rounded-xl py-2 px-1 shadow-md flex flex-col items-center justify-center border border-black/5">
                    <span
                      suppressHydrationWarning
                      className="text-xl sm:text-[22px] font-black leading-none tracking-tight tabular-nums text-neutral-900"
                    >
                      {pad(timeLeft.seconds)}
                    </span>
                    <span className="text-[8.5px] sm:text-[9px] font-bold text-neutral-500 uppercase tracking-wider mt-1">
                      SEG
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="relative w-full aspect-[600/365] px-4 py-5 flex flex-col items-center justify-end text-center bg-gradient-to-b from-[#0059E8] to-[#0044BD]">
            {isCountdownEnabled && (
              <div className="flex items-center justify-center gap-1.5 sm:gap-2 w-full max-w-[290px] mx-auto pb-2">
                <div className="flex-1 bg-white text-neutral-900 rounded-xl py-2 px-1 shadow-md flex flex-col items-center justify-center border border-black/5">
                  <span
                    suppressHydrationWarning
                    className="text-xl sm:text-[22px] font-black leading-none tracking-tight tabular-nums text-neutral-900"
                  >
                    {pad(timeLeft.hours)}
                  </span>
                  <span className="text-[8.5px] sm:text-[9px] font-bold text-neutral-500 uppercase tracking-wider mt-1">
                    HRS
                  </span>
                </div>
                <span className="text-white font-black text-lg sm:text-xl leading-none select-none pb-1">:</span>
                <div className="flex-1 bg-white text-neutral-900 rounded-xl py-2 px-1 shadow-md flex flex-col items-center justify-center border border-black/5">
                  <span
                    suppressHydrationWarning
                    className="text-xl sm:text-[22px] font-black leading-none tracking-tight tabular-nums text-neutral-900"
                  >
                    {pad(timeLeft.minutes)}
                  </span>
                  <span className="text-[8.5px] sm:text-[9px] font-bold text-neutral-500 uppercase tracking-wider mt-1">
                    MIN
                  </span>
                </div>
                <span className="text-white font-black text-lg sm:text-xl leading-none select-none pb-1">:</span>
                <div className="flex-1 bg-white text-neutral-900 rounded-xl py-2 px-1 shadow-md flex flex-col items-center justify-center border border-black/5">
                  <span
                    suppressHydrationWarning
                    className="text-xl sm:text-[22px] font-black leading-none tracking-tight tabular-nums text-neutral-900"
                  >
                    {pad(timeLeft.seconds)}
                  </span>
                  <span className="text-[8.5px] sm:text-[9px] font-bold text-neutral-500 uppercase tracking-wider mt-1">
                    SEG
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
