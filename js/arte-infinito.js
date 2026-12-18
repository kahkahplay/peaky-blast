/* Peaky Blast 0.3.2 · arte del Jefe infinito (Camachin, PNG sin pérdida en www/img/infinito, copiado tal cual). */
(function (A) {
  const I = 'img/infinito/';
  const cara = n => ({ normal: I + 'anubark_' + n + '_normal.png', golpe: I + 'anubark_' + n + '_golpe.png' });
  A.infinito = {
    icono: I + 'inicio_jefe_infinito.png', iconoBloqueado: I + 'inicio_jefe_infinito_bloqueado.png',
    caras: { tranquilo: cara('tranquilo'), molesto: cara('molesto'), enfadado: cara('enfadado'), furioso: cara('furioso') },
    medallas: { bronce: I + 'medalla_bronce.png', plata: I + 'medalla_plata.png', oro: I + 'medalla_oro.png', diamante: I + 'medalla_diamante.png' },
    piedraDoble: { entera: I + 'piedra_doble_entera.png', agrietada: I + 'piedra_doble_agrietada.png' },
    blindado: { cerrado: I + 'cubo_blindado.png', abierto: I + 'cubo_blindado_abierto.png' },
    ataque: [1, 2, 3, 4, 5, 6, 7, 8].map(i => I + 'ataque_anubark_0' + i + '.png')
  };
  A.jefes.anubark = cara('tranquilo');
})(window.PB_ARTE);
