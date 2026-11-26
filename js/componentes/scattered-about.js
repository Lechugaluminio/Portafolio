/* ==========================================================================
   COMPONENTE · Scattered About
   Adaptado de "Scattered About" de 21st.dev (comunidad)
   https://21st.dev/community/components
   El original es un componente React + Tailwind + Motion: seis fotos
   repartidas alrededor de un texto central, que aparecen con una escala
   suave y se desplazan a distinta velocidad al hacer scroll (parallax).
   Aquí se reescribe sin framework:
   - la posición de cada foto se define en el HTML con variables CSS
     (--l izquierda, --t arriba, --w ancho, en % del escenario; --r proporción)
   - data-vel = cuánto se desplaza esa foto (en px) durante el scroll
   - en teléfono las fotos pasan a una tira horizontal bajo el texto
   Cambios para este portafolio: esquinas rectas, colores y tipografías del
   sistema, y respeta prefers-reduced-motion.
   Licencia: revisar en la fuente antes de entregar.
   ========================================================================== */

(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const escritorio = window.matchMedia("(min-width: 1101px)");

  function activar(sec) {
    const fotos = [...sec.querySelectorAll(".scatter-foto")];

    // Aparición escalonada (0,08 s entre fotos, como el original)
    fotos.forEach((f, i) => (f.style.transitionDelay = `${0.08 * i}s`));
    if (reduce || !("IntersectionObserver" in window)) {
      fotos.forEach((f) => f.classList.add("visible"));
    } else {
      const obs = new IntersectionObserver((ents) => ents.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); }
      }), { threshold: 0.3 });
      fotos.forEach((f) => obs.observe(f));
    }

    // Parallax: progreso 0 cuando la sección entra por abajo, 1 cuando sale por arriba
    if (reduce) return;
    let pedido = false;
    function mover() {
      pedido = false;
      if (!escritorio.matches) { fotos.forEach((f) => (f.style.translate = "")); return; }
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      fotos.forEach((f) => {
        const v = Number(f.dataset.vel || 0);
        f.style.translate = `0 ${(v - 2 * v * p).toFixed(1)}px`;
      });
    }
    const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(mover); } };
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    mover();
  }

  window.ScatteredAbout = {
    init(raiz = document) { raiz.querySelectorAll("[data-scatter]").forEach(activar); }
  };
})();
