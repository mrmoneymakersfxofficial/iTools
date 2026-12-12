"use client";

import {
  PanoramicBannerSlider,
  collectBannerSlides,
  type PanoramicSlideItem,
} from "@/components/home/PanoramicBannerSlider";

interface DewaltPowerstackBannerProps {
  banner?: PanoramicSlideItem;
  banners?: PanoramicSlideItem[];
}

export function DewaltPowerstackBanner({ banner, banners }: DewaltPowerstackBannerProps) {
  const slides = collectBannerSlides(
    banners,
    ["promo-banner-dewalt-powerstack"],
    "dewaltPowerstack",
    banner
  );

  return (
    <section
      className="py-2.5 md:py-3 w-full"
      id="dewalt-powerstack"
      data-section="DeWalt Powerstack"
      data-sanity-doc="promoBanner"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-6">
        <PanoramicBannerSlider
          slides={slides}
          defaultId="promo-banner-dewalt-powerstack"
          defaultAlt="DeWalt Powerstack Kit S/ 2,099.90"
          defaultLink="/marca/dewalt"
          defaultImage="/banners/sections/dewalt-powerstack.webp"
          desktopHeightClass="sm:h-[130px] md:h-[150px]"
          mobileAspectClass="aspect-[4/3]"
          mobileFixedHeightClass="h-[110px]"
          ariaLabel="Sliders promocionales DeWalt Powerstack"
        />
      </div>
    </section>
  );
}
