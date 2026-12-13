/* kk-comun · kk-mapa-mundos.js — Mapamundi de épocas/mundos: posiciones (de abajo arriba o las que marque la ilustración),
   camino SVG entre paradas y estado de cada una (actual · abierto · bloqueado · próximamente). Sin DOM (navegador y Node).
   Origen: Peaky Blast 0.2.2 (pantalla de mundos). */
(function (raiz, fabrica) { const M = fabrica(); if (typeof module === 'object' && module.exports) module.exports = M; else raiz.KKMapaMundos = M; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // Posiciones por defecto (fracciones 0-1): zigzag de abajo arriba, con margen arriba y abajo
  function posicionesDefecto(n, margen = 0.08) {
    const r = []; for (let i = 0; i < n; i++) { const y = n === 1 ? 0.5 : 1 - margen - i * (1 - 2 * margen) / (n - 1); r.push({ x: i % 2 ? 0.7 : 0.3, y }); } return r;
  }
  function curva(pts) { return pts.map((p, i) => i ? ' C' + pts[i - 1].x + ' ' + (pts[i - 1].y + p.y) / 2 + ' ' + p.x + ' ' + (pts[i - 1].y + p.y) / 2 + ' ' + p.x + ' ' + p.y : 'M' + p.x + ' ' + p.y).join(''); }
  // epocas: [{ id, nombre, mundo? }] (sin mundo = «Próximamente»). abierto(mundo) → bool. actual: id del mundo donde está el jugador.
  function crear({ epocas, ancho = 400, alto = 700, posiciones, actual = null, abierto = () => true }) {
    const pos = posiciones && posiciones.length >= epocas.length ? posiciones : posicionesDefecto(epocas.length);
    const puntos = epocas.map((e, i) => {
      const estado = !e.mundo ? 'proximamente' : !abierto(e.mundo) ? 'bloqueado' : e.mundo === actual ? 'actual' : 'abierto';
      return { i, id: e.id, nombre: e.nombre, mundo: e.mundo || null, estado, x: Math.round(pos[i].x * ancho), y: Math.round(pos[i].y * alto) };
    });
    const ultimoAbierto = puntos.reduce((u, p) => (p.estado === 'abierto' || p.estado === 'actual') ? p.i : u, -1);
    return { ancho, alto, puntos, camino: () => curva(puntos), caminoHecho: () => ultimoAbierto > 0 ? curva(puntos.slice(0, ultimoAbierto + 1)) : '',
      actual: () => puntos.find(p => p.estado === 'actual') || null, entrable: i => !!puntos[i] && (puntos[i].estado === 'abierto' || puntos[i].estado === 'actual') };
  }
  return { crear, posicionesDefecto };
});
