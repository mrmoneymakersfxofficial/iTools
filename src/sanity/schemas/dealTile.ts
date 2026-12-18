import { defineType, defineField } from "sanity";
import { createExtraSlidesField } from "./sharedBannerFields";

export default defineType({
  name: "dealTile",
  title: "Ofertas (Deal Tiles)",
  type: "document",
  fields: [
    defineField({ name: "brand", title: "Marca (ej: BOSCH)", type: "string", initialValue: "iTools" }),
    defineField({ name: "brandColor", title: "Color de Marca (ej: #1e4b8f)", type: "string" }),
    defineField({ name: "textColor", title: "Color de Texto", type: "string", description: "Opcional, defecto #FFFFFF" }),
    defineField({ name: "title", title: "Título (ej: Batería de 18 V de regalo)", type: "string", validation: (r) => r.required() }),
    defineField({ name: "subtitle", title: "Subtítulo", type: "string" }),
    defineField({ name: "href", title: "Link destino", type: "string", initialValue: "/ofertas" }),
    defineField({
      name: "countdownEnabled",
      title: "Habilitar Cuenta Regresiva",
      type: "boolean",
      initialValue: true,
      description: "Activa o desactiva el reloj de cuenta regresiva en el cuadro PROMOS EXPRESS.",
    }),
    defineField({
      name: "countdownEnd",
      title: "Fecha de Expiración (Countdown)",
      type: "datetime",
      description: "Si se establece una fecha futura, la cuenta regresiva correrá hacia esa fecha y hora exacta.",
    }),
    defineField({
      name: "discountPercentage",
      title: "Porcentaje de Descuento",
      type: "number",
      description: "Ej: 34 para mostrar -34%",
    }),
    defineField({
      name: "originalPrice",
      title: "Precio Original (S/)",
      type: "number",
      description: "Precio antes del descuento (tachado)",
    }),
    defineField({
      name: "promoPrice",
      title: "Precio Oferta (S/)",
      type: "number",
      description: "Precio promocional actual",
    }),
    defineField({
      name: "productSlug",
      title: "Slug del Producto",
      type: "string",
      description: "Si la oferta es para un producto específico, agregar su slug aquí",
    }),
    defineField({
      name: "image",
      title: "Imagen de fondo (Desktop / Opcional)",
      type: "image",
      options: { hotspot: true },
      description: "📐 Resoluciones recomendadas:\n• Cuadro Cuenta Regresiva (Flash Sale / Dúo): 600 x 360 px (fondo con gradiente)\n• Categorías Principales / Promos Express (4 Combos): 600 x 520 px",
    }),
    defineField({
      name: "imageMobile",
      title: "Imagen para Móvil / Celular (Opcional)",
      type: "image",
      options: { hotspot: true },
      description: "📐 Imagen adaptada para móviles (ej: 600 x 600 px o 750 x 600 px). Evita distorsiones o cortes en pantallas pequeñas.",
    }),
    createExtraSlidesField("600 x 520 px o 600 x 600 px (Cuadrado / Combo)"),
    defineField({ name: "order", title: "Orden", type: "number", initialValue: 10, validation: (r) => r.required().min(0) }),
    defineField({ name: "isActive", title: "Activo", type: "boolean", initialValue: true }),
  ],
  orderings: [{ title: "Orden", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "brand", media: "image" } },
});
