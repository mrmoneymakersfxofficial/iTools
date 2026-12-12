import { defineType, defineField } from "sanity";
import { MARQUEE_ICON_OPTIONS } from "@/components/home/MarqueeIcon";

const MARQUEE_DEFAULTS = [
  { num: 1, label: "", text: "¡¡ ENVIOS A TODO EL PERÚ !!", link: "/buscar?q=envios", icon: "plane" },
  { num: 2, label: "", text: "¡¡ DESPACHO EN 24H !!", link: "/buscar?q=despacho", icon: "truck" },
  { num: 3, label: " (Recojos Inmediatos)", text: "¡¡ RECOJOS INMEDIATOS !!", link: "/contacto", icon: "store" },
  { num: 4, label: " (Oferta del Día)", text: "¡¡ OFERTA DEL DÍA !!", link: "/#ofertas-en-tendencia", icon: "flame" },
  { num: 5, label: " (Atención Al Cliente)", text: "¡¡ ATENCIÓN AL CLIENTE !!", link: "https://wa.me/51936085056", icon: "headset" },
  { num: 6, label: " (Servicio Técnico)", text: "¡¡ SERVICIO TÉCNICO !!", link: "https://wa.me/51936085056", icon: "wrench" },
  { num: 7, label: " (Ayuda con mi Compra)", text: "¡¡ AYUDA CON MI COMPRA !!", link: "https://wa.me/51936085056", icon: "help" },
];

export default defineType({
  name: "uiConfig",
  title: "Configuración Global UI y Asistente IA",
  type: "document",
  fields: [
    defineField({
      name: "aiAssistantIcon",
      title: "🤖 Asistente IA — Icono / Imagen del Robot",
      description: "Sube una imagen o logo personalizado (PNG, WEBP o JPG) para reemplazar el icono del robot en la cabecera del chat y en el botón flotante. Resolución recomendada: 200x200 px.",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "aiAssistantTitle",
      title: "🤖 Asistente IA — Nombre / Texto (ej: Asistente IA)",
      description: "Texto que aparece en la cabecera del chat y en el botón flotante.",
      type: "string",
      initialValue: "Asistente IA",
    }),
    defineField({
      name: "aiAssistantWelcome",
      title: "🤖 Asistente IA — Mensaje de Bienvenida",
      description: "Primer mensaje automático al abrir la ventana del asistente.",
      type: "string",
      initialValue: "¡Hola! 👋 Soy el Asistente IA de iTools. ¿En qué puedo ayudarte hoy?",
    }),
    defineField({ name: "addToCartText", title: "Texto de Añadir al Carrito", type: "string", initialValue: "Añadir al Carrito" }),
    defineField({ name: "viewDetailsText", title: "Texto de Ver Detalles", type: "string", initialValue: "Ver Detalles" }),
    defineField({ name: "outOfStockText", title: "Texto de Agotado", type: "string", initialValue: "Agotado" }),
    defineField({ name: "searchPlaceholder", title: "Texto del Buscador", type: "string", initialValue: "Buscar herramientas..." }),
    defineField({ name: "shippingBadgeText", title: "Insignia de Envío", type: "string", initialValue: "Envío a todo Perú" }),
    defineField({ name: "securePaymentText", title: "Insignia de Pago Seguro", type: "string", initialValue: "Pago Seguro" }),
    defineField({ name: "warrantyText", title: "Insignia de Garantía", type: "string", initialValue: "Garantía Oficial" }),
    defineField({ name: "returnsText", title: "Insignia de Devolución", type: "string", initialValue: "Devolución en 30 días" }),
    defineField({
      name: "marqueeBgColor",
      title: "Franja Envíos — Color de Fondo de la Barra (Código HEX)",
      description: "Código hexadecimal para el fondo de la franja animada (ej: #0047AB o #E60000). Por defecto: #0047AB.",
      type: "string",
      initialValue: "#0047AB",
    }),
    defineField({
      name: "marqueeBtnBgColor",
      title: "Franja Envíos — Color de Fondo de los Botones (Código HEX)",
      description: "Color hexadecimal global para las pastillas de los botones (ej: #FFFFFF). Cada botón también puede sobreescribirlo abajo.",
      type: "string",
      initialValue: "#FFFFFF",
    }),
    defineField({
      name: "marqueeTextColor",
      title: "Franja Envíos — Color del Texto Global (Código HEX)",
      description: "Color hexadecimal para el texto de los botones (ej: #E60000). Cada botón también puede sobreescribirlo.",
      type: "string",
      initialValue: "#E60000",
    }),
    defineField({
      name: "marqueeIconBgColor",
      title: "Franja Envíos — Color del Círculo de Íconos (Código HEX)",
      description: "Color hexadecimal del círculo detrás del ícono en cada botón (ej: #0047AB).",
      type: "string",
      initialValue: "#0047AB",
    }),
    ...MARQUEE_DEFAULTS.flatMap(({ num, label, text, link, icon }) => [
      defineField({
        name: `marqueeBtn${num}Text`,
        title: `Franja Envíos - Texto Botón ${num}${label}`,
        type: "string",
        initialValue: text,
      }),
      defineField({
        name: `marqueeBtn${num}Link`,
        title: `Franja Envíos - Enlace Botón ${num}`,
        type: "string",
        initialValue: link,
      }),
      defineField({
        name: `marqueeBtn${num}IconName`,
        title: `Franja Envíos - Ícono Predefinido Botón ${num}`,
        type: "string",
        options: { list: MARQUEE_ICON_OPTIONS },
        initialValue: icon,
        description: "Selecciona el ícono del botón (se muestra si no subes una imagen personalizada).",
      }),
      defineField({
        name: `marqueeBtn${num}Icon`,
        title: `Franja Envíos - Ícono Imagen Personalizada Botón ${num} (Opcional)`,
        type: "image",
        options: { hotspot: true },
        description: "Opcional: sube un SVG/PNG blanco transparente (64x64 px) para reemplazar el ícono predefinido.",
      }),
      defineField({
        name: `marqueeBtn${num}TextColor`,
        title: `Franja Envíos - Color de Texto Botón ${num} (Código HEX Opcional)`,
        type: "string",
        description: "Ej: #E60000 o #0047AB. Si se deja vacío usa el color global de texto.",
      }),
      defineField({
        name: `marqueeBtn${num}BgColor`,
        title: `Franja Envíos - Color de Fondo Botón ${num} (Código HEX Opcional)`,
        type: "string",
        description: "Ej: #FFFFFF o #FFF3CD. Si se deja vacío usa el color global de fondo de botones.",
      }),
    ]),
  ],
});
