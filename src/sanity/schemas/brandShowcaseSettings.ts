import { defineType, defineField } from "sanity";

export default defineType({
  name: "brandShowcaseSettings",
  title: "Configuración: Cuadrícula de Marcas",
  type: "document",
  fields: [
    defineField({
      name: "brandColors",
      title: "Colores de Fondo por Marca (Código Hex)",
      description:
        "Modifica de manera independiente el código hexadecimal (#RRGGBB) del fondo de cada recuadro para igualar exactamente el tono del logotipo (ej: #DB0025, #003B70, #FFCC00, #E60026).",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "brandName",
              title: "Marca",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "brandSlug",
              title: "Slug (identificador)",
              type: "string",
              description: "No modificar el slug (ej: milwaukee, bosch, dewalt, makita...)",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "bgColor",
              title: "Código de Color (Hex)",
              type: "string",
              description: "Pega aquí solo el código hexadecimal (ej: #DB0025)",
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "brandName",
              subtitle: "bgColor",
            },
          },
        },
      ],
    }),
    defineField({
      name: "brands",
      title: "Marcas a mostrar (Orden personalizado - Opcional)",
      description: "Agrega las marcas exactas en el orden que deseas que aparezcan. Recomendado: 18 marcas.",
      type: "array",
      of: [
        {
          type: "reference",
          to: [{ type: "brandShowcaseItem" }],
        },
      ],
      validation: (Rule) => Rule.unique(),
    }),
  ],
  preview: {
    prepare: () => ({
      title: "Cuadrícula de Marcas (Colores y Orden)",
    }),
  },
});
