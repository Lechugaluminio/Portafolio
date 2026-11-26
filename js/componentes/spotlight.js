/* ==========================================================================
   COMPONENTE · Spotlight
   Adaptado de "Card Spotlight" de Aceternity UI
   https://ui.aceternity.com/components/card-spotlight
   El original es un componente React + Tailwind + Motion. Aquí se reduce a
   lo esencial: un halo de luz que sigue al cursor dentro de cada elemento
   con la clase .spotlight. El JavaScript solo guarda la posición del cursor
   en dos variables CSS (--mx, --my); el halo se dibuja en css/style.css
   (sección "Componente: Spotlight") con el color latón del sistema.
   Licencia: revisar en la fuente antes de entregar.
   ========================================================================== */

(function () {
  function activar(el) {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  }
  window.Spotlight = {
    init(raiz = document) { raiz.querySelectorAll(".spotlight").forEach(activar); }
  };
})();
