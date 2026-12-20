import { defineType, defineField } from "sanity";

export default defineType({
  name: "promoPopup",
  title: "Banner Emergente (Popup)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Título Interno (Solo referencia en Sanity)",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Subtítulo / Descripción (Opcional — ya va en el arte)",
      type: "text",
      rows: 2,
      description: "Opcional. El texto y precios visuales ahora forman parte de la imagen de fondo.",
    }),
    defineField({
      name: "image",
      title: "Imagen Completa del Popup (Fondo Desktop / General)",
      type: "image",
      options: { hotspot: true },
      description: "📐 Sube aquí la imagen horizontal completa de tu oferta (ej: 900 × 520 px o 16:9). Deja libre la zona inferior derecha para la cuenta regresiva y el botón Comprar Ahora.",
    }),
    defineField({
      name: "imageMobile",
      title: "Imagen Completa para Móvil (Opcional)",
      type: "image",
      options: { hotspot: true },
      description: "📐 Opcional: si subes una imagen adaptada para celular (ej: 800 × 600 px), la cuenta regresiva y el botón se mostrarán debajo sin tapar tu diseño.",
    }),
    defineField({
      name: "originalPrice",
      title: "Precio Original (S/)",
      type: "number",
      description: "Precio tachado, ej: 599.90",
    }),
    defineField({
      name: "promoPrice",
      title: "Precio Promocional (S/)",
      type: "number",
      description: "Precio de oferta, ej: 399.90",
    }),
    defineField({
      name: "discountText",
      title: "Texto de Descuento (Badge)",
      type: "string",
      description: "Ej: -34%, SOLO HOY, BUEN FIN",
    }),
    defineField({
      name: "ctaText",
      title: "Texto del Botón CTA",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "ctaLink",
      title: "Enlace del Botón CTA",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "countdownEnd",
      title: "Fecha de Expiración del Popup",
      type: "datetime",
      description: "Si se establece, se mostrará una cuenta regresiva y el popup se ocultará automáticamente al llegar esta fecha",
    }),
    defineField({
      name: "showOnEntry",
      title: "Mostrar al entrar al sitio",
      type: "boolean",
      initialValue: () => true,
      description: "Si está activo, el popup aparece automáticamente cuando el usuario ingresa al sitio",
    }),
    defineField({
      name: "delaySeconds",
      title: "Delay de aparición (segundos)",
      type: "number",
      initialValue: () => 3,
      description: "Segundos a esperar antes de mostrar el popup (default: 3)",
    }),
    defineField({
      name: "isActive",
      title: "Activo",
      type: "boolean",
      initialValue: () => true,
    }),
  ],
  preview: {
    select: { title: "title", media: "image" },
    prepare: ({ title, media }: { title?: string; media?: any }) => ({ title, media }),
  },
});
