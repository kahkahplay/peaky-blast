/* Generado por scripts/integrar-fase2.py el 12/12/2026 14:01 (hora de Madrid) con el arte de la fase 2 de Camachin.
   Sustituye a los provisionales de arte.js. No editar a mano: volver a ejecutar el script. */
(function (A, F) {
  for (const k of Object.keys(F)) { if (F[k] && typeof F[k] === "object" && !Array.isArray(F[k])) { A[k] = A[k] || {}; for (const j of Object.keys(F[k])) A[k][j] = F[k][j]; } else A[k] = F[k]; }
  document.documentElement.classList.add("arte-reliquias1", "arte-reliquias2", "arte-egipto", "arte-arenisca", "arte-mapamundi");
})(window.PB_ARTE, {
 "potenciadores": {
  "lanza": "img/fase2/habilidad_lanza.png",
  "hoguera": "img/fase2/habilidad_hoguera.png",
  "estampida": "img/fase2/habilidad_estampida.png",
  "pintura": "img/fase2/habilidad_pintura.png"
 },
 "reliquias": {
  "1": {
   "cohete_h": "img/fase2/reliquia_hueso_h.png",
   "cohete_v": "img/fase2/reliquia_hueso_v.png",
   "bomba": "img/fase2/reliquia_roca_volcanica.png",
   "disco": "img/fase2/reliquia_piedra_sol.png"
  },
  "2": {
   "cohete_h": "img/fase2/reliquia_escarabajo_h.png",
   "cohete_v": "img/fase2/reliquia_escarabajo_v.png",
   "bomba": "img/fase2/reliquia_vasija_fuego.png",
   "disco": "img/fase2/reliquia_ojo_horus.png"
  }
 },
 "tiras": {
  "tira_nilo": "img/fase2/tira_nilo.jpg",
  "tira_piramides": "img/fase2/tira_piramides.jpg",
  "tira_templo": "img/fase2/tira_templo.jpg"
 },
 "transicionesMundo": {
  "2": [
   "img/fase2/transicion_egipto_1.png",
   "img/fase2/transicion_egipto_2.png"
  ]
 },
 "obstaculos": {
  "arenisca": {
   "entera": "img/fase2/arenisca_entera.png",
   "agrietada": "img/fase2/arenisca_agrietada.png"
  }
 },
 "jefes": {
  "momia": {
   "normal": "img/fase2/minijefe_momia_normal.png",
   "golpe": "img/fase2/minijefe_momia_golpe.png"
  },
  "esfinge": {
   "normal": "img/fase2/jefe_esfinge_normal.png",
   "golpe": "img/fase2/jefe_esfinge_golpe.png"
  }
 },
 "mapamundi": {
  "fondo": "img/fase2/mapamundi.jpg",
  "tam": [
   1080,
   1920
  ],
  "iconos": {
   "prehistoria": "img/fase2/epoca_prehistoria.png",
   "egipto": "img/fase2/epoca_egipto.png",
   "grecia-roma": "img/fase2/epoca_grecia_roma.png",
   "vikingos": "img/fase2/epoca_vikingos.png",
   "edad-media": "img/fase2/epoca_edad_media.png",
   "japon": "img/fase2/epoca_japon.png",
   "piratas": "img/fase2/epoca_piratas.png",
   "oeste": "img/fase2/epoca_oeste.png",
   "industrial": "img/fase2/epoca_industrial.png",
   "futuro": "img/fase2/epoca_futuro.png"
  }
 }
});
