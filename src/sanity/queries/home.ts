export const heroBannersQuery = `*[_type == "heroSlide" && isActive == true && !(_id in path('drafts.**'))] | order(order asc) {
  _id,
  _type,
  title,
  subtitle,
  cta,
  link,
  image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  imageMobile { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  extraSlides[] {
    _key,
    title,
    link,
    image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
    imageMobile { asset-> { url, metadata { dimensions { width, height }, lqip } } }
  },
  bgGradient,
  countdownEnd,
  order
}`;

export const brandPromoBannersQuery = `*[_type == "brandPromoSlide" && isActive == true && !(_id in path('drafts.**'))] | order(order asc) {
  _id,
  _type,
  brandName,
  brandSlug,
  link,
  image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  imageMobile { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  extraSlides[] {
    _key,
    title,
    link,
    image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
    imageMobile { asset-> { url, metadata { dimensions { width, height }, lqip } } }
  },
  order
}`;

export const brandShowcaseSettingsQuery = `*[_type == "brandShowcaseSettings"][0] {
  brandColors[] {
    brandName,
    brandSlug,
    bgColor
  },
  brands[]->{
    _id,
    name,
    "slug": coalesce(slug.current, slug),
    showInGrid,
    bgColor,
    logo { asset-> { url, metadata { dimensions { width, height } } } },
    logoMobile { asset-> { url, metadata { dimensions { width, height } } } }
  }
}`;

export const brandShowcaseQuery = `*[_type == "brandShowcaseItem" && isActive == true] | order(order asc) {
  _id,
  name,
  "slug": coalesce(slug.current, slug),
  showInGrid,
  bgColor,
  logo { asset-> { url, metadata { dimensions { width, height } } } },
  logoMobile { asset-> { url, metadata { dimensions { width, height } } } },
  order
}`;

export const trendingCategoriesQuery = `*[_type == "trendingCategory" && isActive == true] | order(order asc) {
  _id,
  name,
  "slug": coalesce(slug.current, slug),
  viewCount,
  iconType,
  image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  order
}`;

export const categoriesQuery = `*[_type == "category" && isActive == true] | order(order asc) {
  _id,
  name,
  "slug": slug.current,
  viewCount,
  iconName,
  color,
  showInSidebar,
  showInGrid,
  subcategories[] {
    name,
    link
  },
  order
}`;

export const productsQuery = `*[_type == "product" && !(_id in path("drafts.**")) && isActive == true && (showInTrending == true || showInFeatured == true || showInToolCrib == true || showInNewArrivals == true || showInBestSellers == true || defined(salePrice) || defined(image.asset) || defined(images[0].asset))] | order(defined(image.asset) desc, defined(images[0].asset) desc, stock desc, order asc)[0...60] {
  _id,
  name,
  "slug": slug.current,
  sku,
  brand-> { _id, name, slug, logo { asset-> { url } } },
  category-> { _id, name, "slug": slug.current },
  shortDescription,
  description,
  image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  images[] { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  price,
  salePrice,
  discountBadge,
  stock,
  rating,
  reviews,
  isNewArrival,
  specs[] { key, value },
  showInTrending,
  showInToolCrib,
  showInFeatured,
  showInNewArrivals,
  showInBestSellers,
  technicalSheetUrl,
  videoUrl
}`;

export const dealTilesQuery = `*[_type == "dealTile" && isActive == true && !(_id in path('drafts.**'))] | order(order asc) {
  _id,
  _type,
  brand,
  brandColor,
  textColor,
  title,
  subtitle,
  href,
  countdownEnabled,
  countdownEnd,
  discountPercentage,
  originalPrice,
  promoPrice,
  productSlug,
  order,
  image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  imageMobile { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  extraSlides[] {
    _key,
    title,
    link,
    image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
    imageMobile { asset-> { url, metadata { dimensions { width, height }, lqip } } }
  }
}`;

export const homeSettingsQuery = `coalesce(
  *[_type == "homeSettings" && _id == "homeSettings"][0],
  *[_type == "homeSettings" && _id == "home-settings"][0],
  *[_type == "homeSettings"][0]
) {
  _id,
  mainCategoriesTitle,
  brandShowcaseTitle,
  brandShowcaseSubtitle,
  videoSectionTitle,
  videoSectionSubtitle,
  bestSellersTitle,
  bestSellersSubtitle,
  proDealsTitle,
  proDealsSubtitle,
  equipWorkshopTitle,
  equipWorkshopSubtitle,
  trendingCategoriesTitle,
  exclusivePromosTitle,
  sataFavoritesTitle,
  experienceTitle,
  whyBuyTitle,
  toolCribTitle,
  toolCribSubtitle,
  toolCribViewMoreText,
  toolCribHeading,
  toolCribLink,
  exploreProductsTitle,
  exploreProductsSubtitle,
  bestSellersProducts[]-> {
    _id,
    name,
    "slug": slug.current,
    sku,
    brand-> { _id, name, slug, logo { asset-> { url } } },
    category-> { _id, name, "slug": slug.current },
    shortDescription,
    image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
    images[] { asset-> { url, metadata { dimensions { width, height }, lqip } } },
    price,
    salePrice,
    discountBadge,
    stock,
    rating,
    reviews,
    isNewArrival,
    showInTrending,
    showInToolCrib,
    showInFeatured,
    showInNewArrivals,
    showInBestSellers
  }
}`;

export const giveawayBannerQuery = `*[_type == "giveawayBanner" && isActive == true][0] {
  _id,
  heading,
  preTitle,
  prize,
  ctaText,
  ctaLink,
  smsText,
  smsKeyword,
  smsNumber,
  finePrint,
  bgGradient
}`;

export const promoBannersQuery = `*[_type == "promoBanner" && coalesce(isActive, true) == true && !(_id in path('drafts.**'))] | order(order asc) {
  _id,
  _type,
  section,
  title,
  headline,
  description,
  ctaText,
  link,
  bgGradient,
  image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  imageMobile { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  extraSlides[] {
    _key,
    title,
    link,
    image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
    imageMobile { asset-> { url, metadata { dimensions { width, height }, lqip } } }
  },
  order
}`;

export const sectionHeadersQuery = `*[_type == "sectionHeader"] {
  _id,
  sectionId,
  title,
  subtitle,
  ctaText,
  ctaLink
}`;

// Promo Popup - enhanced with new fields
export const promoPopupQuery = `coalesce(
  *[_type == "promoPopup" && _id == "promo-popup-main" && coalesce(isActive, true) == true][0],
  *[_type == "promoPopup" && coalesce(isActive, true) == true][0]
){
  title,
  subtitle,
  "image": image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  "imageMobile": imageMobile { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  originalPrice,
  promoPrice,
  discountText,
  ctaText,
  ctaLink,
  countdownEnd,
  showOnEntry,
  delaySeconds
}`;

// Video Section - enhanced with TikTok/social support
export const videoSectionQuery = `*[_type == "videoSection" && coalesce(isActive, true) == true][0]{
  _id,
  sectionTitle,
  sectionSubtitle,
  videoSourceType,
  ctaText,
  ctaLink,
  videos[] {
    title,
    videoUrl,
    googleDriveUrl,
    "thumbnail": thumbnail { asset-> { url, metadata { dimensions { width, height }, lqip } } },
    isVertical,
    productSlug,
    productLink,
    order
  }
}`;

// Header Config
export const headerConfigQuery = `coalesce(
  *[_type == "headerConfig" && _id == "headerConfig"][0],
  *[_type == "headerConfig" && _id == "header-config"][0],
  *[_type == "headerConfig"][0]
){
  _id,
  phone,
  phoneUrl,
  location,
  badge1,
  badge2,
  announcementBar,
  categoryBarBgColor,
  showBrandLogos,
  brandLogos[] {
    name,
    slug,
    "logo": logo { asset-> { url, metadata { dimensions { width, height } } } },
    order
  }
}`;

// Footer Config
export const footerConfigQuery = `*[_type == "footerConfig" && _id in ["footerConfig", "drafts.footerConfig", "footer-config", "drafts.footer-config"]] | order(_updatedAt desc)[0]{
  _id,
  aboutText,
  companyAddress,
  companyPhone,
  companyEmail,
  workingHours,
  contactInfo {
    address,
    phone,
    email,
    hours
  },
  columns[] {
    title,
    links[] {
      label,
      href
    }
  },
  socialLinks[] {
    platform,
    url,
    isActive,
    "icon": icon { asset-> { url } }
  },
  paymentMethods[] {
    name,
    isActive,
    "icon": icon { asset-> { url } }
  },
  trustFeatures[] {
    label,
    iconName
  },
  socialBarTitle,
  paymentMethodsTitle,
  secureStoreTitle,
  bottomLinks[] {
    label,
    href
  }
}`;

// Packout Components
export const packoutComponentsQuery = `*[_type == "packoutComponent" && isActive == true] | order(order asc){
  name,
  "slug": slug.current,
  componentType,
  "image": image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  price,
  salePrice,
  compatibleBases,
  dimensions,
  productId,
  order
}`;

// Product Reviews (for homepage display)
export const featuredReviewsQuery = `*[_type == "productReview" && isActive == true] | order(order asc)[0..5]{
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

export const featuredProductsQuery = `*[_type == "product" && !(_id in path("drafts.**")) && isActive == true && (showInFeatured == true || defined(image.asset) || defined(images[0].asset) || stock > 0)] | order(defined(image.asset) desc, defined(images[0].asset) desc, stock desc)[0...16] {
  _id,
  name,
  "slug": slug.current,
  sku,
  brand-> { _id, name, slug, logo { asset-> { url } } },
  category-> { _id, name, "slug": slug.current },
  shortDescription,
  image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  images[] { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  price,
  salePrice,
  discountBadge,
  stock,
  rating,
  reviews,
  isNewArrival,
  showInTrending,
  showInToolCrib,
  showInFeatured,
  showInNewArrivals
}`;

export const newArrivalsQuery = `*[_type == "product" && !(_id in path("drafts.**")) && isActive == true && (showInNewArrivals == true || defined(image.asset) || defined(images[0].asset) || stock > 0)] | order(defined(image.asset) desc, defined(images[0].asset) desc, _createdAt desc)[0...16] {
  _id,
  name,
  "slug": slug.current,
  sku,
  brand-> { _id, name, slug, logo { asset-> { url } } },
  category-> { _id, name, "slug": slug.current },
  shortDescription,
  image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  images[] { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  price,
  salePrice,
  discountBadge,
  stock,
  rating,
  reviews,
  isNewArrival,
  showInTrending,
  showInToolCrib,
  showInFeatured,
  showInNewArrivals
}`;

export const trendingProductsQuery = `*[_type == "product" && !(_id in path("drafts.**")) && isActive == true && (showInTrending == true || defined(salePrice))] | order(defined(image.asset) desc, defined(images[0].asset) desc, stock desc)[0...16] {
  _id,
  name,
  "slug": slug.current,
  sku,
  brand-> { _id, name, slug, logo { asset-> { url } } },
  category-> { _id, name, "slug": slug.current },
  shortDescription,
  image { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  images[] { asset-> { url, metadata { dimensions { width, height }, lqip } } },
  price,
  salePrice,
  discountBadge,
  stock,
  rating,
  reviews,
  isNewArrival,
  showInTrending,
  showInToolCrib,
  showInFeatured,
  showInNewArrivals
}`;

export const homePageQuery = `{
  "homeSettings": ${homeSettingsQuery},
  "heroBanners": ${heroBannersQuery},
  "brandPromoBanners": ${brandPromoBannersQuery},
  "brandShowcase": ${brandShowcaseSettingsQuery},
  "brandShowcaseItems": ${brandShowcaseQuery},
  "trendingCategories": ${trendingCategoriesQuery},
  "categories": ${categoriesQuery},
  "products": ${productsQuery},
  "featuredProducts": ${featuredProductsQuery},
  "newArrivals": ${newArrivalsQuery},
  "trendingProducts": ${trendingProductsQuery},
  "dealTiles": ${dealTilesQuery},
  "giveawayBanner": ${giveawayBannerQuery},
  "promoBanners": ${promoBannersQuery},
  "sectionHeaders": ${sectionHeadersQuery},
  "promoPopup": ${promoPopupQuery},
  "videoSection": ${videoSectionQuery},
  "headerConfig": ${headerConfigQuery},
  "footerConfig": ${footerConfigQuery},
  "packoutComponents": ${packoutComponentsQuery},
  "featuredReviews": ${featuredReviewsQuery},
  "uiConfig": *[_type == "uiConfig"][0] {
    ...,
    aiAssistantIcon { asset-> { url } },
    marqueeBtn1FullImage { asset-> { url } },
    marqueeBtn2FullImage { asset-> { url } },
    marqueeBtn3FullImage { asset-> { url } },
    marqueeBtn4FullImage { asset-> { url } },
    marqueeBtn5FullImage { asset-> { url } },
    marqueeBtn6FullImage { asset-> { url } },
    marqueeBtn7FullImage { asset-> { url } },
    marqueeBtn1Icon { asset-> { url } },
    marqueeBtn2Icon { asset-> { url } },
    marqueeBtn3Icon { asset-> { url } },
    marqueeBtn4Icon { asset-> { url } },
    marqueeBtn5Icon { asset-> { url } },
    marqueeBtn6Icon { asset-> { url } },
    marqueeBtn7Icon { asset-> { url } }
  }
}`;
