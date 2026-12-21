"use client";

import { getSanityAttr } from "@/lib/sanity/visual-attributes";
import {
  PanoramicBannerSlider,
  collectBannerSlides,
  type PanoramicSlideItem,
} from "@/components/home/PanoramicBannerSlider";

interface SataFavoritesBannerProps {
  banner?: PanoramicSlideItem;
  banners?: PanoramicSlideItem[];
  title?: string;
}

export function SataFavoritesBanner({ banner, banners, title }: SataFavoritesBannerProps) {
  const slides = collectBannerSlides(
    banners,
    ["promo-banner-sata-380"],
    "sataFavorites",
    banner
  );
  const titleAttr = getSanityAttr("homeSettings", "homeSettings", "sataFavoritesTitle");

  return (
    <section
      id="favoritos-profesionales"
      className="py-4 md:py-6 w-full scroll-mt-20"
      data-section="Favoritos de los Profesionales"
      data-sanity-doc="promoBanner"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-6">
        <div className="flex items-center gap-2 mb-3 sm:mb-4" {...titleAttr}>
          <span className="text-[#E60000] font-black text-base sm:text-lg tracking-tighter shrink-0">▶▶</span>
          <h2 className="text-[15px] sm:text-lg font-black text-[#1A1A1A] dark:text-white uppercase tracking-wider leading-tight">
            {title || "FAVORITOS DE LOS PROFESIONALES"}
          </h2>
        </div>

        <PanoramicBannerSlider
          slides={slides}
          defaultId="promo-banner-sata-380"
          defaultAlt="SATA 380 piezas Listo para la chamba Carro de herramientas"
          defaultLink="/marca/sata"
          defaultImage="/banners/sections/sata-380-piezas.webp"
          desktopHeightClass="sm:h-[150px] md:h-[180px]"
          mobileAspectClass="aspect-[4/3]"
          mobileFixedHeightClass="h-[120px]"
          ariaLabel="Sliders Favoritos de los Profesionales"
        />
      </div>
    </section>
  );
}
