import { defineType, defineField } from "sanity";

export default defineType({
  name: "brandShowcaseItem",
  title: "Marca del Showcase",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Nombre", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", title: "Slug", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "logo",
      title: "Logo / Tarjeta de Marca (Desktop)",
      type: "image",
      options: { hotspot: true },
      validation: (r) => r.required(),
      description: "📐 Resolución recomendada: 240 x 88 px (o 480 x 176 px @2x). Sube el logo o tarjeta ajustada a esta proporción para que llene la tarjeta completa sin márgenes ni bordes.",
    }),
    defineField({
      name: "logoMobile",
      title: "Imagen para Móvil / Celular (Opcional)",
      type: "image",
      options: { hotspot: true },
      description: "📐 Formato Móvil (ej: 800 x 800 px o 750 x 600 px). Si se sube una imagen aquí, se mostrará en dispositivos móviles evitando que la versión horizontal se distorsione o corte (igual que en Bsale).",
    }),
    defineField({
      name: "bgColor",
      title: "Código de Color de Fondo Principal / Bandas (Hex)",
      type: "string",
      description: "Código hexadecimal para el color principal de la marca y las franjas superior/inferior de su página (ej: #DB0025, #003B70, #FFCC00).",
    }),
    defineField({
      name: "secondaryBgColor",
      title: "Código de Color de Fondo Secundario / Catálogo (Hex)",
      type: "string",
      description: "Código hexadecimal para el fondo oscuro o secundario de la página de marca (ej: #0A0A0A, #111111, #141414). Si se deja vacío, usa #0A0A0A.",
    }),
    defineField({ name: "showInGrid", title: "Mostrar en Grid Principal Móvil", type: "boolean", initialValue: false }),
    defineField({
      name: "topHeaderSliders",
      title: "Sliders Cabecera Superior de Marca (Solo Imágenes)",
      type: "array",
      description: "Banner superior ancho donde aparece el logo o campaña principal de la marca. Funciona como slider automático y manual.",
      of: [
        {
          type: "object",
          fields: [
            { name: "title", title: "Título Interno (Opcional)", type: "string" },
            { name: "link", title: "Enlace de destino (Opcional)", type: "string" },
            { name: "image", title: "Imagen Desktop", type: "image", options: { hotspot: true }, validation: (r) => r.required() },
            { name: "imageMobile", title: "Imagen Móvil (Opcional)", type: "image", options: { hotspot: true } },
          ],
          preview: {
            select: { title: "title", media: "image" },
          },
        },
      ],
    }),
    defineField({
      name: "sidebarTitle",
      title: "Título Columna Izquierda (Ej: MILWAUKEE TOOLS)",
      type: "string",
      description: "Texto editable de la cabecera roja/color de la barra lateral de categorías.",
    }),
    defineField({
      name: "sidebarCategories",
      title: "Categorías de la Marca (Editable, ordenable y con íconos)",
      type: "array",
      description: "Agrega, edita, elimina o arrastra para reorganizar las categorías del menú lateral y sube un ícono por cada una.",
      of: [
        {
          type: "object",
          fields: [
            { name: "name", title: "Nombre de la Categoría", type: "string", validation: (r) => r.required() },
            { name: "count", title: "Contador (Ej: 28.1K — Opcional)", type: "string" },
            { name: "filterKeyword", title: "Palabra clave o filtro (Opcional)", type: "string", description: "Si se deja vacío, filtra por el nombre de la categoría." },
            { name: "iconImage", title: "Ícono Personalizado (Subir PNG/SVG)", type: "image", options: { hotspot: true } },
            {
              name: "iconType",
              title: "Ícono Predeterminado (si no subes imagen)",
              type: "string",
              options: {
                list: [
                  { title: "Taladro", value: "drill" },
                  { title: "Llave / Manual", value: "wrench" },
                  { title: "Caja / Packout", value: "box" },
                  { title: "Batería", value: "battery" },
                  { title: "Seguridad / EPP", value: "shield" },
                  { title: "Sierra / Corte", value: "saw" },
                  { title: "Medición", value: "ruler" },
                ],
              },
              initialValue: "wrench",
            },
          ],
          preview: {
            select: { title: "name", subtitle: "count", media: "iconImage" },
          },
        },
      ],
    }),
    defineField({
      name: "rightSidebarTitle",
      title: "Título Columna Derecha (Ej: PIPELINE)",
      type: "string",
      description: "Título editable del recuadro lateral derecho (por defecto: PIPELINE).",
    }),
    defineField({
      name: "rightSidebarLinkText",
      title: "Texto Enlace Columna Derecha (Ej: Ver más)",
      type: "string",
      description: "Texto editable del enlace superior derecho (por defecto: Ver más).",
    }),
    defineField({
      name: "rightSidebarLink",
      title: "Enlace Columna Derecha (Opcional)",
      type: "string",
    }),
    defineField({
      name: "rightSidebarProducts",
      title: "Productos Columna Derecha (Máx 4 — Opcional)",
      type: "array",
      of: [{ type: "reference", to: [{ type: "product" }] }],
      description: "Selecciona hasta 4 productos destacados para la columna derecha. Si se deja vacío, muestra automáticamente 4 productos de la marca.",
    }),
    defineField({
      name: "brandSliders",
      title: "Sliders Centrales de la Marca (Solo Imágenes)",
      type: "array",
      description: "Carrusel principal del bloque central (únicamente imágenes, sin textos ni botones superpuestos).",
      of: [
        {
          type: "object",
          fields: [
            { name: "headline", title: "Referencia interna (Opcional)", type: "string" },
            { name: "link", title: "Enlace de destino (Opcional)", type: "string" },
            {
              name: "image",
              title: "Imagen Slider (Desktop)",
              type: "image",
              options: { hotspot: true },
              validation: (r) => r.required(),
            },
            {
              name: "imageMobile",
              title: "Imagen Slider (Móvil / Celular - Opcional)",
              type: "image",
              options: { hotspot: true },
            },
          ],
          preview: {
            select: { title: "headline", media: "image" },
          },
        },
      ],
    }),
    defineField({
      name: "promoCard1Slides",
      title: "Slider Tarjeta Promocional Izquierda 50% (Solo Imágenes)",
      type: "array",
      description: "Carrusel de imágenes para la tarjeta inferior izquierda debajo del slider central.",
      of: [
        {
          type: "object",
          fields: [
            { name: "title", title: "Referencia (Opcional)", type: "string" },
            { name: "link", title: "Enlace (Opcional)", type: "string" },
            { name: "image", title: "Imagen Desktop", type: "image", options: { hotspot: true }, validation: (r) => r.required() },
            { name: "imageMobile", title: "Imagen Móvil (Opcional)", type: "image", options: { hotspot: true } },
          ],
          preview: { select: { title: "title", media: "image" } },
        },
      ],
    }),
    defineField({
      name: "promoCard2Slides",
      title: "Slider Tarjeta Promocional Derecha 50% (Solo Imágenes)",
      type: "array",
      description: "Carrusel de imágenes para la tarjeta inferior derecha debajo del slider central.",
      of: [
        {
          type: "object",
          fields: [
            { name: "title", title: "Referencia (Opcional)", type: "string" },
            { name: "link", title: "Enlace (Opcional)", type: "string" },
            { name: "image", title: "Imagen Desktop", type: "image", options: { hotspot: true }, validation: (r) => r.required() },
            { name: "imageMobile", title: "Imagen Móvil (Opcional)", type: "image", options: { hotspot: true } },
          ],
          preview: { select: { title: "title", media: "image" } },
        },
      ],
    }),
    defineField({
      name: "wideBottomSliders",
      title: "Sliders Panorámicos Inferiores de Marca (Solo Imágenes)",
      type: "array",
      description: "Carrusel de ancho completo debajo de las 3 columnas (solo imágenes puras, sin texto superpuesto).",
      of: [
        {
          type: "object",
          fields: [
            { name: "title", title: "Referencia (Opcional)", type: "string" },
            { name: "link", title: "Enlace (Opcional)", type: "string" },
            { name: "image", title: "Imagen Desktop", type: "image", options: { hotspot: true }, validation: (r) => r.required() },
            { name: "imageMobile", title: "Imagen Móvil (Opcional)", type: "image", options: { hotspot: true } },
          ],
          preview: { select: { title: "title", media: "image" } },
        },
      ],
    }),
    defineField({
      name: "promoCard1",
      title: "Banner Promocional Inferior 1 (Imagen única - Legacy)",
      type: "object",
      fields: [
        { name: "eyebrow", title: "Etiqueta superior (Opcional)", type: "string" },
        { name: "title", title: "Título (Opcional)", type: "string" },
        { name: "subtitle", title: "Subtítulo (Opcional)", type: "string" },
        { name: "link", title: "Enlace (Opcional)", type: "string" },
        { name: "image", title: "Imagen Desktop", type: "image", options: { hotspot: true } },
        { name: "imageMobile", title: "Imagen Móvil (Opcional)", type: "image", options: { hotspot: true } },
      ],
    }),
    defineField({
      name: "promoCard2",
      title: "Banner Promocional Inferior 2 (Imagen única - Legacy)",
      type: "object",
      fields: [
        { name: "eyebrow", title: "Etiqueta superior (Opcional)", type: "string" },
        { name: "title", title: "Título (Opcional)", type: "string" },
        { name: "subtitle", title: "Subtítulo (Opcional)", type: "string" },
        { name: "link", title: "Enlace (Opcional)", type: "string" },
        { name: "image", title: "Imagen Desktop", type: "image", options: { hotspot: true } },
        { name: "imageMobile", title: "Imagen Móvil (Opcional)", type: "image", options: { hotspot: true } },
      ],
    }),
    defineField({ name: "order", title: "Orden", type: "number", validation: (r) => r.required().min(0) }),
    defineField({ name: "isActive", title: "Activo", type: "boolean", initialValue: true }),
  ],
  orderings: [{ title: "Orden", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "name", subtitle: "bgColor", media: "logo" },
    prepare: ({ title, subtitle, media }) => ({
      title,
      subtitle: subtitle ? `Fondo: ${subtitle}` : undefined,
      media,
    }),
  },
});