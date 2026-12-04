import catalogo from "./products.json";

/* Datos de la marca en un solo lugar. Lo que cambie aquí cambia en todo el sitio. */
export const site = {
  name: "Crafto",
  legalName: "Crafto Design",
  url: "https://www.crafto-design.com",
  title: "Lámparas tejidas a mano en el Quindío",
  description:
    "Iluminación de autor en fique, mimbre y yute para casas, hoteles y restaurantes. Tejida a mano en Armenia, Quindío.",
  phone: "+57 321 2101286",
  phoneE164: "573212101286",
  email: "cloaiza@craftodesign.co",
  instagram: "https://www.instagram.com/crafto_design/",
  instagramHandle: "@crafto_design",
  address: {
    street: "Km 4 vía El Caimo, Finca San Pedro",
    city: "Armenia",
    region: "Quindío",
    country: "Colombia",
  },
  /* Búsqueda por nombre y dirección. El enlace del sitio anterior abría la ficha de otra empresa. */
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Crafto+Design+Km+4+v%C3%ADa+El+Caimo+Armenia+Quind%C3%ADo",
  hours: "Lunes a viernes, de 8:00 a. m. a 5:00 p. m.",
  appointment: "Atendemos con cita previa.",
  /* POR CONFIRMAR: el sitio anterior dice 30 días hábiles en preguntas frecuentes y 45 en las fichas. */
  leadTime: "30 a 45 días hábiles",
  iva: 0.19,
};

export const nav = [
  { href: "/coleccion/", label: "Colección" },
  { href: "/proyectos/", label: "Proyectos" },
  { href: "/a-la-medida/", label: "A la medida" },
  { href: "/profesionales/", label: "Profesionales" },
  { href: "/origen/", label: "Origen" },
  { href: "/contacto/", label: "Contacto" },
];

export const SALUDO = "Hola, me interesan las lámparas de Crafto";

/** Enlace de WhatsApp con el mensaje ya escrito. */
export const wa = (texto: string = SALUDO) =>
  `https://wa.me/${site.phoneE164}?text=${encodeURIComponent(texto)}`;

/** Los precios del catálogo vienen antes de IVA; al público se muestran con IVA. */
export const conIva = (n: number) => Math.round(n * (1 + site.iva));
export const cop = (n: number) => "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const precio = (n: number) => cop(conIva(n));

export type Variante = {
  label: string | null;
  price: number;
  size: string;
  stock: { units: number; color: string | null } | null;
  includes: string;
  img: string | null;
};
export type Producto = {
  slug: string;
  name: string;
  type: "colgante" | "piso" | "mesa" | "aplique" | "objeto" | "accesorio";
  typeLabel: string;
  price: number;
  priceMax: number;
  variants: Variante[];
  colors: { name: string; hex: string; img: string }[];
  defaultColor: string | null;
  images: { id: string; w: number; h: number }[];
  sizeNotes: string[];
  sizeOption: string[] | null;
  materials: string;
  includes: string;
  customizable: boolean;
  unavailable: boolean;
  inStock: boolean;
  aiNamed: boolean;
};

export const productos = catalogo as Producto[];
export const producto = (slug: string) => {
  const p = productos.find((x) => x.slug === slug);
  if (!p) throw new Error(`Producto no encontrado: ${slug}`);
  return p;
};

export const tipos = [
  { id: "colgante", label: "Colgantes", uno: "Lámpara colgante" },
  { id: "piso", label: "De piso", uno: "Lámpara de piso" },
  { id: "mesa", label: "De mesa", uno: "Lámpara de mesa" },
  { id: "aplique", label: "Apliques", uno: "Aplique de pared" },
  { id: "objeto", label: "Objetos", uno: "Objeto" },
  { id: "accesorio", label: "Accesorios", uno: "Accesorio" },
] as const;

/* Los siete colores de fique de la tienda, del más claro al más oscuro. */
export const fibras = [
  { name: "Natural", hex: "#E8DAB8" },
  { name: "Yute", hex: "#DEB887" },
  { name: "Moreno", hex: "#C2A98A" },
  { name: "Terracota", hex: "#A3471B" },
  { name: "Oliva", hex: "#808000" },
  { name: "Chocolate", hex: "#381819" },
  { name: "Negro", hex: "#1C1C1C" },
];
const ordenFibra = new Map(fibras.map((f, i) => [f.name, i]));
export const coloresOrdenados = (p: Producto) =>
  [...p.colors].sort((a, b) => (ordenFibra.get(a.name) ?? 99) - (ordenFibra.get(b.name) ?? 99));

/** Foto con la que se presenta una pieza: la del color con el que fue fotografiada, o la primera. */
export function portada(p: Producto) {
  const c = p.colors.find((x) => x.name.toLowerCase() === (p.defaultColor || "").toLowerCase());
  return c?.img ?? p.images[0].id;
}

export const etiquetaVariante = (v: Variante) => v.label ?? v.size;

export function textoPrecio(p: Producto) {
  return (p.variants.length > 1 && p.priceMax > p.price ? "Desde " : "") + precio(p.price);
}

/** Texto alternativo de una foto de producto: tipo, nombre, material y color. */
export function altPieza(p: Producto, color?: string | null) {
  const m = p.materials;
  const mat = /yar[eé]/i.test(m) ? "yaré" : /guadua/i.test(m) ? "guadua" : /yute/i.test(m) ? "yute" : /fique/i.test(m) ? "fique" : "";
  const plano = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const yaLoDice = (t: string) => mat !== "" && plano(t).includes(plano(mat));
  if (p.type === "objeto" || p.type === "accesorio") return p.name + (mat && !yaLoDice(p.name) ? ` en ${mat}` : "");
  const c = color ?? p.defaultColor;
  // Algunos nombres ya traen el tipo («Bahareque de mesa», «Lámpara de mesa en fique»): no se repite
  let base = p.name;
  if (!/^l[aá]mpara /i.test(base)) {
    const cola = p.typeLabel.replace(/^Lámpara /, "").toLowerCase();
    if (p.typeLabel.startsWith("Lámpara ") && base.toLowerCase().endsWith(` ${cola}`)) base = base.slice(0, -cola.length - 1);
    base = `${p.typeLabel} ${base}`;
  }
  const tejida = /tejid[ao]$/i.test(base) ? "" : p.type === "aplique" ? " tejido" : " tejida";
  return base + (mat && !yaLoDice(base) ? `${tejida} en ${mat}` : "") + (c ? `, color ${c.toLowerCase()}` : "");
}
