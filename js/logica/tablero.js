/* Peaky Blast · lógica del TABLERO (sin DOM; navegador y Node).
   Celdas: null | { id, t: 'cubo', c: color, h?: 1|2 (hielo, 0.2.5), cad?: 1 (cadena, 0.2.5) } | { id, t: 'piedra', v, arena?: true (arena de Egipto, 0.2.5) }
   (antes:) { id, t: 'cubo', c: color } | { id, t: 'piedra', v: vida } | { id, t: 'esp', e: 'cohete_h'|'cohete_v'|'bomba'|'disco' }.
   Coordenadas: x = columna (0 izquierda), y = fila (0 arriba). Vecinos solo en horizontal y vertical (nunca en diagonal). */
(function (g) {
  'use strict';
  const ESPECIALES = ['cohete_h', 'cohete_v', 'bomba', 'disco'];
  // Tamaño de grupo que crea cada especial (en la casilla tocada)
  const UMBRAL = { cohete: 5, bomba: 7, disco: 9 };
  let sigId = 1;
  const nuevaId = () => sigId++;
  // 0.2.5: cubo bloqueado (hielo o cadena): no se mueve, no se toca ni forma grupo; un grupo al lado le quita un golpe, un especial lo libera de una vez
  // 0.3.0: + lazo del Oeste (lz: 2 entero, 1 deshilachado), engranaje oxidado de la Revolución industrial (eng: 2|1, el cubo NO cae)
  //        y campo de fuerza del Futuro (cf: 2 entero, 1 agrietado; si no se golpea en 3 movimientos se recarga)
  const capaBloq = v => v.h > 0 || v.cad > 0 || v.sel > 0 || v.lz > 0 || v.eng > 0 || v.cf > 0 || v.bl > 0 || v.cand > 0;   // 0.3.2: cubo blindado (bl: 2|1) y candado (cand: 1) del Jefe infinito
  const bloq = v => !!v && v.t === 'cubo' && capaBloq(v);   // 0.2.9: + sello de Japón (sel)
  const libre = v => !!v && v.t === 'cubo' && !capaBloq(v);
  // 0.2.9: muralla de la Edad Media { t: 'muro', v: 2|1 }: fija (no cae), ningún grupo, reliquia ni habilidad la rompe; solo el Ariete la agrieta (2 golpes)
  const esMuro = v => !!v && v.t === 'muro';
  // 0.3.0: casillas fijas (no caen y parten la columna): murallas y cubos con engranaje oxidado
  const fijo = v => esMuro(v) || (!!v && v.t === 'cubo' && v.eng > 0);
  const CAMPO_RECARGA = 3;   // movimientos sin golpear para que un campo agrietado vuelva a estar entero
  // Un grupo de color c golpea a su vecino: piedras, hielo y cadenas siempre; el sello solo si el grupo es de SU color
  const golpeaVecino = (p, c) => golpeable(p) && !(p.sel > 0 && p.c !== c);
  const golpeable = v => !!v && (v.t === 'piedra' || bloq(v));
  const marcarFuerte = (golpear, k) => { golpear.add(k); (golpear.f || (golpear.f = new Set())).add(k); };

  function azarDe(a) {
    if (a && typeof a.siguiente === 'function') return a;
    let s = (a >>> 0) || 1;   // respaldo (mulberry32) si no hay KKAzar
    return { siguiente() { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; } };
  }
  const entero = (az, n) => Math.floor(az.siguiente() * n);

  function crear(o) {
    const w = o.ancho || 8, h = o.alto || 9, colores = o.colores, az = azarDe(o.azar);
    if (!colores || colores.length < 2) throw new Error('tablero: hacen falta al menos 2 colores');
    const T = { w, h, colores: colores.slice(), az, celdas: new Array(w * h).fill(null) };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) poner(T, x, y, cuboAzar(T));
    for (const [x, y, v = 1] of (o.piedras || [])) if (dentro(T, x, y)) poner(T, x, y, { id: nuevaId(), t: 'piedra', v, max: v });
    for (const [x, y, v = 2] of (o.arena || [])) if (dentro(T, x, y)) poner(T, x, y, { id: nuevaId(), t: 'piedra', arena: true, v, max: 2 });
    for (const [x, y] of (o.hielos || [])) { const c = celda(T, x, y); if (c && c.t === 'cubo') c.h = 2; }
    for (const [x, y] of (o.cadenas || [])) { const c = celda(T, x, y); if (c && c.t === 'cubo' && !c.h) c.cad = 1; }
    for (const [x, y] of (o.sellos || [])) { const c = celda(T, x, y); if (c && c.t === 'cubo' && !c.h && !c.cad) c.sel = 1; }
    for (const [x, y, v = 2] of (o.muros || [])) if (dentro(T, x, y)) poner(T, x, y, { id: nuevaId(), t: 'muro', v, max: 2 });
    // 0.3.0: lazos (Oeste), engranajes oxidados (Revolución industrial) y campos de fuerza (Futuro), siempre sobre un cubo sin otra capa
    const capa0 = c => c && c.t === 'cubo' && !capaBloq(c);
    for (const [x, y] of (o.lazos || [])) { const c = celda(T, x, y); if (capa0(c)) c.lz = 2; }
    for (const [x, y] of (o.engranajes || [])) { const c = celda(T, x, y); if (capa0(c)) c.eng = 2; }
    for (const [x, y] of (o.campos || [])) { const c = celda(T, x, y); if (capa0(c)) { c.cf = 2; c.cfT = 0; } }
    asegurarJugada(T);
    return T;
  }
  const dentro = (T, x, y) => x >= 0 && y >= 0 && x < T.w && y < T.h;
  const celda = (T, x, y) => dentro(T, x, y) ? T.celdas[y * T.w + x] : null;
  const poner = (T, x, y, v) => { T.celdas[y * T.w + x] = v; };
  const cuboAzar = T => ({ id: nuevaId(), t: 'cubo', c: T.colores[entero(T.az, T.colores.length)] });

  // Grupo de cubos del mismo color conectados (4 vecinos) desde (x, y)
  function grupo(T, x, y) {
    const c0 = celda(T, x, y); if (!libre(c0)) return [];
    const vistos = new Set([y * T.w + x]), pila = [[x, y]], out = [];
    while (pila.length) {
      const [cx, cy] = pila.pop(); out.push([cx, cy]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy, k = ny * T.w + nx, v = celda(T, nx, ny);
        if (libre(v) && v.c === c0.c && !vistos.has(k)) { vistos.add(k); pila.push([nx, ny]); }
      }
    }
    return out;
  }
  function especialPorTamano(n, forma, T) {
    if (n === 4 && T && T.cola && T.az.siguiente() < 0.25) return forma === 'v' ? 'cohete_v' : 'cohete_h';   // 0.2.5: Cola explosiva
    if (n >= UMBRAL.disco) return 'disco';
    if (n >= UMBRAL.bomba) return 'bomba';
    if (n >= UMBRAL.cohete) return forma === 'v' ? 'cohete_v' : 'cohete_h';
    return null;
  }
  // Grupo mínimo para explotar al tocar (0.2: tríos; las parejas ya no explotan)
  const MIN_GRUPO = 3;
  // Hay jugada si existe un especial, un grupo de MIN_GRUPO o más, o un deslizamiento que forme línea de 3
  function hayJugada(T) {
    for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) { const v = celda(T, x, y); if (v && v.t === 'esp') return true; }
    const vistos = new Set();
    for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) {
      const v = celda(T, x, y); if (!libre(v) || vistos.has(y * T.w + x)) continue;
      const gr = grupo(T, x, y); gr.forEach(([a, b]) => vistos.add(b * T.w + a)); if (gr.length >= MIN_GRUPO) return true;
    }
    for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const a = celda(T, x, y), b = celda(T, x + dx, y + dy); if (!libre(a) || !libre(b) || a.c === b.c) continue;
      const ka = y * T.w + x, kb = (y + dy) * T.w + x + dx; T.celdas[ka] = b; T.celdas[kb] = a;
      const hay = lineasEn(T, x, y).length + lineasEn(T, x + dx, y + dy).length >= 3;
      T.celdas[ka] = a; T.celdas[kb] = b; if (hay) return true;
    }
    return false;
  }
  // Baraja los cubos (no mueve piedras ni especiales) hasta que haya jugada
  function barajar(T) {
    const pos = []; T.celdas.forEach((v, i) => { if (libre(v)) pos.push(i); });
    for (let intento = 0; intento < 30; intento++) {
      const vals = pos.map(i => T.celdas[i]);
      for (let i = vals.length - 1; i > 0; i--) { const j = entero(T.az, i + 1); [vals[i], vals[j]] = [vals[j], vals[i]]; }
      pos.forEach((p, i) => { T.celdas[p] = vals[i]; });
      if (hayJugada(T)) return true;
    }
    // Sin suerte: se fuerza un trío en horizontal o vertical
    for (const p of pos) { const a = T.celdas[p], x = p % T.w, y = Math.floor(p / T.w);
      for (const [dx, dy] of [[1, 0], [0, 1]]) { const b = celda(T, x + dx, y + dy), c = celda(T, x + 2 * dx, y + 2 * dy); if (libre(b) && libre(c)) { b.c = a.c; c.c = a.c; return hayJugada(T); } } }
    return hayJugada(T);
  }
  function asegurarJugada(T) { if (T.sinBarajar) return !hayJugada(T); return hayJugada(T) ? false : (barajar(T), true); }   // 0.3.2: en el Jefe infinito no se baraja: sin jugadas = fin

  // Celdas afectadas por un especial en (x, y)
  function areaEspecial(T, e, x, y) {
    const out = [];
    if (e === 'cohete_h') for (let i = 0; i < T.w; i++) out.push([i, y]);
    else if (e === 'cohete_v') for (let j = 0; j < T.h; j++) out.push([x, j]);
    else if (e === 'bomba') for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) { if (dentro(T, i, j)) out.push([i, j]); }
    else if (e === 'disco') {
      const n = {}; T.celdas.forEach(v => { if (v && v.t === 'cubo') n[v.c] = (n[v.c] || 0) + 1; });
      const col = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
      out.push([x, y]); T.celdas.forEach((v, i) => { if (v && v.t === 'cubo' && v.c === col) out.push([i % T.w, Math.floor(i / T.w)]); });
      out.color = col;
    }
    return out;
  }

  /* Toca (x, y). Devuelve null si no vale (cubo suelto, piedra o vacío) o el resultado:
     { tipo: 'grupo'|'especial', tamano, color, eliminados: [{x,y,id,t,c,e}], piedras: [{x,y,id,rota}], creado: {x,y,id,e}|null,
       activados: [{x,y,e,color?}], porColor: {color: n}, piedrasRotas, movimientos: [{id, de:[x,y], a:[x,y]}], nuevos: [{id,x,y,c}], barajado } */
  function tocar(T, x, y, opc = {}) {
    const v = celda(T, x, y); if (!v) return null;
    const R = { tipo: null, tamano: 0, color: null, eliminados: [], piedras: [], creado: null, activados: [], porColor: {}, piedrasRotas: 0, movimientos: [], nuevos: [], barajado: false };
    const quitar = new Map();   // índice → celda
    const golpear = new Set();  // piedras golpeadas (índices)
    if (v.t === 'cubo') {
      const gr = grupo(T, x, y); if (gr.length < MIN_GRUPO) return null;
      R.tipo = 'grupo'; R.tamano = gr.length; R.color = v.c;
      for (const [i, j] of gr) { quitar.set(j * T.w + i, celda(T, i, j)); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = celda(T, i + dx, j + dy); if (golpeaVecino(p, v.c)) golpear.add((j + dy) * T.w + i + dx); } }
      const xs = gr.map(p => p[0]), ys = gr.map(p => p[1]);
      const forma = (Math.max(...ys) - Math.min(...ys)) > (Math.max(...xs) - Math.min(...xs)) ? 'v' : 'h';
      if (T.escudo > 0) rodear(T, gr, quitar, golpear);
      const e = opc.sinEspecial ? null : especialPorTamano(gr.length, forma, T);
      if (e) R.creado = { x, y, e };
    } else if (v.t === 'esp') {
      R.tipo = 'especial'; R.tamano = 0;
      activar(T, x, y, quitar, golpear, R);
    } else if (v.t === 'piedra' && opc.forzar) {
      golpear.add(y * T.w + x);
    } else return null;
    aplicar(T, quitar, golpear, R);
    if (R.creado) { const id = nuevaId(); poner(T, R.creado.x, R.creado.y, { id, t: 'esp', e: R.creado.e }); R.creado.id = id; }
    caerYRellenar(T, R);
    R.barajado = asegurarJugada(T);
    return R;
  }
  function activar(T, x, y, quitar, golpear, R) {
    const k = y * T.w + x, v = T.celdas[k];
    if (!v || v.t !== 'esp' || quitar.has(k)) return;
    quitar.set(k, v);
    const area = areaEspecial(T, v.e, x, y);
    R.activados.push({ x, y, e: v.e, color: area.color });
    for (const [i, j] of area) {
      const kk = j * T.w + i, c = T.celdas[kk]; if (!c) continue;
      if (c.t === 'esp') activar(T, i, j, quitar, golpear, R);   // reacción en cadena
      else if (c.t === 'muro') continue;   // 0.2.9: las murallas no se rompen
      else if (c.t === 'piedra') golpear.add(kk);
      else if (bloq(c)) marcarFuerte(golpear, kk);
      else quitar.set(kk, c);
    }
  }
  // Rompe/quita en el tablero y apunta el resultado
  function aplicar(T, quitar, golpear, R) {
    for (const [k, c] of quitar) {
      const x = k % T.w, y = Math.floor(k / T.w);
      R.eliminados.push({ x, y, id: c.id, t: c.t, c: c.c, e: c.e });
      if (c.t === 'cubo') R.porColor[c.c] = (R.porColor[c.c] || 0) + 1;
      T.celdas[k] = null;
    }
    for (const k of golpear) {
      const p = T.celdas[k]; if (!p) continue;
      const x = k % T.w, y = Math.floor(k / T.w);
      if (bloq(p)) {   // hielo (2 golpes) o cadena (1); un especial lo libera de una vez
        const tipo = p.bl > 0 ? 'blindado' : p.cand > 0 ? 'candado' : p.h > 0 ? 'hielo' : p.sel > 0 ? 'sello' : p.lz > 0 ? 'lazo' : p.eng > 0 ? 'engranaje' : p.cf > 0 ? 'campo' : 'cadena';
        const total = golpear.t && golpear.t.has(k), fuerte = total || (golpear.f && golpear.f.has(k));
        if (total) { p.bl = 0; p.cand = 0; p.h = 0; p.cad = 0; p.sel = 0; p.lz = 0; p.eng = 0; p.cf = 0; }
        else if (p.lz > 0) p.lz--;   // 0.3.0: el lazo aguanta las explosiones: cada golpe (grupo, reliquia o habilidad) quita solo uno
        else if (fuerte) { p.bl = 0; p.cand = 0; p.h = 0; p.cad = 0; p.sel = 0; p.eng = 0; p.cf = 0; }
        else if (p.bl > 0) p.bl--; else if (p.h > 0) p.h--; else if (p.eng > 0) p.eng--; else if (p.cf > 0) p.cf--; else { p.cand = 0; p.cad = 0; p.sel = 0; }
        if (p.cf > 0) p.cfT = 0;
        const suelto = !capaBloq(p); if (suelto) { delete p.bl; delete p.cand; delete p.h; delete p.cad; delete p.sel; delete p.lz; delete p.eng; delete p.cf; delete p.cfT; }
        (R.bloqueos || (R.bloqueos = [])).push({ x, y, id: p.id, tipo, libre: suelto, v: p.bl || p.h || p.lz || p.eng || p.cf || 0 });
        if (suelto) { R.liberados = R.liberados || {}; R.liberados[tipo] = (R.liberados[tipo] || 0) + 1; if (tipo !== 'cadena') R.piedrasRotas++; }
        continue;
      }
      if (p.t !== 'piedra') continue;
      if (golpear.t && golpear.t.has(k)) p.v = 1;   // 0.3.0: el Rayo láser rompe los obstáculos de un golpe
      p.v--; const rota = p.v <= 0;
      R.piedras.push({ x, y, id: p.id, rota, arena: !!p.arena, v: p.v });
      if (p.arena) R.arena = (R.arena || 0) + 1;
      if (rota) { if (!p.arena) R.piedrasRotas++; T.celdas[k] = null; }
    }
  }
  // Gravedad por columnas (todo cae, también piedras y especiales) y relleno desde arriba
  // 0.2.9: las murallas no caen y parten la columna en tramos; cada tramo cae por su cuenta y el de debajo de una muralla se rellena en su sitio
  function caerYRellenar(T, R = { movimientos: [], nuevos: [] }) {
    for (let x = 0; x < T.w; x++) {
      let fin = T.h - 1;
      while (fin >= 0) {
        if (fijo(celda(T, x, fin))) { fin--; continue; }
        let ini = fin; while (ini > 0 && !fijo(celda(T, x, ini - 1))) ini--;
        let hueco = fin;
        for (let y = fin; y >= ini; y--) {
          const v = celda(T, x, y); if (!v) continue;
          if (y !== hueco) { poner(T, x, hueco, v); poner(T, x, y, null); R.movimientos.push({ id: v.id, de: [x, y], a: [x, hueco] }); }
          hueco--;
        }
        for (let y = hueco; y >= ini; y--) { const c = T.prox && ini === 0 ? cuboCol(T, x) : cuboAzar(T); poner(T, x, y, c); R.nuevos.push({ id: c.id, x, y, c: c.c, desde: ini === 0 ? y - hueco - 1 : y }); }
        fin = ini - 1;
      }
    }
    return R;
  }
  // Martillo: rompe una casilla cualquiera (cubo, piedra o especial sin activarlo)
  function romper(T, x, y) {
    const v = celda(T, x, y); if (!v || esMuro(v)) return null;
    const R = vacioR('martillo');
    const quitar = new Map(), golpear = new Set();
    if (v.t === 'piedra') golpear.add(y * T.w + x); else if (bloq(v)) marcarFuerte(golpear, y * T.w + x); else quitar.set(y * T.w + x, v);
    aplicar(T, quitar, golpear, R); caerYRellenar(T, R); R.barajado = asegurarJugada(T);
    return R;
  }
  // Coloca un especial (potenciador «bomba») en una casilla
  function ponerEspecial(T, x, y, e) { const v = celda(T, x, y); if (!v || v.t === 'piedra' || esMuro(v) || bloq(v)) return false; poner(T, x, y, { id: nuevaId(), t: 'esp', e }); return true; }
  // Ataque del jefe: convierte n cubos al azar en piedras
  // 0.2.9: tipo 'sello' (sella cubos), 'piedra2' (obstáculo de 2 golpes); opc.fila / opc.columna: primero en una fila o columna al azar
  function petrificar(T, n, tipo = 'piedra', opc = {}) {   // 0.2.5: en Vikingos congela cubos (hielo) en vez de poner piedras
    let libres = []; T.celdas.forEach((v, i) => { if (libre(v)) libres.push(i); });
    if (opc.fila || opc.columna) { const eje = entero(T.az, opc.fila ? T.h : T.w), en = libres.filter(i => opc.fila ? Math.floor(i / T.w) === eje : i % T.w === eje); if (en.length >= 2) libres = en.concat(libres.filter(i => !en.includes(i)).slice(0, Math.max(0, n - en.length) + 3)); }
    const out = [];
    for (let k = 0; k < n && libres.length > 2; k++) { const j = (opc.fila || opc.columna) ? 0 : entero(T.az, libres.length), i = libres.splice(j, 1)[0];
      if (tipo === 'hielo') T.celdas[i].h = 2; else if (tipo === 'sello') T.celdas[i].sel = 1;
      else if (tipo === 'lazo') T.celdas[i].lz = 2; else if (tipo === 'engranaje') T.celdas[i].eng = 2; else if (tipo === 'campo') { T.celdas[i].cf = 2; T.celdas[i].cfT = 0; }
      else if (tipo === 'blindado') T.celdas[i].bl = 2; else if (tipo === 'candado') T.celdas[i].cand = 1;   // 0.3.2
      else T.celdas[i] = { id: nuevaId(), t: 'piedra', v: tipo === 'piedra2' ? 2 : 1, max: tipo === 'piedra2' ? 2 : 1 };
      out.push({ x: i % T.w, y: Math.floor(i / T.w), id: T.celdas[i].id, tipo }); }
    asegurarJugada(T);
    return out;
  }
  const contar = (T, f) => T.celdas.filter(v => v && f(v)).length;
  // Para pruebas: tablero a partir de un dibujo (letras = colores, '#' = piedra, R/C = cohete h/v, B = bomba, D = disco)
  function desdeTexto(filas, colores, azar) {
    const h = filas.length, w = filas[0].length, mapa = {};
    colores.forEach(c => { mapa[c[0]] = c; });
    const T = { w, h, colores: colores.slice(), az: azarDe(azar || 1), celdas: new Array(w * h).fill(null) };
    filas.forEach((f, y) => [...f].forEach((ch, x) => {
      let v = null;
      if (ch === '#') v = { id: nuevaId(), t: 'piedra', v: 1, max: 1 }; else if (ch === '=') v = { id: nuevaId(), t: 'muro', v: 2, max: 2 }; else if (ch === '%') v = { id: nuevaId(), t: 'piedra', v: 2, max: 2 };
      else if (ch === 'R') v = { id: nuevaId(), t: 'esp', e: 'cohete_h' }; else if (ch === 'C') v = { id: nuevaId(), t: 'esp', e: 'cohete_v' };
      else if (ch === '~') v = { id: nuevaId(), t: 'piedra', arena: true, v: 2, max: 2 }; else if (ch === '-') v = { id: nuevaId(), t: 'piedra', arena: true, v: 1, max: 2 };
      else if (ch === 'B') v = { id: nuevaId(), t: 'esp', e: 'bomba' }; else if (ch === 'D') v = { id: nuevaId(), t: 'esp', e: 'disco' };
      else if (mapa[ch]) v = { id: nuevaId(), t: 'cubo', c: mapa[ch] };
      poner(T, x, y, v);
    }));
    return T;
  }

  // ---------- 0.2: deslizar e intercambiar, combinaciones de especiales ----------
  const vacioR = tipo => ({ tipo, tamano: 0, color: null, eliminados: [], piedras: [], creado: null, activados: [], porColor: {}, piedrasRotas: 0, movimientos: [], nuevos: [], barajado: false, swap: null, combo: null });
  // Líneas de 3+ del mismo color que pasan por (x, y)
  function lineasEn(T, x, y) {
    const v = celda(T, x, y); if (!libre(v)) return [];   // 0.2.9: los cubos bloqueados (hielo, cadena, sello) no forman línea
    const out = [];
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const linea = [[x, y]];
      for (let s of [1, -1]) { let i = x + dx * s, j = y + dy * s; while (true) { const c = celda(T, i, j); if (!libre(c) || c.c !== v.c) break; linea.push([i, j]); i += dx * s; j += dy * s; } }
      if (linea.length >= 3) out.push(...linea);
    }
    return out;
  }
  // Celdas de una combinación (en el destino x, y)
  function areaCombo(T, a, b, x, y) {
    const tipos = [a, b].map(e => e.startsWith('cohete') ? 'cohete' : e).sort().join('+');
    const out = [];
    const fila = j => { for (let i = 0; i < T.w; i++) out.push([i, j]); }, col = i => { for (let j = 0; j < T.h; j++) out.push([i, j]); };
    if (tipos === 'cohete+cohete') { fila(y); col(x); }
    else if (tipos === 'bomba+cohete') { for (let k = -1; k <= 1; k++) { if (y + k >= 0 && y + k < T.h) fila(y + k); if (x + k >= 0 && x + k < T.w) col(x + k); } }
    else if (tipos === 'bomba+bomba') { for (let j = y - 2; j <= y + 2; j++) for (let i = x - 2; i <= x + 2; i++) if (dentro(T, i, j)) out.push([i, j]); }
    else if (tipos === 'disco+disco') { for (let j = 0; j < T.h; j++) fila(j); }
    else if (tipos === 'cohete+disco' || tipos === 'bomba+disco') {
      const otro = a === 'disco' ? b : a, n = {};
      T.celdas.forEach(v => { if (v && v.t === 'cubo') n[v.c] = (n[v.c] || 0) + 1; });
      const color = Object.keys(n).sort((p, q) => n[q] - n[p])[0]; out.color = color;
      T.celdas.forEach((v, k) => {
        if (!v || v.t !== 'cubo' || v.c !== color) return;
        const cx = k % T.w, cy = Math.floor(k / T.w), e = otro === 'bomba' ? 'bomba' : (k % 2 ? 'cohete_h' : 'cohete_v');
        out.push(...areaEspecial(T, e, cx, cy));
      });
    }
    out.tipo = tipos; return out;
  }
  function golpearCeldas(T, celdas, quitar, golpear, R) {
    for (const [i, j] of celdas) {
      const kk = j * T.w + i, c = T.celdas[kk]; if (!c || quitar.has(kk)) continue;
      if (c.t === 'esp') activar(T, i, j, quitar, golpear, R);
      else if (c.t === 'muro') { if (R.ariete) (R.murosGolpe || (R.murosGolpe = new Set())).add(kk); }   // 0.2.9: solo el Ariete agrieta la muralla
      else if (c.t === 'piedra') { golpear.add(kk); if (R.laser) (golpear.t || (golpear.t = new Set())).add(kk); }
      else if (bloq(c)) { marcarFuerte(golpear, kk); if (R.laser) (golpear.t || (golpear.t = new Set())).add(kk); }
      else quitar.set(kk, c);
    }
  }
  /* Desliza (x1, y1) hacia el vecino (x2, y2). null si no vale (no vecinos, piedra, vacío o mismo color).
     tipo: 'combo' (dos especiales), 'disco' (disco hacia un cubo: borra ese color), 'linea' (intercambio con línea de 3+) o 'swap' (solo intercambio) */
  function deslizar(T, x1, y1, x2, y2) {
    if (Math.abs(x1 - x2) + Math.abs(y1 - y2) !== 1) return null;
    const a = celda(T, x1, y1), b = celda(T, x2, y2);
    if (!a || !b || a.t === 'piedra' || b.t === 'piedra' || esMuro(a) || esMuro(b) || bloq(a) || bloq(b)) return null;
    const quitar = new Map(), golpear = new Set();
    let R;
    if (a.t === 'esp' && b.t === 'esp') {
      R = vacioR('combo');
      const area = areaCombo(T, a.e, b.e, x2, y2);
      quitar.set(y1 * T.w + x1, a); quitar.set(y2 * T.w + x2, b);
      R.combo = area.tipo; R.color = area.color || null;
      R.activados.push({ x: x2, y: y2, e: a.e, combo: area.tipo }, { x: x2, y: y2, e: b.e, combo: area.tipo });
      golpearCeldas(T, area, quitar, golpear, R);
    } else if ((a.t === 'esp' && a.e === 'disco' && b.t === 'cubo') || (b.t === 'esp' && b.e === 'disco' && a.t === 'cubo')) {
      R = vacioR('disco');
      const [dx, dy, cub] = a.e === 'disco' ? [x1, y1, b] : [x2, y2, a];
      quitar.set(dy * T.w + dx, a.e === 'disco' ? a : b);
      R.activados.push({ x: dx, y: dy, e: 'disco', color: cub.c }); R.color = cub.c;
      const area = []; T.celdas.forEach((v, k) => { if (v && v.t === 'cubo' && v.c === cub.c) area.push([k % T.w, Math.floor(k / T.w)]); });
      golpearCeldas(T, area, quitar, golpear, R);
    } else {
      if (a.t === 'cubo' && b.t === 'cubo' && a.c === b.c) return null;
      poner(T, x1, y1, b); poner(T, x2, y2, a);
      const lin = new Map();
      for (const [i, j] of [...lineasEn(T, x1, y1), ...lineasEn(T, x2, y2)]) lin.set(j * T.w + i, [i, j]);
      R = vacioR(lin.size ? 'linea' : 'swap');
      R.swap = { a: { id: a.id, de: [x1, y1], a: [x2, y2] }, b: { id: b.id, de: [x2, y2], a: [x1, y1] } };
      if (!lin.size) { R.barajado = asegurarJugada(T); return R; }
      // 0.2.2: explota TODO el grupo conectado del mismo color que toca la línea, y cada grupo crea su reliquia según su tamaño
      // (en la casilla del intercambio que pertenece al grupo)
      const grupos = [], vistos = new Set();
      for (const [k, [i, j]] of lin) { if (vistos.has(k)) continue; const gr = grupo(T, i, j); if (!gr.length) continue; gr.forEach(([a2, b2]) => vistos.add(b2 * T.w + a2)); grupos.push(gr); }
      R.creados = [];
      for (const gr of grupos) {
        const cg = celda(T, gr[0][0], gr[0][1]).c;
        for (const [i, j] of gr) { quitar.set(j * T.w + i, celda(T, i, j)); for (const [ddx, ddy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = celda(T, i + ddx, j + ddy); if (golpeaVecino(p, cg)) golpear.add((j + ddy) * T.w + i + ddx); } }
        const xs = gr.map(q => q[0]), ys = gr.map(q => q[1]), forma = (Math.max(...ys) - Math.min(...ys)) > (Math.max(...xs) - Math.min(...xs)) ? 'v' : 'h';
        if (T.escudo > 0) rodear(T, gr, quitar, golpear);
        const e = especialPorTamano(gr.length, forma, T);
        if (e) { const enGr = ([cx, cy]) => gr.some(([a2, b2]) => a2 === cx && b2 === cy); const [cx, cy] = enGr([x2, y2]) ? [x2, y2] : enGr([x1, y1]) ? [x1, y1] : gr[0]; R.creados.push({ x: cx, y: cy, e }); }
      }
      R.tamano = Math.max(...grupos.map(gr => gr.length)); R.color = celda(T, ...grupos[0][0]).c;
      if (R.creados.length) R.creado = R.creados[0];
    }
    aplicar(T, quitar, golpear, R);
    for (const cr of (R.creados || [])) { const id = nuevaId(); poner(T, cr.x, cr.y, { id, t: 'esp', e: cr.e }); cr.id = id; }
    caerYRellenar(T, R);
    R.barajado = asegurarJugada(T);
    return R;
  }
  // ---------- 0.2.2: habilidades de mundo (no gastan movimiento) ----------
  // Celdas de cada habilidad: lanza (columna), hoguera (cruz de radio 2), estampida (2 filas de abajo)
  function areaHabilidad(T, id, x, y) {
    const out = [];
    if (id === 'lanza') for (let j = 0; j < T.h; j++) out.push([x, j]);
    else if (id === 'hoguera') { out.push([x, y]); for (let r = 1; r <= 2; r++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (dentro(T, x + dx * r, y + dy * r)) out.push([x + dx * r, y + dy * r]); }
    else if (id === 'estampida') for (let j = T.h - 2; j < T.h; j++) for (let i = 0; i < T.w; i++) out.push([i, j]);
    else if (id === 'rayo') { const dir = x + 2 < T.w ? 1 : -1, zz = [0, 1, 2, 1]; for (let j = 0; j < T.h; j++) out.push([x + dir * zz[j % 4], j]); }   // zigzag de arriba abajo
    else if (id === 'ola') for (let i = x - 1; i <= x + 1; i++) { if (i >= 0 && i < T.w) for (let j = 0; j < T.h; j++) out.push([i, j]); }   // 0.2.5: Ola de Njord (3 columnas)
    else if (id === 'catapulta') { for (let j = y - 2; j <= y + 2; j++) for (let i = x - 2; i <= x + 2; i++) if (dentro(T, i, j)) out.push([i, j]); }
    // 0.2.9: Edad Media (ariete: fila), Japón (samurái: cruz completa; kamikaze: 2 filas), Piratas (cañonazo: 3×3; ancla: columna)
    else if (id === 'ariete') for (let i = 0; i < T.w; i++) out.push([i, y]);
    else if (id === 'samurai') { for (let i = 0; i < T.w; i++) out.push([i, y]); for (let j = 0; j < T.h; j++) if (j !== y) out.push([x, j]); }
    else if (id === 'kamikaze') { const y2 = y + 1 < T.h ? y + 1 : y - 1; for (const j of [y, y2]) for (let i = 0; i < T.w; i++) out.push([i, j]); }
    else if (id === 'canonazo') for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) { if (dentro(T, i, j)) out.push([i, j]); }
    else if (id === 'ancla') for (let j = 0; j < T.h; j++) out.push([x, j]);
    // 0.3.0: Oeste (bisontes: las 2 diagonales en X), Revolución industrial (vapor: 3 columnas de la casilla hacia arriba; cinta: el borde del tablero)
    //        y Futuro (láser: 2 filas y 2 columnas en # alrededor de la casilla)
    else if (id === 'bisontes') { out.push([x, y]); for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let r = 1; dentro(T, x + dx * r, y + dy * r); r++) out.push([x + dx * r, y + dy * r]); }
    else if (id === 'vapor') { for (let i = x - 1; i <= x + 1; i++) if (i >= 0 && i < T.w) for (let j = 0; j <= y; j++) out.push([i, j]); }
    else if (id === 'cinta') { for (let i = 0; i < T.w; i++) { out.push([i, 0]); out.push([i, T.h - 1]); } for (let j = 1; j < T.h - 1; j++) { out.push([0, j]); out.push([T.w - 1, j]); } }
    else if (id === 'laser') { const f = Math.max(0, Math.min(T.h - 3, y - 1)), c = Math.max(0, Math.min(T.w - 3, x - 1)), vistos = new Set();
      for (const j of [f, f + 2]) for (let i = 0; i < T.w; i++) { vistos.add(j * T.w + i); out.push([i, j]); }
      for (const i of [c, c + 2]) for (let j = 0; j < T.h; j++) if (!vistos.has(j * T.w + i)) out.push([i, j]); }
    return out;
  }
  // Rompe las celdas (cubos fuera, piedras/arenisca −1 golpe, reliquias se activan)
  function romperArea(T, celdas, tipo = 'habilidad', opc = {}) {
    const R = vacioR(tipo), quitar = new Map(), golpear = new Set();
    if (opc.ariete) R.ariete = true;
    if (opc.laser) R.laser = true;
    golpearCeldas(T, celdas, quitar, golpear, R);
    const muros = R.murosGolpe; delete R.murosGolpe; delete R.ariete; delete R.laser;
    if (!quitar.size && !golpear.size && !(muros && muros.size)) return null;
    if (muros) { R.muros = []; for (const k of muros) { const m = T.celdas[k]; m.v--; const rota = m.v <= 0; R.muros.push({ x: k % T.w, y: Math.floor(k / T.w), id: m.id, rota, v: m.v }); if (rota) { T.celdas[k] = null; R.eliminados.push({ x: k % T.w, y: Math.floor(k / T.w), id: m.id, t: 'muro' }); } } }
    aplicar(T, quitar, golpear, R); caerYRellenar(T, R); R.barajado = asegurarJugada(T);
    return R;
  }
  // 0.2.9: rompe n cubos libres al azar (Lluvia de flechas: 10; Ladrido sónico de Peaky). Nunca toca murallas ni obstáculos
  function romperCubosAzar(T, n, tipo = 'habilidad') {
    const libres = []; T.celdas.forEach((v, i) => { if (libre(v)) libres.push(i); });
    const quitar = new Map();
    for (let k = 0; k < n && libres.length; k++) { const i = libres.splice(entero(T.az, libres.length), 1)[0]; quitar.set(i, T.celdas[i]); }
    if (!quitar.size) return null;
    const R = vacioR(tipo); aplicar(T, quitar, new Set(), R); caerYRellenar(T, R); R.barajado = asegurarJugada(T);
    return R;
  }
  const usarHabilidad = (T, id, x, y) => id === 'flechas' ? romperCubosAzar(T, 10) : id === 'teletransporte' ? teletransporte(T, x, y) : id === 'herradura' ? herradura(T)
    : (id === 'estampida' || id === 'cinta' || dentro(T, x, y)) ? romperArea(T, areaHabilidad(T, id, x, y), 'habilidad', { ariete: id === 'ariete', laser: id === 'laser' }) : null;
  /* 0.3.0 · Teletransporte (Futuro): todos los cubos libres del color del cubo tocado se teletransportan a su lado y explotan como UN grupo:
     golpean lo que rodea a cada uno y crean en la casilla tocada la reliquia que toque por tamaño (5 cohete, 7 bomba, 9+ disco). */
  function teletransporte(T, x, y) {
    const v = celda(T, x, y); if (!libre(v)) return null;
    const R = vacioR('habilidad'), quitar = new Map(), golpear = new Set();
    T.celdas.forEach((c, k) => { if (libre(c) && c.c === v.c) quitar.set(k, c); });
    for (const k of quitar.keys()) { const i = k % T.w, j = Math.floor(k / T.w); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = celda(T, i + dx, j + dy); if (golpeaVecino(p, v.c)) golpear.add((j + dy) * T.w + i + dx); } }
    R.tamano = quitar.size; R.color = v.c;
    const e = especialPorTamano(quitar.size, 'h'); if (e) R.creado = { x, y, e };
    aplicar(T, quitar, golpear, R);
    if (R.creado) { const id = nuevaId(); poner(T, x, y, { id, t: 'esp', e }); R.creado.id = id; R.creados = [R.creado]; }
    caerYRellenar(T, R); R.barajado = asegurarJugada(T); return R;
  }
  // 0.3.0 · Herradura de la suerte (Oeste): convierte 2 cubos libres al azar en reliquias (lazo horizontal/vertical o dinamita)
  function herradura(T, n = 2) {
    const libres = []; T.celdas.forEach((v, i) => { if (libre(v)) libres.push(i); }); if (!libres.length) return null;
    const out = [];
    for (let k = 0; k < n && libres.length; k++) { const i = libres.splice(entero(T.az, libres.length), 1)[0], e = ['cohete_h', 'cohete_v', 'bomba'][entero(T.az, 3)], id = nuevaId(); T.celdas[i] = { id, t: 'esp', e }; out.push({ x: i % T.w, y: Math.floor(i / T.w), id, e }); }
    return { puestos: out };
  }
  // 0.3.0 · El campo de fuerza agrietado que no se golpea en CAMPO_RECARGA movimientos vuelve a estar entero. Devuelve los que se recargan
  function recargarCampos(T) {
    const out = [];
    T.celdas.forEach((v, k) => { if (!v || v.t !== 'cubo' || v.cf !== 1) return; v.cfT = (v.cfT || 0) + 1; if (v.cfT > CAMPO_RECARGA) { v.cf = 2; v.cfT = 0; out.push({ x: k % T.w, y: Math.floor(k / T.w), id: v.id }); } });
    return out;
  }
  /* 0.2.9 · La marea (Piratas): la fila y se desplaza un paso (dir 1 = derecha, -1 = izquierda) y la pieza del borde da la vuelta.
     Las murallas (si las hubiera) se quedan quietas. Devuelve { y, dir, movimientos, vuelta: id de la pieza que da la vuelta } */
  function desplazarFila(T, y, dir) {
    const xs = []; for (let x = 0; x < T.w; x++) if (!fijo(celda(T, x, y))) xs.push(x);
    if (xs.length < 2) return null;
    const vals = xs.map(x => celda(T, x, y)), n = xs.length, out = { y, dir, movimientos: [], vuelta: null };
    xs.forEach((x, i) => { const v = vals[((i - dir) % n + n) % n]; poner(T, x, y, v); if (v) out.movimientos.push({ id: v.id, a: [x, y] }); });
    const borde = dir > 0 ? vals[n - 1] : vals[0]; out.vuelta = borde ? borde.id : null;
    asegurarJugada(T);
    return out;
  }
  // Pintura: cambia el color de un cubo (no explota sola; luego se toca o desliza)
  function pintar(T, x, y, color) { const v = celda(T, x, y); if (!libre(v) || v.c === color || !T.colores.includes(color)) return false; v.c = color; return true; }
  // Copia ligera (para el jugador automático y pruebas)
  function clonar(T) { return { w: T.w, h: T.h, colores: T.colores.slice(), az: T.az, celdas: T.celdas.map(v => v && { ...v }), cola: T.cola, escudo: T.escudo, prox: T.prox && T.prox.slice() }; }
  // ---------- 0.2.5: escudo, arena, rastreadora, buen ojo, hocico fino ----------
  // Escudo vikingo: cada grupo rompe también los cubos que lo rodean (8 vecinos) y golpea lo que no es cubo libre
  function rodear(T, gr, quitar, golpear) {
    const en = new Set(gr.map(([i, j]) => j * T.w + i));
    for (const [i, j] of gr) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const a = i + dx, b = j + dy, k = b * T.w + a; if (!dentro(T, a, b) || en.has(k)) continue;
      const c = T.celdas[k]; if (!c) continue;
      if (libre(c)) quitar.set(k, c); else if (golpeable(c)) golpear.add(k);
    }
  }
  // Arena: pasa a una casilla vecina (cubo libre) de alguna arena; nace con 1 grado
  function extenderArena(T) {
    const cand = [];
    T.celdas.forEach((v, k) => { if (!v || !v.arena) return; const x = k % T.w, y = Math.floor(k / T.w);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = celda(T, x + dx, y + dy); if (libre(c)) cand.push((y + dy) * T.w + x + dx); } });
    if (!cand.length) return null;
    const k = cand[entero(T.az, cand.length)]; T.celdas[k] = { id: nuevaId(), t: 'piedra', arena: true, v: 1, max: 2 };
    asegurarJugada(T);
    return { x: k % T.w, y: Math.floor(k / T.w), id: T.celdas[k].id };
  }
  const contarArena = T => T.celdas.filter(v => v && v.arena).length;
  // Rastreadora: el siguiente cubo de cada columna se decide antes y se puede enseñar
  function activarProximos(T) { T.prox = Array.from({ length: T.w }, () => T.colores[entero(T.az, T.colores.length)]); }
  function cuboCol(T, x) { const c = { id: nuevaId(), t: 'cubo', c: T.prox[x] }; T.prox[x] = T.colores[entero(T.az, T.colores.length)]; return c; }
  // Hocico fino: grupos de min o más
  function gruposGrandes(T, min = 4) {
    const out = [], vistos = new Set();
    for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) { const k = y * T.w + x; if (vistos.has(k) || !libre(celda(T, x, y))) continue;
      const gr = grupo(T, x, y); gr.forEach(([a, b]) => vistos.add(b * T.w + a)); if (gr.length >= min) out.push(gr); }
    return out;
  }
  // Buen ojo: prueba cada jugada en una copia (sin azar real) y devuelve la que más rompe
  function mejorJugada(T) {
    const fijo = { siguiente: () => 0.5 }, cand = [];
    for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) { const c = celda(T, x, y); if (!c || c.t === 'piedra' || esMuro(c) || bloq(c)) continue;
      cand.push({ tipo: 'tocar', x, y });
      for (const [dx, dy] of [[1, 0], [0, 1]]) if (dentro(T, x + dx, y + dy)) cand.push({ tipo: 'deslizar', x, y, x2: x + dx, y2: y + dy }); }
    let mejor = null, val = 0;
    for (const a of cand) {
      const K = clonar(T); K.az = fijo; K.prox = null;
      const r = a.tipo === 'tocar' ? tocar(K, a.x, a.y) : deslizar(K, a.x, a.y, a.x2, a.y2);
      if (!r || r.tipo === 'swap') continue;
      const v = r.eliminados.length + r.piedras.length * 1.5 + (r.bloqueos ? r.bloqueos.length * 1.5 : 0) + (r.creado ? 4 : 0) + (r.combo ? 10 : 0);
      if (v > val) { val = v; mejor = a; }
    }
    return mejor;
  }
  const API = { fijo, capaBloq, CAMPO_RECARGA, teletransporte, herradura, recargarCampos, esMuro, romperCubosAzar, desplazarFila, golpeaVecino, bloq, libre, rodear, extenderArena, contarArena, activarProximos, gruposGrandes, mejorJugada, areaHabilidad, romperArea, usarHabilidad, pintar, MIN_GRUPO, deslizar, clonar, lineasEn, areaCombo, crear, grupo, tocar, romper, ponerEspecial, petrificar, barajar, hayJugada, asegurarJugada, caerYRellenar, celda, contar, desdeTexto, especialPorTamano, areaEspecial, UMBRAL, ESPECIALES };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else g.PBTablero = API;
})(typeof window !== 'undefined' ? window : globalThis);
