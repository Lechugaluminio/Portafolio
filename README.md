# Portafolio — Lechugaluminio

> Muebles y experiencias digitales que esconden un mecanismo.

**Sitio publicado:** https://lechugaluminio.github.io/Portafolio/
**Repositorio:** https://github.com/Lechugaluminio/Portafolio

Portafolio personal hecho como examen del curso: una web que reúne los proyectos del semestre (gesto, imagen, sonido y tacto) y proyectos de objetos y muebles fuera del curso. Cada proyecto tiene su propia página de scroll largo.

---

## Cómo está hecho

Sitio estático en **HTML, CSS y JavaScript sin framework**, publicado con **GitHub Pages**. No necesita instalar nada: los archivos se sirven tal cual.

```
├── index.html              Una sola página: portada con el ave autómata, tarjetas apiladas de proyectos, Sobre mí y contacto
├── about.html              Redirige a index.html#sobre-mi
├── proyectos/
│   ├── _plantilla.html     Plantilla para un proyecto nuevo
│   └── <slug>.html         Una página de scroll largo por proyecto
├── css/style.css           Todo el sistema gráfico (variables al inicio)
├── js/
│   ├── data.js             Datos: contacto y lista de proyectos (una sola fuente)
│   ├── main.js             Menú lateral, tarjetas, fichas, marcadores y movimiento
│   └── componentes/        Componentes adaptados (ver Créditos)
└── assets/
    ├── img/<slug>/         Imágenes de cada proyecto
    ├── video/<slug>.mp4    Videos de las experiencias
    └── doc/                Librillos y documentos descargables
```

### Cómo probarlo

- **En línea:** abre el link del sitio publicado. Funciona en computador y en teléfono.
- **En local:** descarga el repositorio y abre `index.html` en el navegador. Para probar desde el teléfono, sírvelo con cualquier servidor local (por ejemplo la extensión *Live Server* de VS Code) y abre la IP del computador en la misma red wifi.

### Cómo funciona

- `js/data.js` guarda los proyectos (título, resumen, links, portada). A partir de esa lista, `js/main.js` arma el **menú lateral**, las **tarjetas apiladas** de la landing y la **ficha** de cada proyecto, así que un proyecto nuevo aparece en todo el sitio editando un solo archivo.
- Las páginas de proyecto se leen como un relato: imagen principal, exploración, antecedentes y referentes, evolución de la propuesta y resultado.
- Si falta una imagen o un video, el sitio muestra un marcador gris con la ruta donde va el archivo, en vez de un link roto.
- El movimiento respeta `prefers-reduced-motion`: con esa preferencia activada, las animaciones se reemplazan por versiones quietas.

---

## Sistema gráfico

| | |
|---|---|
| **Concepto** | Un gabinete de autómatas: objetos con un mecanismo escondido. |
| **Tipografía** | Fraunces (texto y títulos) + IBM Plex Mono (rótulos y datos). En lo digital, IBM Plex Sans para el texto y Mono para los títulos, como código. |
| **Color** | Papel `#EEEAE1`, tinta `#191715` y un acento latón `#A5782A`. Lo digital vive en gris grafito `#2E2C29` y los objetos en papel; el menú lateral marca cada grupo con un recuadro de su color. |
| **Grilla** | 12 columnas con medianil fluido. |
| **Imagen** | Fotos a todo el ancho y croquis sin fondo, dibujados directo sobre el papel de la página. |
| **Movimiento** | Engranajes que giran con el scroll, ave que aletea y a la que se le da cuerda, texto que se descifra, tarjetas que se apilan, inicio cinematográfico en Kawchu, abanicos y túnel de croquis que se recorre con el scroll. |

---

## 1 · Conceptos

> **Pendiente:** explicar cada concepto con mis palabras. Abajo quedan, para cada uno, dónde lo usé y un fragmento real del código de este sitio.

### HTML

*Dónde lo usé:* la estructura de cada página. El menú, las tarjetas y las fichas se llenan después con JavaScript.

```html
<!-- index.html: la lista de proyectos queda vacía y main.js la llena desde data.js -->
<section id="proyectos" class="pila-seccion" aria-label="Proyectos">
  <ol id="pila" class="pila"></ol>
</section>
```

TODO — explicar con mis palabras qué es HTML y para qué lo usé.

### CSS

*Dónde lo usé:* todo el sistema gráfico vive en variables. Cambiar el tema de lo digital es solo reasignar esas variables.

```css
:root {
  --papel:   #EEEAE1;
  --tinta:   #191715;
  --laton:   #A5782A;
  --grafito: #2E2C29;
  --bg:  var(--papel);
  --fg:  var(--tinta);
}

/* lo digital: fondo grafito y otra tipografía */
.tema-digital, .zona-digital {
  --bg: var(--grafito);
  --fg: var(--papel);
}

/* cada tarjeta se queda pegada arriba, un poco más abajo que la anterior */
.pila-carta {
  position: sticky;
  top: calc(20px + var(--i) * 12px);
}
```

TODO — explicar con mis palabras.

### JavaScript

*Dónde lo usé:* para armar el sitio desde los datos y para el movimiento.

```js
// js/main.js: el botón "Contáctame" desaparece cuando el contacto ya se ve en pantalla
function flotantes() {
  $$("[data-oculta-con]").forEach((btn) => {
    const destino = $(btn.dataset.ocultaCon);
    new IntersectionObserver(([e]) => btn.classList.toggle("oculto", e.isIntersecting),
      { threshold: 0.2 }).observe(destino);
  });
}
```

TODO — explicar con mis palabras.

### MQTT

*Dónde lo usé:* en MARTE (Tocar la imagen), para conectar varios teléfonos con la pantalla principal a través del broker EMQX. El portafolio no usa MQTT.

```js
// TODO — pegar un fragmento propio del repositorio tacto (conexión al broker y publicación de mensajes)
```

TODO — explicar con mis palabras.

### GitHub Pages

*Dónde lo usé:* para publicar este portafolio y cada experiencia del semestre como una web con dirección propia.

TODO — explicar con mis palabras cómo un repositorio se convierte en una web publicada.

### APIs del navegador (otros)

*Dónde lo usé:* `IntersectionObserver` (aparición de elementos y botón flotante), `ResizeObserver` (abanicos y carrusel que se adaptan al ancho), `requestAnimationFrame` (inicio cinematográfico de Kawchu sincronizado con el scroll). En los proyectos del curso: Web Audio (Turbulencia armónica) y MediaPipe (Gestos).

TODO — explicar con mis palabras.

---

## 2 · Reflexión del semestre

> **Esta parte la escribo yo, con mis palabras y sin usar IA para redactarla** (lo pide la consigna).

### Principales aprendizajes

Aprendí sobre los distintos tipos de código: HTML corre en el navegador y puede guardar cosas localmente; Python es de los lenguajes más antiguos y corre localmente en el PC con lanzadores como PowerShell o VS Code. Los protocolos MQTT guían interacciones entre dispositivos por medio de internet, usando un broker como intermediario.

### Desafíos y cómo los resolví

Este semestre aprendí a hacer vibe coding. Al principio fue desafiante porque no vengo de diseño gráfico y no entendía mucho, pero perseveré. En parte traía un bagaje de cuando intenté aprender a programar a partir de un curso en internet y me pareció frustrante, porque no lograba entender por qué las cosas no resultaban. Con el uso de IA esas frustraciones se superan y siento que puedo hacer cosas que antes quería, pero no sabía cómo.

### Uso de IA durante el semestre

Aprendí sobre las limitaciones de la IA: sabe mucho, pero por diseño tiende a lo genérico, por lo que no puede suplir la toma de decisiones creativas. La IA es un excelente complemento para alguien que ya tiene expertise en un campo o sabe claramente lo que quiere lograr. Ya he aplicado los conocimientos de este curso en mi trabajo y en el ámbito personal, y tengo varias ideas más que quiero explorar.

Al principio usaba Antigravity y me topaba constantemente con el límite de uso; luego compré la suscripción de Claude y todo empezó a salir mejor.

---

## Créditos

### Componentes y referencias del sitio

Los componentes de terceros se reescribieron en JavaScript sin framework (sin React, Motion ni Tailwind) y viven en `js/componentes/`.

| Elemento | Dónde se usa | Autor / fuente | Licencia |
|---|---|---|---|
| Text Scramble | Nombre de la portada y menú | Motion Primitives (ibelick) — https://motion-primitives.com | TODO verificar |
| Text Effect, `per="word"` + preset *blur* | Observaciones de Kawchu y Stigma | Motion Primitives (ibelick) — https://motion-primitives.com/docs/text-effect | TODO verificar |
| Scattered About | Sobre mí y Mis otros intereses | 21st.dev, comunidad — https://21st.dev/community/components | TODO verificar |
| Card Hand Gallery | Antecedentes y referentes de Kawchu y Stigma | 21st.dev, comunidad — https://21st.dev/community/components | TODO verificar |
| Carousel, variante *Custom sizes* | Ya no se usa; queda en `js/componentes/carousel.js` | Motion Primitives (ibelick) — https://motion-primitives.com/docs/carousel | TODO verificar |
| Inicio cinematográfico (coreografía de scroll adaptada a fotos, sin video) | Kawchu | Prompt "FORMA T1", Sitereel — https://sitereel.ai/template/forma-t1 | La página no indica autor ni licencia |
| Túnel de croquis (`tunel.js`) — código propio | Evolución de propuesta de Kawchu y Stigma | Referencia visual: túnel de anillos de Sleep Well Creatives — https://sleep-well-creatives.com/ | No se usa su código |
| Pasos que se recorren con el scroll (`pasos.js`) — código propio | Construcción de Kawchu y Stigma | Referencia visual: sección de consejos de Sleep Well Creatives — https://sleep-well-creatives.com/ | No se usa su código |
| Teclas mecánicas (botones que se hunden e inclinan) — código propio | Contáctame, botones de la portada y de los proyectos | Referencia visual: teclado de Thibaut — https://www.thibaut.cool/ | No se usa su código |
| Flecha en movimiento de "Explora otro proyecto" — código propio | Pie de cada proyecto | Referencia visual: Ollivere — https://ollivere.webflow.io/ | No se usa su código |
| Tarjetas apiladas (efecto escrito desde cero) | Portada | Referencia visual: shachi・iro, Artline — https://es.artlineworld.com/products/lp/shachiiro/ | — |
| Ilustración del ave autómata | Portada | Original | — |

### Tipografías

| Tipografía | Autor / fuente | Licencia |
|---|---|---|
| Fraunces | Undercase Type / Google Fonts | SIL OFL 1.1 |
| IBM Plex Mono | IBM / Google Fonts | SIL OFL 1.1 |
| IBM Plex Sans (proyectos digitales) | IBM / Google Fonts | SIL OFL 1.1 |

### Imágenes y sonidos de los proyectos

| Elemento | Autor / fuente | Licencia |
|---|---|---|
| Kawchu y Stigma: fotos, croquis, láminas y librillos | Trabajo de equipo: Lechugaluminio, Monserrat Barrios y Pedro Farías | — |
| Antecedentes y referentes de Kawchu y Stigma | Autores indicados en cada carta del sitio y en los librillos | Uso con fines académicos |
| Dibujo y fotografías de aves (Mis otros intereses) | Lechugaluminio | — |
| Turbulencia armónica: banco de coros | Grabaciones de freesound.org; autores en el README de https://github.com/Lechugaluminio/oir-la-luz | CC0 |
| MARTE: sonidos | NASA/JPL-Caltech (dominio público) y freesound.org; autores en el README de https://github.com/Lechugaluminio/tacto | Dominio público / CC0 |
| Calabozo por gestos: imágenes de las salas | TODO — indicar fuente | TODO |
| Capturas de Lanzamiento No-Spin, Pintura con luz y MARTE | Grabadas de las apps con cámara u operador simulado | — |

---|---|---|
| Kawchu y Stigma: fotos, croquis y láminas | Trabajo de equipo: Lechugaluminio, Monserrat Barrios y Pedro Farías (Taller de Investigación y Desarrollo Material) | — |
| Antecedentes y referentes de Kawchu | Autores indicados bajo cada foto en el sitio | Uso con fines académicos |
| TODO: sonidos e imágenes de terceros de los proyectos del curso | | |

---

## Uso de IA en este repositorio

TODO — describir con mis palabras cómo usé IA para construir el sitio.
