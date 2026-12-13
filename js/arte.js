/* Peaky Blast · ARTE: todas las rutas de imágenes en un solo sitio (ver ARTE.md). Para cambiar una pieza, sustituye el archivo
   con el mismo nombre o cambia aquí la ruta. Arte de Camachin (fase 1, Prehistoria).
   0.2.2: el arte de Egipto y del mapamundi (fase 2) aún no ha llegado; van PROVISIONALES marcados con «provisional» (ver ARTE.md: rutas finales). */
window.PB_ARTE = {
  logo: 'img/identidad/logo_peaky_blast.png',
  icono: 'img/identidad/icono_app_1024.png',
  cubos: { rojo: 'img/cubos/cubo_rojo.png', azul: 'img/cubos/cubo_azul.png', verde: 'img/cubos/cubo_verde.png', amarillo: 'img/cubos/cubo_amarillo.png', morado: 'img/cubos/cubo_morado.png', naranja: 'img/cubos/cubo_naranja.png' },
  especiales: { cohete_h: 'img/especiales/cohete.png', cohete_v: 'img/especiales/cohete.png', bomba: 'img/especiales/bomba.png', disco: 'img/especiales/bola_disco.png' },
  tiras: { tira_selva: 'img/fondos/tira_selva.jpg', tira_poblado: 'img/fondos/tira_poblado.jpg', tira_volcan: 'img/fondos/tira_volcan.jpg',
    // PROVISIONAL Egipto (el arte real llega con arte-fase2.js); se tiñen con CSS (.mundo-2)
    tira_nilo: 'img/fondos/tira_selva.jpg', tira_piramides: 'img/fondos/tira_volcan.jpg', tira_templo: 'img/fondos/tira_poblado.jpg',
    // PROVISIONAL Grecia y Roma (0.2.3; el arte real llega con arte-fase3.js); se tiñen con CSS (.mundo-3)
    tira_olivar_costa: 'img/fondos/tira_poblado.jpg', tira_ciudad_templo: 'img/fondos/tira_volcan.jpg', tira_coliseo: 'img/fondos/tira_selva.jpg' },
  // Fondo de la pantalla de nivel por mundo (si falta, la primera tira del mundo)
  fondosNivel: { 1: 'img/fondos/tira_selva.jpg' },
  // Marco del tablero por mundo: recuadro de 9 trozos { img, corte (px del original), borde (px en pantalla) }. null = marco provisional por CSS
  marcos: { 1: null, 2: null, 3: null },
  tiraTam: [1080, 1920], tiraNiebla: 200, tiraSolape: 360,
  transiciones: ['img/fondos/transicion_1.png', 'img/fondos/transicion_2.png'], transicionTam: [1080, 600], transicionBajar: 30,
  // Egipto (0.2.2): franjas algo más altas y bajadas para tapar la banda fina de niebla de la tira de abajo
  transicionAjuste: { 2: { escala: 1.3, bajar: 60 } },
  // Piedra del tablero: entera y agrietada (cuando le queda 1 de vida). Mientras no llegue la de Camachin, provisional pintada por código
  piedra: { entera: 'img/cubos/piedra_entera.png', agrietada: 'img/cubos/piedra_agrietada.png' },
  jefes: {
    tigre: { normal: 'img/jefes/minijefe_tigre_normal.png', golpe: 'img/jefes/minijefe_tigre_golpe.png' },
    mamut: { normal: 'img/jefes/jefe_mamut_furioso_normal.png', golpe: 'img/jefes/jefe_mamut_furioso_golpe.png' },
    // PROVISIONALES (final: img/egipto/minijefe_momia_normal.png/_golpe.png y img/egipto/jefe_esfinge_normal.png/_golpe.png)
    momia: { normal: 'img/jefes/minijefe_tigre_normal.png', golpe: 'img/jefes/minijefe_tigre_golpe.png', provisional: true },
    esfinge: { normal: 'img/jefes/jefe_mamut_furioso_normal.png', golpe: 'img/jefes/jefe_mamut_furioso_golpe.png', provisional: true },
    // PROVISIONALES Grecia y Roma (0.2.3)
    minotauro: { normal: 'img/jefes/minijefe_tigre_normal.png', golpe: 'img/jefes/minijefe_tigre_golpe.png', provisional: true },
    hidra: { normal: 'img/jefes/jefe_mamut_furioso_normal.png', golpe: 'img/jefes/jefe_mamut_furioso_golpe.png', provisional: true }
  },
  // Obstáculo de cada mundo (arenisca PROVISIONAL: la piedra teñida por CSS; final: img/egipto/arenisca_entera.png y arenisca_agrietada.png)
  obstaculos: { piedra: { entera: 'img/cubos/piedra_entera.png', agrietada: 'img/cubos/piedra_agrietada.png' }, arenisca: { entera: 'img/cubos/piedra_entera.png', agrietada: 'img/cubos/piedra_agrietada.png', provisional: true },
    marmol: { entera: 'img/cubos/piedra_entera.png', agrietada: 'img/cubos/piedra_agrietada.png', provisional: true } },
  // Reliquias por mundo (Prehistoria: hueso volador, roca volcánica, piedra del sol · Egipto PROVISIONAL: escarabajo, vasija de fuego, ojo de Horus)
  reliquias: {
    1: { cohete_h: 'img/especiales/cohete.png', cohete_v: 'img/especiales/cohete.png', bomba: 'img/especiales/bomba.png', disco: 'img/especiales/bola_disco.png' },
    2: { cohete_h: 'img/especiales/cohete.png', cohete_v: 'img/especiales/cohete.png', bomba: 'img/especiales/bomba.png', disco: 'img/especiales/bola_disco.png', provisional: true },
    3: { cohete_h: 'img/especiales/cohete.png', cohete_v: 'img/especiales/cohete.png', bomba: 'img/especiales/bomba.png', disco: 'img/especiales/bola_disco.png', provisional: true }
  },
  // Mapamundi: ilustración e iconos de las 10 épocas (PROVISIONAL por CSS hasta que llegue fondo e iconos de Camachin).
  // posiciones: fracciones 0-1 sobre la ilustración (null = zigzag por defecto de kk-mapa-mundos)
  mapamundi: { fondo: null, posiciones: null, iconos: {} },
  // Peaky de cada mundo (0.2.3): 1 cavernícola, 2 egipcia, 3 griega (hasta que llegue su arte, la cavernícola)
  peaky: { 1: 'img/personaje/peaky_cavernicola.png', 2: 'img/personaje/peaky_cavernicola.png', 3: 'img/personaje/peaky_cavernicola.png' },
  // Provisionales hechos con CSS (sin imagen todavía): piedra, candado, estrella, moneda, martillo y barajar (ver ARTE.md)
  potenciadores: { martillo: null, bomba: 'img/especiales/bomba.png', barajar: null, lanza: null, hoguera: null, estampida: null, pintura: null, rayo: null, catapulta: null }
};
