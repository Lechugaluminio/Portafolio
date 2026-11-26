/* ==========================================================================
   COMPONENTE · Pasos (carrusel que se recorre con el scroll)
   Inspirado en la sección de consejos de Sleep Well Creatives
   (https://sleep-well-creatives.com/). Código propio, sin librerías.

   La escena se fija en pantalla y el scroll avanza de un paso al siguiente:
   las fotos entran desde la derecha y salen hacia la izquierda; a su lado,
   el rótulo, el título (con una línea que se llena mientras dura el paso) y
   el texto. Abajo, puntos de paginación que llevan a cada paso. Al fondo,
   chispas de taller. El título de la sección (.pasos-cab) queda fijo arriba
   mientras dura el carrusel.

   Marcado:
     <div class="pasos" data-pasos data-rotulo="Construcción">
       <h2 class="pasos-cab">Título de la sección</h2>
       <ol class="pasos-datos">
         <li>
           <img src="..." alt="...">
           <h3>Título del paso</h3>
           <p>Texto del paso.</p>
         </li>
       </ol>
     </div>
   Sin JS o con prefers-reduced-motion se ve como una lista normal.
   ========================================================================== */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dos = (n) => String(n).padStart(2, "0");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const SCROLL_POR_PASO = 0.9; // pantallas de scroll que dura cada paso

  function crear(raiz) {
    const lis = [...raiz.querySelectorAll(".pasos-datos > li")];
    if (!lis.length || reduce) return;
    const n = lis.length;
    const rotulo = raiz.dataset.rotulo || "Pasos";
    raiz.classList.add("pasos--activo");
    raiz.style.height = `calc(${(n * SCROLL_POR_PASO + 1).toFixed(2)} * 100svh)`;

    const escena = document.createElement("div");
    escena.className = "pasos-escena";
    const cab = raiz.querySelector(".pasos-cab");
    escena.innerHTML = `
      <canvas class="pasos-chispas" aria-hidden="true"></canvas>
      <div class="pasos-fotos"></div>
      <div class="pasos-textos" aria-live="polite"></div>
      <nav class="pasos-nav" aria-label="${rotulo}: pasos">
        <span class="pasos-nav-rotulo">${rotulo}</span>
        <ol></ol>
      </nav>`;
    const fotos = escena.querySelector(".pasos-fotos");
    const textos = escena.querySelector(".pasos-textos");
    const puntos = escena.querySelector(".pasos-nav ol");

    const pasos = lis.map((li, i) => {
      const imgs = [...li.querySelectorAll("img")];   // uno o más: varias fotos van lado a lado
      const fig = document.createElement("figure");
      fig.className = "pasos-foto" + (imgs.length > 1 ? " pasos-foto--varias" : "");
      fig.append(...imgs);
      fotos.append(fig);

      const titulo = li.querySelector("h3, .paso-titulo");
      const cuerpo = [...li.querySelectorAll("p")].filter((p) => p !== titulo);
      const art = document.createElement("article");
      art.className = "pasos-texto";
      art.innerHTML = `<p class="pasos-num mono"><span></span>${dos(i + 1)} — Paso ${dos(i + 1)} de ${dos(n)}</p>`;
      const h = document.createElement("h3");
      h.className = "pasos-titulo";
      h.textContent = titulo ? titulo.textContent : "";
      const linea = document.createElement("span");
      linea.className = "pasos-linea";
      linea.innerHTML = "<span></span>";
      art.append(h, linea, ...cuerpo);
      textos.append(art);

      const punto = document.createElement("li");
      punto.innerHTML = `<button type="button" aria-label="Paso ${i + 1}: ${h.textContent}">${i + 1}</button>`;
      punto.firstChild.addEventListener("click", () => irA(i));
      puntos.append(punto);
      return { fig, art, punto, relleno: linea.firstChild };
    });
    raiz.querySelector(".pasos-datos").remove();
    if (cab) escena.prepend(cab);   // el título queda fijo durante el carrusel
    raiz.append(escena);

    let actual = -1, H = innerHeight, pendiente = false, visible = false;

    function progreso() {
      const r = raiz.getBoundingClientRect();
      const recorrido = r.height - H;
      return recorrido > 0 ? clamp(-r.top / recorrido, 0, 0.99999) : 0;
    }

    function irA(i) {
      const r = raiz.getBoundingClientRect();
      const recorrido = r.height - H;
      scrollTo({ top: scrollY + r.top + recorrido * ((i + 0.08) / n), behavior: "smooth" });
    }

    function pintar() {
      pendiente = false;
      const p = progreso() * n;
      const i = Math.floor(p);
      const dentro = p - i;                 // 0→1 dentro del paso
      if (i !== actual) {
        pasos.forEach((s, j) => {
          const estado = j === i ? "activo" : j < i ? "pasado" : "futuro";
          s.fig.dataset.estado = estado;
          s.art.dataset.estado = estado;
          s.punto.classList.toggle("activo", j === i);
          if (j === i) s.punto.firstChild.setAttribute("aria-current", "step");
          else s.punto.firstChild.removeAttribute("aria-current");
        });
        actual = i;
      }
      pasos[i].relleno.style.transform = `scaleX(${clamp(dentro * 1.15, 0, 1).toFixed(3)})`;
    }

    const pedir = () => { if (visible && !pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", () => { H = innerHeight; pedir(); });

    // ---- chispas de taller ----
    const lienzo = escena.querySelector(".pasos-chispas");
    const ctx = lienzo.getContext("2d");
    let W = 0, Hc = 0, dpr = 1, chispas = [], corriendo = false;
    const css = getComputedStyle(document.documentElement);
    const laton = css.getPropertyValue("--laton-c").trim() || "#C9A35E";

    function medir() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = escena.clientWidth; Hc = escena.clientHeight;
      lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(Hc * dpr);
      const cuantas = Math.round((W * Hc) / 9000);
      chispas = Array.from({ length: cuantas }, () => ({
        x: Math.random() * W, y: Math.random() * Hc,
        r: Math.random() < 0.08 ? 1.6 + Math.random() * 1.6 : 0.5 + Math.random() * 1.1,
        v: 4 + Math.random() * 14,                    // px/s hacia arriba
        fase: Math.random() * Math.PI * 2, vel: 0.6 + Math.random() * 2.2,
        c: laton,
      }));
    }
    let antes = 0;
    function chisporrotear(t) {
      const dt = Math.min(0.05, (t - antes) / 1000 || 0); antes = t;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, Hc);
      for (const c of chispas) {
        c.y -= c.v * dt; c.x += Math.sin(c.fase + t / 1700) * 0.08;
        if (c.y < -4) { c.y = Hc + 4; c.x = Math.random() * W; }
        const brillo = 0.35 + 0.65 * Math.abs(Math.sin(c.fase + (t / 1000) * c.vel));
        ctx.globalAlpha = brillo * (c.r > 1.5 ? 0.55 : 0.35);
        ctx.fillStyle = c.c;
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (corriendo) requestAnimationFrame(chisporrotear);
    }

    new IntersectionObserver((e) => {
      visible = e[0].isIntersecting;
      if (visible && !corriendo) { corriendo = true; antes = performance.now(); requestAnimationFrame(chisporrotear); }
      if (!visible) corriendo = false;
      pedir();
    }, { rootMargin: "100px 0px" }).observe(raiz);
    new ResizeObserver(medir).observe(escena);
    medir();
    pintar();
  }

  const iniciar = () => document.querySelectorAll("[data-pasos]").forEach(crear);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", iniciar) : iniciar();
})();
