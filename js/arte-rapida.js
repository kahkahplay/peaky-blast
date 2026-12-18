/* Peaky Blast 0.3.0 · arte de la Partida rápida (Camachin, PNG sin pérdida en www/img/rapida, copiado tal cual).
   Disco (la pieza que limpia un color): estrella fugaz, elegida por Jose el 17/12/2026 (definitivo). */
(function (A) {
  const R = 'img/rapida/';
  A.rapida = {
    icono: R + 'inicio_partida_rapida.png', iconoBloqueado: R + 'inicio_partida_rapida_bloqueado.png',
    especiales: { cohete_h: R + 'cohete_h.png', cohete_v: R + 'cohete_v.png', bomba: R + 'bomba.png', disco: R + 'disco_estrella_fugaz.png' },
    estrella: R + 'estrella_contador.png', estrella32: R + 'estrella_contador_32.png'
  };
})(window.PB_ARTE);
