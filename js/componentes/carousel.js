/* ==========================================================================
   COMPONENTE · Carousel
   Adaptado de "Carousel" de Motion Primitives (ibelick)
   https://motion-primitives.com/docs/carousel  (variante "Custom sizes")
   El original es React + Motion: Carousel / CarouselContent / CarouselItem /
   CarouselNavigation. Esta versión sin framework mantiene esa estructura:
   - la pista avanza de a un ítem; cada ítem ocupa 1/3 (basis-1/3)
   - control bajo las imágenes: flechas + slider para recorrerlo (las flechas
     se desactivan en los extremos)
   - se puede arrastrar con el mouse o deslizar con el dedo
   - teclado: flechas izquierda/derecha cuando el carrusel tiene el foco
   Cambios: celdas cuadradas con bordes finos del sitio, contador de posición
   y respeta prefers-reduced-motion.
   La cantidad visible se controla en CSS con --vis (3 en escritorio, 2 en teléfono).
   ========================================================================== */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dos = (n) => String(n).padStart(2, "0");

  function crear(raiz) {
    const ventana = raiz.querySelector(".carrusel-ventana");
    const pista = raiz.querySelector(".carrusel-pista");
    const items = [...pista.children];
    const prev = raiz.querySelector(".carrusel-prev");
    const next = raiz.querySelector(".carrusel-next");
    const cont = raiz.querySelector(".carrusel-contador");
    const slider = raiz.querySelector(".carrusel-slider");
    let i = 0, ancho = 0, vis = 3;

    function medir() {
      vis = parseFloat(getComputedStyle(raiz).getPropertyValue("--vis")) || 3;
      ancho = ventana.clientWidth / vis;
    }
    const maxI = () => Math.max(0, items.length - Math.round(vis));
    function ir(n, animar = true) {
      i = Math.max(0, Math.min(maxI(), n));
      pista.style.transition = animar && !reduce ? "" : "none";
      pista.style.transform = `translate3d(${-i * ancho}px,0,0)`;
      if (slider) {
        slider.max = maxI();
        slider.value = i;
        slider.style.setProperty("--pct", maxI() ? (i / maxI() * 100).toFixed(2) + "%" : "0%");
      }
      prev.disabled = i === 0;
      next.disabled = i >= maxI();
      if (cont) cont.textContent = `${dos(i + 1)}–${dos(Math.min(items.length, i + Math.round(vis)))} / ${dos(items.length)}`;
      items.forEach((it, k) => it.setAttribute("aria-hidden", k < i || k >= i + Math.round(vis) ? "true" : "false"));
    }
    prev.addEventListener("click", () => ir(i - 1));
    if (slider) slider.addEventListener("input", () => ir(Number(slider.value)));
    next.addEventListener("click", () => ir(i + 1));
    raiz.addEventListener("keydown", (e) => {
      if (e.target === slider) return; // el slider ya responde a las flechas
      if (e.key === "ArrowLeft") { e.preventDefault(); ir(i - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); ir(i + 1); }
    });

    // arrastre (mouse, lápiz o dedo)
    let x0 = null, dx = 0, t0 = 0;
    ventana.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      x0 = e.clientX; dx = 0; t0 = performance.now();
      ventana.setPointerCapture(e.pointerId);
      pista.style.transition = "none";
      raiz.classList.add("arrastrando");
    });
    ventana.addEventListener("pointermove", (e) => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      let extra = dx;
      if ((i === 0 && dx > 0) || (i >= maxI() && dx < 0)) extra = dx * 0.25; // resistencia en los extremos
      pista.style.transform = `translate3d(${-i * ancho + extra}px,0,0)`;
    });
    const soltar = () => {
      if (x0 === null) return;
      const v = dx / Math.max(1, performance.now() - t0); // px/ms
      x0 = null;
      raiz.classList.remove("arrastrando");
      let pasos = Math.round(-dx / ancho);
      if (pasos === 0 && Math.abs(v) > 0.5) pasos = v < 0 ? 1 : -1;
      ir(i + pasos);
    };
    ventana.addEventListener("pointerup", soltar);
    ventana.addEventListener("pointercancel", soltar);
    ventana.addEventListener("dragstart", (e) => e.preventDefault());

    new ResizeObserver(() => { medir(); ir(i, false); }).observe(ventana);
    medir(); ir(0, false);
  }

  document.querySelectorAll("[data-carrusel]").forEach(crear);
})();
