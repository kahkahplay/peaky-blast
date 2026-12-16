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

/* 0.2.9 · PROVISIONALES de los mundos 5 (Edad Media), 6 (Japón feudal) y 7 (Piratas) y de las Mejoras de Peaky.
   Reutilizan piezas que ya hay (teñidas por CSS: .mundo-5/6/7 y .provisional) o dibujos SVG marcados «PROV».
   scripts/integrar-fase8.py genera js/arte-fase8.js y sustituye cada pieza en cuanto Camachin la deja en fase8/. */
(function (A) {
  const T = { 5: ['tira_castillo', 'tira_aldea_medieval', 'tira_bosque_torreon'], 6: ['tira_templo_cerezos', 'tira_puente_rojo', 'tira_monte_fuji'], 7: ['tira_isla_tesoro', 'tira_puerto_pirata', 'tira_cubierta_galeon'] };
  const base = ['img/fondos/tira_volcan.jpg', 'img/fondos/tira_poblado.jpg', 'img/fondos/tira_selva.jpg'];
  for (const m of [5, 6, 7]) T[m].forEach((t, i) => { A.tiras[t] = base[i]; });
  A.provisionales = { tiras: { 5: true, 6: true, 7: true }, peaky: { 5: true, 6: true, 7: true }, reliquias: { 5: true, 6: true, 7: true }, marcos: { 5: true, 6: true, 7: true } };
  for (const m of [5, 6, 7]) { A.peaky[m] = 'img/fase4/peaky_vikinga.png'; A.reliquias[m] = { cohete_h: 'img/especiales/cohete.png', cohete_v: 'img/especiales/cohete.png', bomba: 'img/especiales/bomba.png', disco: 'img/especiales/bola_disco.png', provisional: true }; A.marcos[m] = null; }
  const prov = (n, g) => ({ normal: 'img/fase4/' + n + '_normal.png', golpe: 'img/fase4/' + n + '_golpe.png', provisional: true });
  Object.assign(A.jefes, { caballero: prov('minijefe_draugr'), dragon: prov('jefe_kraken'), ninja: prov('minijefe_draugr'), oni: prov('jefe_kraken'), calavera: prov('minijefe_draugr'), barco: prov('jefe_kraken') });
  A.obstaculos.barricada = { entera: 'img/cubos/piedra_entera.png', agrietada: 'img/cubos/piedra_agrietada.png', provisional: true };
  A.obstaculos.cofre = { entera: 'img/cubos/piedra_entera.png', agrietada: 'img/cubos/piedra_agrietada.png', provisional: true };
  A.obstaculos.sello = { entera: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%20256%20256'%3E%3Crect%20x%3D'19'%20y%3D'13'%20width%3D'217'%20height%3D'230'%20rx%3D'30'%20fill%3D'%238a8f96'%2F%3E%3Ccircle%20cx%3D'128'%20cy%3D'128'%20r%3D'88'%20fill%3D'rgba(200%2C20%2C30%2C.35)'%20stroke%3D'%23c8141e'%20stroke-width%3D'14'%2F%3E%3Ctext%20x%3D'128'%20y%3D'158'%20font-size%3D'92'%20text-anchor%3D'middle'%20fill%3D'%23c8141e'%20font-family%3D'serif'%20font-weight%3D'900'%3E%E5%B0%81%3C%2Ftext%3E%3C%2Fsvg%3E", agrietada: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%20256%20256'%3E%3Crect%20x%3D'19'%20y%3D'13'%20width%3D'217'%20height%3D'230'%20rx%3D'30'%20fill%3D'%238a8f96'%2F%3E%3Ccircle%20cx%3D'128'%20cy%3D'128'%20r%3D'88'%20fill%3D'rgba(200%2C20%2C30%2C.35)'%20stroke%3D'%23c8141e'%20stroke-width%3D'14'%2F%3E%3Ctext%20x%3D'128'%20y%3D'158'%20font-size%3D'92'%20text-anchor%3D'middle'%20fill%3D'%23c8141e'%20font-family%3D'serif'%20font-weight%3D'900'%3E%E5%B0%81%3C%2Ftext%3E%3C%2Fsvg%3E", provisional: true };
  A.capas = A.capas || {}; A.capas.sello = "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%20256%20256'%3E%3Ccircle%20cx%3D'128'%20cy%3D'128'%20r%3D'88'%20fill%3D'rgba(200%2C20%2C30%2C.28)'%20stroke%3D'%23c8141e'%20stroke-width%3D'14'%2F%3E%3Ccircle%20cx%3D'128'%20cy%3D'128'%20r%3D'66'%20fill%3D'none'%20stroke%3D'%23ffefc2'%20stroke-width%3D'4'%20stroke-dasharray%3D'10%208'%2F%3E%3Ctext%20x%3D'128'%20y%3D'158'%20font-size%3D'92'%20text-anchor%3D'middle'%20fill%3D'%23c8141e'%20font-family%3D'serif'%20font-weight%3D'900'%3E%E5%B0%81%3C%2Ftext%3E%3C%2Fsvg%3E";
  A.muro = { entera: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%20256%20256'%3E%3Crect%20x%3D'19'%20y%3D'13'%20width%3D'217'%20height%3D'230'%20rx%3D'14'%20fill%3D'%2355534f'%20stroke%3D'%231d1c1a'%20stroke-width%3D'8'%2F%3E%3Cg%20stroke%3D'%2326241f'%20stroke-width%3D'6'%20fill%3D'none'%3E%3Cpath%20d%3D'M23%2070H232M23%20128H232M23%20186H232'%2F%3E%3Cpath%20d%3D'M90%2017V70M165%2017V70M60%2070V128M128%2070V128M196%2070V128M90%20128V186M165%20128V186M60%20186V239M128%20186V239M196%20186V239'%2F%3E%3C%2Fg%3E%3Ctext%20x%3D'128'%20y%3D'150'%20font-size%3D'34'%20text-anchor%3D'middle'%20fill%3D'%23ffd54a'%20font-family%3D'sans-serif'%20font-weight%3D'700'%3EPROV%3C%2Ftext%3E%3C%2Fsvg%3E", agrietada: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%20256%20256'%3E%3Crect%20x%3D'19'%20y%3D'13'%20width%3D'217'%20height%3D'230'%20rx%3D'14'%20fill%3D'%2345433f'%20stroke%3D'%231d1c1a'%20stroke-width%3D'8'%2F%3E%3Cg%20stroke%3D'%2326241f'%20stroke-width%3D'6'%20fill%3D'none'%3E%3Cpath%20d%3D'M23%2070H232M23%20128H232M23%20186H232'%2F%3E%3C%2Fg%3E%3Cpath%20d%3D'M70%2020L110%2095L85%20140L130%20200L118%20240'%20stroke%3D'%230c0b0a'%20stroke-width%3D'9'%20fill%3D'none'%2F%3E%3Ctext%20x%3D'128'%20y%3D'150'%20font-size%3D'34'%20text-anchor%3D'middle'%20fill%3D'%23ffd54a'%20font-family%3D'sans-serif'%20font-weight%3D'700'%3EPROV%3C%2Ftext%3E%3C%2Fsvg%3E", provisional: true };
  Object.assign(A.potenciadores, { ariete: null, flechas: null, samurai: null, kamikaze: null, canonazo: null, ancla: null });
  A.mejoras = { ladrido_sonico: null, pelaje_duro: null };
  A.marea = { fila: null, flecha: null };   // marea por CSS hasta que llegue marea_fila.png y flecha_marea.png
})(window.PB_ARTE);
