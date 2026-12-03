export interface ToolFamily {
  id: string;
  label: string;
  triggers: string[];
  searchQuery: string;
  coreNouns: string[];
  tip: string;
}

export interface TradeProfile {
  id: string;
  label: string;
  triggers: string[];
  searchQueries: Array<{ query: string; coreNouns: string[] }>;
  advice: string;
}

export const TOOL_FAMILIES: ToolFamily[] = [
  {
    id: "pistola_calor",
    label: "Pistolas de Calor",
    triggers: ["pistola de calor", "decapador"],
    searchQuery: "pistola calor",
    coreNouns: ["pistola", "calor"],
    tip: "Las **Pistolas de Calor** con control de temperatura/LCD protegen el material en termoencogible, decapado o soldadura plástica.",
  },
  {
    id: "pistola_pintar",
    label: "Pistolas de Pintar",
    triggers: ["pistola de pintar", "pistola pintar", "pulverizador", "soplete"],
    searchQuery: "pistola pintar",
    coreNouns: ["pistola", "pintar"],
    tip: "Disponemos de **Pistolas de Pintar HVLP** eléctricas y a batería para acabados parejos en madera, metal y muros.",
  },
  {
    id: "pistola_impacto",
    label: "Pistolas / Llaves de Impacto",
    triggers: ["pistola de impacto", "pistola impacto", "llave de impacto", "llaves de impacto", "atornillador de impacto"],
    searchQuery: "impacto",
    coreNouns: ["impacto"],
    tip: "Las **Llaves/Pistolas de Impacto** (1/2\" o 1/4\") ofrecen alto torque de arranque para pernos, tuercas y montaje exigente.",
  },
  {
    id: "rotomartillo",
    label: "Rotomartillos SDS",
    triggers: ["rotomartillo", "rotomartillos", "rotopercutor", "demoledor", "cincelador", "sds", "concreto", "cemento"],
    searchQuery: "rotomartillo",
    coreNouns: ["rotomartillo", "demoledor"],
    tip: "Para concreto y demolición elige **Rotomartillos SDS Plus/Max** según los Joules (J) de impacto para avanzar rápido sin forzar el equipo.",
  },
  {
    id: "taladro",
    label: "Taladros / Atornilladores",
    triggers: ["taladro", "taladros", "taladro percutor", "taladro atornillador", "atornillador", "atornilladores"],
    searchQuery: "taladro",
    coreNouns: ["taladro", "atornillador"],
    tip: "En **Taladros y Atornilladores**, la tecnología **Brushless (18V/20V)** te da hasta +30% más autonomía y mayor torque útil.",
  },
  {
    id: "amoladora",
    label: "Amoladoras / Esmeriles",
    triggers: ["amoladora", "amoladoras", "esmeril", "esmeriles", "pulidora"],
    searchQuery: "amoladora",
    coreNouns: ["amoladora", "esmeril", "pulidora"],
    tip: "Las **Amoladoras** de 4-1/2\" brillan por maniobrabilidad y las de 7\"/9\" para cortes profundos y desbaste industrial.",
  },
  {
    id: "sierra",
    label: "Sierras",
    triggers: ["sierra", "sierras", "caladora", "ingletadora", "tronzadora"],
    searchQuery: "sierra",
    coreNouns: ["sierra", "caladora", "ingletadora", "tronzadora"],
    tip: "Nuestras **Sierras Circulares, Caladoras e Ingletadoras** aseguran cortes limpios y precisos en madera, melamina o aluminio.",
  },
  {
    id: "bateria",
    label: "Baterías",
    triggers: ["bateria", "baterias"],
    searchQuery: "bateria",
    coreNouns: ["bateria"],
    tip: "Asegura compatibilidad de plataforma (**M18/M12 Milwaukee, 20V DeWalt/Total/Ingco**) y mayor amperaje (4Ah–8Ah) para jornadas largas.",
  },
  {
    id: "cargador",
    label: "Cargadores",
    triggers: ["cargador", "cargadores"],
    searchQuery: "cargador",
    coreNouns: ["cargador"],
    tip: "Un **Cargador Rápido inteligente** recarga baterías de alto amperaje en menor tiempo cuidando la vida útil de las celdas.",
  },
  {
    id: "combo",
    label: "Combos / Kits",
    triggers: ["combo", "combos", "kit combo"],
    searchQuery: "combo",
    coreNouns: ["combo", "kit"],
    tip: "Los **Combos / Kits** incluyen herramientas + baterías + cargador y ahorran hasta 30% frente a comprar cada pieza suelta.",
  },
  {
    id: "soldadora",
    label: "Soldadoras",
    triggers: ["soldadora", "soldadoras", "inverter"],
    searchQuery: "soldador",
    coreNouns: ["soldador", "soldadora"],
    tip: "Las **Soldadoras Inverter** estabilizan el arco eléctrico con menor consumo y gran portabilidad.",
  },
  {
    id: "compresor",
    label: "Compresores",
    triggers: ["compresor", "compresora", "compresores"],
    searchQuery: "compresor",
    coreNouns: ["compresor"],
    tip: "Compara capacidad del tanque (litros) y caudal (CFM) según si pintarás o usarás pistolas neumáticas.",
  },
  {
    id: "hidrolavadora",
    label: "Hidrolavadoras",
    triggers: ["hidrolavadora", "hidrolavadoras"],
    searchQuery: "hidrolavadora",
    coreNouns: ["hidrolavadora"],
    tip: "Revisa la presión (PSI/bar) para limpieza automotriz, fachadas o mantenimiento pesado.",
  },
];

export const TRADE_PROFILES: TradeProfile[] = [
  {
    id: "mecanica",
    label: "Mecánica y Taller Automotriz",
    triggers: ["mecanico", "mecanica", "automotriz", "taller de carros", "llantas"],
    searchQueries: [
      { query: "llave impacto", coreNouns: ["impacto"] },
      { query: "sata", coreNouns: ["juego", "dados", "llave"] },
    ],
    advice:
      "Para **mecánica automotriz** necesitas potencia de arranque y herramientas de mano garantizadas: una **Llave de Impacto 1/2\"** más un juego de **dados/llaves SATA o Toptul**.",
  },
  {
    id: "construccion",
    label: "Construcción, Obra y Albañilería",
    triggers: ["construccion", "albanil", "obra", "drywall", "estructura"],
    searchQueries: [
      { query: "rotomartillo", coreNouns: ["rotomartillo"] },
      { query: "amoladora", coreNouns: ["amoladora"] },
    ],
    advice:
      "Para **construcción y obra**, la dupla ganadora es un **Rotomartillo SDS Plus** (perforación en concreto) + **Amoladora Angular 4-1/2\"**.",
  },
  {
    id: "carpinteria",
    label: "Carpintería y Melamina",
    triggers: ["carpintero", "carpinteria", "melamina", "ebanisteria", "muebles"],
    searchQueries: [
      { query: "sierra", coreNouns: ["sierra", "caladora"] },
      { query: "combo taladro", coreNouns: ["taladro", "combo"] },
    ],
    advice:
      "En **carpintería y armado de melamina**, prioriza precisión y velocidad: **Taladro/Atornillador inalámbrico** + **Sierra Circular o Caladora**.",
  },
  {
    id: "electricista",
    label: "Electricidad e Instalaciones",
    triggers: ["electricista", "electricidad", "tableros", "instalador"],
    searchQueries: [
      { query: "taladro", coreNouns: ["taladro", "atornillador"] },
      { query: "multimetro", coreNouns: ["multimetro", "pinza"] },
    ],
    advice:
      "Para **instalaciones eléctricas**, te conviene un **Atornillador/Taladro compacto 12V–20V** ágil en altura y equipo de **medición segura**.",
  },
];
