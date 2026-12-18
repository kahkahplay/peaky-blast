/* Generado por scripts/integrar-fase9.py el 17/12/2026 10:37 (hora de Madrid) con el arte de la fase 9 de Camachin. No editar a mano.
   Piezas que siguen provisionales: ninguna. */
(function (A, F, C) {
  for (const k of Object.keys(F)) { if (F[k] && typeof F[k] === "object" && !Array.isArray(F[k])) { A[k] = A[k] || {}; for (const j of Object.keys(F[k])) { const v = F[k][j]; if (v && typeof v === "object" && !Array.isArray(v) && k === "provisionales") { A[k][j] = Object.assign(A[k][j] || {}, v); } else A[k][j] = v; } } else A[k] = F[k]; }
  if (C.length) document.documentElement.classList.add(...C);
})(window.PB_ARTE, {
 "peaky": {
  "8": "img/fase9/peaky_oeste.png",
  "9": "img/fase9/peaky_industrial.png",
  "10": "img/fase9/peaky_futuro.png"
 },
 "potenciadores": {
  "bisontes": "img/fase9/habilidad_bisontes.png",
  "herradura": "img/fase9/habilidad_herradura.png",
  "vapor": "img/fase9/habilidad_vapor.png",
  "cinta": "img/fase9/habilidad_cinta.png",
  "laser": "img/fase9/habilidad_laser.png",
  "teletransporte": "img/fase9/habilidad_teletransporte.png"
 },
 "reliquias": {
  "8": {
   "cohete_h": "img/fase9/reliquia_oeste_h.png",
   "cohete_v": "img/fase9/reliquia_oeste_v.png",
   "bomba": "img/fase9/reliquia_oeste_bomba.png",
   "disco": "img/fase9/reliquia_oeste_disco.png"
  },
  "9": {
   "cohete_h": "img/fase9/reliquia_industrial_h.png",
   "cohete_v": "img/fase9/reliquia_industrial_v.png",
   "bomba": "img/fase9/reliquia_industrial_bomba.png",
   "disco": "img/fase9/reliquia_industrial_disco.png"
  },
  "10": {
   "cohete_h": "img/fase9/reliquia_futuro_h.png",
   "cohete_v": "img/fase9/reliquia_futuro_v.png",
   "bomba": "img/fase9/reliquia_futuro_bomba.png",
   "disco": "img/fase9/reliquia_futuro_disco.png"
  }
 },
 "tiras": {
  "tira_desierto_cactus": "img/fase9/tira_desierto_cactus.png",
  "tira_pueblo_oeste": "img/fase9/tira_pueblo_oeste.png",
  "tira_canon_atardecer": "img/fase9/tira_canon_atardecer.png",
  "tira_fabrica_chimeneas": "img/fase9/tira_fabrica_chimeneas.png",
  "tira_estacion_tren": "img/fase9/tira_estacion_tren.png",
  "tira_taller_inventor": "img/fase9/tira_taller_inventor.png",
  "tira_ciudad_neon": "img/fase9/tira_ciudad_neon.png",
  "tira_estacion_espacial": "img/fase9/tira_estacion_espacial.png",
  "tira_planeta_alienigena": "img/fase9/tira_planeta_alienigena.png"
 },
 "transicionesMundo": {
  "8": [
   "img/fase9/transicion_oeste_1.png",
   "img/fase9/transicion_oeste_2.png"
  ],
  "9": [
   "img/fase9/transicion_industrial_1.png",
   "img/fase9/transicion_industrial_2.png"
  ],
  "10": [
   "img/fase9/transicion_futuro_1.png",
   "img/fase9/transicion_futuro_2.png"
  ]
 },
 "transicionAjuste": {
  "9": {
   "escala": 1.8,
   "bajar": 30
  },
  "10": {
   "escala": 1.8,
   "bajar": 30
  }
 },
 "obstaculos": {
  "lazo": {
   "entera": "img/fase9/lazo_2.png",
   "agrietada": "img/fase9/lazo_1.png",
   "provisional": false
  },
  "engranaje": {
   "entera": "img/fase9/engranaje_2.png",
   "agrietada": "img/fase9/engranaje_1.png",
   "provisional": false
  },
  "campo": {
   "entera": "img/fase9/campo_2.png",
   "agrietada": "img/fase9/campo_1.png",
   "provisional": false
  }
 },
 "capas": {
  "lazo2": "img/fase9/lazo_2.png",
  "lazo1": "img/fase9/lazo_1.png",
  "engranaje2": "img/fase9/engranaje_2.png",
  "engranaje1": "img/fase9/engranaje_1.png",
  "campo2": "img/fase9/campo_2.png",
  "campo1": "img/fase9/campo_1.png"
 },
 "jefes": {
  "bandido": {
   "normal": "img/fase9/jefe_bandido_normal.png",
   "golpe": "img/fase9/jefe_bandido_golpe.png",
   "provisional": false
  },
  "tren": {
   "normal": "img/fase9/jefe_tren_normal.png",
   "golpe": "img/fase9/jefe_tren_golpe.png",
   "provisional": false
  },
  "automata": {
   "normal": "img/fase9/jefe_automata_normal.png",
   "golpe": "img/fase9/jefe_automata_golpe.png",
   "provisional": false
  },
  "maquina": {
   "normal": "img/fase9/jefe_maquina_normal.png",
   "golpe": "img/fase9/jefe_maquina_golpe.png",
   "provisional": false
  },
  "centinela": {
   "normal": "img/fase9/jefe_centinela_normal.png",
   "golpe": "img/fase9/jefe_centinela_golpe.png",
   "provisional": false
  },
  "nave": {
   "normal": "img/fase9/jefe_nave_normal.png",
   "golpe": "img/fase9/jefe_nave_golpe.png",
   "provisional": false
  }
 },
 "marcos": {
  "8": {
   "img": "img/fase9/marco_oeste.png",
   "corte": 117,
   "borde": 24,
   "fuera": 0.3
  },
  "9": {
   "img": "img/fase9/marco_industrial.png",
   "corte": 117,
   "borde": 24,
   "fuera": 0.3
  },
  "10": {
   "img": "img/fase9/marco_futuro.png",
   "corte": 85,
   "borde": 17,
   "fuera": 0.3
  }
 },
 "fondosNivel": {
  "8": "img/fase9/tira_desierto_cactus.png",
  "9": "img/fase9/tira_fabrica_chimeneas.png",
  "10": "img/fase9/tira_ciudad_neon.png"
 },
 "provisionales": {
  "tiras": {
   "8": false,
   "9": false,
   "10": false
  },
  "peaky": {
   "8": false,
   "9": false,
   "10": false
  },
  "reliquias": {
   "8": false,
   "9": false,
   "10": false
  },
  "marcos": {
   "8": false,
   "9": false,
   "10": false
  }
 }
}, ["arte-oeste", "arte-reliquias8", "arte-lazo", "arte-industrial", "arte-reliquias9", "arte-engranaje", "arte-futuro", "arte-reliquias10", "arte-campo"]);
