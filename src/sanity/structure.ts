import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Contenido")
    .items([
      S.listItem()
        .title("Configuración Global")
        .child(
          S.list()
            .title("Configuración Global")
            .items([
              S.listItem()
                .title("Header")
                .child(S.document().schemaType("headerConfig").documentId("headerConfig")),
              S.listItem()
                .title("Footer")
                .child(S.document().schemaType("footerConfig").documentId("footerConfig")),
              S.listItem()
                .title("🤖 Asistente IA y Textos Globales")
                .child(S.document().schemaType("uiConfig").documentId("uiConfig")),
            ])
        ),
      S.listItem()
        .title("🤖 Asistente IA (Icono Robot y Nombre)")
        .child(S.document().schemaType("uiConfig").documentId("uiConfig")),
      S.listItem()
        .title("🦶 Pie de Página (Footer)")
        .child(S.document().schemaType("footerConfig").documentId("footerConfig")),
      S.listItem()
        .title("📝 Títulos y Textos de la Web (Inicio)")
        .child(S.document().schemaType("homeSettings").documentId("homeSettings")),
      S.documentTypeListItem("product").title("📦 Productos (Catálogo Completo)"),
      S.listItem()
        .title("🎬 Videos de Productos (YouTube / Vimeo / Drive)")
        .child(S.document().schemaType("videoSection").documentId("videoSection")),
      S.listItem()
        .title("⚡ Popup Promocional (Ventana Emergente)")
        .child(S.document().schemaType("promoPopup").documentId("promo-popup-main")),
      S.documentTypeListItem("brandShowcaseItem").title("🏷️ Marcas y Sliders por Marca"),
      S.documentTypeListItem("category").title("📂 Categorías"),
      S.listItem()
        .title("Homepage")
        .child(
          S.list()
            .title("Secciones del Inicio")
            .items([
              S.listItem()
                .title("📝 Títulos de Secciones y Ajustes (Inicio)")
                .child(S.document().schemaType("homeSettings").documentId("homeSettings")),
              S.listItem()
                .title("Cuadrícula de Marcas (Orden Fijo)")
                .child(S.document().schemaType("brandShowcaseSettings").documentId("brandShowcaseSettings")),
              S.documentTypeListItem("heroSlide").title("Hero Banners (Carrusel Superior)"),
              S.listItem()
                .title("Hero - Banners Inferiores (2 Banners)")
                .child(
                  S.documentList()
                    .title("Hero - Banners Inferiores")
                    .filter('_type == "promoBanner" && _id in ["promo-banner-hero-rotomartillo", "promo-banner-hero-electricista"]')
                ),
              S.listItem()
                .title("Franja Horizontal 1 — DeWalt Powerstack (Sliders)")
                .child(
                  S.documentList()
                    .title("Franja Horizontal 1 — DeWalt Powerstack")
                    .schemaType("promoBanner")
                    .filter('_type == "promoBanner" && (_id == "promo-banner-dewalt-powerstack" || section == "dewaltPowerstack")')
                ),
              S.listItem()
                .title("Franja Horizontal 2 — Servicio Técnico (Sliders)")
                .child(
                  S.documentList()
                    .title("Franja Horizontal 2 — Servicio Técnico")
                    .schemaType("promoBanner")
                    .filter('_type == "promoBanner" && (_id == "promo-banner-servicio-tecnico" || section == "technicalService")')
                ),
              S.listItem()
                .title("Promociones Exclusivas (Banners y Sliders)")
                .child(
                  S.documentList()
                    .title("Promociones Exclusivas")
                    .schemaType("promoBanner")
                    .filter('_type == "promoBanner" && (_id in ["promo-banner-exclusiva-1", "promo-banner-exclusiva-2", "promo-banner-hotsale-cocina"] || section in ["exclusivePromos", "exclusivePromosBottom"])')
                ),
              S.listItem()
                .title("Equipa Tu Taller (Banners y Sliders)")
                .child(
                  S.documentList()
                    .title("Equipa Tu Taller")
                    .schemaType("promoBanner")
                    .filter('_type == "promoBanner" && (_id in ["promo-banner-taller-autostyle", "promo-banner-total-530w", "promo-banner-taller-card2", "promo-banner-taller-card3"] || section in ["equipWorkshop", "equipWorkshopTop"])')
                ),
              S.listItem()
                .title("¿Por Qué Comprar en iTools? (Banners y Sliders)")
                .child(
                  S.documentList()
                    .title("¿Por Qué Comprar en iTools?")
                    .schemaType("promoBanner")
                    .filter('_type == "promoBanner" && (_id in ["promo-banner-why-equipos", "promo-banner-why-dewalt", "promo-banner-why-makita", "promo-banner-why-metabo"] || section == "whyBuyTop")')
                ),
              S.listItem()
                .title("Ofertas Para Profesionales (2 Banners)")
                .child(
                  S.documentList()
                    .title("Ofertas Para Profesionales")
                    .filter('_type == "promoBanner" && _id in ["promo-banner-pro-dewalt", "promo-banner-pro-milwaukee"]')
                ),
              S.listItem()
                .title("Fondo Los Más Vendidos (1 Banner)")
                .child(
                  S.documentList()
                    .title("Fondo Los Más Vendidos")
                    .filter('_type == "promoBanner" && _id == "promo-banner-mas-vendidos-bg"')
                ),
              S.listItem()
                .title("Los Más Vendidos (Productos)")
                .child(
                  S.documentList()
                    .title("Productos - Los Más Vendidos")
                    .filter('_type == "product" && (showInBestSellers == true || isBestSeller == true)')
                ),
              S.documentTypeListItem("promoBanner").title("Todos los Promo Banners"),
              S.documentTypeListItem("giveawayBanner").title("Sorteos (Giveaway)"),
              S.documentTypeListItem("brandPromoSlide").title("Banners de Marcas"),
              S.documentTypeListItem("brandShowcaseItem").title("Marcas y Sliders por Marca"),
              S.documentTypeListItem("category").title("Categorías"),
              S.documentTypeListItem("trendingCategory").title("Categorías en Tendencia (Sidebar)"),
              S.listItem()
                .title("Cuadro Cuenta Regresiva (Flash Sale / Dúo)")
                .child(
                  S.document()
                    .schemaType("dealTile")
                    .documentId("deal-tile-duo-countdown")
                ),
              S.listItem()
                .title("Favoritos de los Profesionales (Sliders)")
                .child(
                  S.documentList()
                    .title("Favoritos de los Profesionales (Sliders)")
                    .schemaType("promoBanner")
                    .filter('_type == "promoBanner" && (_id match "promo-banner-sata*" || section == "sataFavorites")')
                    .initialValueTemplates([S.initialValueTemplateItem("promoBanner-sataFavorites")])
                ),
              S.listItem()
                .title("Promos Express (Carrusel / Combos)")
                .child(
                  S.documentList()
                    .title("Promos Express (Sliders / Combos)")
                    .schemaType("dealTile")
                    .filter('_type == "dealTile" && _id != "deal-tile-duo-countdown" && !(_id in path("drafts.**"))')
                ),
              S.documentTypeListItem("dealTile").title("Todos los Deal Tiles / Ofertas"),
              S.documentTypeListItem("product").title("Productos"),
              S.listItem()
                .title("Popup Emergente (Promoción de Entrada)")
                .child(S.document().schemaType("promoPopup").documentId("promo-popup-main")),
              S.listItem()
                .title("🎬 Videos (YouTube / Vimeo / Drive)")
                .child(S.document().schemaType("videoSection").documentId("videoSection")),
              S.documentTypeListItem("packoutComponent").title("PACKOUT Builder"),
              S.documentTypeListItem("productReview").title("Reseñas"),
            ])
        ),
      S.documentTypeListItem("page").title("Páginas Estáticas"),
      // Exclude everything already explicitly listed above
      ...S.documentTypeListItems().filter(
        (listItem) =>
          ![
            "homeSettings",
            "heroSlide",
            "promoBanner",
            "giveawayBanner",
            "brandPromoSlide",
            "brandShowcaseItem",
            "category",
            "dealTile",
            "product",
            "trendingCategory",
            "sectionHeader",
            "promoPopup",
            "videoSection",
            "packoutComponent",
            "productReview",
            "headerConfig",
            "footerConfig",
            "uiConfig",
            "brandShowcaseSettings",
            "page"
          ].includes(listItem.getId() as string)
      ),
    ]);
