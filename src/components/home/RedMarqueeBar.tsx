"use client";

import Link from "next/link";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";
import { normalizeHexColor } from "@/lib/constants/brands";
import { MarqueeButtonIcon } from "@/components/home/MarqueeIcon";
import type { MarqueeIconKey } from "@/lib/constants/marquee";

interface MarqueeUiConfig {
  marqueeBgColor?: string;
  marqueeBtnBgColor?: string;
  marqueeTextColor?: string;
  marqueeIconBgColor?: string;
  marqueeBtn1Text?: string;
  marqueeBtn1Link?: string;
  marqueeBtn1IconName?: string;
  marqueeBtn1Icon?: { asset?: { url?: string } };
  marqueeBtn1TextColor?: string;
  marqueeBtn1BgColor?: string;
  marqueeBtn2Text?: string;
  marqueeBtn2Link?: string;
  marqueeBtn2IconName?: string;
  marqueeBtn2Icon?: { asset?: { url?: string } };
  marqueeBtn2TextColor?: string;
  marqueeBtn2BgColor?: string;
  marqueeBtn3Text?: string;
  marqueeBtn3Link?: string;
  marqueeBtn3IconName?: string;
  marqueeBtn3Icon?: { asset?: { url?: string } };
  marqueeBtn3TextColor?: string;
  marqueeBtn3BgColor?: string;
  marqueeBtn4Text?: string;
  marqueeBtn4Link?: string;
  marqueeBtn4IconName?: string;
  marqueeBtn4Icon?: { asset?: { url?: string } };
  marqueeBtn4TextColor?: string;
  marqueeBtn4BgColor?: string;
  marqueeBtn5Text?: string;
  marqueeBtn5Link?: string;
  marqueeBtn5IconName?: string;
  marqueeBtn5Icon?: { asset?: { url?: string } };
  marqueeBtn5TextColor?: string;
  marqueeBtn5BgColor?: string;
  marqueeBtn6Text?: string;
  marqueeBtn6Link?: string;
  marqueeBtn6IconName?: string;
  marqueeBtn6Icon?: { asset?: { url?: string } };
  marqueeBtn6TextColor?: string;
  marqueeBtn6BgColor?: string;
  marqueeBtn7Text?: string;
  marqueeBtn7Link?: string;
  marqueeBtn7IconName?: string;
  marqueeBtn7Icon?: { asset?: { url?: string } };
  marqueeBtn7TextColor?: string;
  marqueeBtn7BgColor?: string;
}

interface RedMarqueeBarProps {
  uiConfig?: MarqueeUiConfig | null;
  btn1Text?: string;
  btn1Href?: string;
  btn2Text?: string;
  btn2Href?: string;
  btn3Text?: string;
  btn3Href?: string;
  btn4Text?: string;
  btn4Href?: string;
  btn5Text?: string;
  btn5Href?: string;
  btn6Text?: string;
  btn6Href?: string;
  btn7Text?: string;
  btn7Href?: string;
}

const DEFAULT_BUTTONS: Array<{
  num: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  id: string;
  text: string;
  href: string;
  ariaLabel: string;
  iconKey: MarqueeIconKey;
}> = [
  { num: 1, id: "btn-envios", text: "¡¡ ENVIOS A TODO EL PERÚ !!", href: "/buscar?q=envios", ariaLabel: "Envíos a todo el Perú", iconKey: "plane" },
  { num: 2, id: "btn-despacho", text: "¡¡ DESPACHO EN 24H !!", href: "/buscar?q=despacho", ariaLabel: "Despacho en 24 Horas", iconKey: "truck" },
  { num: 3, id: "btn-recojo", text: "¡¡ RECOJOS INMEDIATOS !!", href: "/contacto", ariaLabel: "Recojos Inmediatos", iconKey: "store" },
  { num: 4, id: "btn-ofertas", text: "¡¡ OFERTA DEL DÍA !!", href: "/#ofertas-en-tendencia", ariaLabel: "Oferta del Día", iconKey: "flame" },
  { num: 5, id: "btn-atencion", text: "¡¡ ATENCIÓN AL CLIENTE !!", href: "https://wa.me/51936085056", ariaLabel: "Atención al Cliente", iconKey: "headset" },
  { num: 6, id: "btn-servicio", text: "¡¡ SERVICIO TÉCNICO !!", href: "/#servicio-tecnico", ariaLabel: "Servicio Técnico", iconKey: "wrench" },
  { num: 7, id: "btn-ayuda", text: "¡¡ AYUDA CON MI COMPRA !!", href: "https://wa.me/51936085056", ariaLabel: "Ayuda con mi Compra", iconKey: "help" },
];

export function RedMarqueeBar({
  uiConfig,
  btn1Text,
  btn1Href,
  btn2Text,
  btn2Href,
  btn3Text,
  btn3Href,
  btn4Text,
  btn4Href,
  btn5Text,
  btn5Href,
  btn6Text,
  btn6Href,
  btn7Text,
  btn7Href,
}: RedMarqueeBarProps) {
  const sanityAttr = getSanityAttr("uiConfig", "uiConfig", "marqueeBgColor");

  const propOverrides: Record<number, { text?: string; href?: string }> = {
    1: { text: btn1Text, href: btn1Href },
    2: { text: btn2Text, href: btn2Href },
    3: { text: btn3Text, href: btn3Href },
    4: { text: btn4Text, href: btn4Href },
    5: { text: btn5Text, href: btn5Href },
    6: { text: btn6Text, href: btn6Href },
    7: { text: btn7Text, href: btn7Href },
  };

  const barBgColor = normalizeHexColor(uiConfig?.marqueeBgColor) || "#0047AB";
  const globalPillBgColor = normalizeHexColor(uiConfig?.marqueeBtnBgColor) || "#FFFFFF";
  const globalTextColor = normalizeHexColor(uiConfig?.marqueeTextColor) || "#E60000";
  const iconCircleBgColor = normalizeHexColor(uiConfig?.marqueeIconBgColor) || barBgColor;

  const buttons = DEFAULT_BUTTONS.map((def) => {
    const cfg = (uiConfig || {}) as Record<string, unknown>;
    const text = propOverrides[def.num].text || (cfg[`marqueeBtn${def.num}Text`] as string) || def.text;
    const href = propOverrides[def.num].href || (cfg[`marqueeBtn${def.num}Link`] as string) || def.href;
    const iconName = cfg[`marqueeBtn${def.num}IconName`] as string | undefined;
    const iconObj = cfg[`marqueeBtn${def.num}Icon`] as { asset?: { url?: string } } | undefined;
    const fullImageObj = cfg[`marqueeBtn${def.num}FullImage`] as { asset?: { url?: string } } | undefined;
    const textColor = normalizeHexColor(cfg[`marqueeBtn${def.num}TextColor`] as string | undefined) || globalTextColor;
    const pillBgColor = normalizeHexColor(cfg[`marqueeBtn${def.num}BgColor`] as string | undefined) || globalPillBgColor;

    return {
      ...def,
      text,
      href,
      iconName,
      customIconUrl: iconObj?.asset?.url,
      fullImageUrl: fullImageObj?.asset?.url,
      textColor,
      pillBgColor,
    };
  });

  const renderButtonGroup = (keyPrefix: string) => (
    <div key={keyPrefix} className="flex shrink-0 items-center gap-4 sm:gap-6 px-2.5 sm:px-4">
      {[0, 1].flatMap((repeatIdx) =>
        buttons.map((b) =>
          b.fullImageUrl ? (
            <Link
              key={`${keyPrefix}-${repeatIdx}-${b.id}`}
              href={b.href}
              aria-label={b.text || b.ariaLabel}
              style={{ backgroundColor: b.pillBgColor }}
              className="group/btn relative inline-flex items-center justify-center -skew-x-[14deg] hover:brightness-95 active:scale-95 h-[46px] sm:h-[54px] px-2.5 sm:px-3.5 rounded-lg shadow-[0_4px_14px_rgba(0,0,0,0.18)] border border-white/25 overflow-hidden transition-all duration-200 hover:scale-105 shrink-0"
            >
              <div className="h-full flex items-center justify-center skew-x-[14deg] py-1">
                <img
                  src={b.fullImageUrl}
                  alt={b.text || b.ariaLabel}
                  draggable={false}
                  className="h-full w-auto max-w-[280px] object-contain block select-none"
                />
              </div>
            </Link>
          ) : (
            <Link
              key={`${keyPrefix}-${repeatIdx}-${b.id}`}
              href={b.href}
              aria-label={b.ariaLabel}
              style={{ backgroundColor: b.pillBgColor }}
              className="group/btn relative inline-flex items-center -skew-x-[14deg] hover:brightness-95 active:scale-95 px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg shadow-[0_4px_14px_rgba(0,0,0,0.18)] border border-white/25 transition-all duration-200 hover:scale-105 shrink-0"
            >
              <div className="flex items-center gap-2 sm:gap-2.5 skew-x-[14deg]">
                <div
                  style={{ backgroundColor: iconCircleBgColor }}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm"
                >
                  <MarqueeButtonIcon
                    customImageUrl={b.customIconUrl}
                    iconKey={b.iconName}
                    defaultKey={b.iconKey}
                    alt={b.ariaLabel}
                  />
                </div>
                <span
                  style={{ color: b.textColor }}
                  className="font-black text-xs sm:text-sm uppercase tracking-tight whitespace-nowrap"
                >
                  {b.text}
                </span>
              </div>
            </Link>
          )
        )
      )}
    </div>
  );

  return (
    <div
      style={{ backgroundColor: barBgColor }}
      className="group relative w-full overflow-hidden py-3 shadow-md border-y border-black/15 select-none"
      id="envios-peru"
      data-section="Envíos a Todo el Perú"
      data-sanity-doc="uiConfig"
      {...sanityAttr}
    >
      <div className="flex w-max motion-safe:animate-[marquee_45s_linear_infinite] group-hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
        {renderButtonGroup("set-1")}
        {renderButtonGroup("set-2")}
      </div>
    </div>
  );
}
