"use client";

import { useEffect, useState, useCallback } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ArrowRight, X } from "lucide-react";
import Link from "next/link";

interface PromoPopupData {
  title?: string;
  subtitle?: string;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
  ctaText?: string;
  ctaLink?: string;
  countdownEnd?: string;
  showOnEntry?: boolean;
  delaySeconds?: number;
  isActive?: boolean;
}

interface TimeParts {
  hours: string;
  minutes: string;
  seconds: string;
  expired: boolean;
}

function getTimeLeft(end: string): TimeParts {
  const diff = new Date(end).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { hours: "00", minutes: "00", seconds: "00", expired: true };
  }
  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return {
    hours: String(totalHours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    expired: false,
  };
}

function PopupCountdownBoxes({ endDate }: { endDate?: string }) {
  const [timeLeft, setTimeLeft] = useState<TimeParts | null>(null);

  useEffect(() => {
    if (!endDate) {
      setTimeLeft(null);
      return;
    }
    setTimeLeft(getTimeLeft(endDate));
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(endDate));
    }, 1000);
    return () => clearInterval(interval);
  }, [endDate]);

  if (!timeLeft || timeLeft.expired) return null;

  const blocks = [
    { value: timeLeft.hours, label: "HRS" },
    { value: timeLeft.minutes, label: "MIN" },
    { value: timeLeft.seconds, label: "SEG" },
  ];

  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-2 w-full" aria-label="Tiempo restante de oferta">
      {blocks.map((unit, idx) => (
        <div key={unit.label} className="contents">
          <div className="flex-1 min-w-0 bg-white/95 dark:bg-[#181818] border border-slate-200 dark:border-[#333] rounded-xl py-2 sm:py-2.5 px-2 shadow-xs flex flex-col items-center justify-center">
            <span className="text-lg sm:text-2xl lg:text-[26px] font-black text-[#0F172A] dark:text-white leading-none tabular-nums">
              {unit.value}
            </span>
            <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
              {unit.label}
            </span>
          </div>
          {idx < blocks.length - 1 && (
            <span className="text-slate-300 dark:text-slate-600 font-black text-base sm:text-xl select-none">
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export function PromoPopup({ data }: { data: PromoPopupData | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!data) return;
    if (data.showOnEntry === false) return;
    if (data.isActive === false) return;

    const isPreview =
      typeof window !== "undefined" &&
      (window.location.search.includes("preview-popup") || window.location.search.includes("sanity"));

    if (!isPreview) {
      const dismissed = localStorage.getItem("promo-popup-dismissed");
      if (dismissed) {
        const dismissedDate = new Date(dismissed);
        if (Date.now() - dismissedDate.getTime() < 12 * 60 * 60 * 1000) return;
      }
    }

    const delay = Math.max(1, data.delaySeconds ?? 2) * 1000;
    const timer = setTimeout(() => setOpen(true), delay);
    return () => clearTimeout(timer);
  }, [data]);

  const handleDismiss = useCallback(() => {
    setOpen(false);
    localStorage.setItem("promo-popup-dismissed", new Date().toISOString());
  }, []);

  if (!data) return null;

  const ctaLabel = (data.ctaText || "COMPRAR AHORA").replace(/\s*→\s*$/, "");
  const hasDesktopImg = Boolean(data.image?.asset?.url);
  const hasMobileImg = Boolean(data.imageMobile?.asset?.url);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) handleDismiss(); }}>
      <DialogContent
        showCloseButton={false}
        className="w-full !max-w-[calc(100%-1.5rem)] sm:!max-w-[780px] lg:!max-w-[880px] p-0 overflow-hidden bg-white dark:bg-[#141414] rounded-2xl border-0 shadow-2xl overscroll-y-contain"
      >
        <DialogTitle className="sr-only">{data.title || "Promoción Especial iTools"}</DialogTitle>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Cerrar ventana promocional"
          className="absolute right-3 top-3 z-20 h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-slate-200/90 hover:bg-white text-slate-700 hover:text-black flex items-center justify-center shadow-sm transition-colors cursor-pointer"
        >
          <X className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <div className="relative w-full bg-white dark:bg-[#141414]">
          {(hasDesktopImg || hasMobileImg) && (
            <picture className="block w-full">
              {hasMobileImg && (
                <source media="(max-width: 639px)" srcSet={data.imageMobile!.asset!.url} />
              )}
              <img
                src={data.image?.asset?.url || data.imageMobile?.asset?.url}
                alt={data.title || "Promoción Especial"}
                className="w-full h-auto block object-contain select-none"
              />
            </picture>
          )}

          {/* 2 Fixed Interactive Controls: Countdown + Large Red CTA Button */}
          <div className="p-4 sm:p-0 bg-white dark:bg-[#141414] sm:bg-transparent sm:dark:bg-transparent sm:absolute sm:bottom-[5.5%] sm:right-[4%] sm:w-[42%] z-10 flex flex-col gap-2.5 sm:gap-3">
            <PopupCountdownBoxes endDate={data.countdownEnd} />

            <Link
              href={data.ctaLink || "/"}
              onClick={() => setOpen(false)}
              className="w-full bg-[#E60000] hover:bg-[#C80000] active:scale-[0.98] text-white font-black uppercase tracking-wide h-12 sm:h-[52px] lg:h-[56px] px-5 text-sm sm:text-base lg:text-lg rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
