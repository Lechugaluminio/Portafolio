/* ==========================================================================
   COMPONENTE · Túnel de croquis
   Inspirado en el túnel de anillos de Sleep Well Creatives
   (https://sleep-well-creatives.com/). Código propio, sin librerías.

   El scroll mueve una cámara hacia adelante dentro de un túnel de anillos
   dentados. Los croquis están repartidos a lo largo del túnel como láminas
   sueltas: se acercan, pasan por el lado y quedan atrás. La última lámina
   (data-final) espera al centro; al llegar a ella el túnel se disuelve en el
   papel y la página sigue hacia la sección siguiente.

   Entrada: el título de la sección (.tunel-titulo) es la primera lámina.
   Sube con la página hasta el centro de la pantalla; ahí la escena se fija,
   el título sale volando hacia el observador y la boca del túnel crece
   desde el fondo, como si se entrara a él.

   Marcado:
     <div class="tunel" data-tunel>
       <h2 class="tunel-titulo">Título de la sección</h2>
       <ul class="tunel-datos">
         <li><img src="..." alt="..."></li>          ← croquis, en orden
         <li data-final><img src="..." alt="..."></li> ← la vista final
       </ul>
     </div>
   Con prefers-reduced-motion se muestra como una grilla estática.
   ========================================================================== */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dos = (n) => String(n).padStart(2, "0");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const suave = (t) => t * t * (3 - 2 * t);

  // colores del sitio (variables de css/style.css)
  const css = getComputedStyle(document.documentElement);
  const hex = (v, d) => (css.getPropertyValue(v).trim() || d);
  const rgb = (h) => { const n = parseInt(h.replace("#", ""), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const PAPEL = rgb(hex("--papel", "#EEEAE1"));
  const BANDA_A = rgb(hex("--grafito", "#2E2C29"));
  const BANDA_B = rgb(hex("--papel-2", "#E5E0D4"));

  // geometría del mundo (unidades arbitrarias)
  const PASO = 1;          // distancia entre láminas
  const FOCAL = 1;         // a esta distancia una lámina se ve a escala 1
  const ANILLO = 0.22;     // distancia entre anillos del túnel
  const LEJOS = 7;         // más allá no se dibujan anillos
  const VISTA = 4.2;       // más allá no se ven láminas
  const DIENTES = 20;      // picos de cada anillo
  const SCROLL_POR_LAMINA = 0.45; // alto de pantalla de scroll por lámina
  const SCROLL_ENTRADA = 1.4;  // pantallas de scroll para la entrada (título + boca del túnel)
  const CAM0 = -2.6;           // la cámara parte fuera del túnel…
  const BOCA = 1.2;            // …que empieza aquí: antes de esta profundidad no hay anillos

  function crear(raiz) {
    const items = [...raiz.querySelectorAll(".tunel-datos > li")];
    if (!items.length) return;

    if (reduce) { raiz.classList.add("tunel--estatico"); return; }

    const n = items.length;
    // fondo del túnel: "espiral" (anillos dentados), "lineas" (círculos finos),
    // "marcos" (pasillo de marcos rectangulares) o "ninguno" (solo papel)
    const estilo = raiz.dataset.estilo || "espiral";
    raiz.style.setProperty("--n", n);
    const pantallas = SCROLL_ENTRADA + n * SCROLL_POR_LAMINA + 1.2;
    raiz.style.height = `calc(${pantallas.toFixed(2)} * 100svh)`;
    const pEntrada = SCROLL_ENTRADA / (pantallas - 1); // fracción del recorrido que dura la entrada

    const escena = document.createElement("div");
    escena.className = "tunel-escena";
    const lienzo = document.createElement("canvas");
    lienzo.className = "tunel-anillos";
    lienzo.setAttribute("aria-hidden", "true");
    const capa = document.createElement("div");
    capa.className = "tunel-capa";
    const hud = document.createElement("p");
    hud.className = "tunel-hud mono";
    hud.setAttribute("aria-live", "polite");
    const barra = document.createElement("span");
    barra.className = "tunel-barra";
    barra.innerHTML = "<span></span>";
    escena.append(lienzo, capa, hud, barra);
    const titulo = raiz.querySelector(".tunel-titulo");
    if (titulo) capa.append(titulo);
    const zTitulo = CAM0 + FOCAL;   // al partir, el título se ve a escala 1
    raiz.append(escena);

    // láminas: la final va al centro; las demás en espiral (ángulo áureo)
    const laminas = items.map((li, i) => {
      const img = li.querySelector("img");
      const fig = document.createElement("figure");
      const final = li.hasAttribute("data-final") || i === n - 1;
      fig.className = "tunel-lamina" + (final ? " tunel-lamina--final" : "");
      fig.append(img);
      capa.append(fig);
      const ang = i * 2.39996 + 0.6;
      return { fig, final, z: (i + 2) * PASO, ang, rad: final ? 0 : 0.62 + (i % 3) * 0.08, alt: img.alt };
    });
    raiz.querySelector(".tunel-datos").remove();

    const zFin = laminas[n - 1].z - FOCAL;   // la cámara termina con la última a escala 1
    const ctx = lienzo.getContext("2d");
    let W = 0, H = 0, dpr = 1, base = 0, pendiente = false, visible = false;

    function medir() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = escena.clientWidth; H = escena.clientHeight;
      lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
      base = Math.min(W * (W < 700 ? 0.6 : 0.36), H * 0.62);
      escena.style.setProperty("--base", base + "px");
      pintar();
    }

    function progreso() {
      const r = raiz.getBoundingClientRect();
      const recorrido = r.height - H;
      return recorrido > 0 ? clamp(-r.top / recorrido, 0, 1) : 0;
    }

    function pintar() {
      pendiente = false;
      const p = progreso();
      // entrada: de CAM0 a 0 a velocidad constante; luego avanza un poco
      // más lento al final, para "llegar" a la última lámina
      const q = clamp((p - pEntrada) / (1 - pEntrada), 0, 1);
      const cam = p < pEntrada ? lerp(CAM0, 0, p / pEntrada) : zFin * (1 - Math.pow(1 - q, 1.35));
      const cierre = suave(clamp((q - 0.86) / 0.14, 0, 1)); // 0→1 al final: el túnel se disuelve
      const aparece = suave(clamp((cam - CAM0) / 1.1, 0, 1)); // 0→1 al entrar: el túnel emerge
      const cx = W / 2, cy = H / 2;
      const R = Math.hypot(W, H) * 0.62;   // radio del túnel a escala 1

      // ---- anillos ----
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = `rgb(${PAPEL})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = (1 - cierre) * aparece;
      const k0 = Math.max(Math.floor(cam / ANILLO) + 1, Math.ceil(BOCA / ANILLO));
      const k1 = Math.floor((cam + LEJOS) / ANILLO);
      if (estilo === "marcos") {               // rieles del pasillo hacia el punto de fuga
        ctx.strokeStyle = `rgba(${BANDA_A}, 0.10)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        [[0, 0], [W, 0], [0, H], [W, H]].forEach(([x, y]) => { ctx.moveTo(x, y); ctx.lineTo(cx + (x - cx) * 0.04, cy + (y - cy) * 0.04); });
        ctx.stroke();
      }
      for (let k = k0; k <= k1; k++) {           // de cerca (grande) a lejos (chico)
        const d = k * ANILLO - cam;
        if (d < 0.04) continue;
        const r = R * FOCAL / d;
        if (r > Math.hypot(W, H) * 1.6) continue;
        const niebla = suave(clamp(d / LEJOS, 0, 1));

        if (estilo === "espiral") {
          const c = (k % 2 ? BANDA_A : BANDA_B).map((v, j) => Math.round(lerp(v, PAPEL[j], niebla)));
          ctx.fillStyle = `rgb(${c})`;
          ctx.beginPath();
          const giro = k * 0.11;
          for (let j = 0; j < DIENTES * 2; j++) {
            const a = giro + (j * Math.PI) / DIENTES;
            const rr = r * (j % 2 ? 0.92 : 1);
            ctx[j ? "lineTo" : "moveTo"](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.94);
          }
          ctx.closePath();
          ctx.fill();
        } else if (estilo === "lineas" || estilo === "marcos") {
          if (k % 2) continue;                   // la mitad de anillos: más aire
          const alfa = (1 - niebla) * (k % 8 === 0 ? 0.5 : 0.22);
          if (alfa < 0.01) continue;
          ctx.strokeStyle = `rgba(${k % 8 === 0 ? rgb(hex("--laton", "#A5782A")) : BANDA_A}, ${alfa.toFixed(3)})`;
          ctx.lineWidth = clamp(1.6 / Math.sqrt(d), 0.5, 1.6);
          ctx.beginPath();
          if (estilo === "lineas") ctx.ellipse(cx, cy, r, r * 0.94, 0, 0, Math.PI * 2);
          else { const fw = r * W / Math.hypot(W, H), fh = r * H / Math.hypot(W, H); ctx.rect(cx - fw, cy - fh, fw * 2, fh * 2); }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // ---- título: primera lámina, sale volando hacia la izquierda ----
      if (titulo) {
        const d = zTitulo - cam;
        const t = titulo.style;
        if (d <= 0.06) { t.visibility = "hidden"; }
        else {
          const s = FOCAL / d;
          const ox = Math.min(80, Math.max(20, innerWidth * 0.05)) - cx; // alineado al margen de la página
          t.visibility = "visible";
          t.opacity = clamp((d - 0.12) / 0.45, 0, 1).toFixed(3);
          t.transform = `translate3d(${(cx + ox * s).toFixed(1)}px, ${(cy - H * 0.03 * s).toFixed(1)}px, 0) translate(0, -50%) scale(${s.toFixed(4)})`;
        }
      }

      // ---- láminas ----
      let actual = 0, enFoco = Infinity;
      laminas.forEach((l, i) => {
        const d = l.z - cam;
        const est = l.fig.style;
        if (d <= 0.12 || d > VISTA) { if (est.visibility !== "hidden") est.visibility = "hidden"; return; }
        const s = FOCAL / d;
        const entra = clamp((VISTA - d) / 1.4, 0, 1);        // aparece desde el fondo
        const sale = l.final ? 1 : clamp((d - 0.32) / 0.4, 0, 1); // se desvanece al pasar
        const x = cx + Math.cos(l.ang) * l.rad * base * 1.25 * s;
        const y = cy + Math.sin(l.ang) * l.rad * base * 0.95 * s;
        est.visibility = "visible";
        est.opacity = (entra * sale).toFixed(3);
        est.zIndex = String(1000 - Math.round(d * 100));
        est.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${s.toFixed(4)})`;
        if (l.final) est.setProperty("--papel-lamina", (1 - cierre).toFixed(3));
        if (d > 0.55 && d < enFoco) { enFoco = d; actual = i; }
      });

      hud.textContent = `fig. ${dos(actual + 1)} / ${dos(n)} — ${laminas[actual].alt}`;
      barra.firstChild.style.transform = `scaleX(${p.toFixed(4)})`;
      escena.classList.toggle("tunel-escena--fin", cierre > 0.5);
      escena.classList.toggle("tunel-escena--entrada", cam < 0.6);
    }

    const pedir = () => { if (visible && !pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; pedir(); }, { rootMargin: "200px 0px" }).observe(raiz);
    addEventListener("scroll", pedir, { passive: true });
    new ResizeObserver(medir).observe(escena);
    medir();
  }

  const iniciar = () => document.querySelectorAll("[data-tunel]").forEach(crear);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", iniciar) : iniciar();
})();
