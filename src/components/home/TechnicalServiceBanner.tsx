"use client";

import {
  PanoramicBannerSlider,
  collectBannerSlides,
  type PanoramicSlideItem,
} from "@/components/home/PanoramicBannerSlider";

interface TechnicalServiceBannerProps {
  phone?: string;
  link?: string;
  banner?: PanoramicSlideItem;
  banners?: PanoramicSlideItem[];
}

export function TechnicalServiceBanner({
  link = "https://wa.me/51936085056",
  banner,
  banners,
}: TechnicalServiceBannerProps) {
  const slides = collectBannerSlides(
    banners,
    ["promo-banner-servicio-tecnico"],
    "technicalService",
    banner
  );

  return (
    <section
      className="py-2.5 md:py-3 w-full"
      id="servicio-tecnico"
      data-section="Servicio Técnico Oficial"
      data-sanity-doc="promoBanner"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-6">
        <PanoramicBannerSlider
          slides={slides}
          defaultId="promo-banner-servicio-tecnico"
          defaultAlt="Servicio Técnico Oficial Milwaukee 936 085 056"
          defaultLink={link}
          defaultImage="/banners/sections/servicio-tecnico-banner.webp"
          desktopHeightClass="sm:h-[150px] md:h-[175px]"
          mobileAspectClass="aspect-[4/3]"
          mobileFixedHeightClass="h-[120px]"
          ariaLabel="Sliders de Servicio Técnico Oficial"
        />
      </div>
    </section>
  );
}
