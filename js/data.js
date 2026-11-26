/* ==========================================================================
   DATOS DEL SITIO — edita aquí. Es la única fuente para:
   menú lateral, listas de la landing y la ficha de cada proyecto.
   Las rutas son relativas a la raíz del portafolio.
   Si un link aún no existe, déjalo en "" y el sitio lo muestra como
   "pendiente" en vez de dejar un link roto.
   ========================================================================== */

window.SITE = {
  nombre: "Daniel",
  apellido: "Victoriano",               // TODO confirmar
  rol: "Diseñador industrial",
  lugar: "Santiago, Chile",
  escuela: "Escuela de Diseño UDP",
  frase: "Diseño objetos que esconden un mecanismo.",

  contacto: {
    correo: "daniel.victoriano@mail.udp.cl",
    github: "https://github.com/Lechugaluminio",
    instagram: "",                       // TODO
    linkedin: "https://www.linkedin.com/in/daniel-victoriano-05307a404/",
    cv: ""                               // TODO "assets/doc/cv.pdf"
  },

  /* Categorías de la landing. El orden aquí es el orden del menú. */
  categorias: [
    { id: "muebles", letra: "A", nombre: "Objetos",  bajada: "Muebles y lámparas: el material decide la forma." },
    { id: "digital", letra: "B", nombre: "Digital",  bajada: "Experiencias en pantalla: gesto, imagen y sonido." }
  ],

  /* Proyectos. Para agregar uno: copia un bloque, cambia el slug y crea
     proyectos/<slug>.html a partir de proyectos/_plantilla.html */
  proyectos: [
    {
      slug: "gestos",
      categoria: "digital",
      titulo: "Calabozo por gestos",
      subtitulo: "Gestos",
      origen: "Curso DPPI · T02",
      anio: "2026",
      resumen: "Cada gesto de la mano frente a la cámara abre una puerta de un calabozo; detrás hay una trampa, una araña, una hoguera o un callejón sin salida.",
      herramientas: "JavaScript, MediaPipe (manos y cara), GitHub Pages",
      rol: "Concepto, gestos y código",
      repo: "https://github.com/Lechugaluminio/gatos",
      demo: "https://lechugaluminio.github.io/gatos/dppi-tarea-02/",
      portada: "assets/img/gestos/portada.jpg",
      video: "assets/video/gestos.mp4"
    },
    {
      slug: "lanzamiento-cuchillos",
      categoria: "digital",
      titulo: "Lanzamiento No-Spin",
      subtitulo: "Simulador de lanzamiento de cuchillos",
      origen: "Curso DPPI · E02",
      anio: "2026",
      resumen: "Un simulador de lanzamiento de cuchillos sin giro: se lanza con el brazo frente a la cámara y el cuchillo se clava en una diana. Dos jugadores, todo con el cuerpo.",
      herramientas: "JavaScript, MediaPipe Holistic, Canvas, Web Audio, GitHub Pages",
      rol: "Concepto, interacción y código",
      repo: "https://github.com/Lechugaluminio/pinturasycuchillos",
      demo: "https://lechugaluminio.github.io/pinturasycuchillos/cv-apps/lanzamientos/",
      portada: "assets/img/lanzamiento-cuchillos/portada.jpg",
      video: "assets/video/lanzamiento-cuchillos.mp4"
    },
    {
      slug: "pintura-con-luz",
      categoria: "digital",
      titulo: "Pintura con luz",
      subtitulo: "Air Canvas",
      origen: "Curso DPPI · E02",
      anio: "2026",
      resumen: "Con una linterna se dibuja en el aire: la cámara sigue el punto de luz y deja una estela de color. Si la luz se detiene, la obra se guarda sola.",
      herramientas: "JavaScript, Canvas, cámara web, GitHub Pages",
      rol: "Concepto, interacción y código",
      repo: "https://github.com/Lechugaluminio/pinturasycuchillos",
      demo: "https://lechugaluminio.github.io/pinturasycuchillos/cv-apps/light_painting/",
      portada: "assets/img/pintura-con-luz/portada.jpg",
      video: "assets/video/pintura-con-luz.mp4"
    },
    {
      slug: "escuchar-la-imagen",
      categoria: "digital",
      titulo: "Turbulencia armónica",
      subtitulo: "Escuchar la imagen",
      origen: "Curso DPPI · E03 + T06",
      anio: "2026",
      resumen: "El humo de una vela se vuelve coro: una plataforma web que escucha el movimiento de la imagen y lo traduce en voces.",
      herramientas: "JavaScript, Web Audio, video, GitHub Pages",
      rol: "Concepto, registro, sonido y código",
      repo: "https://github.com/Lechugaluminio/oir-la-luz",
      demo: "https://lechugaluminio.github.io/oir-la-luz/",
      portada: "assets/img/escuchar-la-imagen/portada.jpg",
      video: "assets/video/escuchar-la-imagen.mp4"
    },
    {
      slug: "tocar-la-imagen",
      categoria: "digital",
      titulo: "MARTE",
      subtitulo: "Tocar la imagen",
      origen: "Curso DPPI · E04",
      anio: "2026",
      resumen: "Varios teléfonos controlan juntos el brazo robótico de una sonda en Marte. Si los operadores no se ponen de acuerdo, la señal se llena de interferencia.",
      herramientas: "JavaScript, MQTT (EMQX), sensores del teléfono, GitHub Pages",
      rol: "Concepto, interacción, sonido y código",
      repo: "https://github.com/Lechugaluminio/tacto",
      demo: "https://lechugaluminio.github.io/tacto/",
      portada: "assets/img/tocar-la-imagen/portada.jpg",
      video: "assets/video/tocar-la-imagen.mp4"
    },
    {
      slug: "kawchu",
      categoria: "muebles",
      titulo: "Kawchu",
      subtitulo: "Tubo de acero curvado y caucho. Nada más.",
      origen: "Escuela de Diseño UDP",
      anio: "2026-1",
      resumen: "Un taburete cuyo asiento es una cámara de bicicleta estirada sobre acero. Los pliegues de la goma sostienen el cuerpo sin pegamento ni tornillos.",
      herramientas: "Cámara de carretilla y perfil tubular de acero doblado",   // TODO confirmar "carretilla"
      rol: "Diseño y fabricación en equipo",
      equipo: "Daniel Victoriano, Monserrat Barrios y Pedro Farías",
      docentes: "Juan Manuel Irie, Vicente Stephens y Margarita Talep",
      repo: "",
      demo: "",
      portada: "assets/img/kawchu/portada.jpg",
      video: "assets/video/kawchu.mp4"
    },
    {
      slug: "stigma",
      categoria: "muebles",
      titulo: "Stigma",
      origen: "Escuela de Diseño UDP",
      anio: "2026-1",
      resumen: "Una lámpara de muro hecha con un tubo de canaleta de PVC, comprimido con calor hasta plegarse. La espiral se enciende desde adentro.",
      herramientas: "Tubo de PVC de canaleta Ø80 mm, calor focalizado, compresión axial",
      rol: "Diseño y fabricación en equipo",
      equipo: "Daniel Victoriano, Monserrat Barrios y Pedro Farías",
      docentes: "Juan Manuel Irie, Vicente Stephens y Margarita Talep",
      repo: "",
      demo: "",
      portada: "assets/img/stigma/portada.jpg",
      video: "assets/video/stigma.mp4"
    }
  ],

  /* PENDIENTES: proyectos que aún no se publican. No aparecen en el menú ni en
     la landing. Para publicar uno, muévelo al arreglo "proyectos" de arriba y
     devuelve su página desde _pendientes/ a proyectos/. */
  pendientes: [
    {
      slug: "herramientas-sketch",
      categoria: "digital",
      titulo: "Herramientas para Sketch",
      origen: "Proyecto personal",
      anio: "2026",
      resumen: "Pequeños instrumentos visuales en HTML que reaccionan a la cámara y al audio, hechos para la plataforma Sketch.",
      herramientas: "HTML, Canvas, JavaScript, Web Audio",
      rol: "Diseño y código",
      repo: "",
      demo: "",                          // TODO link directo a tu herramienta en tools.sketchdesign.club
      portada: "assets/img/herramientas-sketch/portada.jpg",
      video: "assets/video/herramientas-sketch.mp4"
    },
    {
      slug: "taburete-rotula",
      categoria: "muebles",
      titulo: "Taburete rótula",
      origen: "Proyecto personal",
      anio: "2026",
      resumen: "Un taburete de aluminio cuyo asiento descansa sobre una esfera: se inclina y gira con el cuerpo de quien se sienta.",
      herramientas: "Rhino 8, fundición en arena con plumavit perdido, torneado",
      rol: "Diseño, fundición y prototipado",
      repo: "",
      demo: "",                          // objeto físico: el video y las fotos reemplazan la experiencia
      portada: "assets/img/taburete-rotula/portada.jpg",
      video: "assets/video/taburete-rotula.mp4"
    },
    {
      slug: "taburete-colihue",
      categoria: "muebles",
      titulo: "Taburete de colihue",
      origen: "Proyecto personal",
      anio: "2026",
      resumen: "Una sola vara de colihue curvada con calor que es pata, asiento y pata. Una búsqueda para curvar un material vivo de forma repetible.",
      herramientas: "Colihue, soplete, plantillas de curvado, cable de acero",
      rol: "Diseño, curvado y prototipado",
      repo: "",
      demo: "",
      portada: "assets/img/taburete-colihue/portada.jpg",
      video: "assets/video/taburete-colihue.mp4"
    }
  ]
};
