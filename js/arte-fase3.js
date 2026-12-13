/* Generado por scripts/integrar-fase3.py el 13/12/2026 00:30 (hora de Madrid) con el arte de la fase 3 de Camachin. No editar a mano. */
(function (A, F) {
  for (const k of Object.keys(F)) { if (F[k] && typeof F[k] === "object" && !Array.isArray(F[k])) { A[k] = A[k] || {}; for (const j of Object.keys(F[k])) A[k][j] = F[k][j]; } else A[k] = F[k]; }
  document.documentElement.classList.add("arte-grecia", "arte-marmol", "arte-reliquias3", "arte-marcos");
})(window.PB_ARTE, {
 "peaky": {
  "2": "img/fase3/peaky_egipcia.png",
  "3": "img/fase3/peaky_griega.png"
 },
 "potenciadores": {
  "martillo": "img/fase3/habilidad_martillo.png",
  "barajar": "img/fase3/habilidad_barajar.png",
  "rayo": "img/fase3/habilidad_rayo.png",
  "catapulta": "img/fase3/habilidad_catapulta.png"
 },
 "reliquias": {
  "3": {
   "cohete_h": "img/fase3/reliquia_jabalina_h.png",
   "cohete_v": "img/fase3/reliquia_jabalina_v.png",
   "bomba": "img/fase3/reliquia_anfora_fuego.png",
   "disco": "img/fase3/reliquia_corona_laurel.png"
  }
 },
 "tiras": {
  "tira_olivar_costa": "img/fase3/tira_olivar_costa.jpg",
  "tira_ciudad_templo": "img/fase3/tira_ciudad_templo.jpg",
  "tira_coliseo": "img/fase3/tira_coliseo.jpg"
 },
 "transicionesMundo": {
  "3": [
   "img/fase3/transicion_grecia_1.png",
   "img/fase3/transicion_grecia_2.png"
  ]
 },
 "obstaculos": {
  "marmol": {
   "entera": "img/fase3/marmol_entero.png",
   "agrietada": "img/fase3/marmol_agrietado.png"
  }
 },
 "jefes": {
  "minotauro": {
   "normal": "img/fase3/minijefe_minotauro_normal.png",
   "golpe": "img/fase3/minijefe_minotauro_golpe.png"
  },
  "hidra": {
   "normal": "img/fase3/jefe_hidra_normal.png",
   "golpe": "img/fase3/jefe_hidra_golpe.png"
  }
 },
 "marcos": {
  "1": {
   "img": "img/fase3/marco_prehistoria.png",
   "corte": 150,
   "borde": 26,
   "fuera": 0.8
  },
  "2": {
   "img": "img/fase3/marco_egipto.png",
   "corte": 132,
   "borde": 28,
   "fuera": 0.5
  },
  "3": {
   "img": "img/fase3/marco_grecia_roma.png",
   "corte": 175,
   "borde": 35,
   "fuera": 0.42
  }
 },
 "fondosNivel": {
  "3": "img/fase3/tira_olivar_costa.jpg"
 }
});
