import { defineType, defineField } from "sanity";
import { createExtraSlidesField } from "./sharedBannerFields";

export default defineType({
  name: "promoBanner",
  title: "Banner Promocional Pequeño",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Título (ej: EGO, LIQUIDACIÓN)", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "section",
      title: "Sección donde se muestra (Opcional)",
      type: "string",
      options: {
        list: [
          { title: "Franja Horizontal 1 (DeWalt Powerstack / Baterías)", value: "dewaltPowerstack" },
          { title: "Franja Horizontal 2 (Servicio Técnico Oficial)", value: "technicalService" },
          { title: "Promociones Exclusivas — Slider Horizontal Inferior", value: "exclusivePromosBottom" },
          { title: "Favoritos de los Profesionales (Slider SATA / Dremel)", value: "sataFavorites" },
          { title: "Equipa tu Taller — Slider Panorámico Superior", value: "equipWorkshopTop" },
          { title: "¿Por Qué Comprar en iTools? — Slider Panorámico Superior", value: "whyBuyTop" },
          { title: "Promociones Exclusivas", value: "exclusivePromos" },
          { title: "Equipa tu Taller (Tarjetas 3 Columnas)", value: "equipWorkshop" },
          { title: "Ofertas para Profesionales", value: "proDeals" },
          { title: "Hero Banners Inferiores", value: "heroBottom" },
        ],
      },
      description: "Selecciona la ubicación donde deseas agregar más sliders para que roten automáticamente y permitan avanzar/retroceder.",
    }),
    defineField({ name: "headline", title: "Titular", type: "string" }),
    defineField({ name: "description", title: "Descripción", type: "text", rows: 3 }),
    defineField({ name: "ctaText", title: "Texto del botón", type: "string" }),
    defineField({ name: "link", title: "Enlace", type: "string" }),
    defineField({ name: "bgGradient", title: "Gradiente de fondo (CSS)", type: "string" }),
    defineField({
      name: "image",
      title: "Imagen del Banner (Opcional - Imagen de fondo completa)",
      type: "image",
      options: { hotspot: true },
      description: "📐 Resoluciones recomendadas según la sección:\n• Hero Inferior (Rotomartillo / Electricista): 600 x 340 px (o 1200 x 680 px @2x)\n• Banners anchos (DeWalt Powerstack / SATA 380 / Servicio Técnico): 1440 x 220 px\n• Promociones Exclusivas / Pro Deals: 600 x 320 px\n• Equipa tu Taller: 350 x 320 px\n• Fondo Los Más Vendidos: 1440 x 480 px",
    }),
    defineField({
      name: "imageMobile",
      title: "Imagen para Móvil / Celular (Opcional)",
      type: "image",
      options: { hotspot: true },
      description: "📐 Imagen adaptada para móviles (ej: 750 x 600 px o 800 x 800 px). Si se sube una imagen aquí, se mostrará en dispositivos móviles evitando que la versión horizontal se distorsione o corte (igual que en Bsale).",
    }),
    createExtraSlidesField("1440 x 220 px para franjas horizontales"),
    defineField({ name: "order", title: "Orden", type: "number", initialValue: 10, validation: (r) => r.required().min(0) }),
    defineField({ name: "isActive", title: "Activo", type: "boolean", initialValue: true }),
  ],
  orderings: [{ title: "Orden", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "headline" } },
});