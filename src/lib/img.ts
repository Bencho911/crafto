import media from "../data/media.json";

/*
  Las fotos todavía viven en el servidor de imágenes del sitio actual (Wix).
  Antes de publicar hay que traer los originales al proyecto y cambiar BASE:
  si la cuenta de Wix se cierra, estas direcciones dejan de responder.
*/
const BASE = "https://static.wixstatic.com/media/";

export type Foto = { id: string; w: number; h: number };
const lib = media as Record<string, Foto>;

/** Foto de las páginas del sitio actual, por su clave corta de 8 caracteres. */
export function m(key: string): Foto {
  const it = lib[key];
  if (!it) throw new Error(`Foto no encontrada en media.json: ${key}`);
  return it;
}

/** Recorte centrado a un tamaño exacto. */
export const fill = (id: string, w: number, h: number, q = 85) =>
  `${BASE}${id}/v1/fill/w_${Math.round(w)},h_${Math.round(h)},al_c,q_${q},enc_auto/crafto.jpg`;

/** Imagen completa, sin recortar, dentro de una caja. */
export const fit = (id: string, w: number, h: number, q = 85) =>
  `${BASE}${id}/v1/fit/w_${Math.round(w)},h_${Math.round(h)},q_${q},enc_auto/crafto.jpg`;

const ANCHOS = [320, 480, 640, 800, 1024, 1280, 1600, 2000, 2400];

/** Anchos útiles para un recorte: nunca pide más píxeles de los que tiene el original. */
export function anchos(ratio: number, foto?: { w: number; h: number }, max = 2000) {
  const tope = foto && foto.w ? Math.min(max, foto.w, foto.h * ratio) : max;
  const lista = ANCHOS.filter((w) => w <= tope);
  return lista.length ? lista : [Math.round(tope)];
}

export function srcset(id: string, ratio: number, lista: number[]) {
  return lista.map((w) => `${fill(id, w, w / ratio)} ${w}w`).join(", ");
}
