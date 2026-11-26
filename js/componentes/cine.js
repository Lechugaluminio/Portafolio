/* ==========================================================================
   COMPONENTE · Cine (inicio de proyecto controlado por scroll)
   Coreografía adaptada del prompt "FORMA T1" de Sitereel
   (https://sitereel.ai/template/forma-t1): escenas fijas que avanzan con el scroll, barridos horizontal y
   vertical que dejan la imagen quieta mientras se revela, textos que entran y
   salen con desenfoque, insignias con anillo que se dibuja, marcador de
   capítulo y una "inmersión" final hacia la página.
   Diferencias con el prompt: usa fotografías (no video), la tipografía y los
   colores del portafolio, y no usa WebCodecs ni workers.
   - Un solo bucle requestAnimationFrame; el scroll es nativo (no se secuestra).
   - Solo en pantallas de 961 px o más y sin "reducir movimiento";
     en otro caso se ve la portada estática de siempre.
   ========================================================================== */
(function () {
  const sec = document.querySelector("[data-cine]");
  if (!sec) return;
  const raiz = document.documentElement;
  const mqAncho = matchMedia("(min-width: 961px)");
  const mqMov = matchMedia("(prefers-reduced-motion: reduce)");

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const range = (p, a, b) => clamp((p - a) / (b - a));
  const smooth = (x) => x * x * (3 - 2 * x);
  const $ = (s) => sec.querySelector(s);
  const $$ = (s) => [...sec.querySelectorAll(s)];

  const capa1 = $('[data-capa="1"] img');
  const capa2 = $('[data-capa="2"]'), capa2i = $('[data-capa="2"] .cine-int'), img2 = $('[data-capa="2"] img');
  const capa3 = $('[data-capa="3"]'), capa3i = $('[data-capa="3"] .cine-int'), img3 = $('[data-capa="3"] img');
  const t1 = $$('[data-texto="1"]'), t2 = $$('[data-texto="2"]');
  const ins1 = $('[data-texto="1"].cine-insignia'), ins2 = $('[data-texto="2"].cine-insignia');
  const anillo1 = ins1 && ins1.querySelector("circle"), anillo2 = ins2 && ins2.querySelector("circle");
  const cap = $(".cine-capitulo"), capN = $(".cine-capitulo .n");
  const cue = $(".cine-cue"), plato = $(".cine-plato");

  let activo = false, rafId = 0, ultimoCap = "";

  function estilo(el, o, y, blur, extraY = 0) {
    el.style.opacity = o.toFixed(3);
    el.style.transform = `translate3d(0, ${(y + extraY).toFixed(1)}px, 0)`;
    el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
    el.style.pointerEvents = o > 0.5 ? "" : "none";
    el.setAttribute("aria-hidden", o < 0.05 ? "true" : "false");
  }

  function cuadro() {
    rafId = requestAnimationFrame(cuadro);
    const span = Math.max(1, sec.offsetHeight - innerHeight);
    const p = clamp((scrollY - sec.offsetTop) / span);

    const wx = range(p, .30, .40), wy = range(p, .60, .70);
    const exit1 = range(p, .18, .26), enter2 = range(p, .40, .46), exit2 = range(p, .54, .60);

    // Escena 1: la foto se acerca lentamente
    capa1.style.transform = `scale(${(1.14 - .12 * range(p, 0, .4)).toFixed(4)})`;

    // Barrido horizontal: capa y contenido se mueven en sentido opuesto → la foto queda quieta
    capa2.style.transform = `translate3d(${((1 - wx) * 100).toFixed(3)}%,0,0)`;
    capa2i.style.transform = `translate3d(${((wx - 1) * 100).toFixed(3)}%,0,0)`;
    capa2.classList.toggle("con-filo", wx > 0 && wx < 1);
    img2.style.transform = `scale(${(1.12 - .1 * range(p, .3, .7)).toFixed(4)})`;

    // Barrido vertical + alejamiento (como el pullback del objeto completo)
    capa3.style.transform = `translate3d(0,${((1 - wy) * 100).toFixed(3)}%,0)`;
    capa3i.style.transform = `translate3d(0,${((wy - 1) * 100).toFixed(3)}%,0)`;
    capa3.classList.toggle("con-filo", wy > 0 && wy < 1);

    // Inmersión final: la foto crece y se desenfoca mientras aparece el papel
    const e = range(p, .72, 1), g = clamp((e - .3) / .7), b = clamp((e - .45) / .55);
    img3.style.transform = `translate3d(0,${(e * e * 18).toFixed(2)}vh,0) scale(${(1.22 - .22 * smooth(range(p, .6, .82)) + g * g * .9).toFixed(4)})`;
    img3.style.filter = b > .002 ? `blur(${(b * b * 28).toFixed(2)}px)` : "none";
    plato.style.opacity = smooth(range(p, .76, .86)).toFixed(3);

    // Textos
    t1.forEach((el) => estilo(el, 1 - exit1, -40 * exit1, 12 * exit1, el === ins1 ? -56 * range(p, 0, .3) : 0));
    t2.forEach((el) => estilo(el, enter2 * (1 - exit2), (1 - enter2) * 26 - exit2 * 40, (1 - enter2) * 6 + exit2 * 12, el === ins2 ? -56 * range(p, .3, .6) : 0));
    if (anillo2) anillo2.style.strokeDashoffset = (1 - smooth(range(p, .42, .48))).toFixed(4);

    // Marcador de capítulo y aviso de scroll
    if (cap && capN) {
      const n = p < .30 ? "01" : p < .60 ? "02" : "03";
      if (n !== ultimoCap) { capN.textContent = n; ultimoCap = n; }
      cap.style.opacity = (1 - range(p, .78, .84)).toFixed(3);
    }
    if (cue) {
      const c = 1 - range(p, .01, .06);
      cue.style.opacity = c.toFixed(3);
      cue.style.pointerEvents = c > .5 ? "" : "none";
      cue.tabIndex = c > .5 ? 0 : -1;
    }
  }

  function encender() {
    if (activo) return;
    activo = true;
    raiz.classList.add("cine-on");
    rafId = requestAnimationFrame(cuadro);
  }
  function apagar() {
    if (!activo) return;
    activo = false;
    cancelAnimationFrame(rafId);
    raiz.classList.remove("cine-on");
  }
  function evaluar() { (mqAncho.matches && !mqMov.matches) ? encender() : apagar(); }

  if (cue) cue.addEventListener("click", () => {
    scrollTo({ top: sec.offsetTop + sec.offsetHeight - innerHeight + 2, behavior: "smooth" });
  });
  mqAncho.addEventListener("change", evaluar);
  mqMov.addEventListener("change", evaluar);
  evaluar();
})();
