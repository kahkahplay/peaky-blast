/* kk-comun · kk-mapa-zigzag · posiciones de los niveles de un mapa vertical en zigzag (de abajo arriba), el camino SVG que los une
   y qué tira de fondo toca en cada tramo. Cualquier número de niveles. Sin DOM (navegador y Node). Origen: Peaky Blast 0.1.
   Uso: const M = KKMapaZigzag.crear({ niveles: 50, ancho: 400, sepY: 110, margen: 120, amplitud: 0.32, porOnda: 6 });
        M.alto, M.puntos[i] = { n, x, y }, M.camino() → 'M … C …', M.tiras(altoTira, numTiras) → [{ y, tira }] */
(function (g) {
  'use strict';
  function crear(o) {
    const n = Math.max(0, o.niveles | 0), ancho = o.ancho || 400, sepY = o.sepY || 110, margen = o.margen == null ? 120 : o.margen;
    const amp = (o.amplitud == null ? 0.32 : o.amplitud) * ancho, porOnda = o.porOnda || 6;
    const alto = margen * 2 + Math.max(0, n - 1) * sepY;
    const puntos = Array.from({ length: n }, (_, i) => ({ n: i + 1, x: Math.round(ancho / 2 + amp * Math.sin(i / porOnda * Math.PI * 2)), y: Math.round(alto - margen - i * sepY) }));
    function camino() {
      if (!puntos.length) return '';
      let d = 'M' + puntos[0].x + ' ' + puntos[0].y;
      for (let i = 1; i < puntos.length; i++) { const a = puntos[i - 1], b = puntos[i], my = (a.y + b.y) / 2; d += ' C' + a.x + ' ' + my + ' ' + b.x + ' ' + my + ' ' + b.x + ' ' + b.y; }
      return d;
    }
    function tiras(altoTira, numTiras) { const out = []; for (let y = alto, k = 0; y > 0; y -= altoTira, k++) out.push({ y: Math.max(0, y - altoTira), alto: Math.min(altoTira, y), arriba: y - altoTira, tira: k % numTiras }); return out; }
    const scrollPara = (nivel, altoVista) => { const p = puntos[Math.max(0, Math.min(n - 1, nivel - 1))]; return p ? Math.max(0, Math.min(alto - altoVista, p.y - altoVista / 2)) : 0; };
    return { alto, ancho, puntos, camino, tiras, scrollPara };
  }
  const API = { crear };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else g.KKMapaZigzag = API;
})(typeof window !== 'undefined' ? window : globalThis);
