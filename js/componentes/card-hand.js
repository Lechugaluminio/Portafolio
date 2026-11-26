/* ==========================================================================
   COMPONENTE · Card Hand Gallery (abanico de cartas)
   Adaptado de "Card Hand Gallery" de 21st.dev (comunidad)
   https://21st.dev/community/components
   El original es React + Motion + Tailwind. Esta versión sin framework
   conserva su lógica: las cartas se abren en arco simétrico, la activa sube
   al centro, las vecinas se apartan al pasar el mouse y en escritorio se
   puede "lanzar" una carta hacia arriba para elegirla.
   Cambios para este portafolio: al elegir una foto, a un lado aparece su
   referencia (número, título y crédito) y al otro sus croquis; esquinas
   casi rectas y colores del sitio; los resortes de Motion se reemplazan por
   transiciones CSS con un leve rebote. Respeta prefers-reduced-motion.

   Uso en el HTML:
   <div class="mano" data-mano data-base="ruta/a/las/imagenes/">
     <ul class="mano-datos">
       <li data-titulo="..." data-credito="..." data-croquis="a.png,b.png">
         <img src="ruta/foto.jpg" alt="...">
       </li> ...
     </ul>
   </div>
   ========================================================================== */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HAND_SCALE = 0.72;
  const SELECT_VELOCITY = -600; // px/s
  const dos = (n) => String(n).padStart(2, "0");

  function fanTransform(index, count, spacing) {
    const offset = index - (count - 1) / 2;
    const step = count > 1 ? Math.min(9, 46 / (count - 1)) : 0;
    const rotate = offset * step;
    return { rotate, x: offset * spacing, y: Math.abs(rotate) * 1.9 };
  }

  function crear(raiz) {
    const base = raiz.dataset.base || "";
    const cartas = [...raiz.querySelectorAll(".mano-datos > li")].map((li, i) => ({
      i,
      titulo: li.dataset.titulo || "",
      credito: li.dataset.credito || "",
      croquis: (li.dataset.croquis || "").split(",").map((s) => s.trim()).filter(Boolean),
      src: li.querySelector("img").getAttribute("src"),
      alt: li.querySelector("img").getAttribute("alt") || li.dataset.titulo || ""
    }));
    if (!cartas.length) return;
    const total = cartas.length;
    let activa = 0, hover = -1;
    const puedeArrastrar = !matchMedia("(pointer: coarse)").matches;

    raiz.classList.add("mano--lista");
    raiz.innerHTML = `
      <div class="mano-texto" aria-live="polite"></div>
      <div class="mano-abanico"></div>
      <div class="mano-croquis" aria-live="polite"></div>`;
    const texto = raiz.querySelector(".mano-texto");
    const abanico = raiz.querySelector(".mano-abanico");
    const panel = raiz.querySelector(".mano-croquis");

    const nodos = cartas.map((c) => {
      const slot = document.createElement("div");
      slot.className = "mano-slot";
      slot.innerHTML = `<div class="mano-lift"><button type="button" class="mano-carta" aria-label="${c.titulo}${c.credito ? " — " + c.credito : ""}"><img src="${c.src}" alt="" draggable="false" loading="lazy"></button></div>`;
      abanico.appendChild(slot);
      const lift = slot.firstElementChild, btn = lift.firstElementChild;

      slot.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch" && c.i !== activa) { hover = c.i; dibujar(); } });
      slot.addEventListener("pointerleave", () => { if (hover === c.i) { hover = -1; dibujar(); } });
      btn.addEventListener("focus", () => { if (c.i !== activa) { hover = c.i; dibujar(); } });
      btn.addEventListener("blur", () => { if (hover === c.i) { hover = -1; dibujar(); } });

      // arrastre vertical (solo mouse / lápiz): lanzar hacia arriba elige la carta
      let arrastre = null, movio = false;
      btn.addEventListener("pointerdown", (e) => {
        movio = false;
        if (!puedeArrastrar || c.i === activa || e.button !== 0) return;
        arrastre = { y0: e.clientY, t0: performance.now(), dy: 0, vy: 0, ty: performance.now(), yy: e.clientY };
        btn.setPointerCapture(e.pointerId);
        lift.classList.add("arrastrando");
      });
      btn.addEventListener("pointermove", (e) => {
        if (!arrastre) return;
        const ahora = performance.now();
        let dy = e.clientY - arrastre.y0;
        if (Math.abs(dy) > 4) movio = true;
        const tope = -medidas.h * 1.65;
        if (dy > 0) dy *= 0.12; else if (dy < tope) dy = tope + (dy - tope) * 0.12;
        arrastre.vy = (e.clientY - arrastre.yy) / Math.max(1, ahora - arrastre.ty) * 1000;
        arrastre.yy = e.clientY; arrastre.ty = ahora; arrastre.dy = dy;
        lift.style.translate = `0 ${dy / HAND_SCALE}px`;
      });
      const soltar = () => {
        if (!arrastre) return;
        const { dy, vy } = arrastre;
        arrastre = null;
        lift.classList.remove("arrastrando");
        lift.style.translate = "";
        if (dy < -medidas.h * 0.5 || vy < SELECT_VELOCITY) elegir(c.i);
      };
      btn.addEventListener("pointerup", soltar);
      btn.addEventListener("pointercancel", soltar);
      btn.addEventListener("click", () => { if (movio) { movio = false; return; } elegir(c.i); });
      return { slot, lift, btn };
    });

    let medidas = { w: 200, h: 280 };
    function elegir(i) {
      if (i === activa) return;
      if (hover === i) hover = -1;
      activa = i;
      dibujar();
      escribir();
    }

    function escribir() {
      const c = cartas[activa];
      texto.innerHTML = `<div class="mano-entra">
          <p class="mano-idx">${dos(activa + 1)} / ${dos(total)}</p>
          <h4 class="mano-titulo">${c.titulo}</h4>
          ${c.credito ? `<p class="mano-cred">${c.credito}</p>` : ""}
        </div>`;
      panel.innerHTML = `<div class="mano-entra">${c.croquis.map((f) => `<img src="${base}${f}" alt="Croquis: ${c.titulo}">`).join("")}</div>`;
    }

    function dibujar() {
      const fanW = abanico.clientWidth || 600;
      const w = Math.min(Number(raiz.dataset.ancho || 210), fanW * (fanW < 560 ? 0.4 : 0.55));
      const h = w * 1.4;
      medidas = { w, h };
      const baseBottom = h * 0.09, hoverLift = h * 0.34, activeLift = h * 0.62;
      abanico.style.minHeight = `${h * 1.78}px`;
      const mano = cartas.filter((c) => c.i !== activa).map((c) => c.i);
      const hIdx = hover === -1 ? -1 : mano.indexOf(hover);
      const maxOff = (mano.length - 1) / 2;
      const halfAvail = fanW / 2 - w * 0.45;
      const spacing = maxOff > 0 ? Math.min(w * (mano.length > 5 ? 0.43 : 0.52), Math.max(w * 0.23, halfAvail / maxOff)) : 0;

      cartas.forEach((c, i) => {
        const n = nodos[i];
        n.slot.style.width = `${w}px`;
        n.slot.style.marginLeft = `${-w / 2}px`;
        n.slot.style.bottom = `${baseBottom}px`;
        let slot, lift = { r: 0, s: 1, x: 0, y: 0 }, z;
        if (i === activa) {
          slot = { r: 0, s: 1, x: 0, y: -activeLift }; z = 100;
          n.btn.setAttribute("aria-pressed", "true");
        } else {
          const k = mano.indexOf(i);
          const f = fanTransform(k, mano.length, spacing);
          const esHover = i === hover;
          const empuje = hIdx !== -1 && !esHover ? (Math.sign(k - hIdx) * w * 0.14) / Math.max(1, Math.abs(k - hIdx)) : 0;
          const dx = empuje, dy = esHover ? -hoverLift - f.y : 0;
          const rad = (-f.rotate * Math.PI) / 180;
          slot = { r: f.rotate, s: HAND_SCALE, x: f.x, y: f.y };
          lift = {
            r: esHover ? -f.rotate * 0.45 : 0, s: esHover ? 1.08 : 1,
            x: (dx * Math.cos(rad) - dy * Math.sin(rad)) / HAND_SCALE,
            y: (dx * Math.sin(rad) + dy * Math.cos(rad)) / HAND_SCALE
          };
          z = esHover ? 60 : 10 + k;
          n.btn.setAttribute("aria-pressed", "false");
        }
        n.slot.style.transform = `translate(${slot.x}px, ${slot.y}px) rotate(${slot.r}deg) scale(${slot.s})`;
        n.lift.style.transform = `translate(${lift.x}px, ${lift.y}px) rotate(${lift.r}deg) scale(${lift.s})`;
        n.slot.style.zIndex = z;
        n.btn.classList.toggle("activa", i === activa);
      });
    }

    new ResizeObserver(() => dibujar()).observe(abanico);
    if (reduce) raiz.classList.add("mano--quieta");
    dibujar();
    escribir();
  }

  window.CardHand = { init(r = document) { r.querySelectorAll("[data-mano]").forEach(crear); } };
  window.CardHand.init();
})();
