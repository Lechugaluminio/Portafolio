/* ==========================================================================
   COMPONENTE · Text Scramble
   Adaptado de "Text Scramble" de Motion Primitives (ibelick)
   https://motion-primitives.com/docs/text-scramble
   El original es un componente React + Motion. Esta es una reescritura en
   JavaScript sin framework con la misma idea y los mismos parámetros
   (duration, speed, characterSet): el texto se muestra con caracteres al azar
   que se van "descifrando" de izquierda a derecha.
   Cambios para este portafolio: alterna entre varias palabras (data-words),
   usa un juego de caracteres de símbolos mecánicos y respeta
   prefers-reduced-motion.
   Licencia: revisar en la fuente antes de entregar (Motion Primitives se
   distribuye como código abierto).
   ========================================================================== */

(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function scramble(el, texto, { duration = 0.8, speed = 0.04, characterSet = "⚙✦◇○●◐◑+×—/\\|abcdefghijklmnopqrstuvwxyz" } = {}) {
    return new Promise((listo) => {
      if (reduce) { el.textContent = texto; return listo(); }
      const pasos = Math.max(1, Math.round(duration / speed));
      let paso = 0;
      const id = setInterval(() => {
        const progreso = paso / pasos;
        let salida = "";
        for (let i = 0; i < texto.length; i++) {
          if (texto[i] === " ") { salida += " "; continue; }
          salida += progreso * texto.length > i
            ? texto[i]
            : characterSet[Math.floor(Math.random() * characterSet.length)];
        }
        el.textContent = salida;
        paso++;
        if (paso > pasos) { clearInterval(id); el.textContent = texto; listo(); }
      }, speed * 1000);
    });
  }

  /* Uso 1: <span class="scramble" data-words="uno,dos,tres">uno</span>
     Alterna las palabras cada data-every milisegundos. */
  function ciclo(el) {
    const palabras = (el.dataset.words || el.textContent).split(",").map((s) => s.trim());
    const cada = Number(el.dataset.every || 2600);
    let i = 0;
    const siguiente = () => {
      i = (i + 1) % palabras.length;
      scramble(el, palabras[i]).then(() => setTimeout(siguiente, cada));
    };
    if (!reduce && palabras.length > 1) setTimeout(siguiente, cada);
  }

  /* Uso 2: <a data-scramble-hover>Texto</a>  → se descifra al pasar el mouse */
  function alPasar(el) {
    const blanco = el.querySelector("[data-scramble-target]") || el;
    const original = blanco.textContent;
    let ocupado = false;
    el.addEventListener("mouseenter", () => {
      if (ocupado) return;
      ocupado = true;
      scramble(blanco, original, { duration: 0.45, speed: 0.03 }).then(() => (ocupado = false));
    });
  }

  window.TextScramble = {
    scramble,
    init(raiz = document) {
      raiz.querySelectorAll(".scramble[data-words]").forEach(ciclo);
      raiz.querySelectorAll("[data-scramble-hover]").forEach(alPasar);
    }
  };
})();
