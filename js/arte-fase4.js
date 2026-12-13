/* Generado por scripts/integrar-fase4.py el 13/12/2026 12:02 (hora de Madrid) con el arte de la fase 4 de Camachin. No editar a mano. */
(function (A, F) {
  for (const k of Object.keys(F)) { if (F[k] && typeof F[k] === "object" && !Array.isArray(F[k])) { A[k] = A[k] || {}; for (const j of Object.keys(F[k])) A[k][j] = F[k][j]; } else A[k] = F[k]; }
  document.documentElement.classList.add("arte-vikingos", "arte-hielo", "arte-arbol");
})(window.PB_ARTE, {
 "peaky": {
  "4": "img/fase4/peaky_vikinga.png"
 },
 "potenciadores": {
  "ola": "img/fase4/habilidad_ola.png",
  "escudo": "img/fase4/habilidad_escudo.png"
 },
 "reliquias": {
  "4": {
   "cohete_h": "img/fase4/reliquia_hacha_h.png",
   "cohete_v": "img/fase4/reliquia_hacha_v.png",
   "bomba": "img/fase4/reliquia_cuerno_fuego.png",
   "disco": "img/fase4/reliquia_amuleto_mjolnir.png"
  }
 },
 "tiras": {
  "tira_fiordo": "img/fase4/tira_fiordo.jpg",
  "tira_bosque_nevado": "img/fase4/tira_bosque_nevado.jpg",
  "tira_aldea_vikinga": "img/fase4/tira_aldea_vikinga.jpg"
 },
 "transicionesMundo": {
  "4": [
   "img/fase4/transicion_vikingos_1.png",
   "img/fase4/transicion_vikingos_2.png"
  ]
 },
 "obstaculos": {
  "hielo": {
   "entera": "img/fase4/hielo_entero.png",
   "agrietada": "img/fase4/hielo_agrietado.png"
  }
 },
 "capas": {
  "hielo2": "img/fase4/hielo_entero.png",
  "hielo1": "img/fase4/hielo_agrietado.png",
  "cadena": "img/fase4/cadena.png",
  "cadena_rota": "img/fase4/cadena_rota.png"
 },
 "arena": {
  "1": "img/fase4/arena_1.png",
  "2": "img/fase4/arena_2.png"
 },
 "jefes": {
  "draugr": {
   "normal": "img/fase4/minijefe_draugr_normal.png",
   "golpe": "img/fase4/minijefe_draugr_golpe.png"
  },
  "kraken": {
   "normal": "img/fase4/jefe_kraken_normal.png",
   "golpe": "img/fase4/jefe_kraken_golpe.png"
  }
 },
 "marcos": {
  "4": {
   "img": "img/fase4/marco_vikingos.png",
   "corte": 447,
   "borde": 92,
   "fuera": 0.3
  }
 },
 "fondosNivel": {
  "4": "img/fase4/tira_fiordo.jpg"
 },
 "arbol": {
  "hueso": "img/fase4/hueso.png",
  "hueso_vacio": "img/fase4/hueso_vacio.png",
  "fondo": "img/fase4/fondo_arbol_v2.png",
  "iconos": {
   "hocico_fino": "img/fase4/arbol_hocico_fino.png",
   "rastreadora": "img/fase4/arbol_rastreadora.png",
   "buen_ojo": "img/fase4/arbol_buen_ojo.png",
   "instinto": "img/fase4/arbol_instinto.png",
   "mordisco": "img/fase4/arbol_mordisco.png",
   "cola_explosiva": "img/fase4/arbol_cola_explosiva.png",
   "ladrido": "img/fase4/arbol_ladrido.png",
   "furia": "img/fase4/arbol_furia.png",
   "merienda": "img/fase4/arbol_merienda.png",
   "hucha": "img/fase4/arbol_hucha.png",
   "segunda_oportunidad": "img/fase4/arbol_segunda_oportunidad.png",
   "mimos": "img/fase4/arbol_mimos.png"
  }
 }
});
