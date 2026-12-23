import { sanityFetch } from "@/sanity/lib/sanityFetch";

export const brandBySlugQuery = `*[_type == "brandShowcaseItem" && lower(coalesce(slug.current, slug)) == lower($slug)][0] {
  _id,
  "id": _id,
  name,
  "slug": coalesce(slug.current, slug),
  bgColor,
  secondaryBgColor,
  logo { asset-> { url } },
  logoMobile { asset-> { url } },
  sidebarTitle,
  sidebarCategories[] {
    _key,
    name,
    count,
    filterKeyword,
    iconType,
    "iconUrl": iconImage.asset->url
  },
  rightSidebarTitle,
  rightSidebarLinkText,
  rightSidebarLink,
  rightSidebarProducts[]-> {
    _id,
    "id": _id,
    name,
    sku,
    "slug": slug.current,
    price,
    salePrice,
    "comparePrice": coalesce(comparePrice, salePrice),
    rating,
    "reviewCount": reviews,
    stock,
    "images": [image.asset->url],
    image { asset-> { url } }
  },
  topHeaderSliders[] {
    _key,
    title,
    link,
    image { asset-> { url } },
    imageMobile { asset-> { url } }
  },
  brandSliders[] {
    _key,
    headline,
    subheadline,
    ctaText,
    link,
    image { asset-> { url } },
    imageMobile { asset-> { url } }
  },
  promoCard1Slides[] {
    _key,
    title,
    link,
    image { asset-> { url } },
    imageMobile { asset-> { url } }
  },
  promoCard2Slides[] {
    _key,
    title,
    link,
    image { asset-> { url } },
    imageMobile { asset-> { url } }
  },
  wideBottomSliders[] {
    _key,
    title,
    link,
    image { asset-> { url } },
    imageMobile { asset-> { url } }
  },
  promoCard1 {
    eyebrow,
    title,
    subtitle,
    link,
    image { asset-> { url } },
    imageMobile { asset-> { url } }
  },
  promoCard2 {
    eyebrow,
    title,
    subtitle,
    link,
    image { asset-> { url } },
    imageMobile { asset-> { url } }
  }
}`;

export const productsByBrandSlugQuery = `*[_type == "product" && lower(coalesce(brand->slug.current, brand->slug, "")) == lower($slug) && isActive == true] | order(_createdAt desc) {
  _id,
  "id": _id,
  name,
  sku,
  "slug": slug.current,
  brand->{ name, "slug": coalesce(slug.current, slug) },
  category->{ name, "slug": coalesce(slug.current, slug) },
  price,
  salePrice,
  "comparePrice": coalesce(comparePrice, salePrice),
  rating,
  "reviewCount": reviews,
  stock,
  "images": [image.asset->url],
  isFeatured,
  isNewArrival,
  isOnSale
}`;

export async function fetchBrandBySlug(slug: string): Promise<any> {
  try {
    return (await sanityFetch({ query: brandBySlugQuery, params: { slug } })) as any;
  } catch (error) {
    return null;
  }
}

export async function fetchProductsByBrandSlug(slug: string): Promise<any[]> {
  try {
    const res = await sanityFetch({ query: productsByBrandSlugQuery, params: { slug } });
    return (Array.isArray(res) ? res : []) as any[];
  } catch (error) {
    return [];
  }
}

export async function fetchAllBrandSlugs(): Promise<{ slug: string }[]> {
  try {
    const res = await sanityFetch({ query: `*[_type == "brandShowcaseItem"] { "slug": coalesce(slug.current, slug) }` });
    return (Array.isArray(res) ? res : []) as { slug: string }[];
  } catch (error) {
    return [];
  }
}
