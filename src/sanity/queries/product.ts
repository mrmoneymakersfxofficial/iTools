export const productBySlugQuery = `*[_type == "product" && slug.current == $slug][0] {
  _id,
  name,
  "slug": slug.current,
  sku,
  shortDescription,
  description,
  price,
  salePrice,
  comparePrice,
  discountBadge,
  stock,
  rating,
  "reviewCount": reviews,
  isNewArrival,
  brandLogo { asset-> { url } },
  brandBgColor,
  brand-> {
    _id,
    name,
    "slug": coalesce(slug.current, slug),
    bgColor,
    logo { asset-> { url } },
    logoMobile { asset-> { url } }
  },
  "brandColors": *[_type == "brandShowcaseSettings"][0].brandColors[] {
    brandName,
    brandSlug,
    bgColor
  },
  "allBrands": *[_type == "brandShowcaseItem" && coalesce(isActive, true) == true] {
    _id,
    name,
    "slug": coalesce(slug.current, slug),
    bgColor,
    logo { asset-> { url } },
    logoMobile { asset-> { url } }
  },
  category-> {
    _id,
    name,
    "slug": slug.current
  },
  image { asset-> { _id, url, metadata { dimensions { width, height }, lqip } } },
  images[] { asset-> { _id, url, metadata { dimensions { width, height }, lqip } } },
  specs[] { key, value },
  features,
  includes,
  recommendations,
  warranty,
  technicalSheetUrl,
  videoUrl
}`;

export const relatedProductsQuery = `*[_type == "product" && !(_id in path("drafts.**")) && coalesce(isActive, true) == true && category->slug.current == $categorySlug && slug.current != $currentSlug] | order(defined(image.asset) desc, defined(images[0].asset) desc, _createdAt desc)[0...12] {
  _id,
  "id": _id,
  name,
  "slug": slug.current,
  sku,
  brand-> { _id, name, "slug": coalesce(slug.current, slug), logo { asset-> { url } } },
  price,
  salePrice,
  "comparePrice": coalesce(comparePrice, salePrice),
  discountBadge,
  rating,
  "reviewCount": reviews,
  image { asset-> { _id, url, metadata { dimensions { width, height }, lqip } } },
  images[] { asset-> { _id, url, metadata { dimensions { width, height }, lqip } } }
}`;

export const productReviewsQuery = `*[_type == "productReview" && isActive == true && productName == $productSlug] | order(order asc){
  productName,
  author,
  "authorAvatar": authorAvatar { asset-> { url } },
  rating,
  title,
  comment,
  isVerified,
  isLocalGuide,
  reviewCount,
  datePublished,
  source
}`;
