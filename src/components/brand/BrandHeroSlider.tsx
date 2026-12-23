"use client";

import Link from "next/link";
import { CircleArrowRight } from "lucide-react";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";
import { BrandImageSlider, type BrandImageSlide } from "@/components/brand/BrandImageSlider";

export interface BrandSliderItem {
  _key?: string;
  headline?: string;
  subheadline?: string;
  ctaText?: string;
  link?: string;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
}

export interface BrandPromoCardData {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  link?: string;
  image?: { asset?: { url?: string } };
  imageMobile?: { asset?: { url?: string } };
}

interface BrandHeroSliderProps {
  brandId?: string;
  brandName: string;
  brandSlug: string;
  brandColor: string;
  textCol: string;
  buttonBg: string;
  buttonTextColor: string;
  fallbackTopImg: string;
  sliders?: BrandSliderItem[];
}

export function BrandHeroSlider({
  brandId,
  brandName,
  brandSlug,
  brandColor,
  textCol,
  buttonBg,
  buttonTextColor,
  fallbackTopImg,
  sliders,
}: BrandHeroSliderProps) {
  const validSliders: BrandImageSlide[] = (sliders || [])
    .filter((s) => Boolean(s?.image?.asset?.url || s?.imageMobile?.asset?.url))
    .map((s) => ({
      _key: s._key,
      title: s.headline || `Promoción ${brandName}`,
      link: s.link || `/marca/${brandSlug}`,
      imageUrl: s.image?.asset?.url || s.imageMobile?.asset?.url || fallbackTopImg,
      mobileImageUrl: s.imageMobile?.asset?.url,
    }));

  const sanityAttr = getSanityAttr(brandId || brandSlug, "brandShowcaseItem", "brandSliders");

  if (validSliders.length > 0) {
    return (
      <BrandImageSlider
        slides={validSliders}
        defaultLink={`/marca/${brandSlug}`}
        defaultAlt={`Promoción ${brandName}`}
        ariaLabel={`Slider principal ${brandName}`}
        containerClassName="flex-1 min-h-[160px] sm:min-h-[220px] md:min-h-[260px]"
        imgClassName="w-full h-auto sm:h-full object-cover object-center block"
        sanityAttr={sanityAttr}
      />
    );
  }

  const hasDedicatedFallbackImg =
    Boolean(fallbackTopImg) && fallbackTopImg !== "/logo.png";

  if (hasDedicatedFallbackImg) {
    return (
      <BrandImageSlider
        slides={[
          {
            title: `Promoción ${brandName}`,
            link: `/marca/${brandSlug}`,
            imageUrl: fallbackTopImg,
          },
        ]}
        defaultLink={`/marca/${brandSlug}`}
        defaultAlt={`Promoción ${brandName}`}
        ariaLabel={`Banner principal ${brandName}`}
        containerClassName="flex-1 min-h-[160px] sm:min-h-[220px] md:min-h-[260px]"
        imgClassName="w-full h-auto sm:h-full object-cover object-center block"
        sanityAttr={sanityAttr}
      />
    );
  }

  return (
    <div
      {...sanityAttr}
      className="relative rounded-2xl overflow-hidden shadow-lg border border-white/10 flex flex-col justify-center flex-1 min-h-[200px] md:min-h-[250px] p-6 md:p-8 space-y-3"
      style={{ backgroundColor: brandColor }}
    >
      <h2
        className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight leading-none drop-shadow-sm"
        style={{ color: textCol }}
      >
        MÁS {brandName.toUpperCase()}, <br className="hidden sm:inline" /> MÁS AHORROS
      </h2>
      <p
        className="text-xs sm:text-sm leading-relaxed max-w-sm drop-shadow-sm"
        style={{ color: textCol, opacity: 0.9 }}
      >
        Ofertas exclusivas en herramientas {brandName}. Envío a todo Perú.
      </p>
      <div>
        <Link
          href={`/marca/${brandSlug}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all hover:scale-105 shadow-md active:scale-95"
          style={{ backgroundColor: buttonBg, color: buttonTextColor }}
        >
          COMPRAR AHORA
          <CircleArrowRight className="h-4 w-4" style={{ color: buttonTextColor }} />
        </Link>
      </div>
    </div>
  );
}
