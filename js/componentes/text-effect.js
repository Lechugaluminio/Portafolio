/* ==========================================================================
   COMPONENTE · Text Effect
   Adaptado de "Text Effect" de Motion Primitives (ibelick)
   https://motion-primitives.com/docs/text-effect  (per="word", preset="blur")
   El original es React + Motion. Esta versión sin framework:
   - parte el texto en palabras; cada palabra pasa de opacity 0 + blur(12px)
     a nítida, con un desfase de 0,05 s entre palabras (como el original)
   - se activa con el scroll: cada elemento aparece cuando entra a la pantalla
   - en una lista (data-text-effect en el <ul>), los ítems aparecen uno por
     uno: si varios entran a la vez, esperan su turno
   - modo fijo: si la lista está dentro de [data-te-fijar], ese bloque se
     queda fijo en pantalla y el scroll revela los ítems uno por uno; la
     página no sigue bajando hasta que aparecen todos (y al subir se ocultan)
   Uso:
     <p data-text-effect>Texto</p>
     <ul data-text-effect> <li>Uno</li> <li>Dos</li> </ul>
     <div data-te-fijar> <h3>Título</h3> <ul data-text-effect>…</ul> </div>
     Dentro del bloque fijo, data-te-con="N" hace aparecer un elemento
     (p. ej. un ícono) junto con el ítem N de la lista. Con data-te-solo en
     su contenedor, solo queda a la vista el último que apareció.
   Respeta prefers-reduced-motion (el texto se muestra sin animar).
   ========================================================================== */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const DESFASE = 0.05;   // s entre palabras
  const DURACION = 0.5;   // s por palabra
  const PAUSA = 0.15;     // s entre un ítem y el siguiente

  function partir(el) {
    const palabras = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.textContent = "";
    palabras.forEach((p, i) => {
      const s = document.createElement("span");
      s.className = "te-palabra";
      s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--te-i", i);
      s.textContent = p;
      el.append(s, i < palabras.length - 1 ? " " : "");
    });
    el.classList.add("te-oculto");
    return palabras.length;
  }

  // ---- modo fijo: el bloque se queda en pantalla mientras el scroll revela ----
  const SCROLL_POR_ITEM = 0.4; // pantallas de scroll por ítem
  function fijar(bloque) {
    const items = [...bloque.querySelectorAll("[data-text-effect] > *")];
    if (!items.length) return;
    items.forEach(partir);
    const n = items.length;
    const compania = [...bloque.querySelectorAll("[data-te-con]")];
    const escena = document.createElement("div");
    escena.className = "te-fijo-escena";
    escena.append(...bloque.childNodes);
    bloque.append(escena);
    bloque.classList.add("te-fijo");

    let alto = 0, arriba = 0, pendiente = false;
    function medir() {
      alto = escena.offsetHeight;
      arriba = Math.max(72, (innerHeight - alto) / 2);       // centrado en la pantalla
      escena.style.top = arriba + "px";
      bloque.style.height = alto + n * SCROLL_POR_ITEM * innerHeight + "px";
      pintar();
    }
    function pintar() {
      pendiente = false;
      const r = bloque.getBoundingClientRect();
      const recorrido = r.height - alto;
      const p = recorrido > 0 ? Math.min(1, Math.max(0, (arriba - r.top) / recorrido)) : 1;
      // el ítem i aparece en (i + 0.5)/(n + 0.5): el último aparece antes de soltar el bloque
      items.forEach((el, i) => {
        const ver = p >= (i + 0.35) / (n + 0.5);
        el.classList.toggle("te-visible", ver);
        el.classList.toggle("te-oculto", !ver);
      });
      // elementos que acompañan a un ítem: data-te-con="3" aparece con el 3.º
      compania.forEach((el) => {
        const i = Number(el.dataset.teCon) - 1;
        el.classList.toggle("te-visible", !!items[i] && items[i].classList.contains("te-visible"));
      });
      // data-te-solo en el contenedor: solo se ve el último que apareció
      bloque.querySelectorAll("[data-te-solo]").forEach((cont) => {
        const vis = [...cont.querySelectorAll("[data-te-con].te-visible")];
        vis.slice(0, -1).forEach((el) => el.classList.remove("te-visible"));
      });
    }
    addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }, { passive: true });
    addEventListener("resize", medir);
    new ResizeObserver(medir).observe(escena);
    medir();
  }

  function iniciar() {
    document.querySelectorAll("[data-te-fijar]").forEach(fijar);
    const objetivos = [];
    document.querySelectorAll("[data-text-effect]").forEach((raiz) => {
      if (raiz.closest("[data-te-fijar]")) return;
      const items = raiz.matches("ul, ol") ? [...raiz.children] : [raiz];
      items.forEach((el) => objetivos.push({ el, n: partir(el) }));
    });
    if (!objetivos.length) return;

    // cola: cada ítem espera a que el anterior termine de aparecer
    let libre = 0;
    const mostrar = (o) => {
      const ahora = performance.now() / 1000;
      const inicio = Math.max(ahora, libre);
      libre = inicio + (o.n - 1) * DESFASE + DURACION * 0.6 + PAUSA;
      setTimeout(() => o.el.classList.replace("te-oculto", "te-visible"), (inicio - ahora) * 1000);
    };

    const obs = new IntersectionObserver((entradas) => {
      entradas
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        .forEach((e) => {
          obs.unobserve(e.target);
          mostrar(objetivos.find((o) => o.el === e.target));
        });
    }, { rootMargin: "0px 0px -18% 0px" });
    objetivos.forEach((o) => obs.observe(o.el));
  }

  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", iniciar) : iniciar();
})();
