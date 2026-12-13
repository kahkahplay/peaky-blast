/* Peaky Blast 0.2.2 · interfaz (DOM). Pantallas: inicio · mundos (mapamundi) · mapa · pre-nivel · nivel (pausa, victoria, derrota) · tienda · ajustes · acerca de. */
(function (g) {
  'use strict';
  const J = g.PBJuego, TB = g.PBTablero, A = g.PB_ARTE, S = g.PBSonido;
  const Q = new URLSearchParams(location.search), PRUEBAS = Q.has('pruebas');
  const URL_VERSION = 'https://drive.google.com/uc?export=download&id=ID_DRIVE_PENDIENTE';   // version.json en Drive (se pone al publicar con el OK de Jose)
  const $ = s => document.querySelector(s);
  function el(tag, at = {}, ...hijos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(at)) { if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
    for (const h of hijos.flat()) if (h != null && h !== false) e.append(h.nodeType ? h : document.createTextNode(h));
    return e;
  }
  const boton = (texto, id, fn, clase = '') => el('button', { class: 'btn ' + clase, id, onclick: () => { S.efecto('clic'); fn(); } }, texto);
  const DB = g.KKDB.crear({ nombre: 'peakyblast', version: 1 });
  let perfil = J.perfilNuevo(), pantalla = 'inicio', capaAbierta = null;
  const guardar = () => DB.setMeta('perfil', JSON.parse(JSON.stringify(perfil))).catch(() => { });
  function toast(t, ms = 1600) { const d = $('#toast'); d.textContent = t; d.dataset.ultimo = (d.dataset.ultimo || '') + ' | ' + t; d.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { d.hidden = true; }, ms); }
  const monedasEl = () => el('div', { class: 'monedas', id: 'monedas' }, el('span', { class: 'ico-moneda' }), String(perfil.monedas));
  function cabecera(titulo, volver) {
    return el('header', { class: 'cabecera panel' }, boton('‹', 'btn-volver', volver, 'btn-redondo'), el('h1', { text: titulo }), monedasEl());
  }
  function ir(p, arg) { if (pantalla === 'nivel' && P && P.estado === 'ganada') { saltarFinal = true; aplicarVictoria(); } cerrarCapa(); pantalla = p; if (p !== 'nivel') S.musica('mapa'); const m = $('#pantalla'); m.className = 'pantalla-' + p; m.replaceChildren(); ({ inicio, mundos, mapa, nivel, tienda, ayudas, stickers, arbol, ajustes, acerca })[p](m, arg); }

  // ---------- capa (diálogos) ----------
  function abrirCapa(nodo, alCerrar) { const c = $('#capa'); c.replaceChildren(el('div', { class: 'dialogo panel' }, nodo)); c.hidden = false; capaAbierta = alCerrar || cerrarCapa; }
  function cerrarCapa() { const c = $('#capa'); c.hidden = true; c.replaceChildren(); capaAbierta = null; }

  // ---------- inicio ----------
  function inicio(m) {
    const I = A.inicio;
    const cel = (id, txt, ico, f) => el('button', { class: 'ini-icono', id, 'aria-label': txt, onclick: f }, el('img', { src: I.iconos[ico], alt: '', draggable: 'false' }), el('span', { text: txt }));
    m.append(el('div', { class: 'inicio inicio5', style: '--fondo-inicio:url("' + absUrl(I.fondo) + '")' },
      el('div', { class: 'ini-logo' }, el('img', { class: 'logo', src: A.logo, alt: 'Peaky Blast' })),
      el('button', { class: 'ini-jugar', id: 'btn-jugar', 'aria-label': 'Jugar', onclick: () => { S.arrancar(); ir('mundos'); } }, el('img', { src: I.boton, alt: 'Jugar', draggable: 'false' })),
      el('div', { class: 'ini-rejilla' },
        cel('btn-tienda', 'Tienda', 'tienda', () => ir('tienda')), cel('btn-arbol', 'Habilidades', 'habilidades', () => ir('arbol')), cel('btn-stickers', 'Stickers', 'stickers', () => ir('stickers')),
        cel('btn-ayudas', 'Ayudas', 'ayudas', () => ir('ayudas')), cel('btn-ajustes', 'Ajustes', 'ajustes', () => ir('ajustes')), cel('btn-acerca', 'Acerca de', 'acerca_de', () => ir('acerca'))),
      el('div', { class: 'pie-inicio' }, monedasEl(), el('span', { class: 'estrellas-total', id: 'estrellas-total', title: 'Huesos para gastar en el árbol' }, icoHueso(), ' ' + J.huesosSaldo(perfil)))));
  }

  const mundoDe = id => J.MUNDOS.find(x => x.id === id) || J.MUNDOS[0];
  const nombreReliquia = (e, mundo) => (mundoDe(mundo).reliquias || {})[e] || e;
  const nombreHab = id => (J.HABILIDADES[id] || {}).nombre || id;
  // 0.2.3: Peaky de cada mundo (mientras no llegue su arte, la cavernícola)
  const absUrl = r => new URL(r, location.href).href;   // las url() de variables CSS se resolverían desde css/
  const icoObst = (mundo, extra = '') => { const o = A.obstaculos[mundoDe(mundo).obstaculo.id]; return o ? el('img', { class: 'ico-cubo ico-obst ' + extra, src: o.entera, alt: '' }) : el('span', { class: 'ico-piedra ' + mundoDe(mundo).obstaculo.id }); };
  const peakyDe = m => typeof A.peaky === 'string' ? A.peaky : (A.peaky[m] || A.peaky[1]);
  const icoHab = id => el('span', { class: 'pot-ico' + (A.potenciadores[id] ? '' : ' ico-' + id) }, A.potenciadores[id] ? el('img', { src: A.potenciadores[id], alt: '' }) : null);
  // ---------- mapamundi (0.2.2): ilustración (provisional por CSS hasta que llegue la de Camachin), camino entre épocas y 10 iconos ----------
  function mundos(m) {
    m.append(cabecera('Mapamundi', () => ir('inicio')));
    const vista = el('div', { class: 'mundos-vista', id: 'mundos-vista' }); m.append(vista);
    const ancho = Math.min(vista.clientWidth || 400, 560), alto = A.mapamundi.tam ? Math.round(ancho * A.mapamundi.tam[1] / A.mapamundi.tam[0]) : Math.max(620, Math.round(ancho * 1.75));
    const actual = J.mundoActual(perfil);
    const MM = g.KKMapaMundos.crear({ epocas: J.EPOCAS, ancho, alto, posiciones: A.mapamundi.posiciones, actual, abierto: id => J.mundoDesbloqueado(perfil, id) });
    const lienzo = el('div', { class: 'mundos-lienzo' + (A.mapamundi.fondo ? '' : ' provisional'), style: 'width:' + ancho + 'px;height:' + alto + 'px' });
    if (A.mapamundi.fondo) lienzo.append(el('img', { class: 'mundos-fondo', src: A.mapamundi.fondo, alt: '', onerror: e => { e.target.remove(); lienzo.classList.add('provisional'); } }));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'camino'); svg.setAttribute('width', ancho); svg.setAttribute('height', alto); svg.setAttribute('viewBox', '0 0 ' + ancho + ' ' + alto);
    const hecho = MM.caminoHecho();
    svg.innerHTML = '<path d="' + MM.camino() + '" class="camino-fondo"/><path d="' + MM.camino() + '" class="camino-borde"/>' + (hecho ? '<path d="' + hecho + '" class="camino-hecho"/>' : '');
    lienzo.append(svg);
    for (const q of MM.puntos) {
      const ico = A.mapamundi.iconos[q.id];
      const b = el('button', { class: 'epoca ' + q.estado, id: 'epoca-' + q.id, 'data-estado': q.estado, style: 'left:' + q.x + 'px;top:' + q.y + 'px',
        onclick: () => {
          if (q.estado === 'proximamente') { S.efecto('error'); return toast(q.nombre + ': próximamente'); }
          if (q.estado === 'bloqueado') { S.efecto('error'); return toast('Vence al jefe final del mundo ' + (q.mundo - 1) + ' para abrir ' + q.nombre); }
          S.efecto('clic'); scrollMapa = null; ir('mapa', q.mundo);
        } },
        el('span', { class: 'epoca-ico' + (ico ? '' : ' ico-provisional'), 'data-n': String(q.i + 1) }, ico ? el('img', { src: ico, alt: '', onerror: e => { e.target.remove(); } }) : null),
        el('span', { class: 'epoca-nombre', text: q.nombre }),
        q.estado === 'proximamente' ? el('span', { class: 'epoca-pronto', text: 'Próximamente' }) : null,
        q.estado === 'proximamente' || q.estado === 'bloqueado' ? el('span', { class: 'candado' }) : null,
        q.mundo ? el('span', { class: 'epoca-estrellas' }, icoHueso(), ' ' + J.totalEstrellas(perfil, q.mundo)) : null);
      lienzo.append(b);
      if (q.estado === 'actual') lienzo.append(el('img', { class: 'peaky-mapa peaky-mundos' + (q.x > ancho / 2 ? ' izq' : ' der'), id: 'peaky-mundos', src: peakyDe(q.mundo), alt: 'Peaky', style: 'left:' + q.x + 'px;top:' + q.y + 'px' }));
    }
    vista.append(lienzo);
    const pa = MM.actual(); if (pa) vista.scrollTop = Math.max(0, pa.y - vista.clientHeight / 2);
  }

  // ---------- mapa vertical ----------
  let scrollMapa = null, mundoSel = null;
  function mapa(m, mundoArg) {
    const mundoId = mundoArg || mundoSel || J.mundoActual(perfil); mundoSel = mundoId;
    const M = mundoDe(mundoId);
    m.classList.add('mundo-' + M.id);
    m.append(cabecera('Mundo ' + M.id + ' · ' + M.nombre, () => ir('mundos')));
    const vista = el('div', { class: 'mapa-scroll', id: 'mapa-scroll' }); m.append(vista);
    const ancho = vista.clientWidth || 400;
    const Z = g.KKMapaZigzag.crear({ niveles: M.niveles, ancho, sepY: Math.round(ancho * 0.27), margen: Math.round(ancho * 0.3), amplitud: 0.27, porOnda: 7 });
    const lienzo = el('div', { class: 'mapa-lienzo', style: 'height:' + Z.alto + 'px' });
    // Fondo (0.2): las tiras se apilan de abajo arriba con un solape de 360 px (a 1080 de ancho); la de arriba se funde con degradado,
    // y en cada unión va una franja de transición de Camachin (alternando 1 y 2) con una banda de niebla animada
    const esc = ancho / A.tiraTam[0], altoTira = A.tiraTam[1] * esc, solape = A.tiraSolape * esc, paso = altoTira - solape;
    const ajT = (A.transicionAjuste && A.transicionAjuste[M.id]) || {}, hF = A.transicionTam[1] * esc * (ajT.escala || 1), bajarF = (ajT.bajar != null ? ajT.bajar : A.transicionBajar) * esc, trs = (A.transicionesMundo && A.transicionesMundo[M.id]) || A.transiciones;
    for (let k = 0, abajo = Z.alto + solape / 2; abajo > -solape; k++, abajo -= paso) {
      const top = Math.round(abajo - altoTira), tira = M.tiras[k % M.tiras.length];
      lienzo.append(el('img', { class: 'tira' + (k ? ' fundida' : ''), src: A.tiras[tira], alt: '', style: 'top:' + top + 'px;height:' + Math.round(altoTira) + 'px;--solape:' + Math.round(solape) + 'px', 'data-tira': tira }));
      if (k) {
        const yU = abajo + solape / 2 - solape;   // centro del solape con la tira de abajo
        const yUnion = Math.round(top + altoTira - solape / 2);
        lienzo.append(el('img', { class: 'transicion', src: trs[(k - 1) % trs.length], alt: '', 'data-union': k, style: 'top:' + Math.round(yUnion - hF / 2 + bajarF) + 'px;height:' + Math.round(hF) + 'px' }));
        lienzo.append(el('div', { class: 'niebla-banda', style: 'top:' + Math.round(yUnion - hF * 0.3) + 'px;height:' + Math.round(hF * 0.6) + 'px' }));
      }
    }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'camino'); svg.setAttribute('width', ancho); svg.setAttribute('height', Z.alto); svg.setAttribute('viewBox', '0 0 ' + ancho + ' ' + Z.alto);
    const actual = J.nivelActual(perfil, mundoId);
    const d = Z.camino(), hecho = Z.puntos.slice(0, actual);
    const trazo = pts => pts.map((p, i) => i ? (' C' + pts[i - 1].x + ' ' + (pts[i - 1].y + p.y) / 2 + ' ' + p.x + ' ' + (pts[i - 1].y + p.y) / 2 + ' ' + p.x + ' ' + p.y) : ('M' + p.x + ' ' + p.y)).join('');
    svg.innerHTML = '<path d="' + d + '" class="camino-fondo"/><path d="' + d + '" class="camino-borde"/>' + (hecho.length > 1 ? '<path d="' + trazo(hecho) + '" class="camino-hecho"/>' : '');
    lienzo.append(svg);
    for (const p of Z.puntos) {
      const N = J.generarNivel(mundoId, p.n), abierto = J.nivelDesbloqueado(perfil, mundoId, p.n), reg = J.superado(perfil, mundoId, p.n) ? { estrellas: J.estrellasNivel(perfil, mundoId, p.n) } : null;
      const nodo = el('button', { class: 'nivel' + (abierto ? '' : ' bloqueado') + (N.jefe ? ' jefe ' + (J.JEFES[N.jefe].mini ? 'mini' : 'grande') : '') + (p.n === actual ? ' actual' : ''), id: 'nivel-' + p.n, style: 'left:' + p.x + 'px;top:' + p.y + 'px',
        onclick: () => { if (!abierto) { S.efecto('error'); return toast('Completa el nivel ' + (p.n - 1) + ' para abrirlo'); } S.efecto('clic'); preNivel(mundoId, p.n); } },
        N.jefe ? el('img', { class: 'nivel-jefe' + (A.jefes[N.jefe].provisional ? ' provisional' : ''), src: A.jefes[N.jefe].normal, alt: '' }) : null,
        el('span', { class: 'num' }, abierto ? String(p.n) : ''), abierto ? null : el('span', { class: 'candado' }),
        reg ? el('span', { class: 'estrellas-nivel' }, [1, 2, 3].map(i => el('i', { class: i <= reg.estrellas ? 'si' : 'no' }, ''))) : null);
      lienzo.append(nodo);
      if (p.n === actual) lienzo.append(el('img', { class: 'peaky-mapa', id: 'peaky-mapa', src: peakyDe(mundoId), alt: 'Peaky', style: 'left:' + p.x + 'px;top:' + p.y + 'px' }));
    }
    vista.append(lienzo);
    vista.scrollTop = scrollMapa != null ? scrollMapa : Z.scrollPara(actual, vista.clientHeight);
    vista.addEventListener('scroll', () => { scrollMapa = vista.scrollTop; });
    scrollMapa = null;
  }
  function textoObjetivo(o, mundo = 1) {
    if (o.tipo === 'color') return [el('img', { class: 'ico-cubo', src: A.cubos[o.color], alt: '' }), '× ' + o.cantidad];
    if (o.tipo === 'piedra') return [icoObst(mundo), '× ' + o.cantidad + ' ' + mundoDe(mundo).obstaculo.plural];
    return [el('img', { class: 'ico-cubo', src: A.jefes[o.jefe].normal, alt: '' }), 'Derrota a ' + J.JEFES[o.jefe].nombre];
  }
  // 0.2.2: antes de cada nivel se elige el modo (normal: +15 % de movimientos; difícil: monedas ×1,25). Se recuerda el último.
  function preNivel(mundo, n) {
    const modo = perfil.ajustes.modo === 'dificil' ? 'dificil' : 'normal';
    const N = J.generarNivel(mundo, n, modo), J0 = N.jefe && J.JEFES[N.jefe];
    const marca = md => { const k = J.estrellasNivel(perfil, mundo, n, md); return el('span', { class: 'marca-modo' }, [1, 2, 3].map(i => el('i', { class: i <= k ? 'si' : 'no' }, ''))); };
    const elegir = md => { if (md === modo) return; S.efecto('clic'); perfil.ajustes.modo = md; guardar(); preNivel(mundo, n); };
    abrirCapa(el('div', { class: 'pre-nivel' },
      el('h2', { text: J0 ? (J0.mini ? 'Mini-jefe · ' : 'Jefe · ') + J0.nombre : 'Nivel ' + N.n }),
      J0 ? el('img', { class: 'pre-jefe' + (A.jefes[N.jefe].provisional ? ' provisional' : ''), src: A.jefes[N.jefe].normal, alt: '' }) : null,
      el('div', { class: 'modos', id: 'modos', role: 'radiogroup' },
        el('button', { class: 'modo' + (modo === 'normal' ? ' elegido' : ''), id: 'modo-normal', 'aria-checked': String(modo === 'normal'), onclick: () => elegir('normal') }, el('b', { text: 'Normal' }), el('small', { text: '+15 % movimientos' }), marca('normal')),
        el('button', { class: 'modo dificil' + (modo === 'dificil' ? ' elegido' : ''), id: 'modo-dificil', 'aria-checked': String(modo === 'dificil'), onclick: () => elegir('dificil') }, el('b', { text: 'Difícil' }), el('small', { text: 'Monedas ×1,25' }), marca('dificil'))),
      el('p', { class: 'nota' }, J0 ? 'Su punto débil: los cubos ' + J.COLORES[J0.debil].toLowerCase() + ' hacen el doble de daño.' : 'Objetivos'),
      el('ul', { class: 'objetivos-lista' }, N.objetivos.map(o => el('li', {}, textoObjetivo(o, mundo)))),
      el('p', { class: 'nota', id: 'pre-movs' }, N.movimientos + ' movimientos · ', el('span', { class: 'ico-moneda' }), ' ' + N.monedas + ' + ' + Math.round(10 * J.MODOS[modo].monedas) + ' por hueso'),
      el('div', { class: 'botones' }, boton('Cerrar', 'btn-cerrar', cerrarCapa), boton('¡Jugar!', 'btn-jugar-nivel', () => ir('nivel', N), 'principal'))));
  }

  // ---------- nivel ----------
  let P = null, bloqueado = false, potSel = null, elems = new Map(), nodosN = null, habs = [];
  function nivel(m, N) {
    P = J.crearPartida(N, PRUEBAS && Q.get('semilla') ? Q.get('semilla') : (PRUEBAS ? N.semilla : Date.now()), { arbol: J.arbolDe(perfil) });
    bloqueado = false; potSel = null; elems = new Map();
    const arriba = el('section', { class: 'zona-monster panel' + (P.jefe ? ' con-jefe' : '') });
    const movs = el('div', { class: 'marcadores' }, el('div', { class: 'movs', id: 'movs' }, el('small', { text: 'Movimientos' }), el('b', { text: String(P.movimientos) })),
      el('div', { class: 'puntos', id: 'puntos' }, el('small', { text: 'Puntos' }), el('b', { text: '0' }), el('span', { class: 'puntos-estrellas', id: 'puntos-estrellas' }, [1, 2, 3].map(() => el('i', {}, '')))));
    if (P.jefe) {
      arriba.append(movs, el('div', { class: 'jefe-caja' },
        el('img', { class: 'jefe-img' + (A.jefes[P.jefe.id].provisional ? ' provisional' : ''), id: 'jefe-img', src: A.jefes[P.jefe.id].normal, alt: P.jefe.nombre }),
        el('div', { class: 'jefe-info' }, el('div', { class: 'jefe-nombre', text: P.jefe.nombre }),
          el('div', { class: 'barra-vida' }, el('div', { class: 'barra-relleno', id: 'jefe-pv' }), el('span', { id: 'jefe-pv-texto' })),
          el('div', { class: 'jefe-datos' }, el('span', { class: 'debil' }, 'Débil: ', el('img', { class: 'ico-cubo', src: A.cubos[P.jefe.debil], alt: J.COLORES[P.jefe.debil] })),
            el('span', { class: 'cuenta', id: 'jefe-cuenta' })))));
    } else {
      arriba.append(movs, el('img', { class: 'monster-img', src: peakyDe(N.mundo), alt: 'Peaky' }), el('div', { class: 'objetivos', id: 'objetivos' }));
    }
    if (P.T.prox) arriba.append(el('div', { class: 'proximos', id: 'proximos', title: 'Rastreadora: siguiente cubo de cada columna' }));
    m.classList.add('mundo-' + N.mundo);
    const Mn = mundoDe(N.mundo); m.style.setProperty('--fondo-nivel', 'url("' + absUrl((A.fondosNivel && A.fondosNivel[N.mundo]) || A.tiras[Mn.tiras[0]]) + '")');
    const marco = A.marcos && A.marcos[N.mundo];
    const tab = el('div', { class: 'tablero obst-' + (N.obstaculo || 'piedra'), id: 'tablero', style: '--w:' + P.T.w + ';--h:' + P.T.h });
    // 0.2: toque (grupo/especial) o deslizamiento (intercambio/combinación). Umbral: 20 px o el 30 % de la celda
    let ini = null;
    const celdaDe = e => { const r = tab.getBoundingClientRect(); return { x: Math.floor((e.clientX - r.left) / r.width * P.T.w), y: Math.floor((e.clientY - r.top) / r.height * P.T.h), tam: r.width / P.T.w }; };
    tab.addEventListener('pointerdown', e => { if (ini) return; const c = celdaDe(e); ini = { id: e.pointerId, x0: e.clientX, y0: e.clientY, cx: c.x, cy: c.y, umbral: Math.max(20, 0.3 * c.tam), hecho: false }; try { tab.setPointerCapture(e.pointerId); } catch (_) { } });
    tab.addEventListener('pointermove', e => {
      if (!ini || ini.hecho || e.pointerId !== ini.id) return;
      const dx = e.clientX - ini.x0, dy = e.clientY - ini.y0; if (Math.max(Math.abs(dx), Math.abs(dy)) < ini.umbral) return;
      ini.hecho = true; const [ax, ay] = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
      deslizarCelda(ini.cx, ini.cy, ini.cx + ax, ini.cy + ay);
    });
    const finToque = e => { if (!ini || e.pointerId !== ini.id) return; const t = ini; ini = null; if (!t.hecho && e.type === 'pointerup') tocarCelda(t.cx, t.cy); };
    tab.addEventListener('pointerup', finToque); tab.addEventListener('pointercancel', finToque);
    habs = J.habilidadesDe(perfil, N.mundo);
    const abajo = el('section', { class: 'zona-pot panel' },
      el('span', { class: 'zona-pot-titulo', text: 'Habilidades' }),
      el('div', { class: 'pot-lista' + (habs.length > 4 ? ' muchas' : '') }, habs.map(id => el('button', { class: 'pot', id: 'pot-' + id, onclick: () => elegirPot(id) },
        el('span', { class: 'pot-ico' + (A.potenciadores[id] ? '' : ' ico-' + id) }, A.potenciadores[id] ? el('img', { src: A.potenciadores[id], alt: '' }) : null), el('span', { class: 'pot-nombre', text: J.HABILIDADES[id].corto || J.HABILIDADES[id].nombre }), el('span', { class: 'pot-num', id: 'pot-num-' + id }))),
        J.tiene(P, 'buen_ojo') ? el('button', { class: 'pot buen-ojo', id: 'btn-buen-ojo', onclick: buenOjo }, el('span', { class: 'pot-ico' }, A.arbol && A.arbol.iconos ? el('img', { src: A.arbol.iconos.buen_ojo, alt: '' }) : '👁'), el('span', { class: 'pot-nombre', text: 'Buen ojo' })) : null),
      );
    // 0.2: menú arriba a la derecha (fuera de la zona de gestos del sistema). Responde a pointerup y a click (sin repetir)
    const menu = el('button', { class: 'btn btn-redondo btn-menu', id: 'btn-pausa', 'aria-label': 'Menú' }, el('span', { class: 'ico-menu' }));
    let ultimoMenu = 0; const abrirMenu = () => { if (Date.now() - ultimoMenu < 400) return; ultimoMenu = Date.now(); S.efecto('clic'); pausa(); };
    menu.addEventListener('pointerup', abrirMenu); menu.addEventListener('click', abrirMenu);
    m.append(el('div', { class: 'barra-nivel' }, el('span', { class: 'hueco' }), el('div', { class: 'nivel-titulo', text: (N.jefe ? (J.JEFES[N.jefe].mini ? 'Mini-jefe' : 'Jefe final') + ' · Nivel ' + N.n : 'Nivel ' + N.n) + (N.modo === 'dificil' ? ' · Difícil' : '') }), menu), arriba, el('div', { class: 'tablero-marco' }, el('div', { class: 'marco-mundo marco-' + N.mundo + (marco ? ' con-arte' : ' provisional'), id: 'marco-tablero', style: marco ? '--marco:url("' + absUrl(marco.img) + '");--marco-corte:' + marco.corte + ';--marco-borde:' + marco.borde + 'px;--fuera-f:' + (marco.fuera || 0.8) : null }, tab)), abajo);
    S.musica(N.jefe ? 'jefe' : 'mapa');
    pintarTablero(); pintarHud();
  }
  const pos = (x, y) => 'left:' + (x * 100 / P.T.w) + '%;top:' + (y * 100 / P.T.h) + '%';
  function crearPieza(v, x, y, desdeY) {
    const d = el('div', { class: 'pieza ' + v.t + (v.e ? ' ' + v.e : '') + (v.arena ? ' arena' : ''), 'data-id': v.id, style: pos(x, desdeY != null ? desdeY : y) });
    if (v.t === 'cubo') { d.append(el('img', { src: A.cubos[v.c], alt: '', draggable: 'false' })); capa(d, v); }
    if (v.t === 'esp') d.append(el('img', { src: (A.reliquias[P.N.mundo] || A.especiales)[v.e] || A.especiales[v.e], alt: nombreReliquia(v.e, P.N.mundo), draggable: 'false' }));
    if (v.t === 'piedra') d.append(el('img', { src: imgPiedra(v), alt: '', draggable: 'false' }));
    elems.set(v.id, d); $('#tablero').append(d); return d;
  }
  // 0.2.5: capas encima del cubo (hielo entero/agrietado, cadena) y arena
  const capaSrc = v => !A.capas ? null : v.h >= 2 ? A.capas.hielo2 : v.h === 1 ? A.capas.hielo1 : v.cad ? A.capas.cadena : null;
  function capa(d, v) {
    d.classList.toggle('helado', v.h > 0); d.classList.toggle('agrietado', v.h === 1); d.classList.toggle('encadenado', v.cad > 0);
    const src = capaSrc(v); let im = d.querySelector('.capa');
    if (!src) { if (im && !im.classList.contains('rompe')) { if (im.dataset.tipo === 'cadena' && A.capas) { im.src = A.capas.cadena_rota; im.classList.add('rompe'); setTimeout(() => im.remove(), 450); } else im.remove(); } return; }
    if (!im) { im = el('img', { class: 'capa', alt: '', draggable: 'false' }); d.append(im); }
    im.dataset.tipo = v.cad ? 'cadena' : 'hielo'; if (!im.src.endsWith(src)) im.src = src;
  }
  const imgPiedra = v => { if (v.arena) return (A.arena && A.arena[v.v >= 2 ? '2' : '1']) || (A.obstaculos.arenisca || A.piedra).entera; const o = A.obstaculos[(P && P.N.obstaculo) || 'piedra'] || A.piedra; return (v.max > 1 && v.v <= 1) ? o.agrietada : o.entera; };
  function pintarTablero() {
    const vivos = new Set();
    for (let y = 0; y < P.T.h; y++) for (let x = 0; x < P.T.w; x++) {
      const v = TB.celda(P.T, x, y); if (!v) continue; vivos.add(v.id);
      const d = elems.get(v.id); if (d) { d.style.cssText = pos(x, y); d.classList.toggle('arena', !!v.arena); if (v.t === 'cubo') capa(d, v); if (v.t === 'piedra') { const im = d.querySelector('img'); if (im && !im.src.endsWith(imgPiedra(v))) im.src = imgPiedra(v); } } else crearPieza(v, x, y);
    }
    for (const [id, d] of elems) if (!vivos.has(id)) { d.remove(); elems.delete(id); }
    if (P.T.prox && $('#proximos')) $('#proximos').replaceChildren(...P.T.prox.map(c => el('img', { class: 'ico-cubo', src: A.cubos[c], alt: '' })));
    document.querySelectorAll('.pieza.brilla, .pieza.pista').forEach(d => d.classList.remove('brilla', 'pista'));
    clearTimeout(tHocico); if (J.tiene(P, 'hocico_fino')) tHocico = setTimeout(() => { if (!P || P.estado !== 'jugando') return; for (const gr of TB.gruposGrandes(P.T, 4)) for (const [a, b] of gr) { const c = TB.celda(P.T, a, b), d = c && elems.get(c.id); if (d) d.classList.add('brilla'); } }, PRUEBAS && Q.has('rapido') ? 50 : 4000);
  }
  let tHocico = null;
  function buenOjo() {
    if (bloqueado || P.estado !== 'jugando') return;
    if (P.buenOjoUsado) { S.efecto('error'); return toast('Buen ojo: ya lo has usado en este nivel'); }
    const mj = TB.mejorJugada(P.T); if (!mj) return toast('No veo ninguna jugada buena');
    P.buenOjoUsado = true; S.efecto('clic'); $('#btn-buen-ojo').classList.add('vacio');
    for (const [a, b] of [[mj.x, mj.y]].concat(mj.tipo === 'deslizar' ? [[mj.x2, mj.y2]] : [])) { const c = TB.celda(P.T, a, b), d = c && elems.get(c.id); if (d) d.classList.add('pista'); }
    toast(mj.tipo === 'tocar' ? 'Peaky te marca dónde tocar' : 'Peaky te marca qué deslizar');
  }
  function avisosJugada(ev) {
    if (!ev) return;
    if (ev.segunda) toast('¡Segunda oportunidad! +3 movimientos');
    if (ev.furia) toast('¡Furia de Peaky! Esta combinación hace el doble');
    if (ev.barajadoCoste) toast('Sin jugadas: se baraja (−1 movimiento). Con «Instinto» sería gratis');
    if (ev.arena) toast('La arena se extiende');
  }
  function pintarHud() {
    $('#movs b').textContent = String(P.movimientos);
    $('#movs').classList.toggle('pocos', P.movimientos <= 5);
    $('#puntos b').textContent = String(P.puntos);
    const sinAyuda = !P.ayudas && P.movimientos >= 3; [...$('#puntos-estrellas').children].forEach((i, k) => i.classList.toggle('si', k === 0 ? P.puntos > 0 : k === 1 ? sinAyuda && P.puntos > 0 : false)); $('#puntos-estrellas').title = sinAyuda ? '2★ asegurado si ganas sin ayudas y con 3+ movimientos' : 'Has usado ayudas o te quedan menos de 3 movimientos: 1★';
    for (const id of habs) { const n = perfil.potenciadores[id] || 0; $('#pot-num-' + id).textContent = String(n); $('#pot-' + id).classList.toggle('vacio', n <= 0); $('#pot-' + id).classList.toggle('elegido', potSel === id); }
    if (P.jefe) {
      const J0 = P.jefe; $('#jefe-pv').style.width = (J0.pv / J0.pvMax * 100) + '%'; $('#jefe-pv-texto').textContent = J0.pv + ' / ' + J0.pvMax;
      $('#jefe-cuenta').textContent = 'Ataca en ' + J0.cuenta + (J0.cuenta === 1 ? ' turno' : ' turnos'); $('#jefe-cuenta').classList.toggle('inminente', J0.cuenta <= 1);
      document.querySelector('.zona-monster').classList.toggle('fase2', J0.fase === 2);
    } else {
      $('#objetivos').replaceChildren(...P.objetivos.map(o => el('div', { class: 'obj' + (o.falta <= 0 ? ' hecho' : ''), 'data-obj': o.tipo + (o.color ? '-' + o.color : '') },
        o.tipo === 'color' ? el('img', { class: 'ico-cubo', src: A.cubos[o.color], alt: '' }) : icoObst(P.N.mundo), el('b', { text: o.falta <= 0 ? '✓' : String(o.falta) }))));
    }
  }
  function elegirPot(id) {
    if (bloqueado || P.estado !== 'jugando') return;
    if (!(perfil.potenciadores[id] > 0)) { S.efecto('error'); return toast('No te quedan. Consigue más en la Tienda con monedas.'); }
    S.efecto('clic');
    if (id === 'escudo') { J.usarPotenciador(P, 'escudo'); J.gastarPotenciador(perfil, 'escudo'); guardar(); pintarHud(); return toast('Escudo vikingo: 3 movimientos rompiendo también lo de alrededor'); }
    if (id === 'barajar') { J.usarPotenciador(P, 'barajar'); J.gastarPotenciador(perfil, 'barajar'); guardar(); pintarTablero(); pintarHud(); return toast('Cubos mezclados'); }
    potSel = potSel === id ? null : id; pintarHud(); if (potSel) toast(({ martillo: 'Toca la casilla que quieres romper', bomba: 'Toca dónde poner la bomba', lanza: 'Toca la columna que quieres romper', hoguera: 'Toca el centro de la cruz de fuego', estampida: 'Toca el tablero: la estampida rompe las 2 filas de abajo', pintura: 'Toca el cubo que quieres pintar', rayo: 'Toca la columna donde empieza el rayo', catapulta: 'Toca el centro del 5×5', ola: 'Toca la columna central de la ola (rompe 3)' })[id] || 'Toca el tablero');
  }
  const espera = ms => new Promise(ok => setTimeout(ok, PRUEBAS && Q.has('rapido') ? 0 : ms));
  async function tocarCelda(x, y) {
    if (bloqueado || !P || P.estado !== 'jugando' || x < 0 || y < 0 || x >= P.T.w || y >= P.T.h) return false;
    let ev;
    if (potSel) {
      const id = potSel;
      if (id === 'pintura') { const c = TB.celda(P.T, x, y); if (!c || c.t !== 'cubo') { S.efecto('error'); toast('Solo se pueden pintar cubos'); return false; } elegirColor(x, y); return true; }
      ev = J.usarPotenciador(P, id, x, y); if (!ev) return false;
      J.gastarPotenciador(perfil, id); potSel = null; guardar();
      if (!ev.R) { S.efecto('ok'); pintarTablero(); pintarHud(); return true; }
    } else {
      const antes = TB.celda(P.T, x, y); ev = J.tocar(P, x, y);
      if (!ev) { sacudir(antes && antes.t === 'cubo' ? TB.grupo(P.T, x, y).map(([a, b]) => TB.celda(P.T, a, b)) : [antes]); return false; }   // pareja o suelto: no gasta movimiento
    }
    bloqueado = true;
    await animar(ev);
    bloqueado = false;
    if (P.estado !== 'jugando') finPartida();
    return true;
  }
  // Pintura (0.2.2): elegir el color nuevo del cubo
  function elegirColor(x, y) {
    const actual = TB.celda(P.T, x, y).c;
    abrirCapa(el('div', { class: 'elegir-color', id: 'elegir-color' }, el('h2', { text: 'Pintura' }), el('p', { class: 'nota', text: '¿De qué color lo pintas?' }),
      el('div', { class: 'colores' }, P.N.colores.filter(c => c !== actual).map(c => el('button', { class: 'color-btn', id: 'color-' + c, onclick: () => {
        const ev = J.usarPotenciador(P, 'pintura', x, y, c); cerrarCapa(); if (!ev) return;
        J.gastarPotenciador(perfil, 'pintura'); potSel = null; guardar(); S.efecto('especial'); const d = elems.get(TB.celda(P.T, x, y).id); if (d) { d.remove(); elems.delete(TB.celda(P.T, x, y).id); } pintarTablero(); pintarHud();
      } }, el('img', { src: A.cubos[c], alt: J.COLORES[c] })))),
      el('div', { class: 'botones' }, boton('Cancelar', 'btn-cancelar-color', () => { cerrarCapa(); potSel = null; pintarHud(); }))));
  }
  function sacudir(celdas) { for (const c of celdas) { const d = c && elems.get(c.id); if (d) { d.classList.remove('nope'); void d.offsetWidth; d.classList.add('nope'); } } }
  async function deslizarCelda(x1, y1, x2, y2) {
    if (bloqueado || !P || P.estado !== 'jugando' || potSel) return false;
    if (x2 < 0 || y2 < 0 || x2 >= P.T.w || y2 >= P.T.h) return false;
    const antes = TB.celda(P.T, x1, y1), ev = J.deslizar(P, x1, y1, x2, y2);
    if (!ev) { const d = antes && elems.get(antes.id); if (d) { d.classList.remove('nope'); void d.offsetWidth; d.classList.add('nope'); } return false; }
    bloqueado = true; S.efecto('deslizar');
    const sw = ev.R.swap;
    if (sw) { for (const q of [sw.a, sw.b]) { const d = elems.get(q.id); if (d) d.style.cssText = pos(q.a[0], q.a[1]); } await espera(170); }
    await animar(ev);
    bloqueado = false;
    if (P.estado !== 'jugando') finPartida();
    return true;
  }
  function sonidoDe(R) {
    if (R.combo) return R.combo.includes('disco') ? 'disco' : 'bomba';
    const a = R.activados[0]; if (a) return a.e === 'bomba' ? 'bomba' : a.e === 'disco' ? 'disco' : 'cohete';
    if (!R.eliminados.length) return null;
    return R.eliminados.length >= 7 ? 'romper_3' : R.eliminados.length >= 4 ? 'romper_2' : 'romper_1';
  }
  async function animar(ev) {
    avisosJugada(ev);
    const R = ev.R;
    const snd = sonidoDe(R); if (snd) S.efecto(snd); if (R.creado) { setTimeout(() => S.efecto('especial'), 120); if (!enFinal) toast('¡' + nombreReliquia(R.creado.e || R.creado, P.N.mundo) + '!', 900); }
    if (ev.puntos) puntosFlotantes(ev.puntos, R);
    for (const e of R.eliminados) { const d = elems.get(e.id); if (d) d.classList.add('explota'); }
    for (const p of R.piedras) { const d = elems.get(p.id); if (d) d.classList.add(p.rota ? 'explota' : 'golpe'); }
    if (P.jefe && ev.danio > 0) golpeJefe(ev.danio);
    await espera(200);
    for (const e of R.eliminados) { const d = elems.get(e.id); if (d) { d.remove(); elems.delete(e.id); } }
    for (const p of R.piedras) if (p.rota) { const d = elems.get(p.id); if (d) { d.remove(); elems.delete(p.id); } }
    for (const n of R.nuevos) crearPieza(TB.celda(P.T, n.x, n.y) || { id: n.id, t: 'cubo', c: n.c }, n.x, n.y, n.desde);
    void $('#tablero').offsetWidth;
    pintarTablero(); pintarHud();
    await espera(240);
    if (ev.fase2) { toast('¡' + P.jefe.nombre + ' se enfurece! Ataca más a menudo', 2200); }
    if (ev.ataque && ev.ataque.length) {
      S.efecto('jefe_ataque'); document.querySelector('.tablero-marco').classList.add('temblor'); toast(P.jefe.nombre + ' ataca: ¡cubos convertidos en piedra!');
      pintarTablero(); for (const a of ev.ataque) { const d = elems.get(a.id); if (d) d.classList.add('aparece'); }
      await espera(420); document.querySelector('.tablero-marco').classList.remove('temblor');
    }
    if (R.barajado) { toast('Sin jugadas: se mezclan los cubos'); pintarTablero(); }
  }
  function golpeJefe(danio) {
    const img = $('#jefe-img'); if (!img) return;
    img.src = A.jefes[P.jefe.id].golpe; img.classList.add('golpeado'); S.efecto('jefe_golpe');
    clearTimeout(golpeJefe.t); golpeJefe.t = setTimeout(() => { img.src = A.jefes[P.jefe.id].normal; img.classList.remove('golpeado'); }, 380);
    const n = el('div', { class: 'danio', text: '-' + danio }); $('.jefe-caja').append(n); setTimeout(() => n.remove(), 900);
  }
  function puntosFlotantes(n, R) {
    const tab = $('#tablero'); if (!tab || !R.eliminados.length) return;
    const e = R.eliminados[Math.floor(R.eliminados.length / 2)];
    const d = el('div', { class: 'puntos-flota', text: '+' + n, style: pos(e.x, e.y) }); tab.append(d); setTimeout(() => d.remove(), 800);
  }
  // 0.2: la pausa se abre SIEMPRE (también si la partida acaba de terminar, durante una animación o en un jefe); como mínimo deja salir al mapa
  function pausa() {
    if (P && P.estado === 'ganada' && enFinal && !capaAbierta) { saltarFinal = true; return; }
    const jugando = !!P && P.estado === 'jugando';
    abrirCapa(el('div', { class: 'pausa' }, el('h2', { text: jugando ? 'Pausa' : 'Menú' }),
      el('div', { class: 'botones columna' }, jugando ? boton('Seguir', 'btn-seguir', cerrarCapa, 'principal') : null, boton('Reintentar', 'btn-reintentar-pausa', () => { if (P) ir('nivel', P.N); }), boton('Salir al mapa', 'btn-salir', () => ir('mapa', P ? P.N.mundo : null))),
      el('div', { class: 'pausa-ajustes' }, filaAjuste('pausa-sonido', 'Efectos de sonido', 'sonido'), filaAjuste('pausa-musica', 'Música', 'musica'))));
  }
  function finPartida() {
    if (P.estado === 'ganada') return finalNivel();
    finDerrota();
  }
  // 0.2: al ganar explotan los especiales que queden y cada movimiento sobrante es un cohete con puntos. Tocar la pantalla lo salta.
  let saltarFinal = false, enFinal = false;
  async function finalNivel() {
    bloqueado = true; saltarFinal = false; enFinal = true;
    J.marcarSuperado(perfil, P.N); guardar();   // el nivel queda superado aunque se salga durante el bonus
    const app = $('#app'), alTocar = () => { saltarFinal = true; };
    app.addEventListener('pointerdown', alTocar, true);
    const aviso = el('div', { class: 'aviso-final', id: 'aviso-final' }, el('b', { text: '¡Bonus final!' }), el('small', { text: 'Toca para saltar' })); app.append(aviso);
    await espera(500);
    let ev;
    while (!saltarFinal && (ev = J.pasoFinal(P))) {
      if (ev.tipo === 'cohete') { const v = TB.celda(P.T, ev.x, ev.y); }
      await animar({ R: ev.R, danio: 0, ataque: null, fase2: false, puntos: ev.puntos });
      await espera(60);
    }
    if (saltarFinal) { J.terminarFinal(P); pintarTablero(); pintarHud(); }
    app.removeEventListener('pointerdown', alTocar, true); aviso.remove(); bloqueado = false; enFinal = false;
    if (pantalla !== 'nivel') return;
    victoria();
  }
  // Guarda la victoria una sola vez (también si se sale del nivel durante el bonus final)
  function aplicarVictoria() {
    if (P.resultado) return P.resultado;
    if (!P.finHecho) J.terminarFinal(P);
    P.resultado = J.aplicarResultado(perfil, P.N, true, J.estrellas(P), P.puntos); guardar(); return P.resultado;
  }
  function victoria() {
    {
      const est = J.estrellas(P), r = aplicarVictoria(); S.efecto('victoria');
      const sig = J.generarNivel(P.N.mundo, P.N.n + 1, P.N.modo);
      const nota = est === 1 ? (P.ayudas ? 'Has usado ayudas: gana sin ellas y con 3 movimientos o más para 2★.' : 'Te han sobrado menos de 3 movimientos: guarda 3 o más para 2★.') : est === 2 ? 'Puntuación total: ' + P.puntos + ' de ' + P.N.marca3 + ' puntos para la 3.ª estrella.' : '¡Perfecto! Puntuación total de ' + P.puntos + ' puntos.';
      const avisos = (r.regalo ? ['Mimos de Anabel: +1 ' + nombreHab(r.regalo)] : []).concat((r.nuevas || []).map(id => '¡Nueva habilidad: ' + nombreHab(id) + '! Tienes 2 de regalo')).concat((r.stickers || []).map(id => '¡Nuevo sticker! ' + J.STICKERS.find(x => x.id === id).nombre + ' (en Peaky Stickers)'));
      avisos.forEach((t, i) => setTimeout(() => toast(t, 2600), 900 + i * 2700));
      const abreMundo = P.N.n === 50 && J.MUNDOS.some(M => M.id === P.N.mundo + 1);
      abrirCapa(el('div', { class: 'victoria', id: 'victoria' }, el('h2', { text: P.jefe ? '¡Has vencido a ' + P.jefe.nombre + '!' : '¡Nivel superado!' }),
        el('div', { class: 'estrellas-grandes', id: 'estrellas-victoria', 'data-estrellas': est }, [1, 2, 3].map(i => el('i', { class: i <= est ? 'si' : 'no', style: 'animation-delay:' + (i * 0.18) + 's' }, ''))),
        el('p', { class: 'puntos-victoria', id: 'puntos-victoria' }, P.puntos + ' puntos'),
        el('p', { class: 'nota nota-estrellas', id: 'nota-estrellas', text: nota }),
        abreMundo ? el('p', { class: 'nota nuevo-mundo', id: 'nuevo-mundo', text: '¡Nuevo mundo abierto: ' + mundoDe(P.N.mundo + 1).nombre + '!' }) : null,
        el('p', { class: 'premio' }, el('span', { class: 'ico-moneda' }), '+' + r.monedas + ' monedas'),
        el('div', { class: 'botones' }, boton('Mapa', 'btn-mapa', () => ir('mapa')), boton(sig ? 'Siguiente' : 'Mapamundi', 'btn-siguiente', () => sig ? ir('nivel', sig) : ir('mundos'), 'principal'))), () => ir('mapa'));
    }
  }
  function finDerrota() {
    {
      J.aplicarResultado(perfil, P.N, false, 0); guardar(); S.efecto('derrota');
      const X = J.MOVS_EXTRA;
      abrirCapa(el('div', { class: 'derrota', id: 'derrota' }, el('h2', { text: 'Sin movimientos' }),
        el('p', { text: P.jefe ? P.jefe.nombre + ' aún tiene ' + P.jefe.pv + ' de vida.' : 'Te ha faltado poco. ¡Inténtalo otra vez!' }),
        el('div', { class: 'botones columna' },
          boton('+' + X.cantidad + ' movimientos (' + X.precio + ' monedas)', 'btn-mas-movs', () => {
            if (perfil.monedas < X.precio) { S.efecto('error'); return toast('No tienes monedas suficientes'); }
            perfil.monedas -= X.precio; guardar(); J.sumarMovimientos(P, X.cantidad); cerrarCapa(); pintarHud();
          }, 'principal'),
          boton('Reintentar', 'btn-reintentar', () => ir('nivel', P.N)), boton('Mapa', 'btn-mapa', () => ir('mapa')))), () => ir('mapa'));
    }
  }

  // ---------- tienda (0.2.3: «Globales» y «De cada mundo», agrupadas por mundo) ----------
  const textoDesbloqueo = id => { const H = J.HABILIDADES[id]; if (!H.desbloqueo) return 'Siempre disponible'; const M = mundoDe(H.mundo); return H.desbloqueo.tipo === 'nivel' ? 'Se desbloquea al llegar al nivel ' + H.desbloqueo.n + ' de ' + M.nombre : 'Se desbloquea al vencer a ' + J.JEFES[M.jefes[H.desbloqueo.n]].nombre + ' (' + M.nombre + ' ' + H.desbloqueo.n + ')'; };
  const abiertaHab = id => !J.HABILIDADES[id].desbloqueo || ((perfil.desbloqueadas || []).includes(id) && J.habilidadDesbloqueada(perfil, id));
  function tienda(m) {
    const articulo = (it, i) => { const pt = J.HABILIDADES[it.id];
      return el('div', { class: 'articulo panel' }, icoHab(it.id),
        el('div', { class: 'art-texto' }, el('b', { text: pt.nombre + (it.cantidad > 1 ? ' × ' + it.cantidad : '') }), el('small', { text: pt.texto + ' · tienes ' + (perfil.potenciadores[it.id] || 0) })),
        boton(String(it.precio), 'comprar-' + i, () => { if (J.comprar(perfil, it)) { S.efecto('ok'); guardar(); ir('tienda'); toast('¡Comprado!'); } else { S.efecto('error'); toast('Te faltan monedas: juega niveles para ganar más'); } }, 'btn-precio')); };
    const items = J.TIENDA.map((it, i) => [it, i]);
    const secciones = [el('h2', { class: 'tienda-titulo', id: 'tienda-globales', text: 'Globales' }), el('p', { class: 'nota centro', text: 'Sirven en todos los mundos.' }),
      el('div', { class: 'tienda-lista' }, items.filter(([it]) => J.COMUNES.includes(it.id)).map(([it, i]) => articulo(it, i))),
      el('h2', { class: 'tienda-titulo', id: 'tienda-mundos', text: 'De cada mundo' }), el('p', { class: 'nota centro', text: 'Solo salen en los niveles de su mundo.' })];
    for (const M of J.MUNDOS) {
      const propias = items.filter(([it]) => M.habilidades.includes(it.id) && abiertaHab(it.id));
      secciones.push(el('h3', { class: 'tienda-mundo', 'data-mundo': M.id, text: M.nombre }),
        propias.length ? el('div', { class: 'tienda-lista' }, propias.map(([it, i]) => articulo(it, i))) : null,
        ...M.habilidades.filter(id => !abiertaHab(id)).map(id => el('p', { class: 'nota bloqueada' }, el('span', { class: 'candado-mini' }), J.HABILIDADES[id].nombre + ': ' + textoDesbloqueo(id).toLowerCase())));
    }
    m.append(cabecera('Tienda', () => ir('inicio')), el('div', { class: 'tienda-scroll' }, el('p', { class: 'nota centro', text: 'Solo con monedas que ganas jugando. Sin pagos reales ni anuncios.' }),
      boton('¿Qué hace cada ayuda?', 'btn-ayudas-tienda', () => ir('ayudas'), 'secundario'), ...secciones));
  }
  // ---------- ¿Qué hace cada ayuda? (0.2.3) ----------
  const TEXTO_RELIQUIA = { cohete_h: 'Rompe la fila entera (la vertical, la columna)', bomba: 'Rompe un área de 3×3', disco: 'Borra todos los cubos de un color' };
  const COMO_RELIQUIA = { cohete_h: 'grupo de 5', bomba: 'grupo de 7', disco: 'grupo de 9 o más' };
  function ayudas(m) {
    const fila = (ico, nombre, texto, extra) => el('div', { class: 'ayuda-fila panel' }, ico, el('div', { class: 'art-texto' }, el('b', { text: nombre }), el('small', { text: texto }), extra ? el('small', { class: 'ayuda-extra', text: extra }) : null));
    const cont = [el('h2', { class: 'tienda-titulo', id: 'ayudas-globales', text: 'Globales' }), el('p', { class: 'nota centro', text: 'Sirven en todos los mundos. No gastan movimiento, pero si usas cualquier ayuda el nivel da como mucho 1 hueso.' }),
      ...J.COMUNES.map(id => fila(icoHab(id), J.HABILIDADES[id].nombre, J.AYUDA[id], 'Precio en la tienda: ' + J.HABILIDADES[id].precio + ' monedas'))];
    for (const M of J.MUNDOS) {
      const rel = (A.reliquias && A.reliquias[M.id]) || A.especiales;
      cont.push(el('h2', { class: 'tienda-titulo ayudas-mundo', 'data-mundo': M.id, text: M.nombre }),
        el('h3', { class: 'tienda-mundo', text: 'Habilidades' }),
        ...M.habilidades.map(id => fila(icoHab(id), J.HABILIDADES[id].nombre, J.AYUDA[id], textoDesbloqueo(id) + ' (2 de regalo) · luego ' + J.HABILIDADES[id].precio + ' monedas en la tienda')),
        el('h3', { class: 'tienda-mundo', text: 'Reliquias' }),
        ...['cohete_h', 'bomba', 'disco'].map(e => fila(el('span', { class: 'pot-ico' }, el('img', { src: rel[e] || A.especiales[e], alt: '' })), M.reliquias[e], TEXTO_RELIQUIA[e] + '.', 'Sale al explotar un ' + COMO_RELIQUIA[e] + ' (tocando o deslizando). Se activa al tocarla o deslizarla; dos reliquias juntas se combinan.')));
    }
    cont.push(el('h2', { class: 'tienda-titulo', id: 'ayudas-arbol', text: 'Huesos y Habilidades de Peaky' }),
      el('p', { class: 'nota centro', text: 'Cada nivel da de 1 a 3 huesos (los del modo normal y los del difícil cuentan por separado). Con los huesos aprendes casillas del árbol: son mejoras pasivas y para siempre. Cada rama se compra en orden (15, 30, 60 y 105 huesos; 630 todo el árbol). Reiniciar el árbol cuesta ' + J.REINICIO_ARBOL + ' monedas y te devuelve todos los huesos.' }),
      ...J.ARBOL.flatMap(r => r.casillas.map(c => fila(icoArbol(c.id), r.nombre + ' · ' + c.nombre, c.texto, c.precio + ' huesos'))));
    m.append(cabecera('¿Qué hace cada ayuda?', () => ir('inicio')), el('div', { class: 'tienda-scroll', id: 'ayudas-lista' }, ...cont));
  }
  // ---------- Habilidades de Peaky (0.2.5): árbol pagado con huesos ----------
  function icoHueso(vacio) { return A.arbol && A.arbol.hueso ? el('img', { class: 'ico-hueso', src: vacio ? A.arbol.hueso_vacio : A.arbol.hueso, alt: 'huesos' }) : el('span', { class: 'ico-hueso', text: '🦴' }); }
  function icoArbol(id) { return el('span', { class: 'pot-ico arbol-ico' }, A.arbol && A.arbol.iconos && A.arbol.iconos[id] ? el('img', { src: A.arbol.iconos[id], alt: '' }) : '🐾'); }
  // Centros de las casillas sobre fondo_arbol_v2 (en % de la imagen): verde arriba izquierda, roja arriba derecha, rosa abajo. Orden de la punta hacia la base;
  // la 4.ª de la verde y la roja va en la base de su rama, junto a la plataforma.
  const POS_ARBOL = { olfato: [[13, 15.4], [20.6, 22.9], [29.4, 27.9], [25.5, 41.7]], fuerza: [[88.4, 15.4], [81, 19], [72.7, 27.9], [75, 41.7]], corazon: [[50.5, 63.5], [50.3, 70.3], [50, 77.6], [49.5, 86.7]] };
  function arbol(m) {
    if (A.arbol && A.arbol.fondo) m.style.setProperty('--fondo-arbol', 'url("' + absUrl(A.arbol.fondo) + '")');
    const ver = c => { const st = J.estadoCasilla(perfil, c.id);
      abrirCapa(el('div', { class: 'casilla-info', id: 'casilla-info' }, icoArbol(c.id), el('h2', { text: c.nombre }), el('p', { text: c.texto }),
        el('p', { class: 'nota', id: 'casilla-precio' }, st === 'aprendida' ? 'Ya la tienes' : [c.precio + ' ', icoHueso(), st === 'bloqueada' ? ' · antes aprende la anterior de la rama' : st === 'faltan' ? ' · te faltan ' + (c.precio - J.huesosSaldo(perfil)) : '']),
        el('div', { class: 'botones' }, boton('Cerrar', 'btn-cerrar-casilla', cerrarCapa),
          st === 'disponible' ? boton('Aprender', 'btn-aprender', () => { if (J.aprender(perfil, c.id)) { S.efecto('ok'); guardar(); ir('arbol'); toast('¡' + c.nombre + ' aprendida!'); } }, 'principal') : null))); };
    m.append(cabecera('Habilidades de Peaky', () => ir('inicio')), el('div', { class: 'tienda-scroll arbol' },
      el('p', { class: 'saldo-huesos centro', id: 'saldo-huesos' }, icoHueso(), ' ' + J.huesosSaldo(perfil) + ' huesos para gastar (' + J.huesosTotales(perfil) + ' ganados)'),
      el('div', { class: 'ramas arbol-fondo', id: 'arbol-fondo' }, J.ARBOL.map(r => el('div', { class: 'rama rama-' + r.id, id: 'rama-' + r.id }, el('h3', { class: 'rama-nombre', text: r.nombre }),
        r.casillas.map((c, i) => { const st = J.estadoCasilla(perfil, c.id), [px, py] = POS_ARBOL[r.id][i]; return el('button', { class: 'casilla ' + st, id: 'casilla-' + c.id, style: 'left:' + px + '%;top:' + py + '%', onclick: () => ver(c), 'aria-label': c.nombre }, icoArbol(c.id), el('span', { class: 'casilla-precio' }, st === 'aprendida' ? '✓' : String(c.precio)), st === 'bloqueada' ? el('span', { class: 'candado-mini' }) : null); })))),
      boton('Reiniciar árbol (' + J.REINICIO_ARBOL + ' monedas)', 'btn-reiniciar-arbol', () => abrirCapa(el('div', {}, el('h2', { text: '¿Reiniciar el árbol?' }), el('p', { text: 'Cuesta ' + J.REINICIO_ARBOL + ' monedas y te devuelve todos los huesos para repartirlos otra vez.' }),
        el('div', { class: 'botones' }, boton('Cancelar', 'btn-cancelar-reinicio', cerrarCapa), boton('Reiniciar', 'btn-confirmar-reinicio', () => { if (J.reiniciarArbol(perfil)) { S.efecto('ok'); guardar(); ir('arbol'); toast('Árbol reiniciado: huesos devueltos'); } else { S.efecto('error'); cerrarCapa(); toast(perfil.monedas < J.REINICIO_ARBOL ? 'Te faltan monedas' : 'No tienes nada aprendido'); } }, 'principal')))), 'secundario')));
  }
  // ---------- Peaky Stickers (0.2.3): un hueco por mundo del mapamundi ----------
  function stickers(m) {
    const ganados = perfil.stickers || [];
    m.append(cabecera('Peaky Stickers', () => ir('inicio')), el('div', { class: 'tienda-scroll' },
      el('p', { class: 'nota centro', id: 'stickers-cuenta', text: ganados.length + ' de ' + J.STICKERS.length + ' stickers' }),
      el('div', { class: 'stickers', id: 'stickers' }, J.STICKERS.map(S => { const si = ganados.includes(S.id);
        return el('div', { class: 'sticker panel' + (si ? ' ganado' : ' bloqueado'), id: 'sticker-' + S.id },
          el('div', { class: 'sticker-img' }, el('img', { src: S.mundo ? peakyDe(S.mundo) : peakyDe(1), alt: si ? S.nombre : 'Sticker bloqueado' }), si ? null : el('span', { class: 'candado' })),
          el('b', { text: si ? S.nombre : '???' }), el('small', { text: si ? (J.EPOCAS.find(e => e.id === S.id) || {}).nombre : S.como }));
      }))));
  }
  // ---------- ajustes ----------
  function filaAjuste(id, texto, clave) { return el('label', { class: 'ajuste panel' }, el('span', { text: texto }),
      el('input', { type: 'checkbox', id, checked: perfil.ajustes[clave], onchange: e => { perfil.ajustes[clave] = e.target.checked; S.configurar(perfil.ajustes); guardar(); } })); }
  function ajustes(m) {
    const fila = filaAjuste;
    m.append(cabecera('Ajustes', () => ir('inicio')), el('div', { class: 'ajustes-lista' }, fila('aj-sonido', 'Efectos de sonido', 'sonido'), fila('aj-musica', 'Música', 'musica'),
      el('p', { class: 'nota', text: 'Vidas ilimitadas, sin anuncios y sin pagos. Tu partida se guarda sola en este dispositivo.' }),
      boton('Borrar progreso', 'btn-borrar', () => abrirCapa(el('div', {}, el('h2', { text: '¿Borrar todo el progreso?' }), el('p', { text: 'Se pierden huesos, monedas y habilidades.' }),
        el('div', { class: 'botones' }, boton('Cancelar', 'btn-cancelar', cerrarCapa), boton('Borrar', 'btn-confirmar-borrar', () => { perfil = J.perfilNuevo(); guardar(); ir('inicio'); toast('Progreso borrado'); }, 'peligro')))), 'secundario')));
  }
  // ---------- acerca de ----------
  let ACT = null;
  function acerca(m) {
    const v = g.KK_VERSION || {}, estado = el('p', { id: 'estado-actualizacion', class: 'nota' });
    m.append(cabecera('Acerca de', () => ir('inicio')), el('div', { class: 'texto-largo panel acerca' },
      el('img', { class: 'logo-peq', src: A.logo, alt: '' }),
      el('h2', { text: 'Peaky Blast' }), el('p', { id: 'acerca-version', text: 'Versión ' + (v.versionName || '') + ' (' + (v.versionCode || '') + ')' }),
      el('p', { id: 'acerca-estudio', class: 'estudio', text: 'kk digital studio' }),
      el('p', { text: 'Juego sin cuentas, sin anuncios y sin pagos. Datos solo en este dispositivo.' }),
      el('p', { class: 'nota', text: 'Arte: Camachin (kk digital studio). Logo con la fuente Alfa Slab One (licencia OFL).' }),
      el('p', { class: 'nota', id: 'acerca-musica', text: 'Música del mapa: «Tribal», de Of Far Different Nature (CC0, dominio público; OpenGameArt.org).' }),
      el('p', { class: 'nota', text: 'Música del jefe y efectos: creados por código para Peaky Blast por kk digital studio (CC0). Ver audio/LICENCIAS.md.' }),
      g.KK_PWA ? el('p', { class: 'nota', id: 'acerca-pwa', text: 'Versión web (PWA): se actualiza sola; si hay una versión nueva verás «Recargar».' }) : boton('Buscar actualización', 'btn-buscar-act', async () => {
        estado.textContent = 'Buscando…'; const r = await ACT.comprobar();
        estado.textContent = r.estado === 'NUEVA' ? 'Hay una versión nueva: ' + r.m.versionName : r.estado === 'AL_DIA' ? 'Tienes la última versión.' : 'No se ha podido comprobar (¿sin conexión?).';
        if (r.estado === 'NUEVA') ACT.pintarAviso($('#aviso-actualizacion'));
      }), estado));
  }

  // ---------- Atrás (Android) y segundo plano ----------
  g.PBAtras = () => {
    if (capaAbierta) { const f = capaAbierta; f(); return true; }
    if (pantalla === 'nivel') { if (P && P.estado === 'ganada' && enFinal) { saltarFinal = true; return true; } pausa(); return true; }
    if (pantalla === 'inicio') return false;
    ir(pantalla === 'mapa' ? 'mundos' : pantalla === 'mundos' || pantalla === 'ayudas' || pantalla === 'stickers' || pantalla === 'arbol' ? 'inicio' : pantalla === 'tienda' || pantalla === 'ajustes' || pantalla === 'acerca' ? 'inicio' : 'mapa'); return true;
  };
  g.PBPausaSistema = si => S.fondo(si);
  if (g.KKAudioFondo) g.KKAudioFondo.vigilar({ alPausar: () => S.fondo(true), alVolver: () => S.fondo(false) });

  // ---------- arranque ----------
  (async () => {
    try { perfil = J.migrar(await DB.getMeta('perfil')); } catch (_) { perfil = J.perfilNuevo(); }
    S.configurar(perfil.ajustes);
    ACT = g.KKActualizador.crear({ db: DB, app: 'Peaky Blast', urlDefecto: Q.get('vj') || URL_VERSION, version: () => g.KK_VERSION });
    ir('inicio');
    if ((!PRUEBAS || Q.has('conAviso')) && !g.KK_PWA) ACT.montarAviso($('#aviso-actualizacion')).catch(() => { });
  })();
  // API para las pruebas automáticas (solo con ?pruebas=1)
  if (PRUEBAS) g.PB = { partida: () => P, perfil: () => perfil, ir, tocarCelda, guardar,
    mejorJugada() { let mejor = null, val = -1; for (let y = 0; y < P.T.h; y++) for (let x = 0; x < P.T.w; x++) { const c = TB.celda(P.T, x, y); if (!c || c.t === 'piedra') continue; const v = c.t === 'esp' ? 99 : TB.grupo(P.T, x, y).length; if (v >= TB.MIN_GRUPO && v > val) { val = v; mejor = [x, y]; } } return mejor; },
    ponerMonedas(n) { perfil.monedas = n; return guardar(); }, preNivel, J, completar(m, hasta, est = 3) { for (let n = 1; n <= hasta; n++) { const k = J.claveNivel(m, n); perfil.niveles[k] = perfil.niveles[k] || { estrellas: est }; } J.revisarDesbloqueos(perfil); return guardar(); } };
})(window);
