import { notFound } from "next/navigation";
import { ProductDetailClient } from "./product-detail-client";
import { fetchProductBySlug, fetchRelatedProducts, fetchProductReviews } from "@/lib/sanity/fetch-product";
import { getLiveBsaleData } from "@/lib/bsale/live-stock";
import { urlFor } from "@/sanity/image";
import { PUBLIC_SITE_URL, computeProductPricing } from "@/lib/whatsapp-product";
import { formatPrice } from "@/lib/format";

export const revalidate = 60;

const SITE_URL = PUBLIC_SITE_URL;

function resolveOpenGraphProductImage(product: any): { url: string; type: string } {
  const primaryImg =
    (product?.image?.asset ? product.image : null) ||
    product?.images?.find((item: any) => Boolean(item?.asset)) ||
    product?.images?.[0] ||
    product?.image;

  try {
    if (primaryImg?.asset) {
      const ogUrl = urlFor(primaryImg)
        .width(800)
        .height(800)
        .fit("fill")
        .bg("ffffff")
        .format("jpg")
        .quality(85)
        .url();
      return { url: ogUrl, type: "image/jpeg" };
    }
    const directUrl = typeof primaryImg === "string" ? primaryImg : primaryImg?.url;
    if (directUrl && directUrl.startsWith("http")) {
      return { url: directUrl, type: "image/jpeg" };
    }
  } catch {}

  return { url: `${SITE_URL}/icon.png`, type: "image/png" };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const product: any = await fetchProductBySlug(slug);
    if (!product) return { title: "Producto no encontrado | iTools Perú" };

    const pricing = computeProductPricing(product);
    const priceLabel = pricing.finalPrice > 0 ? formatPrice(pricing.finalPrice) : "";
    const antesLabel = pricing.originalStrikethrough ? formatPrice(pricing.originalStrikethrough) : "";
    const priceSummary = priceLabel
      ? antesLabel
        ? `${pricing.discountPercent > 0 ? `🔥 -${pricing.discountPercent}% OFF | ` : ""}Precio: ${priceLabel} (Antes: ${antesLabel})`
        : `Precio: ${priceLabel}`
      : "";
    const brandLabel = product.brand?.name ? `Marca ${product.brand.name}` : "";
    const rawDesc =
      (product.shortDescription || product.description || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 150);
    const metaDescription =
      [priceSummary, brandLabel, rawDesc]
        .filter(Boolean)
        .join(" | ") || "Compra herramientas profesionales en iTools Perú con envío a todo el país.";

    const productUrl = `${SITE_URL}/producto/${product.slug || slug}`;
    const ogImage = resolveOpenGraphProductImage(product);

    return {
      title: `${product.name} | iTools Perú`,
      description: metaDescription,
      alternates: {
        canonical: productUrl,
      },
      openGraph: {
        title: product.name,
        description: metaDescription,
        type: "website",
        locale: "es_PE",
        siteName: "iTools Perú",
        url: productUrl,
        images: [
          {
            url: ogImage.url,
            secureUrl: ogImage.url,
            width: 800,
            height: 800,
            type: ogImage.type,
            alt: product.name,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: product.name,
        description: metaDescription,
        images: [ogImage.url],
      },
    };
  } catch {
    return { title: "Producto | iTools Perú" };
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let product: any = null;
  let relatedProducts: any[] = [];
  let reviews: any[] = [];
  try {
    product = await fetchProductBySlug(slug);
  } catch (err) {
    console.error("[ProductPage] fetch error:", err);
    notFound();
  }
  if (!product) notFound();

  // Resolve real-time stock, base price ("precio antes"), and active discount from Bsale
  if (product.sku) {
    try {
      const bsaleData = await getLiveBsaleData(product.sku);
      if (bsaleData) {
        const prevStock = product.stock;
        const prevPrice = product.price;
        const prevSale = product.salePrice ?? null;

        if (typeof bsaleData.stock === "number") {
          product.stock = bsaleData.stock;
          product.inStock = bsaleData.stock > 0;
        }
        if (typeof bsaleData.price === "number" && bsaleData.price > 0) {
          product.price = bsaleData.price;
          product.salePrice = bsaleData.salePrice ?? null;
          product.comparePrice = null;
        }
        if (bsaleData.branches) {
          product.branches = bsaleData.branches;
        }

        // Auto-sync Sanity in background if Bsale values changed
        if (
          prevStock !== product.stock ||
          prevPrice !== product.price ||
          prevSale !== (product.salePrice ?? null)
        ) {
          import("@/lib/bsale/sync")
            .then(({ patchSanityProduct }) =>
              patchSanityProduct(product.sku, {
                stock: product.stock,
                price: product.price,
                salePrice: product.salePrice ?? ( null as any ),
              })
            )
            .catch(() => {});
        }
      }
    } catch {
      // Fallback to Sanity product values gracefully
    }
  }

  try {
    if (product.category?.slug) {
      relatedProducts = await fetchRelatedProducts(product.category.slug, product.slug);
    }
  } catch { relatedProducts = []; }
  try {
    reviews = ((await fetchProductReviews(slug)) as any[]) || [];
  } catch { reviews = []; }
  return <ProductDetailClient product={product} relatedProducts={relatedProducts} reviews={reviews} />;
}