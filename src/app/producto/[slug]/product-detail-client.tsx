"use client";
import { cn } from "@/lib/utils";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Heart,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  Truck,
  Shield,
  CreditCard,
  RotateCcw,
  Star,
  Wrench,
  Share2,
  FileDown,
  GitCompare,
  Check,
  Package,
  HelpCircle,
  Bell,
  ZoomIn,
  Store,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ProductCard } from "@/components/product/ProductCard";
import { ShareDialog } from "@/components/product/ShareDialog";
import { ProductReviews } from "@/components/product/ProductReviews";
import { PdfDownloadButton } from "@/components/product/PdfDownloadButton";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useCompareStore } from "@/stores/compare-store";
import { toast } from "@/hooks/use-toast";
import type { Product } from "@/types";
import { useSectionDeepLinking } from "@/hooks/useSectionDeepLinking";
import { sectionId } from "@/hooks/useSectionDeepLinking";
import { urlFor } from "@/sanity/image";
import { formatPrice } from "@/lib/format";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";
import { findSanityBrand, normalizeHexColor, resolveBrandBgColor } from "@/lib/constants/brands";
import { resolveTechnicalSheet } from "@/lib/drive-pdf";
import { buildProductWhatsAppUrl, computeProductPricing } from "@/lib/whatsapp-product";

const PRODUCT_FALLBACK_IMAGES: Record<string, string> = {
  "super-combo-inicio-tio-cheng": "/products/dongcheng-combo.webp",
  "esmeriladora-angular-18v-makita-dga452z": "/products/makita-grinder.webp",
  "super-kit-pistola-pintar-total": "/products/paint-sprayer.webp",
  "pack-electrico-16pzs-total": "/products/electrical-kit.webp",
  "combo-dupli-amoladora-ingco": "/products/ingco-combo.webp",
  "rotomartillo-sds-plus-dewalt-d25133k": "/products/dewalt-drill.webp",
  "taladro-percutor-m18-fuel-milwaukee": "/products/milwaukee-m18.webp",
  "atornillador-12v-flexiclick-bosch": "/products/bosch-flexiclick.webp",
};

function getProductEmbedUrl(url?: string | null): string {
  if (!url) return "";
  const clean = url.trim();
  const ytMatch = clean.match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?v=|embed\/))([a-zA-Z0-9_-]{11})/);
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=0&rel=0`;
  }
  const driveMatch = clean.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }
  const tiktokMatch = clean.match(/video\/(\d+)/);
  if (tiktokMatch) {
    return `https://www.tiktok.com/embed/v2/${tiktokMatch[1]}`;
  }
  return clean;
}

interface ResolvedBrand {
  name: string;
  slug: string;
  logoUrl: string | null;
  bgColor?: string;
}

const KNOWN_BRANDS_MAP: Array<{ name: string; slug: string; match: RegExp }> = [
  { name: "Bosch", slug: "bosch", match: /\bbosch\b/i },
  { name: "Milwaukee", slug: "milwaukee", match: /\bmilwaukee\b/i },
  { name: "Total", slug: "total", match: /\btotal\b/i },
  { name: "DeWalt", slug: "dewalt", match: /\b(dewalt|de\s*walt)\b/i },
  { name: "Makita", slug: "makita", match: /\bmakita\b/i },
  { name: "Ingco", slug: "ingco", match: /\bingco\b/i },
  { name: "DongCheng", slug: "dong-cheng", match: /\b(dong\s*cheng|dongcheng)\b/i },
  { name: "DCA", slug: "dca", match: /\bdca\b/i },
  { name: "Truper", slug: "truper", match: /\btruper\b/i },
  { name: "Stanley", slug: "stanley", match: /\bstanley\b/i },
  { name: "Bahco", slug: "bahco", match: /\bbahco\b/i },
  { name: "Sata", slug: "sata", match: /\bsata\b/i },
  { name: "Toptul", slug: "toptul", match: /\btoptul\b/i },
  { name: "Tramontina", slug: "tramontina", match: /\btramontina\b/i },
  { name: "Kaili", slug: "kaili", match: /\bkaili\b/i },
  { name: "Kamasa", slug: "kamasa", match: /\bkamasa\b/i },
  { name: "Emtop", slug: "emtop", match: /\bemtop\b/i },
  { name: "Wagner", slug: "wagner", match: /\bwagner\b/i },
  { name: "Würth", slug: "wurth", match: /\b(wurth|würth)\b/i },
];

function resolveProductBrand(product: Product): ResolvedBrand {
  const customLogoUrl = (product as any).brandLogo?.asset?.url || null;
  const customBgColor = normalizeHexColor((product as any).brandBgColor);
  const rawBrand: any = product.brand;
  const allBrands: any[] = Array.isArray((product as any).allBrands) ? (product as any).allBrands : [];
  const brandColors: any[] = Array.isArray((product as any).brandColors) ? (product as any).brandColors : [];

  const sanityBrandSlug = (typeof rawBrand?.slug === "string" ? rawBrand.slug : rawBrand?.slug?.current) || "";
  const sanityBrandName = rawBrand?.name || "";

  let detectedSlug = sanityBrandSlug || (sanityBrandName ? sanityBrandName.toLowerCase().replace(/\s+/g, "-") : "");
  let detectedName = sanityBrandName;

  const searchStr = `${product.name || ""} ${product.sku || ""}`;
  if (!detectedSlug) {
    for (const item of KNOWN_BRANDS_MAP) {
      if (item.match.test(searchStr)) {
        detectedSlug = item.slug;
        detectedName = item.name;
        break;
      }
    }
  }

  if (!detectedSlug) {
    for (const b of allBrands) {
      const bName = String(b?.name || "").trim();
      const bSlug = String(typeof b?.slug === "string" ? b.slug : b?.slug?.current || "").trim();
      if (!bSlug && !bName) continue;
      const candidate = bName || bSlug.replace(/-/g, " ");
      if (candidate.length >= 2) {
        const escaped = candidate.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (new RegExp(`\\b${escaped}\\b`, "i").test(searchStr)) {
          detectedSlug = bSlug || bName.toLowerCase().replace(/\s+/g, "-");
          detectedName = bName || bSlug;
          break;
        }
      }
    }
  }

  const matchedShowcase = detectedSlug ? findSanityBrand(allBrands, detectedSlug) : undefined;
  const mobileLogo = rawBrand?.logoMobile?.asset?.url || matchedShowcase?.logoMobile?.asset?.url || null;
  const desktopLogo = rawBrand?.logo?.asset?.url || matchedShowcase?.logo?.asset?.url || null;
  const resolvedBg = detectedSlug
    ? resolveBrandBgColor(detectedSlug, brandColors, rawBrand?.bgColor || matchedShowcase?.bgColor)
    : undefined;

  if (detectedSlug) {
    return {
      name: detectedName || "Marca Oficial",
      slug: detectedSlug,
      logoUrl: customLogoUrl || mobileLogo || desktopLogo || `/brands/transparent/${detectedSlug}.svg`,
      bgColor: customBgColor || resolvedBg,
    };
  }

  return {
    name: "iTools",
    slug: "itools",
    logoUrl: customLogoUrl,
    bgColor: customBgColor,
  };
}

/** Safe wrapper for urlFor — returns empty string if asset is missing, handles strings and URLs directly */
function safeUrlFor(img: any, width: number, height?: number): string {
  if (!img) return "";
  if (typeof img === "string") return img;
  if (img?.asset?.url && typeof img.asset.url === "string") return img.asset.url;
  if (img?.url && typeof img.url === "string") return img.url;
  try {
    if (img?.asset?._ref || img?._ref || img?.asset?._id) {
      const builder = urlFor(img).width(width).fit("max").format("webp");
      return builder.url();
    }
  } catch {}
  return "";
}


function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= Math.round(rating)
                ? "fill-amber-400 text-amber-400"
                : "fill-gray-200 text-gray-200 dark:fill-gray-600 dark:text-gray-600"
            }`}
          />
        ))}
      </div>
      <span className="text-sm text-muted-foreground">({count} reseñas)</span>
    </div>
  );
}

const SECTION_SPECS = "Especificaciones Técnicas";
const SECTION_DESC = "Descripción Completa";
const SECTION_REVIEWS = "Reseñas";
const SECTION_BENEFITS = "Beneficios de Compra";
const SECTION_RELATED = "Productos Relacionados";

export function ProductDetailClient({ product, relatedProducts, reviews }: { product: Product; relatedProducts: Product[]; reviews?: any[] }) {
  const availableStock = typeof product.stock === "number"
    ? Math.max(0, product.stock)
    : (product.inStock === false ? 0 : 99);
  const isOutOfStock = availableStock === 0;

  const [quantity, setQuantity] = useState(isOutOfStock ? 0 : 1);
  const [activeTab, setActiveTab] = useState<"features" | "specs" | "includes" | "recommendations" | "warranty" | "datasheet" | "reviews" | "video">("features");
  const [deliveryMethod, setDeliveryMethod] = useState<"envio" | "tienda">("envio");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [showDrivePreview, setShowDrivePreview] = useState(false);
  const thumbScrollRef = useRef<HTMLDivElement>(null);
  const imageSwipeStartX = useRef<number | null>(null);

  const galleryImages = (() => {
    interface SanityImageLike {
      _ref?: string;
      asset?: { _id?: string; _ref?: string; url?: string };
    }
    const getImageKey = (item: unknown): string => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        const obj = item as SanityImageLike;
        return obj.asset?._id || obj.asset?._ref || obj.asset?.url || obj._ref || "";
      }
      return "";
    };

    const rawList: unknown[] = [
      product.image,
      ...(Array.isArray(product.images) ? product.images : []),
    ];
    const seen = new Set<string>();
    const unique: unknown[] = [];
    for (const item of rawList) {
      const key = getImageKey(item);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      unique.push(item);
    }
    return unique;
  })();

  const scrollThumbnails = (direction: "left" | "right") => {
    thumbScrollRef.current?.scrollBy({ left: direction === "left" ? -180 : 180, behavior: "smooth" });
  };

  const getDeliveryDateText = () => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    const dayName = d.toLocaleDateString("es-PE", { weekday: "long" });
    const dayNum = d.getDate();
    const monthName = d.toLocaleDateString("es-PE", { month: "long" });
    return `el ${dayName} ${dayNum} de ${monthName}`;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };

  const carouselRef = useRef<HTMLDivElement>(null);
  const scrollCarousel = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const scrollAmount = direction === "left" ? -300 : 300;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };
  const addToCart = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const cartItems = useCartStore((s) => s.items);
  const { toggleItem, isWishlisted } = useWishlistStore();
  const productIdentifier = product.id || (product as any)._id || product.slug;
  const wishlisted = isWishlisted(product.id) || isWishlisted(product.slug) || isWishlisted((product as any)._id);
  const { addItem: addToCompare, isInCompare, openModal: openCompareModal } = useCompareStore();
  const inCompare = isInCompare(product.slug || product.id);

  const { finalPrice, originalStrikethrough, discountPercent: discount } = computeProductPricing(product);

  const cartProduct = {
    ...product,
    price: finalPrice,
    comparePrice: originalStrikethrough || null,
    stock: availableStock,
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const existingCartItem = cartItems.find(
      (i) => (i.product.id || (i.product as any)._id) === (cartProduct.id || (cartProduct as any)._id)
    );
    const currentInCart = existingCartItem?.quantity || 0;
    const remainingStock = Math.max(0, availableStock - currentInCart);

    if (remainingStock <= 0) {
      alert(`Ya tienes el stock máximo disponible (${availableStock} und.) en tu carrito.`);
      openCart();
      return;
    }

    const qtyToAdd = Math.min(Math.max(1, quantity), remainingStock);
    addToCart(cartProduct, qtyToAdd);
    openCart();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6 flex-wrap">
          <Link href="/" className="hover:text-itools-blue transition-colors">Inicio</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          {product.category && (
            <>
              <Link
                href={`/categoria/${product.category.slug}`}
                className="hover:text-itools-blue transition-colors"
              >
                {product.category.name}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
            </>
          )}
          <span className="text-foreground font-medium truncate">{product.name}</span>
        </nav>

        {/* ── Section: Product Overview ── */}
        <section data-section={product.name} data-sanity-doc="product">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 lg:items-start">
            {/* LEFT: Square Image Card + Clean Horizontal Thumbnail Strip */}
            <div className="flex flex-col gap-2.5">
              <div className="bg-white dark:bg-[#111111] rounded-xl border border-border dark:border-[#333] p-3 sm:p-4">
                <div
                  {...getSanityAttr(productIdentifier, "product", "image")}
                  onMouseEnter={(e) => {
                    if (typeof window !== "undefined" && window.matchMedia?.("(hover: hover)").matches) {
                      setIsZoomed(true);
                      handleMouseMove(e);
                    }
                  }}
                  onMouseLeave={() => setIsZoomed(false)}
                  onMouseMove={(e) => {
                    if (isZoomed) handleMouseMove(e);
                  }}
                  onTouchStart={(e) => {
                    imageSwipeStartX.current = e.touches[0].clientX;
                  }}
                  onTouchEnd={(e) => {
                    if (imageSwipeStartX.current === null || galleryImages.length <= 1) {
                      imageSwipeStartX.current = null;
                      return;
                    }
                    const delta = e.changedTouches[0].clientX - imageSwipeStartX.current;
                    imageSwipeStartX.current = null;
                    if (Math.abs(delta) >= 40) {
                      setActiveImageIndex((prev) =>
                        delta < 0
                          ? (prev + 1) % galleryImages.length
                          : (prev - 1 + galleryImages.length) % galleryImages.length
                      );
                    }
                  }}
                  className="relative aspect-square bg-white dark:bg-[#161616] rounded-lg flex items-center justify-center overflow-hidden cursor-crosshair group/zoom select-none touch-pan-y overscroll-x-contain"
                >
                  {(() => {
                    const activeImg = galleryImages[activeImageIndex] || galleryImages[0] || product.image;
                    const src = safeUrlFor(activeImg, 1200, 1200) || PRODUCT_FALLBACK_IMAGES[product.slug] || "";
                    return src ? (
                      <img
                        src={src}
                        alt={product.name}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "/logo.png";
                          target.className = "w-3/4 max-w-[280px] h-auto object-contain opacity-85";
                        }}
                        className="absolute inset-0 w-full h-full object-contain pointer-events-none transition-transform will-change-transform duration-75 ease-out p-4"
                        style={{
                          transformOrigin: isZoomed ? `${zoomPos.x}% ${zoomPos.y}%` : "center center",
                          transform: isZoomed ? "scale(2.2)" : "scale(1)",
                        }}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-8 w-full h-full bg-white dark:bg-[#1a1a1a] select-none">
                        <img
                          src="/logo.png"
                          alt="iTools.Pe"
                          className="w-3/4 max-w-[280px] h-auto object-contain opacity-85"
                        />
                      </div>
                    );
                  })()}

                  <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10 pointer-events-none">
                    {discount > 0 && (
                      <Badge className="bg-itools-red text-white border-0 text-sm px-2.5 py-1">
                        -{discount}% OFF
                      </Badge>
                    )}
                    {product.isNewArrival && (
                      <Badge className="bg-itools-blue text-white border-0 text-sm px-2.5 py-1">
                        NUEVO
                      </Badge>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleItem(productIdentifier)}
                    aria-label={wishlisted ? "Quitar de favoritos" : "Agregar a favoritos"}
                    className="absolute top-2.5 right-2.5 z-10 h-10 w-10 rounded-full bg-white/90 dark:bg-[#1a1a1a]/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white dark:hover:bg-[#222] transition-colors"
                  >
                    <Heart className={`h-5 w-5 transition-colors ${wishlisted ? "fill-itools-red text-itools-red" : "text-gray-400"}`} />
                  </button>

                  {/* Zoom indicator helper */}
                  <div className="hidden sm:flex absolute bottom-2.5 right-2.5 z-10 bg-black/65 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full pointer-events-none opacity-75 group-hover/zoom:opacity-100 transition-opacity items-center gap-1.5 shadow-md">
                    <ZoomIn className="w-3.5 h-3.5 text-white" />
                    <span>Pasa el mouse para Zoom</span>
                  </div>
                </div>
              </div>

              {galleryImages.length > 1 && (
                <div className="relative flex items-center gap-2 w-full">
                  {galleryImages.length > 4 && (
                    <button
                      type="button"
                      onClick={() => scrollThumbnails("left")}
                      aria-label="Imágenes anteriores"
                      className="w-7 h-7 rounded-full bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333] shadow-xs flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#252525] shrink-0 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  )}
                  <div ref={thumbScrollRef} className="flex gap-2 overflow-x-auto scrollbar-hide py-0.5 flex-1">
                    {galleryImages.map((img: any, idx: number) => {
                      const thumbSrc = safeUrlFor(img, 180);
                      if (!thumbSrc) return null;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveImageIndex(idx)}
                          aria-label={`Ver imagen ${idx + 1} de ${galleryImages.length}`}
                          aria-current={activeImageIndex === idx ? "true" : undefined}
                          className={`relative w-16 h-16 sm:w-[74px] sm:h-[74px] shrink-0 rounded-lg overflow-hidden border-2 bg-white p-1 transition-all cursor-pointer ${
                            activeImageIndex === idx
                              ? "border-[#0056D2] ring-1 ring-[#0056D2]"
                              : "border-gray-200 dark:border-[#333] hover:border-gray-400 dark:hover:border-gray-500"
                          }`}
                        >
                          <img
                            src={thumbSrc}
                            alt={`${product.name} - Imagen ${idx + 1}`}
                            className="w-full h-full object-contain"
                          />
                        </button>
                      );
                    })}
                  </div>
                  {galleryImages.length > 4 && (
                    <button
                      type="button"
                      onClick={() => scrollThumbnails("right")}
                      aria-label="Siguientes imágenes"
                      className="w-7 h-7 rounded-full bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#333] shadow-xs flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#252525] shrink-0 cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT: Product Info — Balanced Compact Structure */}
            <div className="flex flex-col gap-2.5">
              {/* Product Title */}
              <h1
                {...getSanityAttr(productIdentifier, "product", "name")}
                className="text-xl sm:text-2xl font-extrabold uppercase text-[#1A1A1A] dark:text-white leading-snug"
              >
                {product.name}
              </h1>

              {/* Rating & Reviews Count */}
              <StarRating rating={product.rating || 5} count={product.reviewCount || 45} />

              {/* Price, Stock, SKU on Left + Dedicated Brand Logo Card on Right */}
              {(() => {
                const brand = resolveProductBrand(product);

                return (
                  <div className="flex items-start justify-between gap-4 pt-1">
                    <div className="flex-1 space-y-2">
                      {/* Price row */}
                      <div {...getSanityAttr(productIdentifier, "product", "price")} className="flex items-baseline gap-3 flex-wrap">
                        <span className="text-3xl sm:text-4xl font-extrabold text-[#E60000] tracking-tight">
                          {formatPrice(finalPrice)}
                        </span>
                        {originalStrikethrough && originalStrikethrough > finalPrice && (
                          <>
                            <span className="text-base sm:text-lg text-gray-400 font-bold line-through">
                              {formatPrice(originalStrikethrough)}
                            </span>
                            <span className="text-xs font-semibold text-gray-400 -ml-1.5">
                              antes
                            </span>
                            <span className="bg-[#E60000] text-white text-xs font-black px-2 py-0.5 rounded shadow-xs">
                              -{discount}%
                            </span>
                          </>
                        )}
                      </div>

                      {/* Stock status */}
                      {!isOutOfStock ? (
                        <div className="flex items-center gap-2">
                          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#10B981] animate-pulse" />
                          <span className="text-xs sm:text-sm font-semibold text-[#10B981] dark:text-emerald-400">
                            Disponible
                          </span>
                        </div>
                      ) : (
                        <Badge variant="destructive" className="w-fit">Agotado</Badge>
                      )}

                      {/* SKU & Code (Siempre en mayúsculas) */}
                      <div {...getSanityAttr(productIdentifier, "product", "sku")} className="flex items-center gap-2 pt-1 uppercase">
                        <span className="text-base font-bold text-gray-500 dark:text-gray-400">
                          SKU:
                        </span>
                        <span className="text-base sm:text-lg font-mono font-bold text-gray-800 dark:text-gray-100 uppercase select-all">
                          {product.sku}
                        </span>
                      </div>
                    </div>

                    {/* Brand Logo Box on Right (Image 6: HEX Background + Larger Mobile Logo) */}
                    {brand.slug && (
                      <Link
                        {...getSanityAttr(productIdentifier, "product", "brandLogo")}
                        href={`/marca/${brand.slug}`}
                        title={`Ver todo el catálogo de ${brand.name}`}
                        style={brand.bgColor ? { backgroundColor: brand.bgColor } : undefined}
                        className="w-24 sm:w-28 h-24 sm:h-28 rounded-2xl border border-black/10 dark:border-white/10 p-2 flex items-center justify-center bg-white dark:bg-[#1A1A1A] shadow-xs hover:shadow-md hover:scale-[1.02] transition-all shrink-0 group overflow-hidden"
                      >
                        {brand.logoUrl ? (
                          <img
                            src={brand.logoUrl}
                            alt={brand.name}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (!img.dataset.triedSvg) {
                                img.dataset.triedSvg = "1";
                                img.src = `/brands/${brand.slug}.svg`;
                              } else if (!img.dataset.triedWebp) {
                                img.dataset.triedWebp = "1";
                                img.src = `/brands/${brand.slug}.webp`;
                              } else {
                                img.style.display = "none";
                              }
                            }}
                          />
                        ) : (
                          <span className="text-sm font-black uppercase text-white drop-shadow-xs">
                            {brand.name}
                          </span>
                        )}
                      </Link>
                    )}
                  </div>
                );
              })()}

              {/* Disponibilidad en Tiendas Físicas / Sucursales (OBSERVACIONES 2 - Pág 1: solo Tienda Principal y Sucursal Alisos, una debajo de la otra) */}
              {(() => {
                const allowedBranches = [
                  { officeId: 1, officeName: "Tienda Principal", address: "Av. Universitaria 4974, Los Olivos", stock: availableStock, isStore: true },
                  { officeId: 4, officeName: "Sucursal Alisos", address: "Av. Los Alisos, Los Olivos", stock: 0, isStore: true },
                ];

                return (
                  <div className="p-2.5 sm:p-3 rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-[#2a2a2a] shadow-xs flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-neutral-800 dark:text-neutral-200 uppercase tracking-wider shrink-0 sm:max-w-[130px] leading-tight">
                      <Store className="w-4 h-4 text-itools-blue shrink-0" />
                      <span>Disponibilidad en Tiendas</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                      {allowedBranches.map((b) => {
                        const hasStock = b.stock > 0;
                        return (
                          <div
                            key={b.officeId}
                            className={cn(
                              "flex flex-col justify-between gap-1.5 p-2 rounded-lg border transition-colors",
                              hasStock
                                ? "bg-white dark:bg-[#1c1c1c] border-neutral-200 dark:border-[#333]"
                                : "bg-neutral-100/60 dark:bg-[#181818] border-neutral-200/50 dark:border-[#252525] opacity-75"
                            )}
                          >
                            <div className="flex items-start gap-1.5 min-w-0">
                              <MapPin className={cn("w-3.5 h-3.5 shrink-0 mt-0.5", hasStock ? "text-emerald-500" : "text-neutral-400")} />
                              <div className="min-w-0">
                                <p className="font-semibold text-xs text-neutral-800 dark:text-neutral-100 truncate">
                                  {b.officeName}
                                </p>
                                <p className="text-[10px] text-muted-foreground truncate">
                                  {b.address}
                                </p>
                              </div>
                            </div>
                            <div>
                              {hasStock ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                  Disponible
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-neutral-200/80 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                                  Sin stock
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* ── SELECCIÓN DEL MÉTODO DE ENTREGA (Estructura Actual con Banner Dinámico) ── */}
              <div className="space-y-2 mt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* Opción 1: Envío */}
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("envio")}
                    className={cn(
                      "flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer",
                      deliveryMethod === "envio"
                        ? "border-[#E60000] bg-red-50/20 dark:bg-red-950/20 ring-1 ring-[#E60000]"
                        : "border-gray-200 dark:border-[#333] hover:border-gray-300 dark:hover:border-[#444] bg-white dark:bg-[#141414]"
                    )}
                  >
                    <div className="shrink-0 flex items-center justify-center">
                      <div className={cn(
                        "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                        deliveryMethod === "envio" ? "border-[#E60000]" : "border-gray-300 dark:border-gray-600"
                      )}>
                        {deliveryMethod === "envio" && <div className="w-2 h-2 rounded-full bg-[#E60000]" />}
                      </div>
                    </div>

                    <div className="shrink-0 text-[#E60000]">
                      <Truck className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-black uppercase text-foreground">
                        ENVÍO
                      </p>
                      <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                        Recíbelo lo antes posible, {getDeliveryDateText()}.
                      </p>
                    </div>
                  </button>

                  {/* Opción 2: Recoger en Tienda */}
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("tienda")}
                    className={cn(
                      "flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer",
                      deliveryMethod === "tienda"
                        ? "border-[#E60000] bg-red-50/20 dark:bg-red-950/20 ring-1 ring-[#E60000]"
                        : "border-gray-200 dark:border-[#333] hover:border-gray-300 dark:hover:border-[#444] bg-white dark:bg-[#141414]"
                    )}
                  >
                    <div className="shrink-0 flex items-center justify-center">
                      <div className={cn(
                        "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                        deliveryMethod === "tienda" ? "border-[#E60000]" : "border-gray-300 dark:border-gray-600"
                      )}>
                        {deliveryMethod === "tienda" && <div className="w-2 h-2 rounded-full bg-[#E60000]" />}
                      </div>
                    </div>

                    <div className="shrink-0 text-gray-700 dark:text-gray-300">
                      <Store className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-black uppercase text-foreground">
                        RECOGER EN TIENDA
                      </p>
                      <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                        Disponible en 4 horas.
                      </p>
                    </div>
                  </button>
                </div>

                {/* Franja dinámica informativa debajo del método seleccionado */}
                {deliveryMethod === "tienda" ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-[#F0F6FF] dark:bg-blue-950/30 border border-[#DBEAFE] dark:border-blue-900/40 px-3 py-2.5">
                    <div className="flex items-start sm:items-center gap-2 min-w-0">
                      <MapPin className="w-4 h-4 text-[#E60000] shrink-0 mt-0.5 sm:mt-0" />
                      <div className="min-w-0 text-xs leading-snug">
                        <p className="font-bold text-foreground">
                          Retira tu pedido en nuestra tienda física:
                        </p>
                        <p className="text-muted-foreground">
                          Av. Universitaria 4974, Los Olivos – Lima
                        </p>
                      </div>
                    </div>
                    <a
                      href="https://maps.google.com/?q=Av.+Universitaria+4974,+Los+Olivos,+Lima"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0056D2] hover:bg-[#0044AD] text-white text-xs font-bold shrink-0 transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Cómo llegar</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-[#F0F6FF] dark:bg-blue-950/30 border border-[#DBEAFE] dark:border-blue-900/40 px-3 py-2.5">
                    <div className="flex items-start sm:items-center gap-2 min-w-0">
                      <Package className="w-4 h-4 text-[#0056D2] shrink-0 mt-0.5 sm:mt-0" />
                      <div className="min-w-0 text-xs leading-snug">
                        <p className="font-bold text-foreground">
                          Envío a todo el Perú
                        </p>
                        <p className="text-muted-foreground">
                          Realizamos envíos a nivel nacional con Shalom, Marvisur y Olva.
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/envios-y-devoluciones"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1a1a1a] hover:bg-gray-50 text-foreground border border-gray-300 dark:border-[#333] text-xs font-bold shrink-0 transition-colors"
                    >
                      <Truck className="w-3.5 h-3.5 text-[#0056D2]" />
                      <span>Conoce más sobre envíos</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Actions: Single Row Layout matching Reference */}
              <div className="space-y-2 mt-1">
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <div className={cn(
                    "flex items-center border border-gray-300 dark:border-[#333] rounded-xl bg-white dark:bg-[#1a1a1a] h-11 shadow-xs shrink-0",
                    isOutOfStock && "opacity-50 pointer-events-none"
                  )}>
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity <= 1}
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="h-full w-9 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors rounded-l-xl text-lg font-bold"
                      aria-label="Disminuir cantidad"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={availableStock}
                      value={isOutOfStock ? 0 : quantity}
                      disabled={isOutOfStock}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (isNaN(val)) return;
                        setQuantity(Math.min(availableStock, Math.max(1, val)));
                      }}
                      className="w-10 text-center text-sm font-bold tabular-nums text-foreground bg-transparent border-0 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity >= availableStock}
                      onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                      className="h-full w-9 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors rounded-r-xl text-lg font-bold"
                      aria-label="Aumentar cantidad"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <Button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className="flex-1 min-w-[130px] bg-[#E60000] hover:bg-[#CC0000] disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold h-11 text-xs sm:text-sm rounded-xl shadow-sm transition-all active:scale-[0.98]"
                  >
                    {isOutOfStock ? "Agotado" : "Agregar carrito"}
                  </Button>

                  <Button
                    onClick={() => {
                      if (isOutOfStock) return;
                      handleAddToCart();
                      window.location.href = "/checkout";
                    }}
                    disabled={isOutOfStock}
                    className="flex-1 min-w-[125px] bg-[#0056D2] hover:bg-[#0047BA] disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold h-11 text-xs sm:text-sm rounded-xl shadow-sm transition-all active:scale-[0.98]"
                  >
                    Comprar ahora
                  </Button>

                  <a
                    href={buildProductWhatsAppUrl({
                      name: product.name,
                      brandName: resolveProductBrand(product).name,
                      sku: product.sku,
                      priceFormatted: formatPrice(finalPrice),
                      originalPriceFormatted: originalStrikethrough ? formatPrice(originalStrikethrough) : null,
                      discountPercent: discount,
                      quantity: isOutOfStock ? 1 : quantity,
                      slug: product.slug,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Comprar o consultar por WhatsApp"
                    className="h-11 w-11 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center shrink-0 shadow-sm transition-all hover:scale-105 active:scale-95"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                    </svg>
                  </a>
                </div>

                {/* Quick Action Links: Compartir | Comparar | Alerta de precio | Agregar a la lista */}
                <div className="grid grid-cols-4 divide-x divide-gray-200 dark:divide-[#262626] pt-2 border-t border-gray-100 dark:border-[#262626] text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({ title: product.name, url: window.location.href }).catch(() => {});
                      } else {
                        navigator.clipboard.writeText(window.location.href);
                        toast({ title: "Enlace copiado", description: "El enlace al producto se copió al portapapeles." });
                      }
                    }}
                    className="flex flex-col items-center justify-center gap-1 px-1 py-1.5 text-center leading-tight hover:text-[#0056D2] transition-colors"
                  >
                    <Share2 className="h-4 w-4 sm:h-[18px] sm:w-[18px] shrink-0" />
                    <span>Compartir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (inCompare) {
                        openCompareModal();
                        return;
                      }
                      addToCompare({
                        id: productIdentifier,
                        slug: product.slug || product.id,
                        name: product.name,
                        sku: product.sku,
                        price: finalPrice,
                        salePrice: originalStrikethrough || undefined,
                        comparePrice: originalStrikethrough || null,
                        discountPercent: discount,
                        inStock: !isOutOfStock,
                        image: safeUrlFor(product.image, 180),
                        brand: resolveProductBrand(product).name,
                        shortDescription: product.shortDescription,
                        features: Array.isArray((product as { features?: string[] }).features)
                          ? (product as { features?: string[] }).features
                          : undefined,
                        specs: product.specs as Record<string, string> | undefined,
                      });
                      toast({ title: "Añadido a comparación", description: "Usa la barra inferior para comparar productos." });
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1 px-1 py-1.5 text-center leading-tight transition-colors cursor-pointer",
                      inCompare ? "text-[#0056D2] font-bold" : "hover:text-[#0056D2]"
                    )}
                  >
                    <GitCompare className="h-4 w-4 sm:h-[18px] sm:w-[18px] shrink-0" />
                    <span>{inCompare ? "En comparación" : "Comparar"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toast({ title: "Alerta de Precio Activada", description: `Te avisaremos si ${product.name} baja de precio.` })}
                    className="flex flex-col items-center justify-center gap-1 px-1 py-1.5 text-center leading-tight hover:text-[#0056D2] transition-colors"
                  >
                    <Bell className="h-4 w-4 sm:h-[18px] sm:w-[18px] shrink-0" />
                    <span>Alerta de precio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleItem(productIdentifier);
                      toast({ title: wishlisted ? "Eliminado de la lista" : "Añadido a la lista", description: product.name });
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1 px-1 py-1.5 text-center leading-tight transition-colors",
                      wishlisted ? "text-[#E60000] font-bold" : "hover:text-[#E60000]"
                    )}
                  >
                    <Heart className={cn("h-4 w-4 sm:h-[18px] sm:w-[18px] shrink-0", wishlisted && "fill-[#E60000]")} />
                    <span>{wishlisted ? "En la lista" : "Agregar a la lista"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Blue Pill Navigation Tabs (Uniform Size & Centered) ── */}
        <div className="mt-6">
          <div className="flex items-stretch gap-2 overflow-x-auto scrollbar-hide py-2 px-0.5 lg:overflow-visible">
            {[
              { key: "features" as const, label: "Características" },
              { key: "specs" as const, label: "Datos Técnicos" },
              { key: "includes" as const, label: "Que Incluye" },
              { key: "recommendations" as const, label: "Recomendaciones" },
              { key: "warranty" as const, label: "Garantía" },
              { key: "datasheet" as const, label: "Ficha Tecnica" },
              ...((product as any).videoUrl ? [{ key: "video" as const, label: "🎬 Video Demostrativo" }] : []),
              { key: "reviews" as const, label: `Reseñas (${product.reviewCount || 45})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "min-w-[144px] sm:min-w-[158px] shrink-0 lg:min-w-0 lg:flex-1 lg:basis-0 min-h-[44px] px-2.5 sm:px-3 py-2 rounded-lg text-xs sm:text-[13px] font-bold leading-tight text-center flex items-center justify-center transition-all shadow-xs cursor-pointer",
                  activeTab === tab.key
                    ? "bg-[#0056D2] text-white ring-2 ring-[#0056D2] ring-offset-1"
                    : "bg-[#0056D2] text-white hover:bg-[#0047BA] opacity-90 hover:opacity-100"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Container for tab contents */}
          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-border dark:border-[#262626] p-6 sm:p-8 shadow-sm mt-3">
            {/* 1. Principales Características */}
            {activeTab === "features" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0056D2]" />
                    Principales Características y Ventajas
                  </h3>
                  {product.shortDescription && (
                    <p className="text-sm text-foreground/90 font-medium leading-relaxed mb-4">
                      {product.shortDescription}
                    </p>
                  )}
                </div>

                {Array.isArray((product as any).features) && (product as any).features.length > 0 ? (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
                    {(product as any).features.map((feat: string, i: number, arr: string[]) => {
                      const isLastOdd = arr.length % 2 !== 0 && i === arr.length - 1;
                      return (
                        <li
                          key={i}
                          className={`flex items-center gap-3 text-sm text-foreground/80 bg-surface dark:bg-[#181818] p-3.5 sm:p-4 rounded-xl border border-border dark:border-[#262626] h-full transition-all ${
                            isLastOdd ? "sm:col-span-2" : ""
                          }`}
                        >
                          <Check className="h-5 w-5 text-green-600 shrink-0" />
                          <span className="leading-snug">{feat}</span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="prose prose-sm max-w-none text-foreground/80 space-y-4">
                    <p className="leading-relaxed whitespace-pre-line">{product.description || product.shortDescription}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                      <div className="bg-surface dark:bg-[#181818] p-4 rounded-xl border border-border dark:border-[#262626]">
                        <p className="text-xs font-bold text-[#0056D2] uppercase tracking-wider mb-1">Rendimiento</p>
                        <p className="text-xs text-muted-foreground">Diseñado para soportar jornadas intensivas de trabajo profesional e industrial.</p>
                      </div>
                      <div className="bg-surface dark:bg-[#181818] p-4 rounded-xl border border-border dark:border-[#262626]">
                        <p className="text-xs font-bold text-[#0056D2] uppercase tracking-wider mb-1">Ergonomía</p>
                        <p className="text-xs text-muted-foreground">Empuñadura y balance optimizados para minimizar la fatiga durante el uso continuo.</p>
                      </div>
                      <div className="bg-surface dark:bg-[#181818] p-4 rounded-xl border border-border dark:border-[#262626]">
                        <p className="text-xs font-bold text-[#0056D2] uppercase tracking-wider mb-1">Durabilidad</p>
                        <p className="text-xs text-muted-foreground">Componentes internos de alta calidad resistentes al polvo y caídas en obra.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. Datos Técnicos */}
            {activeTab === "specs" && (() => {
              // Normalize specs from Sanity (array of { key, value }) or Record<string, string>
              const specsList: { key: string; value: string }[] = Array.isArray(product.specs)
                ? (product.specs as any[]).map((item: any) => ({
                    key: typeof item === "object" && item !== null ? (item.key || item.name || "") : String(item),
                    value: typeof item === "object" && item !== null ? (typeof item.value === "object" ? JSON.stringify(item.value) : String(item.value ?? "")) : "",
                  })).filter((s) => s.key || s.value)
                : (typeof product.specs === "object" && product.specs !== null)
                ? Object.entries(product.specs).map(([k, v]) => ({
                    key: k,
                    value: typeof v === "object" ? JSON.stringify(v) : String(v ?? ""),
                  }))
                : [];

              return (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0056D2]" />
                    Especificaciones Técnicas
                  </h3>
                  <div className="divide-y divide-border border border-border dark:border-[#262626] rounded-xl overflow-hidden">
                    <div className="flex justify-between py-3 px-4 bg-surface/50 dark:bg-[#181818]/50">
                      <span className="text-sm font-semibold text-muted-foreground uppercase">SKU / Código</span>
                      <span className="text-sm font-bold text-foreground font-mono uppercase">{product.sku}</span>
                    </div>
                    {product.brand && (
                      <div className="flex justify-between py-3 px-4">
                        <span className="text-sm font-semibold text-muted-foreground">Marca</span>
                        <span className="text-sm font-medium text-foreground">{product.brand.name}</span>
                      </div>
                    )}
                    {specsList.map((item, idx) => (
                      <div key={idx} className="flex justify-between py-3 px-4 hover:bg-surface/30 dark:hover:bg-[#181818]/30 transition-colors">
                        <span className="text-sm text-muted-foreground">{item.key}</span>
                        <span className="text-sm font-medium text-foreground text-right">{item.value}</span>
                      </div>
                    ))}
                    {specsList.length === 0 && (
                      <div className="py-6 text-center text-sm text-muted-foreground">
                        Especificaciones estandarizadas según catálogo oficial del fabricante.
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* 3. Qué Incluye */}
            {activeTab === "includes" && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0056D2]" />
                  Contenido del Paquete
                </h3>
                {Array.isArray((product as any).includes) && (product as any).includes.length > 0 ? (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
                    {(product as any).includes.map((item: string, idx: number, arr: string[]) => {
                      const isLastOdd = arr.length % 2 !== 0 && idx === arr.length - 1;
                      return (
                        <li
                          key={idx}
                          className={`flex items-center gap-3 text-sm text-foreground bg-surface dark:bg-[#181818] p-3.5 sm:p-4 rounded-xl border border-border dark:border-[#262626] h-full transition-all ${
                            isLastOdd ? "sm:col-span-2" : ""
                          }`}
                        >
                          <Package className="h-4 w-4 text-[#0056D2] shrink-0" />
                          <span className="leading-snug">{item}</span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">El producto se entrega completamente nuevo en su empaque original e incluye:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
                      <div className="flex items-center gap-3 text-sm text-foreground bg-surface dark:bg-[#181818] p-3.5 rounded-xl border border-border dark:border-[#262626] h-full">
                        <Package className="h-4 w-4 text-[#0056D2] shrink-0" />
                        <span className="leading-snug">1x {product.name}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-foreground bg-surface dark:bg-[#181818] p-3.5 rounded-xl border border-border dark:border-[#262626] h-full">
                        <FileDown className="h-4 w-4 text-[#0056D2] shrink-0" />
                        <span className="leading-snug">1x Manual de instrucciones y certificado de garantía oficial</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-foreground bg-surface dark:bg-[#181818] p-3.5 rounded-xl border border-border dark:border-[#262626] sm:col-span-2 h-full">
                        <Shield className="h-4 w-4 text-[#0056D2] shrink-0" />
                        <span className="leading-snug">Accesorios estándar de empaque oficial</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4. Recomendaciones */}
            {activeTab === "recommendations" && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0056D2]" />
                  Recomendaciones de Uso y Seguridad
                </h3>
                {(product as any).recommendations ? (
                  <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">
                    {(product as any).recommendations}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-border dark:border-[#262626] bg-surface dark:bg-[#181818]">
                      <h4 className="text-sm font-bold text-foreground mb-1.5 flex items-center gap-2">
                        <Shield className="h-4 w-4 text-amber-500" />
                        Seguridad Personal (EPP)
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Utilice siempre lentes de protección ocular, guantes de trabajo adecuados y protección auditiva durante el funcionamiento.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl border border-border dark:border-[#262626] bg-surface dark:bg-[#181818]">
                      <h4 className="text-sm font-bold text-foreground mb-1.5 flex items-center gap-2">
                        <Wrench className="h-4 w-4 text-blue-500" />
                        Mantenimiento Preventivo
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Limpie las ranuras de ventilación después de cada jornada para evitar la acumulación de virutas o polvo en el motor.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl border border-border dark:border-[#262626] bg-surface dark:bg-[#181818]">
                      <h4 className="text-sm font-bold text-foreground mb-1.5 flex items-center gap-2">
                        <Package className="h-4 w-4 text-green-500" />
                        Almacenamiento
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Guarde la herramienta en un lugar seco y limpio, lejos del alcance de niños o de la intemperie húmeda.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl border border-border dark:border-[#262626] bg-surface dark:bg-[#181818]">
                      <h4 className="text-sm font-bold text-foreground mb-1.5 flex items-center gap-2">
                        <HelpCircle className="h-4 w-4 text-purple-500" />
                        Servicio Oficial
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Para cualquier reparación o cambio de carbones/repuestos, recurra a los centros de servicio técnico autorizados iTools.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 5. Garantía */}
            {activeTab === "warranty" && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0056D2]" />
                  Garantía y Respaldo Oficial
                </h3>
                <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 p-5 rounded-2xl">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#0056D2] text-white flex items-center justify-center shrink-0">
                      <Shield className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-foreground">
                        {(product as any).warranty || (product.brand?.name ? `Garantía Oficial ${product.brand.name} Perú` : "Garantía Oficial del Fabricante")}
                      </h4>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        Todos los productos comercializados en iTools Perú cuentan con respaldo directo del fabricante contra defectos de fabricación y mano de obra.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-blue-200/50 dark:border-blue-900/30 text-xs text-foreground/80">
                    <div>
                      <strong>Cobertura:</strong> Defectos de fabricación en motor y componentes mecánicos.
                    </div>
                    <div>
                      <strong>Repuestos:</strong> 100% legítimos y certificados.
                    </div>
                    <div>
                      <strong>Soporte:</strong> Asistencia técnica a nivel nacional.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 6. Ficha Técnica (Vinculable con Google Drive o PDF) */}
            {activeTab === "datasheet" && (() => {
              const sheet = resolveTechnicalSheet((product as any).technicalSheetUrl, product.sku);
              return (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0056D2]" />
                    Ficha Técnica Oficial del Producto
                  </h3>
                  <div className="border border-border dark:border-[#262626] rounded-2xl p-6 sm:p-8 bg-surface dark:bg-[#181818] flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4 text-left w-full sm:w-auto">
                      <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/40 text-[#D1001C] flex items-center justify-center shrink-0">
                        <FileDown className="h-8 w-8" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-foreground mb-1">
                          Ficha Técnica Oficial — {product.name}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Documento PDF con todas las especificaciones, diagramas y recomendaciones técnicas oficiales.
                        </p>
                        <p className="text-[11px] text-muted-foreground/70 mt-1">
                          SKU: {product.sku} &bull; Idioma: Español &bull; Formato: PDF
                          {sheet.isGoogleDrive && " • Google Drive Vinculado"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
                      <a
                        href={sheet.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-[#D1001C] text-white hover:bg-[#b00018] transition-colors shadow-sm"
                      >
                        <FileDown className="h-4 w-4" />
                        Descargar PDF
                      </a>
                      {sheet.isGoogleDrive ? (
                        <button
                          type="button"
                          onClick={() => setShowDrivePreview((v) => !v)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border border-border hover:bg-black/5 dark:hover:bg-white/5 text-foreground transition-colors cursor-pointer"
                        >
                          {showDrivePreview ? "Ocultar Vista Previa" : "Ver Ficha en Línea"}
                        </button>
                      ) : (
                        <a
                          href={sheet.previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border border-border hover:bg-black/5 dark:hover:bg-white/5 text-foreground transition-colors"
                        >
                          Imprimir Ficha
                        </a>
                      )}
                    </div>
                  </div>

                  {sheet.isGoogleDrive && showDrivePreview && (
                    <div className="rounded-2xl overflow-hidden border border-border dark:border-[#262626] bg-white dark:bg-[#111] shadow-sm">
                      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border dark:border-[#262626] bg-surface/60 dark:bg-[#181818]">
                        <span className="text-xs font-bold text-foreground">Vista previa — Google Drive</span>
                        <a
                          href={sheet.previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-[#0056D2] hover:underline"
                        >
                          Abrir en nueva pestaña
                        </a>
                      </div>
                      <iframe
                        src={sheet.previewUrl}
                        title={`Ficha Técnica ${product.name}`}
                        className="w-full h-[540px] border-0"
                        allow="autoplay"
                      />
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Video Demostrativo */}
            {activeTab === "video" && (product as any).videoUrl && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0056D2]" />
                  Video Demostrativo del Producto
                </h3>
                <div className="max-w-3xl mx-auto rounded-2xl overflow-hidden aspect-video bg-black shadow-lg border border-border dark:border-[#262626]">
                  <iframe
                    src={getProductEmbedUrl((product as any).videoUrl)}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                    allowFullScreen
                    title={`Video ${product.name}`}
                  />
                </div>
              </div>
            )}

            {/* Reseñas (Sub-sección complementaria) */}
            {activeTab === "reviews" && (
              <div>
                <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0056D2]" />
                  Opiniones de Clientes Verificados
                </h3>
                <ProductReviews
                  reviews={reviews || []}
                  productSlug={product.slug || product.id}
                />
              </div>
            )}
          </div>
        </div>

        {/* ── Section: Completa Tu Equipo Con (Image 4) ── */}
        {relatedProducts.length > 0 && (
          <section data-section="COMPLETA TU EQUIPO CON" className="mt-14">
            <h2 className="text-xl sm:text-2xl font-black text-foreground uppercase tracking-tight mb-6">
              COMPLETA TU EQUIPO CON
            </h2>

            <div className="relative group/carousel">
              {/* Flecha Izquierda */}
              <button
                type="button"
                onClick={() => scrollCarousel("left")}
                aria-label="Ver productos anteriores"
                className="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-[#222] border border-gray-200 dark:border-[#333] shadow-lg flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#2c2c2c] transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5 stroke-[2.5]" />
              </button>

              {/* Carrusel de Productos */}
              <div
                ref={carouselRef}
                className="flex gap-3 sm:gap-4 overflow-x-auto scrollbar-hide scroll-smooth py-2 px-1"
              >
                {relatedProducts.map((p, i) => {
                  const pPrice = p.price || 0;
                  const pSalePrice = (p.salePrice && p.salePrice < pPrice) ? p.salePrice : null;
                  const pComparePrice = p.comparePrice && p.comparePrice > (pSalePrice || pPrice) ? p.comparePrice : null;
                  const currentPrice = pSalePrice || pPrice;
                  const strikethroughPrice = pSalePrice ? pPrice : pComparePrice;
                  const pId = p.id || (p as any)._id || p.slug;
                  const isItemWishlisted = isWishlisted(pId) || isWishlisted(p.slug);
                  const isDiscounted = !!pSalePrice || (!!p.comparePrice && p.comparePrice > pPrice);

                  return (
                    <div
                      key={pId || i}
                      className="group/card w-[185px] sm:w-[205px] md:w-[220px] shrink-0 rounded-xl border border-gray-200 dark:border-[#262626] bg-white dark:bg-[#161616] p-3 flex flex-col justify-between shadow-xs hover:shadow-md transition-all relative"
                    >
                      {/* Fila superior: Badge y Favorito */}
                      <div className="flex items-center justify-between gap-1 min-h-[22px]">
                        {isDiscounted ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A] dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50">
                            <span className="text-[10px] leading-none">📉</span>
                            BAJADA DE PRECIO
                          </span>
                        ) : i % 2 === 0 ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-[#D97706] dark:text-amber-400 border border-amber-200/70 dark:border-amber-800/50">
                            <Star className="h-2.5 w-2.5 fill-[#D97706] text-[#D97706]" />
                            MEJOR VALORADO
                          </span>
                        ) : (
                          <span />
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleItem(pId);
                            toast({
                              title: isItemWishlisted ? "Eliminado de la lista" : "Añadido a la lista",
                              description: p.name,
                            });
                          }}
                          className="text-gray-400 hover:text-[#E60000] p-1 rounded-full hover:bg-gray-100 dark:hover:bg-[#222] transition-colors cursor-pointer ml-auto"
                          aria-label="Añadir a lista de deseos"
                        >
                          <Heart
                            className={cn(
                              "h-4 w-4 transition-colors",
                              isItemWishlisted ? "fill-[#E60000] text-[#E60000]" : "text-gray-400 group-hover/card:text-gray-600"
                            )}
                          />
                        </button>
                      </div>

                      {/* Imagen centrada */}
                      <Link
                        href={`/producto/${p.slug}`}
                        className="block relative aspect-square w-full my-2 overflow-hidden rounded-lg bg-white p-2"
                      >
                        <img
                          src={safeUrlFor(p.image, 300, 300) || safeUrlFor(p.images?.[0], 300, 300) || (p.image as any)?.asset?.url || "/logo.png"}
                          alt={p.name}
                          onError={(e) => {
                            const t = e.currentTarget;
                            if (!t.dataset.fallback) {
                              t.dataset.fallback = "1";
                              t.src = "/logo.png";
                              t.className = "w-full h-full object-contain p-4 opacity-80";
                            }
                          }}
                          className="w-full h-full object-contain transition-transform duration-300 group-hover/card:scale-105"
                          loading="lazy"
                        />
                      </Link>

                      {/* Título */}
                      <Link
                        href={`/producto/${p.slug}`}
                        className="font-bold text-xs sm:text-sm text-foreground line-clamp-2 leading-snug mb-1 hover:text-[#0056D2] transition-colors h-9"
                        title={p.name}
                      >
                        {p.name}
                      </Link>

                      {/* Número de artículo / SKU */}
                      <p className="text-[11px] text-muted-foreground font-medium truncate mb-1">
                        {p.sku
                          ? (p.sku.toLowerCase().startsWith("sku") ? p.sku : `Número de artículo: ${p.sku}`)
                          : "Artículo iTools"}
                      </p>

                      {/* Calificación por estrellas */}
                      <div className="flex items-center gap-1 mb-2">
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className="h-3 w-3 fill-amber-400 text-amber-400"
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-muted-foreground font-medium">
                          ({p.reviewCount || 45})
                        </span>
                      </div>

                      {/* Precios */}
                      <div className="mb-3">
                        {strikethroughPrice ? (
                          <p className="text-[11px] text-muted-foreground line-through leading-tight">
                            {formatPrice(strikethroughPrice)}
                          </p>
                        ) : (
                          <p className="text-[11px] text-muted-foreground line-through opacity-0 select-none leading-tight">
                            -
                          </p>
                        )}
                        <p className="text-base sm:text-lg font-black text-[#E60000] leading-tight">
                          {formatPrice(currentPrice)}
                        </p>
                      </div>

                      {/* Botón Rojo + AÑADIR */}
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(
                            {
                              id: pId,
                              name: p.name,
                              slug: p.slug,
                              price: currentPrice,
                              image: safeUrlFor(p.image, 200, 200) || (p.image as any)?.asset?.url || "",
                              sku: p.sku || "",
                              brand: p.brand?.name || "",
                            } as any,
                            1
                          );
                          openCart();
                          toast({ title: "Añadido al carrito", description: p.name });
                        }}
                        className="w-full bg-[#E60000] hover:bg-[#CC0000] active:scale-[0.98] text-white font-black text-xs py-2.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all uppercase tracking-wide shadow-xs cursor-pointer"
                      >
                        <Plus className="h-4 w-4 stroke-[3]" />
                        <span>AÑADIR</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Flecha Derecha */}
              <button
                type="button"
                onClick={() => scrollCarousel("right")}
                aria-label="Ver siguientes productos"
                className="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-[#222] border border-gray-200 dark:border-[#333] shadow-lg flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#2c2c2c] transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5 stroke-[2.5]" />
              </button>
            </div>
          </section>
        )}

        {/* ── 4 Trust Badges (Image 4) ── */}
        <div className="mt-16 pt-10 pb-6 border-t border-border dark:border-[#262626]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-[#EBF4FF] dark:bg-[#0A2540] text-[#0066FF] flex items-center justify-center mb-3 shadow-xs">
                <Truck className="h-6 w-6" />
              </div>
              <h4 className="text-sm md:text-base font-bold text-foreground">Envío a todo Perú</h4>
              <p className="text-xs text-muted-foreground mt-0.5">Lima y provincias</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-[#EBF4FF] dark:bg-[#0A2540] text-[#0066FF] flex items-center justify-center mb-3 shadow-xs">
                <CreditCard className="h-6 w-6" />
              </div>
              <h4 className="text-sm md:text-base font-bold text-foreground">Pago seguro</h4>
              <p className="text-xs text-muted-foreground mt-0.5">SSL encriptado</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-[#EBF4FF] dark:bg-[#0A2540] text-[#0066FF] flex items-center justify-center mb-3 shadow-xs">
                <Shield className="h-6 w-6" />
              </div>
              <h4 className="text-sm md:text-base font-bold text-foreground">Garantía oficial</h4>
              <p className="text-xs text-muted-foreground mt-0.5">Respaldado por la marca</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-[#EBF4FF] dark:bg-[#0A2540] text-[#0066FF] flex items-center justify-center mb-3 shadow-xs">
                <RotateCcw className="h-6 w-6" />
              </div>
              <h4 className="text-sm md:text-base font-bold text-foreground">Politica de compra</h4>
              <p className="text-xs text-muted-foreground mt-0.5">Sin preguntas</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}



