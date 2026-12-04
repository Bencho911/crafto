/*
  Movimiento del sitio. Todo se activa con atributos data-* en el HTML:

  data-lines            titulares que suben línea por línea (data-lines="load": al cargar)
  data-reveal           fotos (.foto) que se descubren de arriba abajo al entrar
  data-parallax="0.08"  desplazamiento suave de una foto dentro de su marco
  data-words            párrafo que se «enciende» palabra por palabra con el scroll
  data-sway             pieza colgada: se mece según la velocidad del scroll
  data-hscroll          fila horizontal fijada (solo escritorio)
  data-drift            tira de fotos que se desliza de lado al bajar (solo ratón)
  data-set-ground       sección que cambia el suelo de la página a «noche» o «dia»
  data-draw             cable que se dibuja con el scroll; data-bead marca cada paso
  data-follow           lista cuya foto sigue al cursor por el hueco libre de cada fila (solo puntero fino)
  data-hero             portada: la lámpara se enciende al cargar y con el cordón

  Con «reducir movimiento» activado no hay scroll suave, ni fijados, ni balanceo:
  quedan los cambios de color y opacidad.
*/
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

/* Las mismas curvas que los tokens de CSS */
CustomEase.create("out", "0.23, 1, 0.32, 1");
CustomEase.create("inOut", "0.77, 0, 0.175, 1");
CustomEase.create("drawer", "0.32, 0.72, 0, 1");

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

function scrollSuave() {
  if (reduce) return;
  lenis = new Lenis({ lerp: 0.1, anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

function cabecera() {
  const header = $(".header");
  if (!header) return;
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate(self) {
      const y = self.scroll();
      header.classList.toggle("is-solid", y > 24);
      const ocultar = y > 480 && self.direction === 1 && !document.body.classList.contains("menu-open") && !header.matches(":focus-within");
      header.classList.toggle("is-hidden", ocultar);
    },
  });
}

function menu() {
  const btn = $<HTMLButtonElement>(".menu-btn");
  const panel = $(".menu");
  if (!btn || !panel) return;
  const abrir = (open: boolean) => {
    panel.classList.toggle("is-open", open);
    panel.toggleAttribute("inert", !open);
    document.body.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Cerrar" : "Menú";
    if (open) {
      lenis?.stop();
      $<HTMLAnchorElement>("a", panel)?.focus({ preventScroll: true });
    } else {
      lenis?.start();
    }
  };
  btn.addEventListener("click", () => abrir(!panel.classList.contains("is-open")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("is-open")) {
      abrir(false);
      btn.focus();
    }
  });
  window.matchMedia("(min-width: 1080px)").addEventListener("change", (e) => e.matches && abrir(false));
}

/* El suelo de la página lo pone la última sección cuyo borde superior ya cruzó el centro de la pantalla.
   Se calcula por posición y no por orden de eventos, para que también acierte al saltar de golpe (tecla Fin, anclas, barra) */
function suelo() {
  const inicial = document.body.dataset.ground;
  const marcas = $$("[data-set-ground]").map((sec) => ({ sec, st: null as ScrollTrigger | null }));
  if (!marcas.length) return;
  const poner = () => {
    let g = inicial;
    for (const m of marcas) if (m.st && m.st.progress > 0) g = m.sec.dataset.setGround;
    if (g && document.body.dataset.ground !== g) document.body.dataset.ground = g;
  };
  marcas.forEach((m) => {
    m.st = ScrollTrigger.create({ trigger: m.sec, start: "top 55%", end: "bottom 55%", onEnter: poner, onLeave: poner, onEnterBack: poner, onLeaveBack: poner });
  });
  ScrollTrigger.addEventListener("refresh", poner);
}

function lineas() {
  $$("[data-lines]").forEach((el) => {
    if (reduce) {
      el.classList.add("is-ready");
      return;
    }
    const alCargar = el.dataset.lines === "load";
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "line",
      autoSplit: true,
      onSplit(self) {
        el.classList.add("is-ready");
        if (el.dataset.done) return;
        return gsap.from(self.lines, {
          yPercent: 110,
          duration: 1.05,
          ease: "out",
          stagger: 0.08,
          delay: Number(el.dataset.delay || 0),
          scrollTrigger: alCargar ? undefined : { trigger: el, start: "top 88%", once: true },
          onComplete: () => (el.dataset.done = "1"),
        });
      },
    });
  });
}

function fotos() {
  $$(".foto[data-reveal]").forEach((el) => {
    const img = $("img", el);
    if (reduce) {
      el.style.clipPath = "none";
      return;
    }
    /*
      Una foto tapada del todo no cuenta como visible para la carga diferida del navegador,
      así que nunca llegaría a pedirse: se pide desde aquí cuando se acerca a la pantalla.
    */
    const diferida = img as HTMLImageElement | null;
    if (diferida && diferida.loading === "lazy" && !diferida.complete) {
      ScrollTrigger.create({ trigger: el, start: "top bottom+=1600", once: true, onEnter: () => (diferida.loading = "eager") });
    }
    /* Se descubre cuando entra en pantalla y la foto ya cargó: nunca se revela una caja vacía */
    const tl = gsap.timeline({ paused: true });
    tl.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.15, ease: "inOut" });
    if (img) tl.from(img, { scale: 1.16, duration: 1.7, ease: "out" }, 0);
    ScrollTrigger.create({
      trigger: el,
      start: "top 86%",
      once: true,
      onEnter() {
        const im = img as HTMLImageElement | null;
        if (!im || im.complete) tl.play();
        else {
          const ir = () => tl.play();
          im.addEventListener("load", ir, { once: true });
          im.addEventListener("error", ir, { once: true });
        }
      },
    });
  });

  if (reduce) return;
  $$("[data-parallax]").forEach((el) => {
    const v = Number(el.dataset.parallax || 0.08) * 100;
    gsap.fromTo(
      el,
      { yPercent: -v },
      { yPercent: v, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } },
    );
  });
}

function palabras() {
  if (reduce) return;
  $$("[data-words]").forEach((el) => {
    const split = SplitText.create(el, { type: "words" });
    gsap.fromTo(
      split.words,
      { opacity: 0.16 },
      { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 48%", scrub: true } },
    );
  });
}

/* Fila horizontal: en escritorio la sección se fija y el scroll vertical la recorre */
function filaHorizontal() {
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
    $$("[data-hscroll]").forEach((sec) => {
      const track = $("[data-hscroll-track]", sec);
      if (!track) return;
      const dist = () => Math.max(0, track.scrollWidth - sec.clientWidth);
      gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: sec,
          start: "top top",
          end: () => "+=" + dist() * 0.8,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          refreshPriority: 1,
          anticipatePin: 1,
        },
      });
    });
  });
}

/*
  Tiras de fotos. Con el dedo se deslizan solas (scroll nativo). Con ratón no hay cómo
  arrastrarlas, así que se mueven de lado mientras la página baja.
*/
function tiras() {
  const mm = gsap.matchMedia();
  mm.add("(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
    const cajas = $$("[data-drift]");
    cajas.forEach((caja) => {
      const pista = caja.firstElementChild as HTMLElement | null;
      if (!pista) return;
      const dist = () => Math.max(0, pista.scrollWidth - caja.clientWidth);
      caja.scrollLeft = 0;
      caja.classList.add("is-drift");
      gsap.to(pista, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: { trigger: caja, start: "top 92%", end: "bottom 12%", scrub: 0.6, invalidateOnRefresh: true },
      });
    });
    return () => cajas.forEach((caja) => caja.classList.remove("is-drift"));
  });
}

/*
  Péndulos. Cada pieza colgada es un resorte amortiguado: el scroll la empuja y al parar
  vuelve sola al centro. Solo cambia la rotación, y solo en las piezas que están en pantalla.
*/
type Pendulo = { el: HTMLElement; a: number; v: number; k: number; c: number; gain: number; on: boolean; set: (v: number) => void };
const pendulos: Pendulo[] = [];
export function empujar(el: Element, impulso: number) {
  const p = pendulos.find((x) => x.el === el);
  if (p) p.v += impulso;
}

function balanceo() {
  if (reduce) return;
  const els = $$("[data-sway]");
  if (!els.length) return;
  els.forEach((el, i) => {
    pendulos.push({
      el, a: 0, v: 0,
      k: 26 + ((i * 7) % 9),
      c: 2.1 + ((i * 3) % 5) * 0.16,
      gain: Number(el.dataset.sway || 1),
      on: false,
      set: gsap.quickSetter(el, "rotation", "deg") as (v: number) => void,
    });
  });
  const io = new IntersectionObserver(
    (entradas) => entradas.forEach((e) => {
      const p = pendulos.find((x) => x.el === e.target);
      if (p) p.on = e.isIntersecting;
    }),
    { rootMargin: "15% 15%" },
  );
  els.forEach((el) => io.observe(el));

  let lastY = window.scrollY;
  let lastT = performance.now();
  const MAX = 4;
  gsap.ticker.add(() => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (dt <= 0) return;
    const y = window.scrollY;
    const vel = gsap.utils.clamp(-3200, 3200, (y - lastY) / dt);
    lastY = y;
    for (const p of pendulos) {
      if (!p.on && Math.abs(p.a) < 0.02 && Math.abs(p.v) < 0.02) continue;
      const acc = -p.k * p.a - p.c * p.v - vel * 0.05 * p.gain;
      p.v += acc * dt;
      p.a += p.v * dt;
      if (p.a > MAX) { p.a = MAX; p.v = 0; }
      if (p.a < -MAX) { p.a = -MAX; p.v = 0; }
      p.set(p.a);
    }
  });

  /* Al pasar el cursor, un toque: la lámpara se mueve como si la rozaras */
  if (fine) {
    $$("[data-sway-hover]").forEach((card) => {
      const target = $("[data-sway]", card);
      if (!target) return;
      card.addEventListener("pointerenter", (e) => {
        const r = card.getBoundingClientRect();
        const lado = e.clientX < r.left + r.width / 2 ? 1 : -1;
        empujar(target, lado * -14);
      });
    });
  }
}

function cableDibujado() {
  $$("[data-draw]").forEach((box) => {
    const linea = $(".draw__line", box);
    const cuentas = $$("[data-bead]", box);
    if (reduce) {
      cuentas.forEach((c) => c.classList.add("is-on"));
      return;
    }
    if (linea) {
      gsap.fromTo(linea, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: box, start: "top 62%", end: "bottom 62%", scrub: true } });
    }
    cuentas.forEach((c) => {
      ScrollTrigger.create({ trigger: c, start: "top 62%", onEnter: () => c.classList.add("is-on"), onLeaveBack: () => c.classList.remove("is-on") });
    });
  });
}

function fotoQueSigue() {
  if (!fine || reduce) return;
  const AIRE = 16;
  const MINIMO = 150;
  $$("[data-follow]").forEach((lista) => {
    const marco = $(".follow", lista);
    if (!marco) return;
    const imgs = $$("img", marco);
    const filas = $$("[data-follow-row]", lista);
    const tope = parseFloat(getComputedStyle(marco).width) || 320;
    const x = gsap.quickTo(marco, "x", { duration: 0.5, ease: "power3" });
    const y = gsap.quickTo(marco, "y", { duration: 0.5, ease: "power3" });
    gsap.set(marco, { xPercent: -50, yPercent: -50 });

    // La foto viaja por el hueco que queda antes de la última columna de cada fila: así nunca tapa el texto
    let carriles: { min: number; max: number }[] = [];
    let ancho = 0;
    let fila = 0;
    let visible = false;

    const caja = (el: Element) => {
      const r = document.createRange();
      r.selectNodeContents(el);
      return r.getBoundingClientRect();
    };
    const ocultar = () => {
      visible = false;
      marco.classList.remove("is-on");
    };
    const medir = () => {
      const base = lista.getBoundingClientRect();
      carriles = filas.map((f) => {
        const ultima = f.lastElementChild;
        const previa = ultima?.previousElementSibling;
        if (!ultima || !previa) return { min: 0, max: 0 };
        return { min: caja(previa).right - base.left + AIRE, max: caja(ultima).left - base.left - AIRE };
      });
      ancho = Math.min(tope, ...carriles.map((c) => c.max - c.min));
      if (ancho >= MINIMO) gsap.set(marco, { width: ancho });
      else ocultar();
    };
    const destino = (e: PointerEvent) => {
      const base = lista.getBoundingClientRect();
      const c = carriles[fila];
      return { x: gsap.utils.clamp(c.min + ancho / 2, c.max - ancho / 2, e.clientX - base.left), y: e.clientY - base.top };
    };

    lista.addEventListener("pointermove", (e) => {
      if (!visible) return;
      const d = destino(e);
      x(d.x);
      y(d.y);
    });
    filas.forEach((f, i) => {
      f.addEventListener("pointerenter", (e) => {
        if (ancho < MINIMO) return;
        fila = i;
        imgs.forEach((im, j) => im.classList.toggle("is-on", i === j));
        const d = destino(e);
        // Al aparecer se coloca de una vez; mientras está visible, se desliza
        if (visible) {
          x(d.x);
          y(d.y);
        } else {
          x(d.x, d.x);
          y(d.y, d.y);
        }
        visible = true;
        marco.classList.add("is-on");
      });
    });
    lista.addEventListener("pointerleave", ocultar);

    medir();
    document.fonts?.ready.then(medir);
    ScrollTrigger.addEventListener("refresh", medir);
  });
}

function portada() {
  const hero = $("[data-hero]");
  if (!hero) return;
  const sombra = $(".hero__dark", hero);
  const halo = $(".hero__glow", hero);
  const cordon = $<HTMLButtonElement>(".cord", hero);
  const hilo = $(".cord__line", hero);
  const texto = $(".cord__text", hero);
  const apagada = 0.9;

  const encender = (parpadeo: boolean) => {
    hero.classList.add("is-on");
    cordon?.setAttribute("aria-pressed", "true");
    if (texto) texto.textContent = "Apagar";
    const tl = gsap.timeline({ defaults: { overwrite: "auto" } });
    if (parpadeo && !reduce) {
      tl.to(sombra, { opacity: 0.4, duration: 0.05, ease: "none" })
        .to(sombra, { opacity: 0.86, duration: 0.09, ease: "none" })
        .to(sombra, { opacity: 0.25, duration: 0.05, ease: "none" })
        .to(sombra, { opacity: 0.62, duration: 0.11, ease: "none" });
    }
    tl.to(sombra, { opacity: 0, duration: 0.8, ease: "out" }).to(halo, { opacity: 1, duration: 1.1, ease: "out" }, "<");
  };
  const apagar = () => {
    hero.classList.remove("is-on");
    cordon?.setAttribute("aria-pressed", "false");
    if (texto) texto.textContent = "Encender";
    gsap.to(sombra, { opacity: apagada, duration: 0.22, ease: "out", overwrite: "auto" });
    gsap.to(halo, { opacity: 0, duration: 0.22, ease: "out", overwrite: "auto" });
  };

  cordon?.addEventListener("click", () => {
    if (!reduce && hilo) {
      gsap.timeline()
        .to(hilo, { scaleY: 1.22, duration: 0.12, ease: "out" })
        .to(hilo, { scaleY: 1, duration: 0.7, ease: "elastic.out(1, 0.35)" });
      const disco = $("[data-sway]", hero);
      if (disco) empujar(disco, 9);
    }
    hero.classList.contains("is-on") ? apagar() : encender(true);
  });

  gsap.delayedCall(reduce ? 0 : 0.85, () => encender(true));
  if (!reduce) {
    gsap.from($$("[data-hero-fade]", hero), { opacity: 0, y: 14, duration: 0.9, ease: "out", stagger: 0.08, delay: 0.7 });
    const lampara = $(".hero__lamp", hero);
    if (lampara) gsap.to(lampara, { yPercent: 12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  }
}

function pie() {
  /* El botón fijo de WhatsApp se retira al llegar al pie, que ya trae los datos de contacto */
  const pieEl = $(".footer");
  const flotante = $(".wa-float");
  if (pieEl && flotante) {
    const motivos = new Set<string>();
    const retirar = (motivo: string, si: boolean) => {
      if (si) motivos.add(motivo);
      else motivos.delete(motivo);
      flotante.classList.toggle("is-away", motivos.size > 0);
    };
    ScrollTrigger.create({
      trigger: pieEl,
      start: "top bottom-=140",
      onEnter: () => retirar("pie", true),
      onLeaveBack: () => retirar("pie", false),
    });
    /* También se retira mientras el formulario de cotización está en pantalla: ahí el envío ya es por WhatsApp */
    document.querySelectorAll("form[data-cotizar]").forEach((form, i) => {
      ScrollTrigger.create({ trigger: form, start: "top 80%", end: "bottom 20%", onToggle: (self) => retirar("form" + i, self.isActive) });
    });
  }
  const marca = $(".footer__mark");
  if (!marca || reduce) return;
  gsap.from($$("span", marca), { yPercent: 105, duration: 1.1, ease: "out", stagger: 0.06, scrollTrigger: { trigger: marca, start: "top 96%", once: true } });
}

function iniciar() {
  (window as any).__crafto = true;
  scrollSuave();
  cabecera();
  menu();
  filaHorizontal();
  tiras();
  suelo();
  fotos();
  palabras();
  cableDibujado();
  balanceo();
  fotoQueSigue();
  portada();
  pie();
  /* Las líneas se parten cuando la tipografía ya cargó, para no medir con la letra de reserva */
  const listo = () => {
    lineas();
    ScrollTrigger.refresh();
  };
  if (document.fonts?.status === "loaded") listo();
  else Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(listo);
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

iniciar();
