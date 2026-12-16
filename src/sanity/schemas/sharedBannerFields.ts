import { defineField } from "sanity";

export function createExtraSlidesField(recommendedResolution: string) {
  return defineField({
    name: "extraSlides",
    title: "➕ Sliders Adicionales (Agregar más sliders)",
    type: "array",
    description: `Agrega aquí más imágenes para que este banner rote automáticamente como carrusel (con flechas < > y deslizamiento con el dedo en celular). Resolución recomendada: ${recommendedResolution}.`,
    of: [
      {
        type: "object",
        fields: [
          { name: "title", title: "Título / Descripción (Opcional)", type: "string" },
          {
            name: "image",
            title: "Imagen Desktop (Computadora)",
            type: "image",
            options: { hotspot: true },
            validation: (r) => r.required(),
          },
          {
            name: "imageMobile",
            title: "Imagen Móvil / Celular (Opcional)",
            type: "image",
            options: { hotspot: true },
          },
          { name: "link", title: "Enlace al hacer click (Opcional)", type: "string" },
        ],
        preview: {
          select: { title: "title", subtitle: "link", media: "image" },
          prepare(selection) {
            return {
              title: (selection.title as string) || "Slide adicional",
              subtitle: (selection.subtitle as string) || "Sin enlace",
              media: selection.media,
            };
          },
        },
      },
    ],
  });
}
