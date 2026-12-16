import { defineType, defineField } from "sanity";
import { createExtraSlidesField } from "./sharedBannerFields";

export default defineType({
  name: "heroSlide",
  title: "Banner Hero",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Título", type: "string", validation: (r) => r.required() }),
    defineField({ name: "subtitle", title: "Subtítulo (Opcional)", type: "string" }),
    defineField({ name: "cta", title: "Texto del botón CTA (Opcional)", type: "string" }),
    defineField({ name: "link", title: "Enlace", type: "string" }),
    defineField({
      name: "image",
      title: "Imagen de fondo (Desktop / Computadora)",
      type: "image",
      options: { hotspot: true },
      validation: (r) => r.required(),
      description: "📐 Resolución recomendada: 1200 x 280 px (o 2400 x 560 px para pantallas Retina 2x). Formato panorámico horizontal.",
    }),
    defineField({
      name: "imageMobile",
      title: "Imagen para Móvil / Celular (Opcional)",
      type: "image",
      options: { hotspot: true },
      description: "📐 Formato Móvil (ej: 800 x 800 px o 750 x 600 px). Si se sube una imagen aquí, se mostrará en dispositivos móviles evitando que la versión horizontal se distorsione o corte (igual que en Bsale).",
    }),
    createExtraSlidesField("1200 x 280 px (Desktop) y 800 x 600 px (Móvil)"),
    defineField({ name: "bgGradient", title: "Gradiente de fallback (CSS)", type: "string" }),
    defineField({
      name: "countdownEnd",
      title: "Fecha de Expiración (Countdown)",
      type: "datetime",
      description: "Si se establece, muestra una cuenta regresiva en el banner",
    }),
    defineField({ name: "order", title: "Orden", type: "number", initialValue: 10, validation: (r) => r.required().min(0) }),
    defineField({ name: "isActive", title: "Activo", type: "boolean", initialValue: true }),
  ],
  orderings: [{ title: "Orden", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "subtitle" }, prepare: ({ title, subtitle }) => ({ title, subtitle }) },
});