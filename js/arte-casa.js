/* Peaky Blast 0.3.2 · arte de la Casa de Peaky (Camachin, copiado sin pérdida en www/img/casa/). */
(function (A) {
  const C = 'img/casa/';
  A.casa = {
    fondo: C + 'salon_fondo.jpg',
    icono: C + 'inicio_casa.png',
    iconoBloqueado: C + 'inicio_casa_bloqueado.png',
    objetos: {
      cama: { sencilla: C + 'cama_sencilla.png', chula: C + 'cama_chula.png', lujo: C + 'cama_lujo.png' },
      comedero: { sencilla: C + 'comedero_sencillo.png', chula: C + 'comedero_chulo.png', lujo: C + 'comedero_lujo.png' },
      juguetes: { sencilla: C + 'juguetes_sencillo.png', chula: C + 'juguetes_chulo.png', lujo: C + 'juguetes_lujo.png' },
      sofa: { sencilla: C + 'sofa_sencillo.png', chula: C + 'sofa_chulo.png', lujo: C + 'sofa_lujo.png' },
      alfombra: { sencilla: C + 'alfombra_sencilla.png', chula: C + 'alfombra_chula.png', lujo: C + 'alfombra_lujo.png' },
      cuadro: { sencilla: C + 'cuadro_sencillo.png', chula: C + 'cuadro_chulo.png', lujo: C + 'cuadro_lujo.png' }
    },
    peaky: {
      durmiendo: C + 'peaky_durmiendo.png',
      comiendo: C + 'peaky_comiendo.png',
      jugando: C + 'peaky_jugando.png',
      quieta: C + 'peaky_quieta.png'
    },
    // Coordenadas normalizadas (0..1) sobre salon_fondo.jpg (1080x1920), de casa/posiciones.json
    posiciones: {
      huecos: {
        cuadro:   { x: 0.50, y: 0.305, ancho: 0.34, alto: 0.195, ancla: 'centro',       capa: 1 },
        alfombra: { x: 0.50, y: 0.745, ancho: 0.54, alto: 0.235, ancla: 'centro',       capa: 2 },
        sofa:     { x: 0.50, y: 0.650, ancho: 0.56, alto: 0.200, ancla: 'centro_abajo', capa: 3, sombra: true },
        cama:     { x: 0.20, y: 0.795, ancho: 0.34, alto: 0.145, ancla: 'centro_abajo', capa: 4, sombra: true },
        comedero: { x: 0.79, y: 0.760, ancho: 0.26, alto: 0.105, ancla: 'centro_abajo', capa: 5, sombra: true },
        juguetes: { x: 0.78, y: 0.875, ancho: 0.24, alto: 0.115, ancla: 'centro_abajo', capa: 6, sombra: true }
      },
      peaky: {
        durmiendo: { x: 0.20, y: 0.750, ancho: 0.26, alto: 0.100, ancla: 'centro_abajo', capa: 7, hueco: 'cama' },
        comiendo:  { x: 0.66, y: 0.785, ancho: 0.27, alto: 0.140, ancla: 'centro_abajo', capa: 7, hueco: 'comedero' },
        jugando:   { x: 0.54, y: 0.875, ancho: 0.30, alto: 0.175, ancla: 'centro_abajo', capa: 7, hueco: 'juguetes' },
        quieta:    { x: 0.49, y: 0.820, ancho: 0.25, alto: 0.195, ancla: 'centro_abajo', capa: 7, hueco: 'alfombra' }
      }
    }
  };
})(window.PB_ARTE);
