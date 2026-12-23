export const headerConfigQuery = `coalesce(
  *[_type == "headerConfig" && _id == "headerConfig"][0],
  *[_type == "headerConfig" && _id == "header-config"][0],
  *[_type == "headerConfig"][0]
) {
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

export const footerConfigQuery = `*[_type == "footerConfig" && _id in ["footerConfig", "drafts.footerConfig", "footer-config", "drafts.footer-config"]] | order(_updatedAt desc)[0] {
  _id,
  aboutText,
  companyAddress,
  companyPhone,
  companyEmail,
  workingHours,
  contactInfo,
  columns,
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
  bottomLinks,
  trustFeatures,
  socialBarTitle,
  paymentMethodsTitle,
  secureStoreTitle
}`;

export const uiConfigQuery = `*[_type == "uiConfig"][0] {
  "aiAssistantIconUrl": aiAssistantIcon.asset->url,
  aiAssistantTitle,
  aiAssistantWelcome,
  addToCartText,
  viewDetailsText,
  outOfStockText,
  searchPlaceholder,
  shippingBadgeText,
  securePaymentText,
  warrantyText,
  returnsText,
  marqueeBtn1Text,
  marqueeBtn1Link,
  marqueeBtn2Text,
  marqueeBtn2Link,
  marqueeBtn3Text,
  marqueeBtn3Link,
  marqueeBtn4Text,
  marqueeBtn4Link,
  marqueeBtn5Text,
  marqueeBtn5Link,
  marqueeBtn6Text,
  marqueeBtn6Link,
  marqueeBtn7Text,
  marqueeBtn7Link
}`;

export const categoriesQuery = `*[_type == "category" && isActive == true] | order(order asc) {
  _id,
  name,
  "slug": slug.current,
  iconName,
  "parentId": parent->_id,
  "id": _id
}`;

export const brandShowcaseMobileQuery = `*[_type == "brandShowcaseItem" && isActive == true] | order(order asc) {
  _id,
  name,
  "slug": coalesce(slug.current, slug),
  bgColor,
  logo { asset-> { url } },
  logoMobile { asset-> { url } }
}`;

export const layoutQuery = `{
  "header": ${headerConfigQuery},
  "footer": ${footerConfigQuery},
  "uiConfig": ${uiConfigQuery},
  "categories": ${categoriesQuery},
  "brandShowcase": ${brandShowcaseMobileQuery},
  "brandColors": *[_type == "brandShowcaseSettings"][0].brandColors[] { brandName, brandSlug, bgColor }
}`;
