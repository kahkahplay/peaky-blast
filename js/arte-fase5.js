/* Generado por scripts/integrar-fase5.py el 13/12/2026 17:00 (hora de Madrid) con el arte de la fase 5 de Camachin. No editar a mano. */
(function (A, F) {
  for (const k of Object.keys(F)) { if (F[k] && typeof F[k] === "object" && !Array.isArray(F[k])) { A[k] = A[k] || {}; for (const j of Object.keys(F[k])) A[k][j] = F[k][j]; } else A[k] = F[k]; }
  document.documentElement.classList.add("arte-inicio5", "arena-v2");
})(window.PB_ARTE, {
 "inicio": {
  "fondo": "img/fase5/fondo_inicio.png",
  "boton": "img/fase5/boton_jugar.png",
  "iconos": {
   "tienda": "img/fase5/inicio_tienda.png",
   "habilidades": "img/fase5/inicio_habilidades.png",
   "stickers": "img/fase5/inicio_stickers.png",
   "ayudas": "img/fase5/inicio_ayudas.png",
   "ajustes": "img/fase5/inicio_ajustes.png",
   "acerca_de": "img/fase5/inicio_acerca_de.png"
  }
 },
 "arena": {
  "1": "img/fase5/arena_1_v2.png",
  "2": "img/fase5/arena_2_v2.png"
 }
});
