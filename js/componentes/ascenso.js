/* ==========================================================================
   COMPONENTE · Ascenso (fotos que suben con el scroll)
   Código propio. La escena se queda fija: primero se lee el título y, a
   medida que la persona baja, las fotos entran desde abajo, pasan por
   delante del título y salen por arriba, cada una a su ritmo.

   Marcado:
     <section class="ascenso" data-ascenso>
       <div class="ascenso-escena">
         <div class="ascenso-titulo">…</div>
         <figure class="ascenso-foto" style="--x:8;--w:24" data-inicio="0.05" data-vel="1"><img …></figure>
       </div>
     </section>
   --x: posición horizontal (% del ancho) · --w: ancho (% del ancho)
   data-inicio: en qué punto del recorrido (0–1) empieza a subir
   data-vel: velocidad relativa (1 = normal, más alto = más rápido)
   Con prefers-reduced-motion se ve como una grilla quieta.
   ========================================================================== */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function crear(sec) {
    if (reduce) { sec.classList.add("ascenso--quieto"); return; }
    const escena = sec.querySelector(".ascenso-escena");
    const titulo = sec.querySelector(".ascenso-titulo");
    const fotos = [...sec.querySelectorAll(".ascenso-foto")].map((f) => ({
      f, inicio: parseFloat(f.dataset.inicio || 0), vel: parseFloat(f.dataset.vel || 1)
    }));
    let pendiente = false;
    // en pantalla angosta cada foto cruza más rápido para que no se amontonen
    const angosta = matchMedia("(max-width: 600px)");
    let dur = 0.4;

    function pintar() {
      pendiente = false;
      dur = angosta.matches ? 0.2 : 0.4;
      const r = sec.getBoundingClientRect(), H = escena.clientHeight;
      const recorrido = r.height - H;
      const p = recorrido > 0 ? clamp(-r.top / recorrido, 0, 1) : 0;
      // el título aparece primero y se atenúa un poco cuando las fotos pasan
      titulo.style.opacity = (1 - 0.55 * clamp((p - 0.12) / 0.2, 0, 1) * clamp((0.95 - p) / 0.1, 0, 1)).toFixed(3);
      fotos.forEach(({ f, inicio, vel }) => {
        const h = f.offsetHeight;
        const t = (p - inicio) * vel / dur;           // 0 → entra por abajo · 1 → sale por arriba
        const y = H + 20 - t * (H + h + 40);
        f.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        f.style.visibility = t < -0.02 || t > 1.02 ? "hidden" : "visible";
      });
    }
    const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    sec.querySelectorAll("img").forEach((i) => i.addEventListener("load", pedir));
    pintar();
  }

  const iniciar = () => document.querySelectorAll("[data-ascenso]").forEach(crear);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", iniciar) : iniciar();
})();
