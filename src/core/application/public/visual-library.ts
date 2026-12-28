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

const visualLibraryEntries: VisualResource[] = [
  {
    id: "WO-HOME-001",
    name: "Pérgola mediterránea",
    src: "/images/v7/WO-HOME-001.webp",
    family: "Pérgolas",
    subfamily: "Portada",
    alt: "Visualización conceptual de una pérgola de madera clara en una terraza mediterránea",
    kind: "recreacion-ia",
    serviceHref: "/pergolas",
  },
  {
    id: "WO-MAT-PER-001",
    name: "Pérgola de pino laminado",
    src: "/images/v7/WO-MAT-PER-001.webp",
    family: "Pérgolas",
    subfamily: "Pino laminado",
    alt: "Visualización conceptual de una pérgola adosada de madera clara",
    kind: "recreacion-ia",
    serviceHref: "/pergolas",
  },
  {
    id: "WO-MAT-TAR-001",
    name: "Iroko junto a la piscina",
    src: "/images/v7/WO-MAT-TAR-001.webp",
    family: "Tarimas",
    subfamily: "Iroko orientativo",
    alt: "Visualización conceptual de una tarima de tono miel junto a una piscina",
    kind: "recreacion-ia",
    serviceHref: "/tarimas",
  },
  {
    id: "WO-MAT-TAR-002",
    name: "Bambú exterior oscuro",
    src: "/images/v7/WO-MAT-TAR-002.webp",
    family: "Tarimas",
    subfamily: "Bambú orientativo",
    alt: "Visualización conceptual de una terraza con tarima exterior oscura",
    kind: "recreacion-ia",
    serviceHref: "/tarimas",
  },
  {
    id: "WO-TAR-001",
    name: "Tarima junto al jardín",
    src: "/images/v7/WO-TAR-001.webp",
    family: "Tarimas",
    subfamily: "Aplicación",
    alt: "Visualización conceptual de una tarima junto a una piscina de jardín",
    kind: "recreacion-ia",
    serviceHref: "/tarimas",
  },
  {
    id: "WO-MAT-VAC-001",
    name: "Cerramiento de pino tratado",
    src: "/images/v7/WO-MAT-VAC-001.webp",
    family: "Vallas",
    subfamily: "Pino tratado orientativo",
    alt: "Visualización conceptual de un cerramiento de lamas horizontales",
    kind: "recreacion-ia",
    serviceHref: "/vallas",
  },
  {
    id: "WO-VAC-001",
    name: "Celosía vertical mediterránea",
    src: "/images/v7/WO-VAC-001.webp",
    family: "Celosías",
    subfamily: "Aplicación",
    alt: "Visualización conceptual de un cerramiento vertical de madera",
    kind: "recreacion-ia",
    serviceHref: "/celosias",
  },
  {
    id: "WO-MAT-REV-001",
    name: "Revestimiento termotratado",
    src: "/images/v7/WO-MAT-REV-001.webp",
    family: "Revestimientos",
    subfamily: "Pino termotratado orientativo",
    alt: "Visualización conceptual de una fachada con revestimiento vertical tostado",
    kind: "recreacion-ia",
    serviceHref: "/revestimientos",
  },
  {
    id: "WO-MAT-MAN-001",
    name: "Cuidado de madera exterior",
    src: "/images/v7/WO-MAT-MAN-001.webp",
    family: "Mantenimiento",
    subfamily: "Aplicación",
    alt: "Visualización conceptual de una aplicación de aceite sobre una tarima exterior",
    kind: "recreacion-ia",
    serviceHref: "/mantenimiento",
  },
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
  ...(visualCollection as VisualResource[]),
];

export const visualLibrary: VisualResource[] = [
  ...new Map(visualLibraryEntries.map((resource) => [resource.id, resource])).values(),
];
