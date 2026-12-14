/* kk-comun · service worker de una PWA (generado por kk-pwa.mjs; no editar el sw.js generado). App: peakyblast · versión: 0.2.8-9-824e371dd6
   Precachea TODO para jugar sin conexión: primero el NÚCLEO (html, js, css, fuentes, sonidos, interfaz; si falla, no se instala)
   y después el RESTO por tandas (si alguno falla se reintenta y, si no, se guardará la primera vez que se use).
   Caché versionada: al publicar otra versión cambia el nombre, el SW nuevo queda «en espera» y la página avisa (KKPwa → SALTAR_ESPERA).
   Origen: Civili'k 0.10 (sw.plantilla.js) generalizado en Monster vs Aliens 0.5.1. */
'use strict';
const PREFIJO = 'peakyblast-', CACHE = PREFIJO + '0.2.8-9-824e371dd6';
const NUCLEO = ["./","./audio/sfx_bomba.m4a","./audio/sfx_bomba.ogg","./audio/sfx_clic.m4a","./audio/sfx_clic.ogg","./audio/sfx_cohete.m4a","./audio/sfx_cohete.ogg","./audio/sfx_derrota.m4a","./audio/sfx_derrota.ogg","./audio/sfx_deslizar.m4a","./audio/sfx_deslizar.ogg","./audio/sfx_disco.m4a","./audio/sfx_disco.ogg","./audio/sfx_error.m4a","./audio/sfx_error.ogg","./audio/sfx_especial.m4a","./audio/sfx_especial.ogg","./audio/sfx_jefe_ataque.m4a","./audio/sfx_jefe_ataque.ogg","./audio/sfx_jefe_golpe.m4a","./audio/sfx_jefe_golpe.ogg","./audio/sfx_romper_1.m4a","./audio/sfx_romper_1.ogg","./audio/sfx_romper_2.m4a","./audio/sfx_romper_2.ogg","./audio/sfx_romper_3.m4a","./audio/sfx_romper_3.ogg","./audio/sfx_victoria.m4a","./audio/sfx_victoria.ogg","./css/estilo.css","./fonts/alfa-slab-one.woff2","./img/cubos/cubo_amarillo.png","./img/cubos/cubo_azul.png","./img/cubos/cubo_morado.png","./img/cubos/cubo_naranja.png","./img/cubos/cubo_rojo.png","./img/cubos/cubo_verde.png","./img/cubos/piedra_agrietada.png","./img/cubos/piedra_entera.png","./img/especiales/bola_disco.png","./img/especiales/bomba.png","./img/especiales/cohete.png","./img/fase2/arenisca_agrietada.png","./img/fase2/arenisca_entera.png","./img/fase2/epoca_edad_media.png","./img/fase2/epoca_egipto.png","./img/fase2/epoca_futuro.png","./img/fase2/epoca_grecia_roma.png","./img/fase2/epoca_industrial.png","./img/fase2/epoca_japon.png","./img/fase2/epoca_oeste.png","./img/fase2/epoca_piratas.png","./img/fase2/epoca_prehistoria.png","./img/fase2/epoca_vikingos.png","./img/fase2/habilidad_estampida.png","./img/fase2/habilidad_hoguera.png","./img/fase2/habilidad_lanza.png","./img/fase2/habilidad_pintura.png","./img/fase2/jefe_esfinge_golpe.png","./img/fase2/jefe_esfinge_normal.png","./img/fase2/mapamundi.jpg","./img/fase2/minijefe_momia_golpe.png","./img/fase2/minijefe_momia_normal.png","./img/fase2/reliquia_escarabajo_h.png","./img/fase2/reliquia_escarabajo_v.png","./img/fase2/reliquia_hueso_h.png","./img/fase2/reliquia_hueso_v.png","./img/fase2/reliquia_ojo_horus.png","./img/fase2/reliquia_piedra_sol.png","./img/fase2/reliquia_roca_volcanica.png","./img/fase2/reliquia_vasija_fuego.png","./img/fase2/tira_nilo.jpg","./img/fase2/tira_piramides.jpg","./img/fase2/tira_templo.jpg","./img/fase2/transicion_egipto_1.png","./img/fase2/transicion_egipto_2.png","./img/fase3/habilidad_barajar.png","./img/fase3/habilidad_catapulta.png","./img/fase3/habilidad_martillo.png","./img/fase3/habilidad_rayo.png","./img/fase3/jefe_hidra_golpe.png","./img/fase3/jefe_hidra_normal.png","./img/fase3/marco_egipto.png","./img/fase3/marco_grecia_roma.png","./img/fase3/marco_prehistoria.png","./img/fase3/marmol_agrietado.png","./img/fase3/marmol_entero.png","./img/fase3/minijefe_minotauro_golpe.png","./img/fase3/minijefe_minotauro_normal.png","./img/fase3/peaky_egipcia.png","./img/fase3/peaky_griega.png","./img/fase3/reliquia_anfora_fuego.png","./img/fase3/reliquia_corona_laurel.png","./img/fase3/reliquia_jabalina_h.png","./img/fase3/reliquia_jabalina_v.png","./img/fase3/tira_ciudad_templo.jpg","./img/fase3/tira_coliseo.jpg","./img/fase3/tira_olivar_costa.jpg","./img/fase3/transicion_grecia_1.png","./img/fase3/transicion_grecia_2.png","./img/fase4/arbol_buen_ojo.png","./img/fase4/arbol_cola_explosiva.png","./img/fase4/arbol_furia.png","./img/fase4/arbol_hocico_fino.png","./img/fase4/arbol_hucha.png","./img/fase4/arbol_instinto.png","./img/fase4/arbol_ladrido.png","./img/fase4/arbol_merienda.png","./img/fase4/arbol_mimos.png","./img/fase4/arbol_mordisco.png","./img/fase4/arbol_rastreadora.png","./img/fase4/arbol_segunda_oportunidad.png","./img/fase4/arena_1.png","./img/fase4/arena_2.png","./img/fase4/cadena.png","./img/fase4/cadena_rota.png","./img/fase4/fondo_arbol.jpg","./img/fase4/fondo_arbol_v2.png","./img/fase4/habilidad_escudo.png","./img/fase4/habilidad_ola.png","./img/fase4/hielo_agrietado.png","./img/fase4/hielo_entero.png","./img/fase4/hueso.png","./img/fase4/hueso_vacio.png","./img/fase4/jefe_kraken_golpe.png","./img/fase4/jefe_kraken_normal.png","./img/fase4/marco_vikingos.png","./img/fase4/minijefe_draugr_golpe.png","./img/fase4/minijefe_draugr_normal.png","./img/fase4/peaky_vikinga.png","./img/fase4/reliquia_amuleto_mjolnir.png","./img/fase4/reliquia_cuerno_fuego.png","./img/fase4/reliquia_hacha_h.png","./img/fase4/reliquia_hacha_v.png","./img/fase4/tira_aldea_vikinga.jpg","./img/fase4/tira_bosque_nevado.jpg","./img/fase4/tira_fiordo.jpg","./img/fase4/transicion_vikingos_1.png","./img/fase4/transicion_vikingos_2.png","./img/fase5/arena_1_v2.png","./img/fase5/arena_2_v2.png","./img/fase5/boton_jugar.png","./img/fase5/fondo_inicio.png","./img/fase5/inicio_acerca_de.png","./img/fase5/inicio_ajustes.png","./img/fase5/inicio_ayudas.png","./img/fase5/inicio_habilidades.png","./img/fase5/inicio_stickers.png","./img/fase5/inicio_tienda.png","./img/fase6/boton_cazadora.png","./img/fase6/boton_cazadora_bloqueado.png","./img/fase6/chuche.png","./img/fase6/chuche_pequena.png","./img/fase6/inicio_cazadora.png","./img/fase6/inicio_cazadora_bloqueado.png","./img/fase6/inicio_proximamente.png","./img/fase7/pelota.png","./img/fondos/tira_poblado.jpg","./img/fondos/tira_selva.jpg","./img/fondos/tira_volcan.jpg","./img/fondos/transicion_1.png","./img/fondos/transicion_2.png","./img/identidad/icono_app_1024.png","./img/identidad/logo_peaky_blast.png","./img/identidad/paleta.txt","./img/jefes/jefe_mamut_furioso_golpe.png","./img/jefes/jefe_mamut_furioso_normal.png","./img/jefes/minijefe_tigre_golpe.png","./img/jefes/minijefe_tigre_normal.png","./img/personaje/peaky_cavernicola.png","./img/pwa/apple-touch-icon-180.png","./img/pwa/icono-192.png","./img/pwa/icono-512.png","./img/pwa/icono-maskable-192.png","./img/pwa/icono-maskable-512.png","./index.html","./js/app.js","./js/arte-fase2.js","./js/arte-fase3.js","./js/arte-fase4.js","./js/arte-fase5.js","./js/arte-fase6.js","./js/arte.js","./js/kk/kk-actualizador.js","./js/kk/kk-audio-fondo.js","./js/kk/kk-azar.js","./js/kk/kk-codigos.js","./js/kk/kk-copia.js","./js/kk/kk-db.js","./js/kk/kk-diario.js","./js/kk/kk-imagen.js","./js/kk/kk-logros.js","./js/kk/kk-mapa-mundos.js","./js/kk/kk-mapa-zigzag.js","./js/kk/kk-misiones.js","./js/kk/kk-nativo.js","./js/kk/kk-paneles.js","./js/kk/kk-partida-archivo.js","./js/kk/kk-pase.js","./js/kk/kk-pulsar.js","./js/kk/kk-pwa.js","./js/kk/kk-reparto.js","./js/kk/kk-temporada.js","./js/kk/kk-util.js","./js/logica/juego.js","./js/logica/tablero.js","./js/sonido.js","./js/version.js","./manifest.webmanifest"];
const RESTO = ["./audio/LICENCIAS.md","./audio/musica_jefe.m4a","./audio/musica_jefe.ogg","./audio/musica_mapa.m4a","./audio/musica_mapa.ogg","./fonts/OFL-AlfaSlabOne.txt"];
async function guardar(c, u, reintentos) {
  for (let k = 0; k <= reintentos; k++) {
    try { const r = await fetch(new Request(u, { cache: 'reload' })); if (r.ok) { await c.put(u, r); return true; } } catch (_) { }
  }
  return false;
}
async function tandas(c, lista, n, obligatorio) {
  let fallos = 0;
  for (let i = 0; i < lista.length; i += n) {   // por tandas: Safari (iPhone) lleva mal cientos de peticiones a la vez
    const r = await Promise.all(lista.slice(i, i + n).map(u => guardar(c, u, obligatorio ? 2 : 1)));
    r.forEach((ok, j) => { if (!ok) { fallos++; if (obligatorio) throw new Error('No se pudo precachear ' + lista[i + j]); } });
  }
  return fallos;
}
self.addEventListener('install', ev => {
  ev.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await tandas(c, NUCLEO, 24, true);
    await tandas(c, RESTO, 24, false);
  })());
});
self.addEventListener('message', ev => { if (ev.data && ev.data.tipo === 'SALTAR_ESPERA') self.skipWaiting(); });
self.addEventListener('activate', ev => {
  ev.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(PREFIJO) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', ev => {
  const q = ev.request; if (q.method !== 'GET') return;
  const u = new URL(q.url); if (u.origin !== self.location.origin) return;   // lo de fuera (p. ej. Drive) va directo a la red
  ev.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (q.headers.has('range')) return rango(c, q);   // audio por rangos (Safari pide «bytes=0-1» y luego trozos): 206 desde la caché
    if (q.mode === 'navigate') return (await c.match('./index.html')) || (await c.match('./')) || fetch(q);
    const r = await c.match(q, { ignoreSearch: true }); if (r) return r;
    try { const n = await fetch(q); if (n.ok && n.type === 'basic') c.put(q, n.clone()); return n; }
    catch (e) { return new Response('', { status: 504, statusText: 'Sin conexión' }); }
  })());
});
async function rango(c, q) {
  const r = await c.match(q.url.split('?')[0]) || await c.match(q, { ignoreSearch: true });
  if (!r) { try { return await fetch(q); } catch (_) { return new Response('', { status: 504, statusText: 'Sin conexión' }); } }
  const datos = await r.arrayBuffer(), total = datos.byteLength, m = /bytes=(\d*)-(\d*)/.exec(q.headers.get('range') || '');
  let ini = m && m[1] !== '' ? +m[1] : 0, fin = m && m[2] !== '' ? +m[2] : total - 1;
  if (m && m[1] === '' && m[2] !== '') { ini = Math.max(0, total - +m[2]); fin = total - 1; }
  fin = Math.min(fin, total - 1); if (ini > fin || ini >= total) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + total } });
  return new Response(datos.slice(ini, fin + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Range': 'bytes ' + ini + '-' + fin + '/' + total, 'Content-Length': String(fin - ini + 1), 'Accept-Ranges': 'bytes' } });
}
