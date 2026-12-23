"use client";

import Link from "next/link";

async function querySearchApi(term: string) {
  if (!term || term.trim().length < 2) return [];
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(term.trim())}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.results || [];
  } catch (e) {
    console.error("Search API error:", e);
    return [];
  }
}

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Search,
  Loader2,
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Phone,
  MapPin,
  Truck,
  Shield,
  Sparkles,
  LogOut,
  Package,
  Settings,
  HelpCircle,
} from "lucide-react";
import { AccountMenu, AccountMenuDesktop } from "@/components/layout/AccountMenu";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { PwaInstallButton } from "@/components/layout/PwaInstallButton";
import { Bot } from "lucide-react";
import { useAiChatStore } from "@/stores/ai-chat-store";
import { BrandMarquee } from "@/components/layout/BrandMarquee";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { searchProducts } from "@/lib/data";
import type { Product, Category } from "@/types";
import { cn } from "@/lib/utils";
import { useGlobalSettings } from "@/stores/global-settings-context";
import { getSanityAttr } from "@/lib/sanity/visual-attributes";
import { normalizeHexColor } from "@/lib/constants/brands";
import { officialCategories } from "@/lib/official-categories";
import { urlFor } from "@/sanity/image";
import Image from "next/image";
import { formatPrice } from "@/lib/format";

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

interface BrandLogoItem {
  name: string;
  slug: string;
  logo?: { asset?: { url?: string; metadata?: { dimensions?: { width?: number; height?: number } } } };
  order?: number;
}

interface HeaderConfigData {
  phone?: string;
  phoneUrl?: string;
  location?: string;
  badge1?: string;
  badge2?: string;
  announcementBar?: string;
  categoryBarBgColor?: string;
  showBrandLogos?: boolean;
  brandLogos?: BrandLogoItem[];
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */


/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ sub-components â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

/** Desktop category dropdown row */
function CategoryNavItem({ category }: { category: Category }) {
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setOpen(true);
  };

  const handleLeave = () => {
    timeoutRef.current = setTimeout(() => setOpen(false), 150);
  };

  const hasChildren = category.children && category.children.length > 0;

  return (
    <div
      className="relative"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <button
        type="button"
        className="flex items-center gap-1 px-4 py-2.5 text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
      >
        {category.name}
        {hasChildren && <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      {hasChildren && open && (
        <div className="absolute left-0 top-full z-50 min-w-[220px] rounded-b-xl border-t-2 border-itools-blue bg-white dark:bg-[#1a1a1a] shadow-xl animate-in fade-in-0 slide-in-from-top-2 duration-150">
          <div className="py-2">
            {category.children!.map((child) => (
              <a
                key={child.id}
                href={`/categoria/${child.slug}`}
                className="block px-5 py-2.5 text-sm text-itools-dark dark:text-white/90 hover:bg-surface dark:hover:bg-[#222] hover:text-itools-blue transition-colors"
              >
                {child.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface SubmenuColumn {
  title: string;
  slug?: string;
  items: { name: string; href: string }[];
}

const defaultSubmenusBySlug: Record<string, SubmenuColumn[]> = {
  "herramientas-inalambricas": [
    {
      title: "Sistemas a Batería",
      items: [
        { name: "Taladros Inalámbricos 18V / 20V", href: "/buscar?q=taladro+inalambrico" },
        { name: "Atornilladores de Impacto 1/4\"", href: "/buscar?q=atornillador+impacto" },
        { name: "Rotomartillos a Batería", href: "/buscar?q=rotomartillo+bateria" },
      ],
    },
    {
      title: "Corte & Desbaste Inalámbrico",
      items: [
        { name: "Amoladoras Inalámbricas Brushless", href: "/buscar?q=amoladora+inalambrica" },
        { name: "Sierras Circulares Inalámbricas", href: "/buscar?q=sierra+inalambrica" },
        { name: "Multiherramientas Oscilantes", href: "/buscar?q=multiherramienta" },
      ],
    },
    {
      title: "Baterías & Ecosistema",
      slug: "baterias-cargadores",
      items: [
        { name: "Baterías Milwaukee M18 & M12", href: "/marca/milwaukee" },
        { name: "Baterías DeWalt 20V MAX & FlexVolt", href: "/marca/dewalt" },
        { name: "Kits con Cargador Rápido", href: "/buscar?q=cargador+rapido" },
      ],
    },
  ],
  "herramientas-electricas": [
    {
      title: "Taladros & Percutores",
      slug: "taladros",
      items: [
        { name: "Taladro Percutor 1/2\"", href: "/buscar?q=taladro+percutor" },
        { name: "Taladro Inalámbrico 20V", href: "/buscar?q=taladro+inalambrico" },
        { name: "Taladro Angular Compacto", href: "/buscar?q=taladro+angular" },
      ],
    },
    {
      title: "Rotomartillos & Demoledores",
      slug: "rotomartillos",
      items: [
        { name: "Rotomartillo SDS-Plus", href: "/buscar?q=rotomartillo+sds+plus" },
        { name: "Rotomartillo SDS-Max", href: "/buscar?q=rotomartillo+sds+max" },
        { name: "Martillo Demoledor Hex", href: "/buscar?q=martillo+demoledor" },
      ],
    },
    {
      title: "Esmeriles & Amoladoras",
      items: [
        { name: "Amoladora Angular 4-1/2\"", href: "/buscar?q=amoladora+4.5" },
        { name: "Amoladora Industrial 7\"", href: "/buscar?q=amoladora+7" },
        { name: "Esmeril de Banco", href: "/buscar?q=esmeril+banco" },
      ],
    },
    {
      title: "Sierras & Corte",
      slug: "sierras",
      items: [
        { name: "Sierra Circular 7-1/4\"", href: "/buscar?q=sierra+circular" },
        { name: "Sierra Caladora Pendular", href: "/buscar?q=sierra+caladora" },
        { name: "Sierra Sable Reciprocante", href: "/buscar?q=sierra+sable" },
      ],
    },
  ],
  "rotomartillos": [
    {
      title: "Por Encastre & Trabajo",
      items: [
        { name: "Rotomartillos SDS-Plus (Perforación)", href: "/buscar?q=rotomartillo+sds+plus" },
        { name: "Rotomartillos SDS-Max (Demolición pesada)", href: "/buscar?q=rotomartillo+sds+max" },
        { name: "Demoledores Hexagonales", href: "/buscar?q=demoledor" },
      ],
    },
    {
      title: "Accesorios para Rotomartillo",
      slug: "accesorios",
      items: [
        { name: "Juegos de Brocas SDS-Plus", href: "/buscar?q=brocas+sds" },
        { name: "Puntas & Cinceles Planos", href: "/buscar?q=cinceles" },
        { name: "Grasa para Encastre SDS", href: "/buscar?q=grasa+sds" },
      ],
    },
  ],
  "atornilladores": [
    {
      title: "Atornilladores de Impacto",
      items: [
        { name: "Atornillador de Impacto 1/4\" Hex", href: "/buscar?q=atornillador+impacto" },
        { name: "Atornillador para Drywall / Yeso", href: "/buscar?q=atornillador+drywall" },
        { name: "Destornillador Inalámbrico Compacto", href: "/buscar?q=destornillador+inalambrico" },
      ],
    },
    {
      title: "Llaves de Impacto",
      items: [
        { name: "Llave de Impacto 1/2\" Alto Torque", href: "/buscar?q=llave+impacto+1/2" },
        { name: "Llave de Impacto Compacta 3/8\"", href: "/buscar?q=llave+impacto+3/8" },
        { name: "Juego de Dados de Impacto Cr-Mo", href: "/buscar?q=dados+impacto" },
      ],
    },
  ],
  "sierras": [
    {
      title: "Sierras para Madera & Metal",
      items: [
        { name: "Sierras Circulares de Mano 7-1/4\"", href: "/buscar?q=sierra+circular" },
        { name: "Sierras Caladoras de Velocidad Variable", href: "/buscar?q=sierra+caladora" },
        { name: "Sierras Sable Reciprocantes", href: "/buscar?q=sierra+sable" },
      ],
    },
    {
      title: "Sierras de Banco e Ingletadoras",
      items: [
        { name: "Ingletadoras Telescópicas Compuestas", href: "/buscar?q=ingletadora" },
        { name: "Sierras de Banco para Carpintería", href: "/buscar?q=sierra+banco" },
        { name: "Discos de Sierra con Dientes de Widia", href: "/buscar?q=disco+sierra" },
      ],
    },
  ],
  "baterias-cargadores": [
    {
      title: "Baterías de Litio",
      items: [
        { name: "Baterías Milwaukee M18 Redlithium", href: "/marca/milwaukee" },
        { name: "Baterías DeWalt 20V MAX Powerstack", href: "/marca/dewalt" },
        { name: "Baterías Total / Ingco P20S 20V", href: "/marca/total" },
      ],
    },
    {
      title: "Cargadores & Estaciones",
      items: [
        { name: "Cargadores Rápidos Monofásicos", href: "/buscar?q=cargador+rapido" },
        { name: "Cargadores Múltiples de 2 y 4 Bahías", href: "/buscar?q=cargador+doble" },
        { name: "Inversores de Corriente Portátiles", href: "/buscar?q=inversor" },
      ],
    },
  ],
  "almacenamiento": [
    {
      title: "Sistemas PACKOUT Modulares",
      slug: "packout-builder",
      items: [
        { name: "Cajas con Ruedas Base PACKOUT", href: "/packout-builder" },
        { name: "Cajas Portaherramientas Medianas / Grandes", href: "/packout-builder" },
        { name: "Mochilas & Bolsas Balísticas PACKOUT", href: "/buscar?q=mochila+packout" },
      ],
    },
    {
      title: "Organizadores & Maletines",
      items: [
        { name: "Organizadores de Tornillería con Divisores", href: "/buscar?q=organizador" },
        { name: "Cinturones & Cartucheras de Cuero / Lona", href: "/buscar?q=cinturon+herramientas" },
        { name: "Carretillas Plegables de Taller", href: "/buscar?q=carretilla" },
      ],
    },
  ],
  "accesorios": [
    {
      title: "Brocas para Todo Material",
      items: [
        { name: "Brocas SDS-Plus para Concreto Armado", href: "/buscar?q=brocas+concreto" },
        { name: "Brocas HSS Cobalto para Acero Inoxidable", href: "/buscar?q=brocas+metal" },
        { name: "Brocas Copa Diamantadas para Porcelanato", href: "/buscar?q=broca+copa" },
      ],
    },
    {
      title: "Discos & Puntas Profesionales",
      items: [
        { name: "Discos de Corte Extra Fino 4-1/2\"", href: "/buscar?q=disco+corte" },
        { name: "Discos Flap de Zirconio para Desbaste", href: "/buscar?q=disco+flap" },
        { name: "Puntas de Impacto PH2, Torx y Pozidriv", href: "/buscar?q=puntas+impacto" },
      ],
    },
  ],
  "medicion": [
    {
      title: "Niveles Láser",
      items: [
        { name: "Nivel Láser 360° Autonivelante", href: "/buscar?q=nivel+laser" },
        { name: "Distanciómetros Láser Digitales", href: "/buscar?q=distanciometro" },
        { name: "Trípodes Ajustables de Aluminio", href: "/buscar?q=tripode+laser" },
      ],
    },
    {
      title: "Medición Manual",
      items: [
        { name: "Cintas Métricas de Impacto 5m / 8m", href: "/buscar?q=cinta+metrica" },
        { name: "Calibradores Vernier y Micrómetros", href: "/buscar?q=calibrador" },
        { name: "Niveles de Mano Anticaída con Imán", href: "/buscar?q=nivel+mano" },
      ],
    },
  ],
};

interface VerticalSubmenuItem {
  name: string;
  href: string;
}

const verticalSubmenusBySlug: Record<string, VerticalSubmenuItem[]> = {
  "herramientas-electricas": [
    { name: "Taladros Percutores", href: "/buscar?q=taladro+percutor" },
    { name: "Taladros Especiales", href: "/buscar?q=taladro+especial" },
    { name: "Llave De Impacto", href: "/buscar?q=llave+de+impacto" },
    { name: "Demoledores", href: "/buscar?q=demoledores" },
    { name: "Rotomartillos", href: "/buscar?q=rotomartillo" },
    { name: "Pistolas De Calor", href: "/buscar?q=pistola+de+calor" },
    { name: "Pistola Para Pintar", href: "/buscar?q=pistola+para+pintar" },
    { name: "Esmeriles Angulares", href: "/buscar?q=esmeril+angular" },
    { name: "Esmeriles De Banco", href: "/buscar?q=esmeril+de+banco" },
    { name: "Lijadoras", href: "/buscar?q=lijadoras" },
    { name: "Aspiradoras", href: "/buscar?q=aspiradoras" },
    { name: "Engalletadora", href: "/buscar?q=engalletadora" },
    { name: "Hidrolavadoras", href: "/buscar?q=hidrolavadoras" },
    { name: "Mezclador De Pintura", href: "/buscar?q=mezclador+de+pintura" },
    { name: "Multipropósito", href: "/buscar?q=multiproposito" },
    { name: "Pulidoras", href: "/buscar?q=pulidoras" },
    { name: "Rectificadoras", href: "/buscar?q=rectificadoras" },
    { name: "Ruteadoras / Canteadoras", href: "/buscar?q=ruteadoras" },
    { name: "Cepillos Eléctricos", href: "/buscar?q=cepillos+electricos" },
    { name: "Cortadora De Mármol", href: "/buscar?q=cortadora+de+marmol" },
  ],
  "herramientas-inalambricas": [
    { name: "Taladros Inalámbricos 18V / 20V", href: "/buscar?q=taladro+inalambrico" },
    { name: "Atornilladores de Impacto Inalámbricos", href: "/buscar?q=atornillador+de+impacto" },
    { name: "Rotomartillos a Batería", href: "/buscar?q=rotomartillo+a+bateria" },
    { name: "Amoladoras Inalámbricas Brushless", href: "/buscar?q=amoladora+inalambrica" },
    { name: "Sierras Circulares Inalámbricas", href: "/buscar?q=sierra+circular+inalambrica" },
    { name: "Sierras Caladoras Inalámbricas", href: "/buscar?q=sierra+caladora+inalambrica" },
    { name: "Sierras Sable Inalámbricas", href: "/buscar?q=sierra+sable+inalambrica" },
    { name: "Llaves de Impacto a Batería", href: "/buscar?q=llave+de+impacto+inalambrica" },
    { name: "Clavadoras y Engrapadoras Inalámbricas", href: "/buscar?q=clavadora+inalambrica" },
    { name: "Lijadoras a Batería", href: "/buscar?q=lijadora+a+bateria" },
    { name: "Aspiradoras Portátiles Inalámbricas", href: "/buscar?q=aspiradora+inalambrica" },
    { name: "Linternas y Focos LED de Trabajo", href: "/buscar?q=linterna+led+trabajo" },
    { name: "Baterías y Cargadores de Litio", href: "/categoria/baterias-cargadores" },
  ],
  "herramientas-manuales": [
    { name: "Juegos de Llaves y Dados", href: "/buscar?q=juego+de+llaves" },
    { name: "Destornilladores y Puntas", href: "/buscar?q=destornilladores" },
    { name: "Alicates y Pinzas Industriales", href: "/buscar?q=alicates" },
    { name: "Martillos, Combos y Cinceles", href: "/buscar?q=martillos" },
    { name: "Arcos de Sierra y Cuchillas Cutter", href: "/buscar?q=arcos+de+sierra" },
    { name: "Prensas y Sargentos de Carpintero", href: "/buscar?q=prensas" },
    { name: "Llaves Francesas y Stilson", href: "/buscar?q=llave+francesa" },
    { name: "Cajas y Organizadores Manuales", href: "/categoria/almacenamiento" },
  ],
  "equipos-especializados": [
    { name: "Generadores Eléctricos", href: "/buscar?q=generador+electrico" },
    { name: "Compresores de Aire Industriales", href: "/buscar?q=compresor+de+aire" },
    { name: "Soldadoras e Inversores Arco/TIG/MIG", href: "/buscar?q=soldadora+inversor" },
    { name: "Bombas de Agua y Motobombas", href: "/buscar?q=bomba+de+agua" },
    { name: "Maquinaria Ligera y Motores", href: "/buscar?q=maquinaria+ligera" },
    { name: "Niveles Láser y Distanciómetros", href: "/buscar?q=nivel+laser" },
  ],
  "accesorios": [
    { name: "Brocas para Concreto, Metal y Madera", href: "/buscar?q=brocas" },
    { name: "Discos de Corte Extra Fino y Desbaste", href: "/buscar?q=discos+de+corte" },
    { name: "Discos Diamantados para Porcelanato", href: "/buscar?q=disco+diamantado" },
    { name: "Hojas de Sierra Circular y Caladora", href: "/buscar?q=hojas+de+sierra" },
    { name: "Puntas de Impacto PH2, Torx y Pozidriv", href: "/buscar?q=puntas+de+impacto" },
    { name: "Lijas y Abrasivos Profesionales", href: "/buscar?q=lijas" },
  ],
  "repuestos": [
    { name: "Carbones y Escobillas Originales", href: "/buscar?q=carbones" },
    { name: "Inducidos y Campos de Motor", href: "/buscar?q=inducidos" },
    { name: "Interruptores y Gatillos Eléctricos", href: "/buscar?q=interruptores" },
    { name: "Mandriles y Chucks SDS / Automáticos", href: "/buscar?q=mandril" },
    { name: "Engranajes, Rodajes y Baleros", href: "/buscar?q=rodamientos" },
  ],
  "seguridad-industrial": [
    { name: "Cascos de Seguridad y Barbiquejos", href: "/buscar?q=cascos+seguridad" },
    { name: "Lentes y Gafas de Protección UV", href: "/buscar?q=lentes+seguridad" },
    { name: "Guantes de Cuero y Anticorte Nivel 5", href: "/buscar?q=guantes+seguridad" },
    { name: "Protectores Auditivos Tipo Copa y Tapón", href: "/buscar?q=protectores+auditivos" },
    { name: "Respiradores y Filtros N95 / P100", href: "/buscar?q=respiradores" },
    { name: "Arneses y Líneas de Vida para Altura", href: "/buscar?q=arneses" },
  ],
  "ferreteria-general": [
    { name: "Candados y Cerraduras de Alta Seguridad", href: "/buscar?q=candados" },
    { name: "Tornillería, Pernos y Anclajes", href: "/buscar?q=tornillos" },
    { name: "Siliconas, Selladores y Espumas PU", href: "/buscar?q=siliconas+selladores" },
    { name: "Cintas Aislantes y de Embalaje Industrial", href: "/buscar?q=cintas+aislantes" },
    { name: "Escaleras de Aluminio y Fibra de Vidrio", href: "/buscar?q=escaleras" },
  ],
};

const fallbackHeaderCategories: Category[] = [
  { id: "cat-electricas", name: "HERRAMIENTAS ELÉCTRICAS", slug: "herramientas-electricas", parentId: null, image: null, icon: null, order: 1 },
  { id: "cat-inalambricas", name: "HERRAMIENTAS INALÁMBRICAS", slug: "herramientas-inalambricas", parentId: null, image: null, icon: null, order: 2 },
  { id: "cat-manuales", name: "HERRAMIENTAS MANUALES", slug: "herramientas-manuales", parentId: null, image: null, icon: null, order: 3 },
  { id: "cat-especializados", name: "EQUIPOS ESPECIALIZADOS", slug: "equipos-especializados", parentId: null, image: null, icon: null, order: 4 },
  { id: "cat-accesorios", name: "ACCESORIOS", slug: "accesorios", parentId: null, image: null, icon: null, order: 5 },
  { id: "cat-repuestos", name: "REPUESTOS", slug: "repuestos", parentId: null, image: null, icon: null, order: 6 },
  { id: "cat-seguridad", name: "SEGURIDAD INDUSTRIAL", slug: "seguridad-industrial", parentId: null, image: null, icon: null, order: 7 },
  { id: "cat-ferreteria", name: "FERRETERÍA GENERAL", slug: "ferreteria-general", parentId: null, image: null, icon: null, order: 8 },
];

/** Category Nav Bar - horizontal list of categories with rich submenus on click and hover */
function HeaderCategoryBar({ categories }: { categories: Category[] }) {
  const { headerConfig } = useGlobalSettings();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const categoryBarBgColor = normalizeHexColor(headerConfig?.categoryBarBgColor) || "#0056D2";

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setActiveSlug(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveSlug(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const rawList = categories && categories.length > 0 ? categories : fallbackHeaderCategories;
  
  // Ensure the 8 standard top-level categories are prioritized and use names from CMS if edited
  const topCategories = fallbackHeaderCategories.map((fallbackCat) => {
    const matched = rawList.find(c => c.slug === fallbackCat.slug);
    return matched ? { ...fallbackCat, ...matched, name: matched.name || fallbackCat.name } : fallbackCat;
  });

  return (
    <nav
      ref={barRef}
      style={{ backgroundColor: categoryBarBgColor }}
      {...getSanityAttr("headerConfig", "headerConfig", "categoryBarBgColor")}
      className="hidden md:block relative z-20 overflow-visible shadow-sm"
      aria-label="Categorías principales"
    >
      <div className="w-full mx-auto max-w-[1440px] px-2 sm:px-3 flex items-center justify-center gap-1 md:gap-1.5 lg:gap-2.5 xl:gap-3 py-1 overflow-visible relative">
        {topCategories.map((cat, index) => (
          <HeaderCategoryItem
            key={cat.id || cat.slug}
            category={cat}
            isLastItems={index >= topCategories.length - 2}
            isOpen={activeSlug === cat.slug}
            onToggle={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setActiveSlug((prev) => (prev === cat.slug ? null : cat.slug));
            }}
            onOpen={() => setActiveSlug(cat.slug)}
            onClose={() => setActiveSlug((prev) => (prev === cat.slug ? null : prev))}
          />
        ))}
      </div>
    </nav>
  );
}

function HeaderCategoryItem({
  category,
  isOpen,
  isLastItems = false,
  onToggle,
  onOpen,
  onClose,
}: {
  category: Category;
  isOpen: boolean;
  isLastItems?: boolean;
  onToggle: (e: React.MouseEvent) => void;
  onOpen: () => void;
  onClose: () => void;
}) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    onOpen();
  };

  const handleLeave = () => {
    timeoutRef.current = setTimeout(() => {
      onClose();
    }, 200);
  };

  // Check CMS subcategories first, then fallback to verticalSubmenusBySlug
  const cmsSubcategories = (category as any).subcategories;
  const verticalItems = Array.isArray(cmsSubcategories) && cmsSubcategories.length > 0
    ? cmsSubcategories.map((s: any) => ({ name: s.name, href: s.link || `/buscar?q=${encodeURIComponent(s.name)}` }))
    : (verticalSubmenusBySlug[category.slug] || []);
  const cmsChildren = category.children || [];
  const hasSubmenu = verticalItems.length > 0 || cmsChildren.length > 0;

  return (
    <div
      className="relative shrink-0"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <button
        type="button"
        onClick={(e) => {
          if (hasSubmenu) {
            onToggle(e);
          } else {
            window.location.href = `/categoria/${category.slug}`;
          }
        }}
        aria-expanded={isOpen}
        aria-haspopup={hasSubmenu}
        className={cn(
          "flex items-center gap-1 px-2 lg:px-2.5 py-1.5 text-[11px] lg:text-[12px] xl:text-[12.5px] font-bold uppercase tracking-tight text-white hover:text-white/95 hover:bg-black/15 transition-all whitespace-nowrap cursor-pointer rounded-sm",
          isOpen && "bg-black/20 text-white"
        )}
      >
        <span>{category.name}</span>
        {hasSubmenu && (
          <span className="inline-flex items-center justify-center w-3 h-3 bg-[#E60000] text-white rounded-[2px] ml-0.5 shrink-0">
            <ChevronDown
              className={cn(
                "h-2 w-2 transition-transform duration-200 text-white stroke-[3]",
                isOpen && "rotate-180"
              )}
            />
          </span>
        )}
      </button>

      {/* Submenu Vertical Dropdown Panel — Exact Image 2 */}
      {hasSubmenu && isOpen && (
        <div
          className={cn(
            "absolute top-full z-[100] w-72 bg-white dark:bg-[#161616] rounded-b-xl shadow-2xl border border-gray-200/90 dark:border-[#333] py-2 max-h-[72vh] overflow-y-auto animate-in fade-in-0 slide-in-from-top-1 duration-150 scrollbar-thin",
            isLastItems ? "right-0" : "left-0"
          )}
        >
          {verticalItems.map((sub, idx) => (
            <a
              key={idx}
              href={sub.href}
              className="block px-4 py-2 text-[13px] text-gray-700 dark:text-gray-200 hover:text-[#E60000] dark:hover:text-[#FF3B30] hover:bg-red-50/50 dark:hover:bg-red-950/20 font-medium transition-colors border-b border-gray-100/60 dark:border-[#222] last:border-0"
            >
              {sub.name}
            </a>
          ))}

          {/* If there are additional CMS children not in static list */}
          {cmsChildren.length > 0 && cmsChildren.map((child) => (
            <a
              key={child.id || child.slug}
              href={`/categoria/${child.slug}`}
              className="block px-4 py-2 text-[13px] text-gray-700 dark:text-gray-200 hover:text-[#0056D2] hover:bg-blue-50/50 dark:hover:bg-blue-950/20 font-semibold transition-colors border-b border-gray-100/60 dark:border-[#222] last:border-0"
            >
              {child.name}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/** Mobile search overlay */
function MobileSearchOverlay({
  onClose,
}: {
  onClose: () => void;
}) {
  const { uiConfig } = useGlobalSettings();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleChange = useCallback((value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!value.trim()) {
      setResults([]);
      return;
    }
    debounceRef.current = setTimeout(() => {
      setResults(searchProducts(value));
    }, 300);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] bg-white dark:bg-[#111111] flex flex-col">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border dark:border-[#222]">
        <Input
          ref={inputRef}
          type="search"
          placeholder={uiConfig?.searchPlaceholder || "Buscar herramientas..."}
          className="flex-1 bg-transparent border-0 h-10 px-0 text-base focus-visible:ring-0 placeholder:text-muted-foreground shadow-none"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
        />
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="shrink-0 text-muted-foreground hover:text-foreground"
          aria-label="Cerrar búsqueda"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {query.trim() && results.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <Search className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">
              No se encontraron resultados para &ldquo;{query}&rdquo;
            </p>
          </div>
        )}

        {results.length > 0 && (
          <div className="divide-y divide-border dark:divide-[#222]">
            {results.map((product) => (
              <a
                key={product.id}
                href={`/producto/${product.slug}`}
                className="flex items-start gap-3 px-4 py-3 hover:bg-surface dark:hover:bg-[#1a1a1a] transition-colors"
                onClick={onClose}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {product.name}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {product.brand?.name} &middot; {product.sku}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm text-itools-red">
                    {formatPrice(product.price)}
                  </p>
                  {product.comparePrice && (
                    <p className="text-xs text-muted-foreground line-through">
                      {formatPrice(product.comparePrice)}
                    </p>
                  )}
                </div>
              </a>
            ))}
          </div>
        )}

        {!query.trim() && (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <Search className="h-10 w-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">
              Escribe para buscar herramientas
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Modern Hamburger Menu â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

function MobileMenuContent({ onClose }: { onClose: () => void }) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleCategory = (slug: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0d0d1a] to-[#111128] text-white">
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center justify-between mb-5 pr-6">
          <Link href="/" onClick={onClose} className="flex flex-col items-start gap-1">
            <img
              src="/logo.png"
              alt="iTools.Pe — Herramientas profesionales en Perú"
              className="h-9 w-auto object-contain"
              width={150}
              height={46}
            />
            <span className="text-[11px] text-white/50 font-medium pl-0.5">Tu tienda de herramientas</span>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Link
            href="/cuenta"
            onClick={onClose}
            className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center">
              <User className="h-4 w-4 text-white/80" />
            </div>
            <span className="text-[10px] text-white/60 font-medium">Mi Cuenta</span>
          </Link>
          <Link
            href="/categoria/herramientas-electricas"
            onClick={onClose}
            className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center">
              <Package className="h-4 w-4 text-white/80" />
            </div>
            <span className="text-[10px] text-white/60 font-medium">Categorías</span>
          </Link>
          <Link
            href="/contacto"
            onClick={onClose}
            className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center">
              <HelpCircle className="h-4 w-4 text-white/80" />
            </div>
            <span className="text-[10px] text-white/60 font-medium">Ayuda</span>
          </Link>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 no-scrollbar" aria-label="Menú de navegación">
        <p className="px-3 pb-2 pt-2 text-[10px] font-semibold uppercase tracking-widest text-white/40">
          Categorías Oficiales
        </p>
        <div className="space-y-1">
          {officialCategories.map((category) => {
            const hasSub = category.subcategories && category.subcategories.length > 0;
            const isExpanded = expanded.has(category.slug);

            return (
              <div key={category.slug} className="rounded-xl overflow-hidden bg-white/[0.02]">
                <div className="flex items-center justify-between w-full px-3 py-2.5 text-sm font-medium text-white/90 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200 group">
                  <Link
                    href={`/categoria/${category.slug}`}
                    onClick={onClose}
                    className="flex-1 text-left group-hover:text-itools-blue-light transition-colors py-0.5 font-semibold text-xs uppercase tracking-wide"
                  >
                    {category.name}
                  </Link>
                  {hasSub ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleCategory(category.slug);
                      }}
                      className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors ml-2"
                      aria-label={isExpanded ? "Colapsar subcategorías" : "Expandir subcategorías"}
                    >
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-300",
                          isExpanded && "rotate-180 text-itools-blue"
                        )}
                      />
                    </button>
                  ) : (
                    <Link
                      href={`/categoria/${category.slug}`}
                      onClick={onClose}
                      className="p-1.5 text-white/20 group-hover:text-white/50 transition-colors ml-2"
                      aria-label={`Ver ${category.name}`}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>

                {hasSub && isExpanded && (
                  <div className="ml-3 mt-0.5 mb-2 space-y-0.5 pl-3 border-l border-itools-blue/40 animate-in fade-in-0 duration-200">
                    {category.subcategories.map((sub) => (
                      <Link
                        key={sub.name}
                        href={sub.href}
                        onClick={onClose}
                        className="flex items-center gap-2 px-2.5 py-1.5 text-[12px] text-white/65 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                      >
                        <span className="h-1 w-1 rounded-full bg-itools-blue/70" />
                        <span className="truncate">{sub.name}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      <div className="px-4 pb-4">
        <PwaInstallButton className="w-full justify-center" />
      </div>

        <div className="px-4 py-4 border-t border-white/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-white/5 flex items-center justify-center">
              <Settings className="h-4 w-4 text-white/50" />
            </div>
            <span className="text-sm text-white/60">Apariencia</span>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Main Header Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

export function Header() {
  const { uiConfig, headerConfig, categories } = useGlobalSettings();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    useWishlistStore.getState().syncFromDb();
  }, []);
  const [desktopQuery, setDesktopQuery] = useState("");
  const [desktopResults, setDesktopResults] = useState<Product[]>([]);
  const [desktopResultsOpen, setDesktopResultsOpen] = useState(false);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const cartItemCount = useCartStore((s) => s.getItemCount());
  const wishlistCount = useWishlistStore((s) => s.getCount());
  const openCart = useCartStore((s) => s.openCart);

  // Sanity config with fallbacks
  const config = headerConfig || {};
  const phone = config.phone || "01 234 5678";
  const phoneUrl = config.phoneUrl || "tel:+5112345678";
  const location = config.location || "Lima, Perú";
  const badge1 = config.badge1 || "Servicio Técnico Oficial Milwaukee";
  const badge2 = config.badge2 || "Envío a todo el Perú";
  const showBrandLogos = config.showBrandLogos !== false; // default true
  const brandLogos = config.brandLogos || [];

  const [desktopLoading, setDesktopLoading] = useState(false);

  const handleDesktopSearch = useCallback((value: string) => {
    setDesktopQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!value.trim()) {
      setDesktopResults([]);
      setDesktopResultsOpen(false);
      setDesktopLoading(false);
      return;
    }
    setDesktopLoading(true);
    debounceRef.current = setTimeout(async () => {
      const res = await querySearchApi(value);
      setDesktopResults(res);
      setDesktopResultsOpen(true);
      setDesktopLoading(false);
    }, 250);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        desktopSearchRef.current &&
        !desktopSearchRef.current.contains(e.target as Node)
      ) {
        setDesktopResultsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDesktopResultsOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const topLevelCategories = categories.filter((c) => !c.parentId);

  return (
    <>
      <header className="sticky top-0 z-50 w-full">
        {/* ── Top Bar (desktop only) ── */}
        <div className="hidden md:block bg-[#E60000] text-white" data-sanity-doc="headerConfig">
          <div className="mx-auto max-w-7xl px-4 flex items-center justify-between h-8 text-xs font-medium">
            <div className="flex items-center gap-4">
              <a
                href={phoneUrl}
                {...getSanityAttr("headerConfig", "headerConfig", "phone")}
                className="flex items-center gap-1.5 text-white hover:text-white/90 transition-colors font-medium"
              >
                <Phone className="h-3 w-3" />
                <span>{phone}</span>
              </a>
              <span className="text-white/40">|</span>
              <span
                {...getSanityAttr("headerConfig", "headerConfig", "location")}
                className="flex items-center gap-1.5 text-white/90"
              >
                <MapPin className="h-3 w-3" />
                <span>{location}</span>
              </span>
            </div>

            {/* Announcement bar */}
            <div
              {...getSanityAttr("headerConfig", "headerConfig", "announcementBar")}
              className="hidden lg:flex items-center text-white font-bold tracking-wide"
            >
              {config.announcementBar || "🔥 OFERTA ESPECIAL: Hasta 34% OFF en herramientas Milwaukee — ¡Solo esta semana!"}
            </div>

            <div className="flex items-center gap-3">
              <span
                {...getSanityAttr("headerConfig", "headerConfig", "badge1")}
                className="flex items-center gap-1.5 text-white font-medium"
              >
                <Shield className="h-3.5 w-3.5 text-white/90" />
                <span>{badge1.toLowerCase().includes("milwaukee") ? (badge1.replace(/milwaukee/i, "").trim() || "Servicio Técnico Oficial") : badge1}</span>
                {badge1.toLowerCase().includes("milwaukee") && (
                  <img
                    src="/brands/milwaukee-white-transparent.svg"
                    alt="Milwaukee"
                    className="h-6 sm:h-7 w-auto object-contain inline-block ml-1.5"
                  />
                )}
              </span>
              <span className="text-white/40">|</span>
              <span
                {...getSanityAttr("headerConfig", "headerConfig", "badge2")}
                className="flex items-center gap-1.5 text-white/90 font-medium"
              >
                <Truck className="h-3.5 w-3.5" />
                <span>{badge2}</span>
              </span>
            </div>
          </div>
        </div>

        {/* â”€â”€ Main Bar â”€â”€ */}
        <div className="relative z-40 bg-white dark:bg-[#111111] border-b border-border dark:border-[#222] shadow-sm">
          <div className="mx-auto max-w-7xl px-4 h-16 flex items-center gap-3 lg:gap-6">
            {/* Left: Mobile hamburger / Desktop logo */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Mobile hamburger */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden -ml-1 text-itools-dark dark:text-white/90 hover:text-itools-blue"
                    aria-label="Abrir menú"
                  >
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="left"
                  className="w-[300px] sm:w-[340px] p-0 border-0 rounded-r-3xl"
                  style={{ backgroundColor: "transparent" }}
                >
                  <MobileMenuContent onClose={() => setMobileMenuOpen(false)} />
                </SheetContent>
              </Sheet>

              {/* Logo */}
              <a href="/" className="flex items-center">
                <img
                  src="/logo.png"
                  alt="iTools.Pe — Herramientas profesionales en Perú"
                  className="h-10 lg:h-12 w-auto object-contain"
                  width={180}
                  height={56}
                />
              </a>
            </div>

            {/* Center: Desktop search */}
            <div className="hidden md:flex flex-1 max-w-2xl relative z-50" ref={desktopSearchRef}>
              <div className="relative w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  type="search"
                  placeholder={uiConfig?.searchPlaceholder || "Buscar por SKU (ej: THMFK0156), nombre o marca..."}
                  className="w-full h-11 pl-10 pr-10 bg-surface dark:bg-[#1a1a1a] dark:text-white border border-border dark:border-[#262626] rounded-xl text-sm focus-visible:ring-[#0056D2]/30 focus-visible:border-[#0056D2]"
                  value={desktopQuery}
                  onChange={(e) => handleDesktopSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && desktopQuery.trim()) {
                      setDesktopResultsOpen(false);
                      window.location.href = `/buscar?q=${encodeURIComponent(desktopQuery.trim())}`;
                    }
                  }}
                  onFocus={() => {
                    if (desktopResults.length > 0) setDesktopResultsOpen(true);
                  }}
                  aria-label="Buscar productos"
                  aria-expanded={desktopResultsOpen}
                  role="combobox"
                />
                {desktopLoading && (
                  <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                )}
              </div>

              {desktopResultsOpen && desktopQuery.trim() && (
                <div className="absolute top-full left-0 right-0 mt-1.5 z-[100] bg-white dark:bg-[#141414] rounded-2xl border border-border dark:border-[#262626] shadow-2xl max-h-[460px] overflow-y-auto">
                  {desktopResults.length > 0 ? (
                    <>
                      <div className="divide-y divide-border dark:divide-[#222]">
                        {desktopResults.slice(0, 8).map((product) => (
                          <a
                            key={product.id || product.slug}
                            href={`/producto/${product.slug}`}
                            className="flex items-center gap-3.5 px-4 py-3 hover:bg-surface dark:hover:bg-[#1c1c1c] transition-colors"
                            onClick={() => {
                              setDesktopResultsOpen(false);
                              setDesktopQuery("");
                              setDesktopResults([]);
                            }}
                          >
                            {product.image ? (
                              <img
                                src={product.image}
                                alt=""
                                className="w-12 h-12 object-contain rounded-lg bg-surface dark:bg-[#1e1e1e] p-1 border border-border dark:border-[#262626] shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-surface dark:bg-[#1e1e1e] flex items-center justify-center border border-border dark:border-[#262626] shrink-0 text-muted-foreground">
                                <Search className="h-5 w-5 opacity-40" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">
                                {product.name}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                                {product.brand?.name ? `${product.brand.name} · ` : ""}SKU: {product.sku}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-sm font-bold text-itools-red">
                                {formatPrice(product.price)}
                              </p>
                              {product.comparePrice && (
                                <p className="text-xs text-muted-foreground line-through">
                                  {formatPrice(product.comparePrice)}
                                </p>
                              )}
                            </div>
                          </a>
                        ))}
                      </div>

                      <div className="p-3 bg-surface/50 dark:bg-[#181818]/50 border-t border-border dark:border-[#222] text-center">
                        <a
                          href={`/buscar?q=${encodeURIComponent(desktopQuery)}`}
                          className="text-xs font-bold text-[#0056D2] hover:underline inline-flex items-center gap-1"
                          onClick={() => setDesktopResultsOpen(false)}
                        >
                          Ver todos los resultados ({desktopResults.length}) →
                        </a>
                      </div>
                    </>
                  ) : !desktopLoading ? (
                    <div className="p-6 text-center text-sm text-muted-foreground">
                      No se encontraron resultados para &ldquo;{desktopQuery}&rdquo;.
                      <br />
                      <span className="text-xs opacity-70">Presiona Enter para buscar en todo el catálogo.</span>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Right: Action icons */}
            <div className="flex items-center gap-0.5 sm:gap-1 ml-auto shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-itools-dark dark:text-white/90 hover:text-itools-blue"
                onClick={() => setMobileSearchOpen(true)}
                aria-label="Buscar"
              >
                <Search className="h-5 w-5" />
              </Button>

              <div className="hidden md:block">
                <ThemeToggle />
              </div>

              <Link href="/favoritos" aria-label={`Lista de deseos (${wishlistCount} artículos)`}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative text-itools-dark dark:text-white/90 hover:text-itools-red dark:hover:text-itools-red transition-colors"
                  aria-label={`Lista de deseos (${wishlistCount} artículos)`}
                >
                  <Heart
                    className={cn(
                      "h-5 w-5 transition-all duration-200",
                      mounted && wishlistCount > 0 && "fill-itools-red text-itools-red"
                    )}
                  />
                  {mounted && wishlistCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px] flex items-center justify-center bg-itools-red text-white border-0 rounded-full">
                      {wishlistCount > 99 ? "99+" : wishlistCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              <Button
                variant="ghost"
                size="icon"
                className="relative text-itools-dark dark:text-white/90 hover:text-itools-blue"
                onClick={openCart}
                aria-label={`Carrito de compras (${cartItemCount} artículos)`}
              >
                <ShoppingCart className="h-5 w-5" />
                {mounted && cartItemCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px] flex items-center justify-center bg-itools-red text-white border-0 rounded-full">
                    {cartItemCount > 99 ? "99+" : cartItemCount}
                  </Badge>
                )}
              </Button>

              <button onClick={() => useAiChatStore.getState().toggleChat()} className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D1001C]/10 text-[#D1001C] hover:bg-[#D1001C]/20 transition-colors">
                  <Bot className="w-4 h-4" />
                  <span className="text-xs font-bold">IA</span>
                </button>

                <div className="hidden md:block">
                <AccountMenuDesktop />
              </div>
              <div className="md:hidden">
                <AccountMenu />
              </div>
            </div>
          </div>
        </div>

        {/* -- Category Nav Bar (from Sanity CMS) -- */}
        <HeaderCategoryBar categories={categories} />
      </header>

      {mobileSearchOpen && (
        <MobileSearchOverlay
          onClose={() => setMobileSearchOpen(false)}
        />
      )}
    </>
  );
}



