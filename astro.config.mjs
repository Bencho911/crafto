import { readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

/*
  Direcciones del sitio anterior (Wix) que deben seguir funcionando.
  Las fichas salen de src/data/redirects.json; las páginas se listan aquí.
*/
const fichas = JSON.parse(readFileSync(new URL("./src/data/redirects.json", import.meta.url), "utf8"));
const paginas = {
  "/nosotros": "/origen/",
  "/hecho-a-la-medida": "/a-la-medida/",
  "/arquitectos": "/profesionales/",
  "/hoteles": "/proyectos/",
  "/ediciones-especiales": "/proyectos/",
  "/café-quindio": "/proyectos/",
  "/galería": "/proyectos/",
  "/contacto-1": "/contacto/",
};
const redirects = {
  ...paginas,
  ...Object.fromEntries(Object.entries(fichas).map(([de, a]) => [de, a.endsWith("/") ? a : a + "/"])),
};

// Dominio canónico del sitio (ver estudio de marca, sección 8).
export default defineConfig({
  site: "https://www.crafto-design.com",
  integrations: [sitemap()],
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  redirects,
});
