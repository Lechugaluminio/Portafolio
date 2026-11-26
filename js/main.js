/* ==========================================================================
   MAIN — arma las partes compartidas del sitio a partir de js/data.js
   1. Menú lateral (con índice de secciones en las páginas de proyecto)
   2. Listas de proyectos de la landing
   3. Ficha y navegación de cada proyecto
   4. Marcadores para imágenes y videos que aún no existen
   5. Movimiento: engranajes, cuerda del autómata, aparición, regla
   ========================================================================== */

(function () {
  const S = window.SITE;
  const body = document.body;
  const RAIZ = body.dataset.root || "";      // "" en la raíz, "../" en /proyectos
  const PAGINA = body.dataset.page || "";    // "inicio", "about" o el slug
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js");

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const dos = (n) => String(n).padStart(2, "0");
  const ruta = (p) => (!p ? "" : /^(https?:|mailto:|#)/.test(p) ? p : RAIZ + p);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Numeración y orden según el orden de S.categorias (menú, listas y "siguiente")
  const orden = S.categorias.map((c) => c.id);
  const proyectos = [...S.proyectos]
    .sort((a, b) => orden.indexOf(a.categoria) - orden.indexOf(b.categoria))
    .map((p, i) => ({ ...p, n: dos(i + 1) }));
  const actual = proyectos.find((p) => p.slug === PAGINA);

  /* ---------- Engranaje SVG (lo usan el menú y el autómata) ---------- */
  function engranaje(dientes, r, prof = r * 0.16) {
    const ri = r - prof, paso = (Math.PI * 2) / dientes, pts = [];
    for (let i = 0; i < dientes; i++) {
      const a = i * paso;
      [[ri, a], [r, a + paso * 0.18], [r, a + paso * 0.48], [ri, a + paso * 0.66]].forEach(([rr, aa]) =>
        pts.push(`${(Math.cos(aa) * rr).toFixed(2)},${(Math.sin(aa) * rr).toFixed(2)}`));
    }
    const rayos = [0, 1, 2, 3, 4].map((k) => {
      const a = (k * Math.PI * 2) / 5;
      return `<line x1="${(Math.cos(a) * r * 0.2).toFixed(1)}" y1="${(Math.sin(a) * r * 0.2).toFixed(1)}" x2="${(Math.cos(a) * ri * 0.78).toFixed(1)}" y2="${(Math.sin(a) * ri * 0.78).toFixed(1)}"/>`;
    }).join("");
    return `<path d="M${pts.join("L")}Z"/><circle r="${(ri * 0.78).toFixed(1)}"/><circle r="${(r * 0.2).toFixed(1)}"/>${rayos}`;
  }

  /* ---------- 1. Menú lateral ---------- */
  function menu() {
    const aside = $("#sidebar");
    if (!aside) return;
    const link = (href, num, txt, activo) =>
      `<a class="sb-link${activo ? " actual" : ""}" href="${href}" data-scramble-hover${activo ? ' aria-current="page"' : ""}>` +
      `<span class="mono">${num}</span><span data-scramble-target>${esc(txt)}</span></a>`;

    let nav = link(RAIZ + "index.html", "00", "Inicio", PAGINA === "inicio");
    nav += link(RAIZ + "index.html#sobre-mi", "✦", "Sobre mí", false);
    const indice = () => {
      const subs = $$("[data-indice]").map((s) => `<li><a href="#${s.id}">${esc(s.dataset.indice)}</a></li>`).join("");
      return subs ? `<ul class="sb-sub">${subs}</ul>` : "";
    };
    if (PAGINA === "inicio") nav += indice();   // secciones de "Sobre mí", que ahora siguen a la portada

    S.categorias.forEach((cat) => {
      const lista = proyectos.filter((p) => p.categoria === cat.id);
      nav += `<div class="sb-bloque sb-bloque--${cat.id}"><p class="sb-grupo mono">${esc(cat.nombre)} <span>${dos(lista.length)}</span></p>`;
      lista.forEach((p) => {
        nav += link(`${RAIZ}proyectos/${p.slug}.html`, p.n, p.titulo, p.slug === PAGINA);
        if (p.slug === PAGINA) nav += indice();
      });
      nav += `</div>`;
    });

    // Pie del menú: una tecla "Contáctame" (se hunde un poco al pasar el mouse, entera al presionar)
    const pie = `
      <a class="tecla" href="${RAIZ}index.html#contacto" data-tecla>
        <span class="tecla-base" aria-hidden="true"></span>
        <span class="tecla-cara"><span class="tecla-luz" aria-hidden="true"></span>Contáctame</span>
      </a>
      <span class="rotulo" style="margin-top:14px">${esc(S.lugar)} · ${new Date().getFullYear()}</span>`;

    aside.innerHTML = `
      <div class="sb-top">
        <a class="sb-marca" href="${RAIZ}index.html">
          <span class="sb-nombre">${esc(S.nombre)}</span>
          <span class="sb-rol rotulo">${esc(S.rol)}</span>
        </a>
        <svg class="sb-engranaje" viewBox="-15 -15 30 30" aria-hidden="true"><g class="aut-linea" data-gira="12" data-dir="1">${engranaje(12, 13)}</g></svg>
        <button class="sb-boton" aria-expanded="false" aria-controls="sidebar">Menú</button>
      </div>
      <nav class="sb-nav" aria-label="Navegación principal">${nav}</nav>
      <div class="sb-pie">${pie}</div>`;

    // Tecla: la cara se inclina hacia donde está el cursor, como una tecla mecánica presionada de un lado.
    // Delegado en el documento: sirve para la tecla del menú y para los botones de cada proyecto.
    if (!window.__teclas) {
      window.__teclas = true;
      document.addEventListener("pointermove", (e) => {
        const t = e.target.closest && e.target.closest("[data-tecla]"); if (!t) return;
        const cara = t.querySelector(".tecla-cara"), r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        cara.style.setProperty("--rx", (-y * 9).toFixed(2) + "deg");
        cara.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
      });
      document.addEventListener("pointerout", (e) => {
        const t = e.target.closest && e.target.closest("[data-tecla]");
        if (t && !t.contains(e.relatedTarget)) { const c = t.querySelector(".tecla-cara"); c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); }
      });
    }

    const regla = document.createElement("div");
    regla.className = "sb-regla";
    regla.innerHTML = "<i></i>";
    body.appendChild(regla);

    const boton = $(".sb-boton", aside);
    boton.addEventListener("click", () => {
      const abierto = aside.classList.toggle("abierto");
      boton.setAttribute("aria-expanded", abierto);
      boton.textContent = abierto ? "Cerrar" : "Menú";
    });
    $$("a", aside).forEach((a) => a.addEventListener("click", () => {
      aside.classList.remove("abierto"); boton.textContent = "Menú"; boton.setAttribute("aria-expanded", false);
    }));

    // Índice de secciones: marca la que se está leyendo
    const subs = $$(".sb-sub a", aside);
    if (subs.length) {
      const obs = new IntersectionObserver((ents) => ents.forEach((e) => {
        if (e.isIntersecting) subs.forEach((a) => a.classList.toggle("visto", a.getAttribute("href") === "#" + e.target.id));
      }), { rootMargin: "-40% 0px -55% 0px" });
      $$("[data-indice]").forEach((s) => obs.observe(s));
    }
  }

  /* ---------- 2. Landing: listas por categoría ---------- */
  function listas() {
    S.categorias.forEach((cat) => {
      const ol = $(`#lista-${cat.id}`);
      if (!ol) return;
      ol.innerHTML = proyectos.filter((p) => p.categoria === cat.id).map((p) => `
        <li class="item spotlight revela">
          <a href="proyectos/${p.slug}.html">
            <span class="num mono">${p.n}</span>
            <span class="titulo">${esc(p.titulo)}</span>
            <span class="flecha" aria-hidden="true">→</span>
            <span class="meta mono">${esc(p.origen)} · ${esc(p.anio)}</span>
            <span class="resumen">${esc(p.resumen)}</span>
            <span class="miniatura"><img src="${ruta(p.portada)}" alt="" loading="lazy"></span>
          </a>
        </li>`).join("");
      const cuenta = $(`[data-cuenta="${cat.id}"]`);
      if (cuenta) cuenta.textContent = dos(proyectos.filter((p) => p.categoria === cat.id).length);
    });
  }

  /* ---------- 2b. Landing: tarjetas apiladas ----------
     Cada proyecto es una tarjeta "sticky": se queda arriba mientras la
     siguiente sube y la cubre. Las tarjetas cubiertas se achican y oscurecen
     un poco. Inspirado en la lista de productos de shachi・iro (Artline). */
  function pila() {
    const ol = $("#pila");
    if (!ol) return;
    const cats = Object.fromEntries(S.categorias.map((c) => [c.id, c]));
    ol.innerHTML = proyectos.map((p, k) => {
      const c = cats[p.categoria] || { letra: "", nombre: "" };
      return `
        <li class="pila-carta${p.categoria === "digital" ? " zona-digital" : ""}" style="--i:${k}">
          <a class="pila-int" href="proyectos/${p.slug}.html">
            <figure class="pila-img"><img src="${ruta(p.portada)}" alt="" loading="lazy"></figure>
            <div class="pila-texto">
              <h3 class="pila-titulo">${esc(p.titulo)}</h3>
              <p class="pila-resumen">${esc(p.resumen)}</p>
              <span class="pila-meta rotulo">${esc(p.origen)} · ${esc(p.anio)}</span>
              <span class="pila-mas">Ver proyecto <span aria-hidden="true">→</span></span>
            </div>
          </a>
        </li>`;
    }).join("");
    const total = $("[data-cuenta-total]");
    if (total) total.textContent = dos(proyectos.length);

    const cartas = $$(".pila-carta", ol);
    if (reduce) return;
    let pedido = false;
    function mover() {
      pedido = false;
      const r = cartas.map((c) => c.getBoundingClientRect());
      cartas.forEach((c, i) => {
        // cuánto la han cubierto las tarjetas siguientes (0 = nada, 1 = una tarjeta completa)
        let cubierta = 0;
        for (let k = i + 1; k < cartas.length; k++) {
          const t = 1 - (r[k].top - r[i].top) / r[i].height;
          cubierta += Math.min(1, Math.max(0, t));
        }
        const s = 1 - Math.min(cubierta, 4) * 0.04;
        c.firstElementChild.style.transform = `scale(${s.toFixed(4)})`;
        c.firstElementChild.style.filter = cubierta > 0.01 ? `brightness(${(1 - Math.min(cubierta, 3) * 0.12).toFixed(3)})` : "";
      });
    }
    const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(mover); } };
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    mover();
  }

  /* ---------- 3. Página de proyecto ---------- */
  function ficha() {
    if (!actual) return;
    const p = actual;
    const pon = (k, v) => $$(`[data-f="${k}"]`).forEach((el) => (el.textContent = v));
    document.title = `${p.titulo} — ${S.nombre} ${S.apellido}`;
    pon("num", p.n); pon("titulo", p.titulo); pon("subtitulo", p.subtitulo || "");
    pon("origen", p.origen); pon("anio", p.anio); pon("resumen", p.resumen);
    pon("herramientas", p.herramientas); pon("rol", p.rol);
    ["equipo", "docentes"].forEach((k) => $$(`[data-f="${k}"]`).forEach((dd) => {
      if (p[k]) dd.textContent = p[k]; else { dd.previousElementSibling?.remove(); dd.remove(); }
    }));
    $$('[data-f="subtitulo"]').forEach((el) => { if (!p.subtitulo) el.remove(); });

    const fisico = p.categoria === "muebles";
    // Botones del proyecto con forma de tecla (igual que "Contáctame" del menú)
    const tecla = (href, txt, sec, ext) => `<a class="tecla${sec ? " tecla--sec" : ""}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""} data-tecla>` +
      `<span class="tecla-base" aria-hidden="true"></span><span class="tecla-cara"><span class="tecla-luz" aria-hidden="true"></span>${txt}</span></a>`;
    const boton = (url, txt, clase = "") => url
      ? tecla(url, txt + " ↗", clase !== "btn--acc", true)
      : `<span class="btn ${clase}" aria-disabled="true">${txt} · pendiente</span>`;
    const enlaces = (fisico && !p.demo)
      ? `${tecla("#funcion", "Ver el objeto ↓", false, false)}${p.repo ? boton(p.repo, "Repositorio") : ""}`
      : boton(p.demo, "Abrir experiencia", "btn--acc") + boton(p.repo, "Repositorio");
    $$('[data-f="enlaces"]').forEach((el) => (el.innerHTML = enlaces));

    const dd = (url, vacio) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace(/^https?:\/\//, ""))}</a>` : `<span class="todo">${vacio}</span>`;
    $$('[data-f="repo-link"]').forEach((el) => (el.innerHTML = (fisico && !p.repo) ? "No aplica: objeto físico" : dd(p.repo, "Pendiente — agrega el link en js/data.js")));
    $$('[data-f="demo-link"]').forEach((el) => (el.innerHTML = fisico && !p.demo
      ? `Objeto físico: <a href="#funcion">ver video y fotos</a>` : dd(p.demo, "Pendiente — agrega el link en js/data.js")));

    $$('[data-f="portada"]').forEach((img) => { img.src = ruta(p.portada); img.alt = p.titulo; });
    $$('[data-f="video"]').forEach((v) => { v.innerHTML = `<source src="${ruta(p.video)}" type="video/mp4">`; v.load(); });
    // El video corre solo mientras está a la vista (silenciado, sin clic) y se pausa al salir de pantalla
    const vistos = $$('[data-f="video"]');
    if (vistos.length && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const obsVideo = new IntersectionObserver((ents) => ents.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting) { v.muted = true; v.loop = true; v.play().catch(() => {}); } else v.pause();
      }), { threshold: 0.5 });
      vistos.forEach((v) => { v.muted = true; v.playsInline = true; obsVideo.observe(v); });
      document.addEventListener("visibilitychange", () => { if (document.hidden) vistos.forEach((v) => v.pause()); });
    }

    // Siguiente proyecto (vuelve al primero al final)
    const i = proyectos.indexOf(p), sig = proyectos[(i + 1) % proyectos.length];
    $$('[data-f="siguiente"]').forEach((el) => (el.innerHTML = `
      <a href="${sig.slug}.html">
        <span><span class="rotulo">Explora otro proyecto:</span><span class="titulo">${esc(sig.titulo)}</span></span>
        <span class="flecha" aria-hidden="true">→</span>
      </a>`));
  }

  /* ---------- 4. Marcadores para archivos que faltan ---------- */
  function marcador(el, tipo) {
    const src = (el.currentSrc || el.getAttribute("src") || $("source", el)?.getAttribute("src") || "").replace(location.href.replace(/[^/]*$/, ""), "");
    const ph = document.createElement("div");
    ph.className = "ph";
    const ar = getComputedStyle(el).aspectRatio;
    if (ar && ar !== "auto") ph.style.aspectRatio = ar;
    ph.innerHTML = `<span>${tipo} pendiente<br>${esc(decodeURIComponent((src.match(/assets\/.*$/) || [src])[0]))}</span>`;
    el.replaceWith(ph);
  }
  function marcadores() {
    $$("img").forEach((img) => {
      if (img.closest("svg")) return;
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) marcador(img, "imagen");
      else img.addEventListener("error", () => marcador(img, "imagen"), { once: true });
    });
    $$("video").forEach((v) => {
      const s = $("source", v);
      const fallo = () => v.isConnected && marcador(v, "video");
      if (s) s.addEventListener("error", fallo, { once: true });
      v.addEventListener("error", fallo, { once: true });
      // sin ninguna fuente: marcador inmediato (justo después de load() el estado puede ser NO_SOURCE por un instante)
      if (!s && !v.getAttribute("src")) fallo();
    });
  }

  /* ---------- 5. Movimiento ---------- */
  function engranajes() {
    $$("[data-gear]").forEach((g) => (g.innerHTML = engranaje(+g.dataset.gear, +g.dataset.r)));
    const piezas = $$("[data-gira]");
    if (!piezas.length) return;
    let cuerda = 0, t0 = performance.now();
    const fig = $(".hero-figura");
    if (fig) {
      const darCuerda = () => {
        cuerda = 1;
        fig.classList.add("con-cuerda");
        clearTimeout(fig._t);
        fig._t = setTimeout(() => fig.classList.remove("con-cuerda"), 2600);
      };
      fig.addEventListener("click", darCuerda);
      fig.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), darCuerda()));
    }
    let giro = 0;
    function cuadro(t) {
      const dt = Math.min(64, t - t0); t0 = t;
      cuerda *= 0.985;
      giro += dt * (0.006 + cuerda * 0.25);
      const base = giro + window.scrollY * 0.35;
      piezas.forEach((g) => {
        const dientes = +g.dataset.gira, dir = +g.dataset.dir || 1;
        const ang = (dir * base * 12) / dientes + (+g.dataset.fase || 0);
        const tr = g.dataset.pos ? `translate(${g.dataset.pos}) ` : "";
        g.setAttribute("transform", `${tr}rotate(${ang.toFixed(2)})`);
      });
      if (!reduce) requestAnimationFrame(cuadro);
    }
    requestAnimationFrame(cuadro);
    if (reduce) window.addEventListener("scroll", () => requestAnimationFrame(cuadro), { passive: true });
  }

  function regla() {
    const set = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : 0);
    };
    set();
    window.addEventListener("scroll", set, { passive: true });
    window.addEventListener("resize", set);
  }

  function aparicion() {
    const els = $$(".revela");
    if (!("IntersectionObserver" in window) || reduce) return els.forEach((e) => e.classList.add("visible"));
    const obs = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => obs.observe(e));
  }

  function cinta() {
    $$(".cinta-pista").forEach((p) => (p.innerHTML += p.innerHTML)); // duplica para el bucle
  }

  function contacto() {
    const c = S.contacto;
    $$("[data-contacto]").forEach((el) => {
      const k = el.dataset.contacto, v = c[k];
      const ir = el.matches("a") ? el : $("[data-ir]", el);   // en el bloque de contacto, el enlace es la tecla "Ir"
      if (!v) { el.classList.add("todo"); if (ir) { ir.removeAttribute("href"); ir.setAttribute("aria-disabled", "true"); } return; }
      if (ir) { ir.href = k === "correo" ? `mailto:${v}` : ruta(v); if (k === "correo") ir.removeAttribute("target"); }
      const val = $(".valor", el);
      if (val) val.textContent = k === "correo" ? v : k === "linkedin" ? "Daniel Victoriano" : v.replace(/^https?:\/\/(www\.)?/, "");
    });
    $$("[data-nombre]").forEach((el) => (el.textContent = `${S.nombre} ${S.apellido}`));
  }

  /* Botón flotante que desaparece cuando su destino ya se ve */
  function flotantes() {
    $$("[data-oculta-con]").forEach((btn) => {
      const destino = $(btn.dataset.ocultaCon);
      if (!destino || !("IntersectionObserver" in window)) return;
      new IntersectionObserver(([e]) => btn.classList.toggle("oculto", e.isIntersecting), { threshold: 0.2 }).observe(destino);
    });
  }

  /* ---------- Arranque ---------- */
  menu();
  listas();
  pila();
  ficha();
  contacto();
  cinta();
  marcadores();
  engranajes();
  regla();
  aparicion();
  flotantes();
  window.TextScramble && TextScramble.init();
  window.Spotlight && Spotlight.init();
  window.ScatteredAbout && ScatteredAbout.init();

  const pendientes = $$(".todo").length;
  if (pendientes) console.info(`Portafolio: quedan ${pendientes} marcas TODO en esta página.`);
})();
