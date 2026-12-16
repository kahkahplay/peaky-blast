/* Generado por scripts/integrar-fase8.py el 16/12/2026 23:00 (hora de Madrid) con el arte de la fase 8 de Camachin. No editar a mano.
   Piezas que siguen provisionales: 2 (ver la salida del script). */
(function (A, F, C) {
  for (const k of Object.keys(F)) { if (F[k] && typeof F[k] === "object" && !Array.isArray(F[k])) { A[k] = A[k] || {}; for (const j of Object.keys(F[k])) { const v = F[k][j]; if (v && typeof v === "object" && !Array.isArray(v) && k === "provisionales") { A[k][j] = Object.assign(A[k][j] || {}, v); } else A[k][j] = v; } } else A[k] = F[k]; }
  if (C.length) document.documentElement.classList.add(...C);
})(window.PB_ARTE, {
 "peaky": {
  "5": "img/fase8/peaky_edad_media.png",
  "6": "img/fase8/peaky_japon.png",
  "7": "img/fase8/peaky_piratas.png"
 },
 "potenciadores": {
  "ariete": "img/fase8/habilidad_ariete.png",
  "flechas": "img/fase8/habilidad_flechas.png",
  "samurai": "img/fase8/habilidad_samurai.png",
  "kamikaze": "img/fase8/habilidad_kamikaze.png",
  "canonazo": "img/fase8/habilidad_canonazo.png",
  "ancla": "img/fase8/habilidad_ancla.png"
 },
 "reliquias": {
  "5": {
   "cohete_h": "img/fase8/reliquia_edad_media_h.png",
   "bomba": "img/fase8/reliquia_edad_media_bomba.png",
   "disco": "img/fase8/reliquia_edad_media_disco.png",
   "cohete_v": "img/fase8/reliquia_edad_media_v.png"
  },
  "6": {
   "cohete_h": "img/fase8/reliquia_japon_h.png",
   "bomba": "img/fase8/reliquia_japon_bomba.png",
   "disco": "img/fase8/reliquia_japon_disco.png",
   "cohete_v": "img/fase8/reliquia_japon_v.png"
  },
  "7": {
   "cohete_h": "img/fase8/reliquia_piratas_h.png",
   "bomba": "img/fase8/reliquia_piratas_bomba.png",
   "disco": "img/fase8/reliquia_piratas_disco.png",
   "cohete_v": "img/fase8/reliquia_piratas_v.png"
  }
 },
 "tiras": {
  "tira_castillo": "img/fase8/tira_castillo.png",
  "tira_aldea_medieval": "img/fase8/tira_aldea_medieval.png",
  "tira_bosque_torreon": "img/fase8/tira_bosque_torreon.png",
  "tira_templo_cerezos": "img/fase8/tira_templo_cerezos.png",
  "tira_puente_rojo": "img/fase8/tira_puente_rojo.png",
  "tira_monte_fuji": "img/fase8/tira_monte_fuji.png",
  "tira_isla_tesoro": "img/fase8/tira_isla_tesoro.png",
  "tira_puerto_pirata": "img/fase8/tira_puerto_pirata.png",
  "tira_cubierta_galeon": "img/fase8/tira_cubierta_galeon.png"
 },
 "transicionesMundo": {
  "5": [
   "img/fase8/transicion_edad_media_1.png",
   "img/fase8/transicion_edad_media_2.png"
  ],
  "6": [
   "img/fase8/transicion_japon_1.png",
   "img/fase8/transicion_japon_2.png"
  ],
  "7": [
   "img/fase8/transicion_piratas_1.png",
   "img/fase8/transicion_piratas_2.png"
  ]
 },
 "obstaculos": {
  "sello": {
   "entera": "img/fase8/sello.png",
   "agrietada": "img/fase8/sello.png",
   "provisional": false
  }
 },
 "capas": {
  "sello": "img/fase8/sello.png",
  "sello_roto": "img/fase8/sello_roto.png"
 },
 "jefes": {
  "caballero": {
   "normal": "img/fase8/jefe_caballero_normal.png",
   "golpe": "img/fase8/jefe_caballero_golpe.png",
   "provisional": false
  },
  "dragon": {
   "normal": "img/fase8/jefe_dragon_normal.png",
   "golpe": "img/fase8/jefe_dragon_golpe.png",
   "provisional": false
  },
  "ninja": {
   "normal": "img/fase8/jefe_ninja_normal.png",
   "golpe": "img/fase8/jefe_ninja_golpe.png",
   "provisional": false
  },
  "oni": {
   "normal": "img/fase8/jefe_oni_normal.png",
   "golpe": "img/fase8/jefe_oni_golpe.png",
   "provisional": false
  },
  "calavera": {
   "normal": "img/fase8/jefe_calavera_normal.png",
   "golpe": "img/fase8/jefe_calavera_golpe.png",
   "provisional": false
  },
  "barco": {
   "normal": "img/fase8/jefe_barco_normal.png",
   "golpe": "img/fase8/jefe_barco_golpe.png",
   "provisional": false
  }
 },
 "marcos": {
  "5": {
   "img": "img/fase8/marco_edad_media.png",
   "corte": 460,
   "borde": 95,
   "fuera": 0.3
  },
  "6": {
   "img": "img/fase8/marco_japon.png",
   "corte": 110,
   "borde": 23,
   "fuera": 0.3
  },
  "7": {
   "img": "img/fase8/marco_piratas.png",
   "corte": 84,
   "borde": 17,
   "fuera": 0.3
  }
 },
 "fondosNivel": {
  "5": "img/fase8/tira_castillo.png",
  "6": "img/fase8/tira_templo_cerezos.png",
  "7": "img/fase8/tira_isla_tesoro.png"
 },
 "provisionales": {
  "tiras": {
   "5": false,
   "6": false,
   "7": false
  },
  "peaky": {
   "5": false,
   "6": false,
   "7": false
  },
  "reliquias": {
   "5": false,
   "6": false,
   "7": false
  },
  "marcos": {
   "5": false,
   "6": false,
   "7": false
  }
 },
 "muro": {
  "entera": "img/fase8/muralla_entera.png",
  "agrietada": "img/fase8/muralla_agrietada.png",
  "provisional": false
 },
 "marea": {
  "fila": "img/fase8/marea_fila.png",
  "flecha": "img/fase8/flecha_marea.png"
 },
 "mejoras": {
  "ladrido_sonico": "img/fase8/mejora_ladrido_sonico.png",
  "pelaje_duro": "img/fase8/mejora_pelaje_duro.png"
 }
}, ["arte-edad-media", "arte-reliquias5", "arte-japon", "arte-reliquias6", "arte-sello", "arte-piratas", "arte-reliquias7", "arte-marea"]);
