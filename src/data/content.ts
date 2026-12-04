import { site } from "./site";

/*
  Textos y fotos de las páginas. Los nombres de clientes, estudios y ferias son los que la
  marca publica en su sitio actual (Ediciones especiales, Hecho a la medida, Nosotros).
  Las claves de foto son los primeros 8 caracteres del archivo en media.json.
*/

export type Proyecto = {
  id: string;
  nombre: string;
  tipo: string;
  texto: string;
  fotos: { k: string; alt: string }[];
};

export const proyectos: Proyecto[] = [
  {
    id: "intercontinental",
    nombre: "Hotel Intercontinental Medellín",
    tipo: "Hotel",
    texto:
      "Piezas a la medida para un hotel: una lámpara circular de gran formato tejida a mano y tótems de fibra en las zonas comunes.",
    fotos: [
      { k: "99079363", alt: "Lámpara circular tejida de gran formato encendida en el Hotel Intercontinental Medellín" },
      { k: "3c77129a", alt: "Lámpara de piso tipo tótem en fibra natural junto a una mesa en el Hotel Intercontinental Medellín" },
      { k: "bb1e28e3", alt: "Tótem tejido en fibra roja para el Hotel Intercontinental Medellín" },
    ],
  },
  {
    id: "cafe-quindio",
    nombre: "Café Quindío",
    tipo: "Tiendas de café",
    texto: "Lámparas colgantes y cielos tejidos para las tiendas de Café Quindío.",
    fotos: [
      { k: "4a04c161", alt: "Lámparas colgantes de flecos en capas en una tienda de Café Quindío" },
      { k: "ee18ea9c", alt: "Cielo raso de módulos tejidos con luz cálida en una tienda de Café Quindío" },
      { k: "7e4b873e", alt: "Lámparas colgantes tejidas sobre una sala con plantas en Café Quindío" },
      { k: "b4add444", alt: "Lámparas tejidas sobre la barra de una tienda de Café Quindío" },
    ],
  },
  {
    id: "vivelo",
    nombre: "Estudio de arquitectura Vívelo",
    tipo: "Arquitectura",
    texto: "Un racimo de lámparas tejidas bajo una cubierta de madera a la vista.",
    fotos: [{ k: "0e18bf1c", alt: "Racimo de lámparas colgantes tejidas bajo un techo de madera, proyecto del estudio Vívelo" }],
  },
  {
    id: "obando",
    nombre: "Obando Studio",
    tipo: "Interiorismo",
    texto: "Una pieza horizontal de esferas tejidas sobre la mesa del comedor.",
    fotos: [{ k: "b0c1b07f", alt: "Lámpara horizontal de esferas tejidas sobre una mesa de comedor, proyecto de Obando Studio" }],
  },
  {
    id: "corredor",
    nombre: "Arquitecto Ricardo Corredor",
    tipo: "Arquitectura",
    texto: "Dos colgantes en capas, tejidos en color terracota, para un comedor.",
    fotos: [{ k: "4aea0b6c", alt: "Dos lámparas colgantes en capas color terracota sobre un comedor, proyecto del arquitecto Ricardo Corredor" }],
  },
  {
    id: "finca-hotel",
    nombre: "Finca hotel",
    tipo: "Hotel",
    texto: "Colgantes tejidos para un espacio de doble altura abierto al jardín.",
    fotos: [{ k: "ae0be828", alt: "Lámparas colgantes tejidas en un salón de doble altura con vista al jardín" }],
  },
];

/* Fotos sin pie en las páginas Arquitectos y Hoteles del sitio actual. */
export const ambientes = [
  { k: "cb5528ee", alt: "Dos lámparas colgantes de ala ondulada sobre una mesa de madera, de noche" },
  { k: "51db5067", alt: "Lámpara horizontal de esferas tejidas sobre un comedor de ocho puestos" },
  { k: "81a3e73b", alt: "Lámparas de piso cónicas tejidas en una sala con sillas de mimbre" },
  { k: "a1ca107b", alt: "Lámparas colgantes negras frente a un espejo tallado" },
  { k: "43f9bcf7", alt: "Lámparas colgantes tejidas bajo una cubierta de guadua y palma" },
  { k: "97697c5c", alt: "Lámparas colgantes tejidas de gran formato en un restaurante de techo alto" },
  { k: "d7fd7055", alt: "Tótem de esferas tejidas en una sala con salida al jardín" },
  { k: "e40e9035", alt: "Lámpara de piso tejida en fique negro en una sala" },
];

export const ferias = [
  {
    nombre: "Expoartesanías, pabellón Diseño Colombia",
    lugar: "Bogotá",
    anios: "2023, 2024, 2025 y 2026",
    foto: { k: "c1edc65f", alt: "Lámparas colgantes color terracota encendidas sobre una pared ocre en Expoartesanías" },
    fotos: ["c0b772ef", "2ca8e4e1", "acc48df3", "180f175b", "c1edc65f", "e1543dbf"],
  },
  {
    nombre: "La Feria de Diseño",
    lugar: "Medellín",
    anios: "2024 y 2026",
    foto: { k: "e5a650f1", alt: "Puesto de Crafto con paredes terracota y lámparas tejidas en La Feria de Diseño de Medellín" },
    fotos: ["96060c1c", "10df3bb0", "2045ac1f", "e5a650f1", "783fff8d", "28747a4d", "ad2b8aef", "50042ef6"],
  },
  {
    nombre: "Expohoreca",
    lugar: "Feria de hotelería y restaurantes",
    anios: "2024",
    foto: { k: "10596ac6", alt: "Lámpara colgante en capas en el puesto de Crafto en Expohoreca" },
    fotos: ["45f25f6b", "10596ac6"],
  },
  {
    nombre: "ARTBO",
    lugar: "Bogotá",
    anios: "2026",
    foto: { k: "a58d0349", alt: "Piezas de Crafto exhibidas en ARTBO" },
    fotos: ["a58d0349"],
  },
];

export const confianza = [
  "Hotel Intercontinental Medellín",
  "Café Quindío",
  "Expoartesanías 2023 a 2026",
  "La Feria de Diseño de Medellín",
  "ARTBO 2026",
  "Expohoreca 2024",
];

export const pasos = [
  {
    titulo: "Conversamos",
    texto: "Nos cuentas el espacio, la idea y las medidas. Por WhatsApp, por correo o en el showroom.",
  },
  {
    titulo: "Proponemos",
    texto: "Definimos contigo la forma, la fibra, el color y el tamaño, y te enviamos la cotización.",
  },
  {
    titulo: "Tejemos",
    texto: `El taller arma la estructura y teje la pieza a mano. Toma de ${site.leadTime}, según la pieza y la cantidad.`,
  },
  {
    titulo: "Entregamos",
    texto: "Coordinamos contigo el envío o la entrega en el showroom. El costo del envío depende del destino.",
  },
];

export const preguntas = [
  {
    q: "¿Cuánto tarda mi lámpara?",
    a: `Las piezas marcadas con «Entrega inmediata» ya están tejidas. Las demás se hacen por pedido y toman de ${site.leadTime}, según la pieza y la cantidad.`,
  },
  {
    q: "¿Puedo pedir otro tamaño u otro color?",
    a: "Sí. Las propuestas se pueden personalizar en tamaño y color. El fique se trabaja en siete colores: natural, yute, moreno, terracota, oliva, chocolate y negro.",
  },
  {
    q: "¿Qué viene con la lámpara?",
    a: "Cada ficha lo indica. Las colgantes traen portalámparas y un metro de cable textil; las de mesa y de piso, cable con clavija e interruptor; los apliques, cable para instalación interna en pared.",
  },
  {
    q: "¿Cómo compro?",
    a: "Escríbenos por WhatsApp desde la ficha de la pieza. Un asesor confirma disponibilidad, tiempo de entrega y forma de pago, y coordina el envío contigo.",
  },
  {
    q: "¿Cuánto cuesta el envío?",
    a: "Depende del destino y del tamaño de la pieza. Te lo confirmamos antes de cerrar el pedido.",
  },
  {
    q: "¿Puedo ver las lámparas antes de comprar?",
    a: `Sí. El showroom queda en ${site.address.street}, ${site.address.city}. ${site.hours} ${site.appointment}`,
  },
  {
    q: "¿Trabajan con arquitectos, hoteles y restaurantes?",
    a: "Sí. Diseñamos y desarrollamos piezas a la medida y acompañamos el proyecto desde el concepto hasta la ejecución.",
  },
];
