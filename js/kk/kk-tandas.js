/* kk-comun · kk-tandas.js · «1 de cada N, al azar dentro de cada tanda» (premios espaciados sin rachas raras).
   Cada tanda de «tamano» premios lleva exactamente «especiales» premios especiales en posiciones al azar; al acabar la tanda empieza otra.
   El estado es un objeto JSON pequeño que la app guarda donde quiera (null = empezar tanda nueva). Sin DOM (navegador y Node).
   Origen: Peaky Blast 0.3.0 (Partida rápida: de cada 5 mapas ganados, 4 dan monedas y 1 da una Peaky chuche).
   Uso: const r = KKTandas.siguiente(estado, { tamano: 5, especiales: 1, azar }); guardar r.estado; if (r.especial) … else … */
(function (g) {
  'use strict';
  const numAzar = az => typeof az === 'function' ? az : (az && typeof az.siguiente === 'function') ? () => az.siguiente() : Math.random;
  function nuevaTanda(n, k, az) {
    const pos = Array.from({ length: n }, (_, j) => j);
    for (let j = n - 1; j > 0; j--) { const r = Math.floor(az() * (j + 1)); [pos[j], pos[r]] = [pos[r], pos[j]]; }
    return { i: 0, n, marcas: pos.slice(0, k).sort((a, b) => a - b) };
  }
  const valido = (e, n) => !!e && typeof e === 'object' && Number.isInteger(e.i) && e.i >= 0 && e.i < n && e.n === n && Array.isArray(e.marcas) && e.marcas.every(m => Number.isInteger(m) && m >= 0 && m < n);
  // Siguiente premio: { especial, posicion (0..n-1), finTanda, estado (para guardar; null al cerrar la tanda) }
  function siguiente(estado, opc = {}) {
    const n = Math.max(1, Math.floor(opc.tamano || 5)), k = Math.max(0, Math.min(n, opc.especiales == null ? 1 : Math.floor(opc.especiales))), az = numAzar(opc.azar);
    const e = valido(estado, n) ? { i: estado.i, n, marcas: estado.marcas.slice() } : nuevaTanda(n, k, az);
    const posicion = e.i, especial = e.marcas.includes(posicion); e.i++;
    const finTanda = e.i >= n;
    return { especial, posicion, finTanda, estado: finTanda ? null : e };
  }
  // Cuántos premios quedan en la tanda en curso y cuántos de ellos son especiales (para enseñarlo si se quiere)
  function quedan(estado, opc = {}) { const n = Math.max(1, Math.floor(opc.tamano || 5)), k = opc.especiales == null ? 1 : opc.especiales; if (!valido(estado, n)) return { premios: n, especiales: k }; return { premios: n - estado.i, especiales: estado.marcas.filter(m => m >= estado.i).length }; }
  const API = { siguiente, quedan };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else g.KKTandas = API;
})(typeof window !== 'undefined' ? window : globalThis);
