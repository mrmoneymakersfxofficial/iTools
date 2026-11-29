"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";

import {
  BRAND_SHOWCASE_ORDER,
  BRAND_CONFIGS,
  resolveBrandBgColor,
  type BrandColorEntry,
} from "@/lib/constants/brands";

interface SanityBrand {
  _id: string;
  name: string;
  slug: string | { current?: string };
  showInGrid?: boolean;
  bgColor?: string;
  logo?: { asset?: { url?: string } };
  logoMobile?: { asset?: { url?: string } };
  order?: number;
  isActive?: boolean;
}

type MergedBrand = SanityBrand & {
  slug: string;
  localConfig?: typeof BRAND_CONFIGS[string];
};

function getDisplayName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Merge Sanity CMS data with local brand configs.
 * - Sanity brandColors / bgColor controls card background hex color
 * - Sanity logo / logoMobile overrides local transparent SVG
 */
function mergeBrands(
  sanityBrands: SanityBrand[],
  brandColors?: BrandColorEntry[]
): MergedBrand[] {
  const sanityBySlug = new Map<string, SanityBrand>();
  for (const b of sanityBrands) {
    const raw = typeof b.slug === "string" ? b.slug : b.slug?.current || "";
    if (raw) sanityBySlug.set(raw.toLowerCase().trim(), b);
  }

  // Strictly follow BRAND_SHOWCASE_ORDER (18 brands, 3 rows of 6)
  return BRAND_SHOWCASE_ORDER.map((slug) => {
    const config = BRAND_CONFIGS[slug];
    const sanityData = sanityBySlug.get(slug);

    return {
      _id: sanityData?._id || `brand-${slug}`,
      name: sanityData?.name || getDisplayName(slug),
      slug,
      showInGrid: true,
      bgColor: resolveBrandBgColor(slug, brandColors, sanityData?.bgColor),
      logo: sanityData?.logo,
      logoMobile: sanityData?.logoMobile,
      order: BRAND_SHOWCASE_ORDER.indexOf(slug),
      isActive: true,
      localConfig: config,
    };
  });
}

type BrandShowcaseInput =
  | SanityBrand[]
  | { brands?: SanityBrand[]; brandColors?: BrandColorEntry[] }
  | null
  | undefined;

export function BrandShowcase({
  brands,
  title,
  subtitle,
}: {
  brands: BrandShowcaseInput;
  title?: string;
  subtitle?: string;
}) {
  const rawList = Array.isArray(brands)
    ? brands
    : brands?.brands && Array.isArray(brands.brands)
      ? brands.brands
      : [];
  const brandColors = !Array.isArray(brands) && Array.isArray(brands?.brandColors)
    ? brands.brandColors
    : [];
  const safeBrands = mergeBrands(rawList, brandColors);

  if (safeBrands.length === 0) {
    const fallback: MergedBrand[] = BRAND_SHOWCASE_ORDER.map((slug) => ({
      _id: `brand-${slug}`,
      name: getDisplayName(slug),
      slug,
      bgColor: resolveBrandBgColor(slug, brandColors),
      localConfig: BRAND_CONFIGS[slug],
    }));
    if (fallback.length === 0) return null;
    return renderGrid(fallback, title, subtitle);
  }

  return renderGrid(safeBrands, title, subtitle);
}

function renderGrid(
  brands: MergedBrand[],
  title?: string,
  subtitle?: string
) {
  return (
    <section className="py-6 bg-[#F8F9FA] dark:bg-[#111111]" id="las-mejores-marcas" data-section="Las Mejores Marcas" data-sanity-doc="homeSettings">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-6">
        {/* Section Header matching Image 2 — 100% editable from Sanity */}
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <span className="text-[#E60000] font-black text-lg tracking-tighter">▶▶</span>
            <h2
              {...getSanityAttr("homeSettings", "homeSettings", "brandShowcaseTitle")}
              className="text-base sm:text-lg font-black text-[#1A1A1A] dark:text-white uppercase tracking-wider"
            >
              {title || "LAS MEJORES MARCAS PARA TU TRABAJO"}
            </h2>
          </div>
          <p
            {...getSanityAttr("homeSettings", "homeSettings", "brandShowcaseSubtitle")}
            className="text-xs text-muted-foreground mt-0.5"
          >
            {subtitle || "Todo lo que necesitas para equipar tu taller con confianza."}
          </p>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1.5 md:gap-2">
          {brands.map((brand) => {
            const slug = brand.slug.toLowerCase().trim();
            const config = brand.localConfig || BRAND_CONFIGS[slug];
            const cardBgColor = brand.bgColor || config?.bg;
            const hasCustomLogo = !!brand.logo?.asset?.url;
            const hasMobileLogo = !!brand.logoMobile?.asset?.url;
            const hasLocalImg = !hasCustomLogo && !!config;
            const imgSrc = hasCustomLogo
              ? brand.logo!.asset!.url
              : (hasLocalImg ? `/brands/transparent/${slug}.svg` : null);
            const showImg = !!imgSrc || hasMobileLogo;

            const brandSanityAttr = getSanityAttr(brand._id || "brandShowcaseSettings", "brandShowcaseItem", "logo");

            return (
              <Link
                key={brand._id || slug}
                href={`/marca/${slug || "#"}`}
                {...brandSanityAttr}
                className="group flex items-center justify-center h-[72px] sm:h-[84px] transition-all duration-200 hover:scale-[1.02] hover:shadow-md rounded-lg overflow-hidden"
                style={cardBgColor ? { backgroundColor: cardBgColor } : undefined}
              >
                {showImg ? (
                  <picture className="w-full h-full flex items-center justify-center">
                    {hasMobileLogo && (
                      <source media="(max-width: 640px)" srcSet={brand.logoMobile!.asset!.url} />
                    )}
                    <img
                      src={imgSrc || brand.logoMobile!.asset!.url!}
                      alt={brand.name}
                      className={`w-full h-full ${
                        hasMobileLogo
                          ? "object-contain sm:object-cover"
                          : "object-contain p-1.5 sm:p-0 sm:object-cover"
                      }`}
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.src.endsWith(".svg")) {
                          img.src = `/brands/${slug}.svg`;
                        } else {
                          img.style.display = "none";
                          const next = img.parentElement?.nextElementSibling as HTMLElement;
                          if (next) next.style.display = "block";
                        }
                      }}
                    />
                  </picture>
                ) : null}
                <span
                  className={`text-sm font-bold ${
                    config && !hasCustomLogo ? "text-white" : "text-gray-800 dark:text-white"
                  } ${showImg ? "hidden" : "block"}`}
                >
                  {brand.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
