/* kk-comun · kk-modo-prueba.js · modo prueba oculto con todo desbloqueado, en una partida guardada APARTE que no toca el progreso real.
   Norma de Jose (18/12/2026) para todos los juegos: se activa o desactiva con 7 toques en el número de versión de Ajustes
   y, mientras está activo, se ve la etiqueta «MODO PRUEBA».
   Origen: Peaky Blast 0.3.1. Uso:
     const MP = KKModoPrueba.crear({ leer: k => DB.getMeta(k), escribir: (k, v) => DB.setMeta(k, v), borrar: k => DB.delMeta(k), toques: 7, msEntreToques: 1500 });
     await MP.iniciar();                      // ¿estaba activo? (se recuerda al volver a abrir)
     MP.toque();                              // un toque en la versión → true si toca cambiar de modo (7 seguidos)
     await MP.activar(perfilActual, () => perfilDePrueba());   // guarda el real aparte; devuelve el perfil de prueba (el guardado antes o uno nuevo)
     await MP.desactivar(perfilDePrueba);     // guarda el de prueba y devuelve el real exactamente como estaba
     MP.montarEtiqueta();                     // pone o quita la etiqueta «MODO PRUEBA»
   Claves en el almacén: 'kk-modo-prueba' ({ activo }), 'kk-perfil-real', 'kk-perfil-prueba' (se pueden cambiar con prefijo). */
(function (g) {
  'use strict';
  const CSS = '.kk-modo-prueba-etiqueta{position:fixed;top:max(4px,env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:9999;pointer-events:none;background:#e0402a;color:#fff;font:800 11px/1 sans-serif;letter-spacing:.12em;padding:4px 10px;border-radius:10px;box-shadow:0 2px 6px rgba(0,0,0,.5);border:1px solid #fff}';
  const copia = v => v == null ? v : JSON.parse(JSON.stringify(v));
  function crear(o = {}) {
    const leer = o.leer, escribir = o.escribir, borrar = o.borrar || (async () => { });
    const pre = o.prefijo || 'kk-', K = { estado: pre + 'modo-prueba', real: pre + 'perfil-real', prueba: pre + 'perfil-prueba' };
    const TOQUES = o.toques || 7, MS = o.msEntreToques || 1500, texto = o.texto || 'MODO PRUEBA';
    let activo = false, cuenta = 0, ultimo = 0;
    async function iniciar() { const e = await leer(K.estado); activo = !!(e && e.activo); return activo; }
    function toque(ahora = Date.now()) { cuenta = (ahora - ultimo <= MS) ? cuenta + 1 : 1; ultimo = ahora; if (cuenta >= TOQUES) { cuenta = 0; return true; } return false; }
    async function activar(perfilReal, crearPrueba) {
      if (activo) return copia(await leer(K.prueba));
      await escribir(K.real, copia(perfilReal));
      let p = await leer(K.prueba); if (p == null) { p = crearPrueba(); await escribir(K.prueba, copia(p)); }
      activo = true; await escribir(K.estado, { activo: true }); montarEtiqueta(); return copia(p);
    }
    async function desactivar(perfilPrueba) {
      if (!activo) return null;
      if (perfilPrueba != null) await escribir(K.prueba, copia(perfilPrueba));
      const real = await leer(K.real); activo = false; await escribir(K.estado, { activo: false }); montarEtiqueta(); return copia(real);
    }
    function montarEtiqueta(doc = (typeof document !== 'undefined' ? document : null)) {
      if (!doc) return null; let e = doc.getElementById('kk-modo-prueba-etiqueta');
      if (!activo) { if (e) e.remove(); return null; }
      if (!doc.getElementById('kk-modo-prueba-css')) { const s = doc.createElement('style'); s.id = 'kk-modo-prueba-css'; s.textContent = CSS; doc.head.append(s); }
      if (!e) { e = doc.createElement('div'); e.id = 'kk-modo-prueba-etiqueta'; e.className = 'kk-modo-prueba-etiqueta'; e.setAttribute('role', 'status'); e.textContent = texto; doc.body.append(e); }
      return e;
    }
    return { iniciar, toque, activar, desactivar, montarEtiqueta, activo: () => activo, claves: K, toques: TOQUES, borrar };
  }
  g.KKModoPrueba = { crear };
})(typeof window !== 'undefined' ? window : globalThis);
