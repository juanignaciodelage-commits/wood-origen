export type VisualFamily =
  | "Todas"
  | "Pérgolas"
  | "Tarimas"
  | "Vallas"
  | "Celosías"
  | "Revestimientos"
  | "Estructuras"
  | "Interiores"
  | "Detalles constructivos"
  | "Mantenimiento";

export type VisualKind = "recreacion-ia" | "referencia-interna";

import visualCollection from "./data/visual-library.json";

export type VisualResource = {
  id: string;
  name: string;
  src: string;
  family: Exclude<VisualFamily, "Todas">;
  subfamily?: string;
  alt: string;
  kind: VisualKind;
  serviceHref: string;
  materials?: string[];
  focalPoint?: string;
};

export const visualFamilies: VisualFamily[] = [
  "Todas",
  "Pérgolas",
  "Tarimas",
  "Vallas",
  "Celosías",
  "Revestimientos",
  "Estructuras",
  "Interiores",
  "Detalles constructivos",
  "Mantenimiento",
];

export const visualLibrary: VisualResource[] = [
  {
    id: "WO-INS-PER-001",
    name: "Pérgola y tarima mediterránea",
    src: "/images/wo-master/wood-origen-portada.webp",
    family: "Pérgolas",
    subfamily: "Exterior mediterráneo",
    alt: "Recreación de una vivienda mediterránea con pérgola y tarima de madera",
    kind: "recreacion-ia",
    serviceHref: "/pergolas",
  },
  {
    id: "WO-INS-PER-002",
    name: "Sombra junto a la vivienda",
    src: "/images/wo-pergolas/concept.webp",
    family: "Pérgolas",
    subfamily: "Modelo orientativo",
    alt: "Referencia visual conceptual de una solución de sombra exterior",
    kind: "recreacion-ia",
    serviceHref: "/pergolas",
  },
  {
    id: "WO-INS-PER-003",
    name: "Pérgola contemporánea",
    src: "/images/wo-master/pergola.webp",
    family: "Pérgolas",
    subfamily: "Arquitectura exterior",
    alt: "Visualización de una pérgola contemporánea",
    kind: "referencia-interna",
    serviceHref: "/pergolas",
  },
  {
    id: "WO-INS-TAR-001",
    name: "Tarima exterior",
    src: "/images/wo-master/deck.webp",
    family: "Tarimas",
    subfamily: "Terraza",
    alt: "Referencia visual de tarima exterior",
    kind: "referencia-interna",
    serviceHref: "/tarimas",
  },
  {
    id: "WO-INS-TAR-002",
    name: "Suelo y continuidad exterior",
    src: "/images/wo-studios/deck.webp",
    family: "Tarimas",
    subfamily: "Aplicación",
    alt: "Referencia visual de suelo exterior de madera",
    kind: "referencia-interna",
    serviceHref: "/tarimas",
  },
  {
    id: "WO-INS-VAC-001",
    name: "Cerramiento con privacidad",
    src: "/images/wo-master/valla.webp",
    family: "Vallas",
    subfamily: "Valla",
    alt: "Referencia visual de un cerramiento exterior",
    kind: "referencia-interna",
    serviceHref: "/vallas",
  },
  {
    id: "WO-INS-VAC-002",
    name: "Celosía arquitectónica",
    src: "/images/wo-master/celosia.webp",
    family: "Celosías",
    subfamily: "Celosía",
    alt: "Referencia visual de celosía exterior",
    kind: "referencia-interna",
    serviceHref: "/celosias",
  },
  {
    id: "WO-INS-VAC-003",
    name: "Lamas y separación",
    src: "/images/wo-studios/lattice.webp",
    family: "Celosías",
    subfamily: "Celosía",
    alt: "Visualización de lamas exteriores",
    kind: "referencia-interna",
    serviceHref: "/celosias",
  },
  {
    id: "WO-INS-REV-001",
    name: "Revestimiento exterior",
    src: "/images/wo-master/cladding.webp",
    family: "Revestimientos",
    subfamily: "Fachada",
    alt: "Referencia visual de revestimiento exterior de madera",
    kind: "referencia-interna",
    serviceHref: "/revestimientos",
  },
  {
    id: "WO-INS-REV-002",
    name: "Texturas y perfiles",
    src: "/images/wo-studios/cladding.webp",
    family: "Revestimientos",
    subfamily: "Perfil",
    alt: "Visualización de perfiles de revestimiento",
    kind: "referencia-interna",
    serviceHref: "/revestimientos",
  },
  {
    id: "WO-INS-EST-001",
    name: "Estructura exterior",
    src: "/images/wo-studios/solid.webp",
    family: "Estructuras",
    subfamily: "Arquitectura exterior",
    alt: "Referencia visual de estructura exterior",
    kind: "referencia-interna",
    serviceHref: "/pergolas",
  },
  {
    id: "WO-INS-EST-002",
    name: "Composición vertical",
    src: "/images/wo-studios/vertical.webp",
    family: "Estructuras",
    subfamily: "Detalle constructivo",
    alt: "Referencia visual de composición vertical",
    kind: "referencia-interna",
    serviceHref: "/servicios",
  },
  {
    id: "WO-INS-INT-001",
    name: "Madera en el interior",
    src: "/images/wo-studios/horizontal.webp",
    family: "Interiores",
    subfamily: "Maderas naturales",
    alt: "Referencia visual de madera aplicada en interiores",
    kind: "referencia-interna",
    serviceHref: "/productos",
  },
  ...visualCollection as VisualResource[],
];
