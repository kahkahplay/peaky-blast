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
  // 0.3.1: modo prueba oculto (kk-modo-prueba): 7 toques en la versión de Ajustes; partida aparte con todo desbloqueado
  const MP = g.KKModoPrueba ? g.KKModoPrueba.crear({ leer: k => DB.getMeta(k), escribir: (k, v) => DB.setMeta(k, v) }) : null;
  function toast(t, ms = 1600) { const d = $('#toast'); d.textContent = t; d.dataset.ultimo = (d.dataset.ultimo || '') + ' | ' + t; d.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { d.hidden = true; }, ms); }
  function ocultarToast() { clearTimeout(toast.t); const d = $('#toast'); if (d) d.hidden = true; }
  // 0.3.1: moneda de Camachin (huella de perro) en lugar del círculo CSS provisional
  const icoMoneda = () => el('img', { class: 'ico-moneda', src: 'img/moneda/moneda.png', alt: '', draggable: 'false' });
  const monedasEl = () => el('div', { class: 'monedas', id: 'monedas' }, icoMoneda(), String(perfil.monedas));
  function cabecera(titulo, volver) {
    return el('header', { class: 'cabecera panel' }, boton('‹', 'btn-volver', volver, 'btn-redondo'), el('h1', { text: titulo }), monedasEl());
  }
  function ir(p, arg) { if (pantalla === 'nivel' && P && P.estado === 'ganada') { saltarFinal = true; aplicarVictoria(); } cerrarCapa(); ocultarToast(); pantalla = p; if (p !== 'nivel') S.musica('mapa'); const m = $('#pantalla'); m.className = 'pantalla-' + p; m.replaceChildren(); ({ inicio: inicio7, cazadora, infinito, casa, mundos, mapa, nivel, tienda, ayudas, stickers, arbol, ajustes, acerca })[p](m, arg); }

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
        cel('btn-ayudas', 'Ayudas', 'ayudas', () => ir('ayudas')), cel('btn-ajustes', 'Ajustes', 'ajustes', () => ir('ajustes')), botonCasaInicio()),
      el('div', { class: 'pie-inicio' }, monedasEl(), el('span', { class: 'estrellas-total', id: 'estrellas-total', title: 'Huesos para gastar en el árbol' }, icoHueso(), ' ' + J.huesosSaldo(perfil)))));
  }


  // ---------- 0.2.7 · inicio: Peaky aventuras + Cazadora de chuches ----------
  const icoChuche = (peq) => { const C6 = A.cazadora || {}; const src = C6.chuche || C6.chuchePequena; return src ? el('img', { class: 'ico-chuche', src, alt: 'Peaky chuches' }) : el('span', { class: 'ico-chuche prov', text: '🍪' }); };
  const botonInfo = (id, fn, etiqueta) => el('button', { class: 'ini-info', id, 'aria-label': etiqueta, onclick: e => { e.stopPropagation(); S.efecto('clic'); fn(); } }, 'i');
  function panelInfo(titulo, id, lineas) {
    abrirCapa(el('div', { class: 'panel-info', id }, el('h2', { text: titulo }), el('ul', { class: 'info-lista' }, lineas.map(t => el('li', {}, t))),
      el('div', { class: 'botones' }, boton('Cerrar', 'btn-cerrar-info', cerrarCapa, 'principal'))));
  }
  const infoAventuras = () => panelInfo('Peaky aventuras', 'info-aventuras', [
    'El modo historia: mundos con niveles y un jefe final al terminar cada mundo. Vence al jefe final para abrir el mundo siguiente.',
    'Cada nivel da de 1 a 3 huesos: uno por ganar, otro si te sobran 3 movimientos o más y otro si llegas a la puntuación objetivo. Las dos extra son independientes.',
    'Si usas 3 ayudas o más en una partida, el nivel da solo 1 hueso.',
    'Ganas monedas por cada nivel superado y 10 más por cada hueso. Con las monedas compras ayudas en la Tienda.',
    'Con los huesos aprendes habilidades de Peaky en el árbol.',
    'Se desbloquean: ayudas nuevas en cada mundo, habilidades del árbol, Peaky Stickers y, al pasar Grecia y Roma, el modo Cazadora de chuches.']);
  const infoCazadora = () => panelInfo('Cazadora de chuches', 'info-cazadora', [
    'Se desbloquea al pasar Grecia y Roma (vencer a la Hidra).',
    'Eliges 3 ayudas de las que hayas desbloqueado en Peaky aventuras. Empiezas con 1 uso de cada una.',
    'Cada 3 niveles eliges 1 uso extra de una de esas 3 ayudas.',
    'Los niveles van seguidos y los movimientos que te sobran pasan al siguiente. Cada 10 niveles hay un jefe.',
    'Ganas 1 Peaky chuche por cada nivel superado y 5 por cada jefe.',
    'Si te quedas sin movimientos puedes seguir una sola vez por partida pagando 150 monedas, con 3 movimientos más.']);
  // ---------- 0.3.0 · Partida rápida ----------
  const icoEstrellaR = () => (A.rapida || {}).estrella32 ? el('img', { class: 'ico-estrella-rap', src: A.rapida.estrella32, alt: 'estrellas' }) : el('span', { class: 'ico-estrella-rap prov', text: '★' });
  const infoRapida = () => panelInfo('Partida rápida', 'info-rapida', [
    'Se desbloquea una sola vez pagando ' + J.RAPIDA.precio + ' monedas.',
    'Mapas cortos de ' + J.RAPIDA.movs[0] + ' a ' + J.RAPIDA.movs[1] + ' movimientos, uno detrás de otro. Arriba ves el número de mapa: cuenta todos los que juegas, aunque pierdas.',
    'Sin mapa, sin jefes y sin contar para Peaky aventuras.',
    'Cada mapa ganado da de 1 a 3 estrellas (solo para presumir): intenta batir tu récord de estrellas en una partida.',
    'Premios: de cada ' + J.RAPIDA.tanda + ' mapas ganados, ' + (J.RAPIDA.tanda - J.RAPIDA.chuchesTanda) + ' dan ' + J.RAPIDA.monedas + ' monedas y 1 da una Peaky chuche (al azar).',
    'Ayudas: solo las 3 comunes (martillo, bomba y barajar) y las habilidades del árbol.',
    'Al terminar cada mapa eliges «Siguiente» o «Salir».']);
  function dialogoDesbloqueoRapida() {
    const alcanza = perfil.monedas >= J.RAPIDA.precio;
    abrirCapa(el('div', { class: 'desbloqueo-rapida', id: 'desbloqueo-rapida' }, el('h2', { text: 'Partida rápida' }),
      (A.rapida || {}).icono ? el('img', { class: 'rap-icono-grande', src: A.rapida.icono, alt: '' }) : null,
      el('p', { text: 'Mapas cortos y seguidos para jugar un rato. Se desbloquea para siempre.' }),
      el('p', { class: 'premio' }, icoMoneda(), ' ' + J.RAPIDA.precio + ' monedas'),
      alcanza ? null : el('p', { class: 'nota', id: 'rap-faltan', text: 'Te faltan ' + (J.RAPIDA.precio - perfil.monedas) + ' monedas.' }),
      el('div', { class: 'botones' }, boton('Cancelar', 'btn-cancelar-rapida', cerrarCapa), boton('Desbloquear', 'btn-desbloquear-rapida', () => {
        if (!J.desbloquearRapida(perfil)) { S.efecto('error'); return toast('No tienes monedas suficientes'); }
        S.efecto('victoria'); guardar(); cerrarCapa(); ir('inicio'); toast('¡Partida rápida desbloqueada!', 2200);
      }, 'principal' + (alcanza ? '' : ' apagado')))));
  }
  let RS = null;   // sesión de la Partida rápida en curso: { mapas, estrellas, ganados }
  function empezarRapida() { if (!J.rapidaDesbloqueada(perfil)) return dialogoDesbloqueoRapida(); S.arrancar(); RS = { mapas: 0, estrellas: 0, ganados: 0 }; ir('nivel', { rapida: true }); }
  function victoriaRapida() {
    const r = aplicarVictoria(), R = J.rapidaDe(perfil); S.efecto('victoria');
    abrirCapa(el('div', { class: 'victoria', id: 'victoria-rapida' }, el('h2', { text: '¡Mapa ' + r.mapa + ' superado!' }),
      el('div', { class: 'estrellas-grandes rap-estrellas', id: 'estrellas-rapida', 'data-estrellas': r.estrellas }, [1, 2, 3].map(i => el('i', { class: i <= r.estrellas ? 'si' : 'no', style: 'animation-delay:' + (i * 0.18) + 's' }, ''))),
      el('p', { class: 'puntos-victoria', id: 'rap-sesion' }, icoEstrellaR(), ' ' + RS.estrellas + ' en esta partida · récord ' + (R.recordSesion || 0)),
      r.record && RS.ganados > 1 ? el('p', { class: 'nota', id: 'rap-record', text: '¡Nuevo récord de estrellas!' }) : null,
      r.chuche ? el('p', { class: 'premio', id: 'premio-rapida' }, icoChuche(), '+1 Peaky chuche') : el('p', { class: 'premio', id: 'premio-rapida' }, icoMoneda(), '+' + r.monedas + ' monedas'),
      el('div', { class: 'botones' }, boton('Salir', 'btn-salir-rapida', () => ir('inicio')), boton('Siguiente', 'btn-siguiente-rapida', () => ir('nivel', { rapida: true }), 'principal'))), () => ir('inicio'));
  }
  function derrotaRapida() {
    if (!P.resultado) { P.resultado = J.terminarMapaRapida(perfil, P, RS); guardar(); }
    S.efecto('derrota'); const R = J.rapidaDe(perfil);
    abrirCapa(el('div', { class: 'derrota', id: 'derrota-rapida' }, el('h2', { text: 'Sin movimientos' }),
      el('p', { text: 'El mapa ' + P.N.mapa + ' se te ha resistido.' }),
      el('p', { class: 'nota', id: 'rap-sesion-derrota' }, icoEstrellaR(), ' ' + RS.estrellas + ' en esta partida · récord ' + (R.recordSesion || 0)),
      el('div', { class: 'botones' }, boton('Salir', 'btn-salir-rapida', () => ir('inicio')), boton('Siguiente', 'btn-siguiente-rapida', () => ir('nivel', { rapida: true }), 'principal'))), () => ir('inicio'));
  }

  // ---------- 0.3.2 · Jefe infinito (Anubark) ----------
  const AI = () => A.infinito || {};
  const NOMBRE_MEDALLA = { bronce: 'Bronce', plata: 'Plata', oro: 'Oro', diamante: 'Diamante' };
  const infoInfinito = () => panelInfo('Jefe infinito', 'info-infinito', [
    'Se desbloquea al terminar Peaky aventuras (vencer a la Nave nodriza).',
    'Anubark, el dios perruno, tiene vida infinita: tu puntuación es el daño total que le haces. ¡Bate tu récord!',
    'Por tramos de daño entran piedra, piedra doble, cubo blindado, candados y mezclas.',
    'Anubark ataca cada ' + J.INF.ataqueCada + ' movimientos, siempre al mismo ritmo. En cada tramo pega más fuerte.',
    'La partida acaba cuando el tablero se queda sin jugadas.',
    'Medallas por tramo alcanzado: ' + J.INF.medallas.map(M => NOMBRE_MEDALLA[M.id] + ' (tramo ' + M.tramo + ')').join(', ') + '.']);
  function infinito(m) {
    if (!J.infinitoDesbloqueado(perfil)) return ir('inicio');
    const I = J.infinitoDe(perfil), Ai = AI();
    const medallas = el('div', { class: 'inf-medallas', id: 'inf-medallas' }, J.INF.medallas.map(M => el('div', { class: 'inf-medalla' + (I.medalla && ['bronce', 'plata', 'oro', 'diamante'].indexOf(I.medalla) >= ['bronce', 'plata', 'oro', 'diamante'].indexOf(M.id) ? ' ganada' : ''), id: 'inf-medalla-' + M.id },
      el('img', { src: Ai.medallas[M.id], alt: NOMBRE_MEDALLA[M.id] }), el('b', { text: NOMBRE_MEDALLA[M.id] }), el('small', { text: 'Tramo ' + M.tramo }))));
    m.append(cabecera('Jefe infinito', () => ir('inicio')), el('div', { class: 'inf-pantalla' },
      el('img', { class: 'inf-anubark', src: Ai.caras.furioso.normal, alt: 'Anubark' }),
      el('div', { class: 'inf-records panel', id: 'inf-records' }, el('span', { id: 'inf-record', text: 'Récord: ' + (I.record || 0) + ' de daño' }), el('span', { id: 'inf-mejor-tramo', text: 'Mejor tramo: ' + (I.mejorTramo || 0) })),
      medallas,
      el('p', { class: 'nota centro', text: 'Haz todo el daño que puedas a Anubark antes de que el tablero se quede sin jugadas.' }),
      boton('¡Luchar!', 'btn-jugar-infinito', () => ir('nivel', { infinito: true }), 'principal')));
  }
  function caraInfinito(golpe) { const c = AI().caras[J.INF.tramos[P.tramo].cara] || AI().caras.tranquilo; return golpe ? c.golpe : c.normal; }
  async function efectoAtaqueInfinito() {
    const caja = $('.jefe-caja'); if (!caja) return;
    const im = el('img', { class: 'inf-efecto', id: 'inf-efecto', src: AI().ataque[0], alt: '', 'aria-hidden': 'true' }); caja.append(im);
    const paso = PRUEBAS && Q.has('rapido') ? 20 : 70;
    for (const src of AI().ataque) { im.src = src; await espera(paso); }
    im.remove();
  }
  function finInfinito() {
    if (!P.resultado) { P.resultado = J.terminarInfinito(perfil, P); guardar(); }
    const r = P.resultado; S.efecto('derrota');
    abrirCapa(el('div', { class: 'derrota fin-infinito', id: 'fin-infinito' }, el('h2', { text: '¡Sin jugadas!' }),
      el('p', { class: 'inf-danio', id: 'inf-danio' }, 'Daño total: ', el('b', { text: String(r.danio) })),
      el('p', { id: 'inf-tramo-fin', text: 'Tramo alcanzado: ' + r.tramo }),
      r.medalla ? el('div', { class: 'inf-medalla-fin', id: 'inf-medalla-fin', 'data-medalla': r.medalla }, el('img', { src: AI().medallas[r.medalla], alt: NOMBRE_MEDALLA[r.medalla] }), el('span', { text: 'Medalla de ' + NOMBRE_MEDALLA[r.medalla].toLowerCase() + (r.nuevaMedalla ? ' · ¡nueva!' : '') })) : el('p', { class: 'nota', id: 'inf-sin-medalla', text: 'Sin medalla todavía: llega al tramo ' + J.INF.medallas[0].tramo }),
      r.record ? el('p', { class: 'premio', id: 'inf-record-nuevo', text: '¡Nuevo récord!' }) : el('p', { class: 'nota', id: 'inf-record-fin', text: 'Récord: ' + r.recordTotal }),
      el('div', { class: 'botones' }, boton('Salir', 'btn-salir-infinito', () => ir('infinito')), boton('Otra vez', 'btn-otra-infinito', () => ir('nivel', { infinito: true }), 'principal'))), () => ir('infinito'));
  }

  // ---------- 0.3.2 · La Casa de Peaky ----------
  const AC = () => A.casa || {};
  const NOMBRE_POSE = { quieta: 'Quieta', durmiendo: 'Durmiendo', comiendo: 'Comiendo', jugando: 'Jugando' };
  function botonCasaInicio() {
    const abierta = J.casaDesbloqueada(perfil), ac = AC();
    return el('button', { class: 'ini-icono' + (abierta ? '' : ' bloqueada'), id: 'btn-casa', 'aria-label': 'Casa de Peaky', onclick: () => {
      if (!abierta) { S.efecto('error'); return toast('Se desbloquea al pasar Grecia y Roma'); }
      S.arrancar(); ir('casa');
    } }, el('img', { src: abierta ? ac.icono : ac.iconoBloqueado, alt: '', draggable: 'false' }), el('span', { text: 'Casa de Peaky' }));
  }
  function cajaCasa(p) {
    const top = p.ancla === 'centro' ? (p.y - p.alto / 2) : (p.y - p.alto);
    return 'left:' + ((p.x - p.ancho / 2) * 100) + '%;top:' + (top * 100) + '%;width:' + (p.ancho * 100) + '%;height:' + (p.alto * 100) + '%;z-index:' + p.capa;
  }
  let huecoCasaSel = 'cama';
  function casa(m) {
    if (!J.casaDesbloqueada(perfil)) return ir('inicio');
    const ac = AC(), pos = ac.posiciones;
    const chuchesCab = el('div', { class: 'monedas casa-chuches', id: 'casa-chuches' }, icoChuche(true), el('span', { id: 'casa-chuches-num', text: String(perfil.chuches || 0) }));
    const cab = el('header', { class: 'cabecera panel' }, boton('‹', 'btn-volver', () => ir('inicio'), 'btn-redondo'), el('h1', { text: 'Casa de Peaky' }), chuchesCab);
    const bonosBar = el('div', { class: 'casa-bonos', id: 'casa-bonos', 'aria-label': 'Bonos activos de la Casa de Peaky' });
    const lienzo = el('div', { class: 'casa-lienzo', id: 'casa-lienzo' });
    const tabs = el('div', { class: 'casa-tabs', id: 'casa-tabs' });
    const opciones = el('div', { class: 'casa-opciones', id: 'casa-opciones' });
    const pintar = () => {
      const C0 = J.casaDe(perfil);
      $('#casa-chuches-num').textContent = String(perfil.chuches || 0);
      const chips = [];
      for (const hh of J.CASA.huecos) {
        const best = J.mejorCalidadCasa(perfil, hh.id);
        if (best) chips.push(el('span', { class: 'casa-bono-chip', 'data-hueco': hh.id }, J.etiquetaBonoCasa(hh.id, best)));
      }
      if (chips.length) bonosBar.replaceChildren(...chips);
      else bonosBar.replaceChildren(el('span', { class: 'casa-bono-vacio', text: 'Compra muebles para activar bonos permanentes' }));
      const capas = [el('img', { class: 'casa-fondo', src: ac.fondo, alt: 'Salón de Peaky', draggable: 'false' })];
      const ordenHuecos = Object.keys(pos.huecos).sort((a, b) => pos.huecos[a].capa - pos.huecos[b].capa);
      for (const hid of ordenHuecos) {
        const p = pos.huecos[hid], eq = C0.equipados[hid], sel = hid === huecoCasaSel;
        const hEl = el('button', { class: 'casa-hueco ancla-' + p.ancla + (eq ? ' ocupado' : ' vacio') + (sel ? ' seleccionado' : ''), id: 'casa-hueco-' + hid, 'data-hueco': hid, style: cajaCasa(p), 'aria-label': J.CASA.huecos.find(x => x.id === hid).nombre, onclick: () => { S.efecto('clic'); huecoCasaSel = hid; pintar(); } },
          eq && p.sombra ? el('span', { class: 'casa-sombra', 'aria-hidden': 'true' }) : null,
          eq ? el('img', { class: 'casa-obj', src: ac.objetos[hid][eq], alt: '', draggable: 'false' }) : el('span', { class: 'casa-vacio-marca', 'aria-hidden': 'true' }));
        capas.push(hEl);
      }
      const pose = C0.pose || 'quieta', pp = pos.peaky[pose] || pos.peaky.quieta, disp = J.posesDisponiblesCasa(perfil);
      capas.push(el('button', { class: 'casa-peaky', id: 'casa-peaky', 'data-pose': pose, style: cajaCasa(pp), 'aria-label': 'Peaky (' + (NOMBRE_POSE[pose] || pose) + ')', title: disp.length > 1 ? 'Toca a Peaky para cambiar su pose' : 'Equipa cama, comedero o juguetes para ver más poses', onclick: () => {
        if (disp.length <= 1) { S.efecto('clic'); return toast('Equipa cama, comedero o juguetes para cambiar la pose de Peaky'); }
        S.efecto('clic'); const np = J.siguientePoseCasa(perfil); guardar(); pintar(); toast('Peaky: ' + (NOMBRE_POSE[np] || np), 1200);
      } }, el('span', { class: 'casa-sombra casa-sombra-peaky', 'aria-hidden': 'true' }), el('img', { class: 'casa-peaky-img', src: ac.peaky[pose], alt: 'Peaky ' + pose, draggable: 'false' })));
      lienzo.replaceChildren(...capas);

      tabs.replaceChildren(...J.CASA.huecos.map(H => el('button', { class: 'casa-tab' + (H.id === huecoCasaSel ? ' activo' : '') + (C0.equipados[H.id] ? ' con-mueble' : ''), id: 'casa-tab-' + H.id, onclick: () => { S.efecto('clic'); huecoCasaSel = H.id; pintar(); } }, H.nombre)));

      const H = J.CASA.huecos.find(x => x.id === huecoCasaSel) || J.CASA.huecos[0];
      const comp = C0.comprados[H.id] || [], eq = C0.equipados[H.id], mejor = J.mejorCalidadCasa(perfil, H.id);
      opciones.replaceChildren(...J.CASA.calidades.map(cal => {
        const ya = comp.includes(cal), puesta = eq === cal, pr = J.CASA.precios[cal], alcanza = (perfil.chuches || 0) >= pr;
        const accion = puesta ? 'Quitar' : ya ? 'Equipar' : 'Comprar';
        const bonoTxt = J.etiquetaBonoCasa(H.id, cal), esMejor = mejor === cal;
        const ejecutar = () => {
          if (puesta) { J.equiparMueble(perfil, H.id, null); S.efecto('clic'); guardar(); pintar(); return; }
          if (ya) { J.equiparMueble(perfil, H.id, cal); S.efecto('ok'); guardar(); pintar(); return; }
          const res = J.comprarMueble(perfil, H.id, cal);
          if (!res.ok) { S.efecto('error'); return toast('Necesitas ' + pr + ' Peaky chuches'); }
          S.efecto('victoria'); guardar(); pintar(); toast(H.nombre + ' (' + J.CASA.nombresCalidad[cal] + ') · ' + bonoTxt, 1700);
        };
        const btn = el('button', { class: 'btn ' + (puesta ? 'secundario' : ya ? 'principal' : alcanza ? 'principal' : 'secundario'), id: 'btn-casa-' + H.id + '-' + cal, onclick: e => { e.stopPropagation(); S.efecto('clic'); ejecutar(); } }, accion);
        return el('div', { class: 'casa-opcion panel' + (puesta ? ' equipada' : ya ? ' comprada' : '') + (!ya && !alcanza ? ' caro' : ''), id: 'casa-op-' + H.id + '-' + cal, role: 'button', tabindex: '0', onclick: () => { S.efecto('clic'); ejecutar(); } },
          el('img', { class: 'casa-mini', src: ac.objetos[H.id][cal], alt: J.CASA.nombresCalidad[cal], draggable: 'false' }),
          el('b', { class: 'casa-op-nombre', text: J.CASA.nombresCalidad[cal] }),
          el('span', { class: 'casa-op-bono' + (esMejor ? ' activo' : ''), text: bonoTxt }),
          ya ? el('span', { class: 'casa-op-estado', text: puesta ? 'Puesto' : 'Comprado' }) : el('span', { class: 'casa-op-precio' }, icoChuche(true), String(pr)),
          btn);
      }));
    };
    m.append(cab, bonosBar, el('div', { class: 'casa-escena', id: 'casa-escena' }, lienzo), el('div', { class: 'casa-panel panel', id: 'casa-panel' }, tabs, opciones));
    pintar();
  }
  // ---------- 0.3.0 · Final del juego (al vencer a la Nave nodriza por primera vez) ----------
  function pantallaFinal() {
    S.efecto('victoria');
    abrirCapa(el('div', { class: 'final-juego', id: 'final-juego' },
      el('div', { class: 'final-confeti', 'aria-hidden': 'true' }, Array.from({ length: 24 }, (_, i) => el('i', { style: '--i:' + i }))),
      el('img', { class: 'final-peaky', id: 'final-peaky', src: peakyDe(10), alt: 'Peaky lo celebra' }),
      el('h2', { id: 'final-texto', text: '¡Ya has descubierto la historia de la humanidad! Juega libremente' }),
      el('div', { class: 'botones' }, boton('Continuar', 'btn-final-continuar', creditosFinal, 'principal'))), creditosFinal);
  }
  function creditosFinal() {
    perfil.finalVisto = true; guardar();
    abrirCapa(el('div', { class: 'creditos-final', id: 'creditos-final' }, el('h2', { text: 'Peaky Blast' }),
      el('div', { class: 'creditos-lista' },
        el('p', {}, el('b', { text: 'Idea y diseño' }), el('br'), 'Jose Carlos (Kahkah)'), el('p', {}, el('b', { text: 'Con' }), el('br'), 'Peaky, Anabel y la familia'),
        el('p', {}, el('b', { text: 'Arte' }), el('br'), 'Camachin'), el('p', {}, el('b', { text: 'Programación' }), el('br'), 'Programator'),
        el('p', {}, el('b', { text: 'Música del mapa' }), el('br'), '«Tribal», de Of Far Different Nature (CC0)'),
        el('p', { class: 'estudio' }, firmaVersion())),
      el('p', { class: 'nota', id: 'final-modo-nuevo', text: '¡Has desbloqueado un hueco nuevo en el inicio! Muy pronto, un modo de juego nuevo.' }),
      el('div', { class: 'botones' }, boton('Volver al mapa', 'btn-final-mapa', () => ir('mapa', 10), 'principal'))), () => ir('mapa', 10));
  }
  // 0.2.7 · modos de juego del inicio (fila de 3 iconos redondos). Para activar un modo nuevo: rellena su hueco con id, icono, etiqueta, abierto(), ir() e info().
  function modosInicio() {
    const AI = A.infinito || {};
    const C6 = A.cazadora || {}, abierta = J.cazadoraDesbloqueada(perfil), AR = A.rapida || {}, rapAbierta = J.rapidaDesbloqueada(perfil), fin = J.juegoTerminado(perfil);
    const pronto = { id: 'proximamente', proximamente: true, etiqueta: 'Próximamente', icono: C6.proximamente || null };
    return [
      // 0.3.0: Partida rápida en el primer hueco (se desbloquea una vez con monedas)
      { id: 'rapida', etiqueta: 'Partida rápida', icono: rapAbierta ? AR.icono : AR.iconoBloqueado, abierto: () => rapAbierta, bloqueo: 'Desbloquéala por ' + J.RAPIDA.precio + ' monedas', alBloqueado: dialogoDesbloqueoRapida, ir: empezarRapida, info: infoRapida },
      { id: 'cazadora', etiqueta: 'Cazadora de chuches', icono: abierta ? C6.icono : C6.iconoBloqueado, abierto: () => abierta, bloqueo: 'Se desbloquea al pasar Grecia y Roma', ir: () => { S.arrancar(); ir('cazadora'); }, info: infoCazadora },
      // 0.3.0: el tercer hueco sigue con candado hasta terminar Peaky aventuras (vencer a la Nave nodriza); después avisa de modo nuevo
      // 0.3.2: el tercer hueco es el Jefe infinito (Anubark); se desbloquea al terminar Peaky aventuras
      { id: 'infinito', etiqueta: 'Jefe infinito', icono: fin ? AI.icono : AI.iconoBloqueado, abierto: () => fin, bloqueo: 'Se desbloquea al terminar Peaky aventuras', ir: () => { S.arrancar(); ir('infinito'); }, info: infoInfinito }
    ];
  }
  function filaModos() {
    return el('div', { class: 'ini-modos', id: 'ini-modos' }, modosInicio().map(M => {
      if (M.proximamente) return el('div', { class: 'ini-modo proximamente' + (M.bloqueado ? ' bloqueada' : '') + (M.nuevo ? ' nuevo' : ''), id: 'modo-' + M.id },
        el('button', { class: 'ini-modo-boton', 'aria-label': 'Próximamente', onclick: () => { if (M.bloqueado) { S.efecto('error'); return toast('Se desbloquea al terminar Peaky aventuras'); } S.efecto('clic'); toast(M.nuevo ? '¡Modo nuevo en camino! Llegará en una próxima versión' : 'Muy pronto', 2200); } },
          M.icono ? el('img', { src: M.icono, alt: '', draggable: 'false' }) : el('span', { class: 'modo-prov', text: '?' })),
        M.bloqueado ? el('span', { class: 'candado modo-candado', id: 'candado-' + M.id }) : null,
        M.nuevo ? el('span', { class: 'modo-nuevo', id: 'nuevo-' + M.id, text: '¡Nuevo!' }) : null,
        el('span', { class: 'ini-modo-etiqueta', text: M.etiqueta }));
      const abierto = M.abierto();
      return el('div', { class: 'ini-modo' + (abierto ? '' : ' bloqueada'), id: 'modo-' + M.id },
        el('button', { class: 'ini-modo-boton', id: 'btn-' + M.id, 'aria-label': M.etiqueta, onclick: () => { if (!abierto) { if (M.alBloqueado) { S.efecto('clic'); return M.alBloqueado(); } S.efecto('error'); return toast(M.bloqueo); } M.ir(); } },
          M.icono ? el('img', { src: M.icono, alt: '', draggable: 'false' }) : el('span', { class: 'modo-prov' }, icoChuche()),
          M.id === 'rapida' && !abierto ? el('span', { class: 'rap-precio', id: 'rap-precio', 'aria-hidden': 'true' }, String(J.RAPIDA.precio), icoMoneda()) : null),   // 0.3.1: precio con la moneda nueva, dibujado por código (antes iba pintado en el PNG con la chuche)
        M.info ? botonInfo('btn-info-' + M.id, M.info, 'Normas de ' + M.etiqueta) : null,
        el('span', { class: 'ini-modo-etiqueta', text: M.etiqueta }),
        abierto || !M.bloqueo ? null : el('span', { class: 'caz-bloqueo', id: M.id === 'cazadora' ? 'caz-bloqueo' : 'bloqueo-' + M.id, text: M.bloqueo }));
    }));
  }
  // 0.3.1: en el inicio, el nivel por el que va el jugador en Peaky aventuras
  function textoNivelActual() { const m = J.mundoActual(perfil); return J.juegoTerminado(perfil) ? '¡Aventura completada!' : 'Mundo ' + m + ' · Nivel ' + J.nivelActual(perfil, m); }
  function inicio7(m) {
    const I = A.inicio, C6 = A.cazadora || {}, abierta = J.cazadoraDesbloqueada(perfil);
    const cel = (id, txt, ico, f) => el('button', { class: 'ini-icono', id, 'aria-label': txt, onclick: f }, el('img', { src: I.iconos[ico], alt: '', draggable: 'false' }), el('span', { text: txt }));
    const artCaz = abierta ? C6.boton : C6.botonBloqueado;
    const caz = el('button', { class: 'ini-cazadora' + (abierta ? '' : ' bloqueada'), id: 'btn-cazadora', 'aria-label': 'Cazadora de chuches', onclick: () => { if (!abierta) { S.efecto('error'); return toast('Se desbloquea al pasar Grecia y Roma'); } S.arrancar(); ir('cazadora'); } },
      artCaz ? [el('img', { src: artCaz, alt: '', draggable: 'false' }), el('span', { class: 'caz-contenido' }, abierta ? icoChuche() : (C6.iconoBloqueado ? el('img', { class: 'caz-ico-bloqueado', src: C6.iconoBloqueado, alt: '' }) : el('span', { class: 'candado-mini' })), el('span', { class: 'caz-texto', text: 'Cazadora de chuches' }))] : el('span', { class: 'caz-prov' }, abierta ? icoChuche() : el('span', { class: 'candado-mini' }), el('b', { text: 'Cazadora de chuches' })));
    m.append(el('div', { class: 'inicio inicio5 inicio7', style: '--fondo-inicio:url("' + absUrl(I.fondo) + '")' },
      el('div', { class: 'ini-logo' }, el('img', { class: 'logo', src: A.logo, alt: 'Peaky Blast' })),
      el('div', { class: 'ini-boton-caja' },
        el('button', { class: 'ini-jugar', id: 'btn-jugar', 'aria-label': 'Peaky aventuras', onclick: () => { S.arrancar(); ir('mundos'); } }, el('img', { src: I.boton, alt: '', draggable: 'false' }), el('span', { class: 'ini-jugar-texto' }, el('span', { text: 'Peaky aventuras' }), el('small', { class: 'ini-nivel', id: 'ini-nivel', text: textoNivelActual() }))),
        botonInfo('btn-info-aventuras', infoAventuras, 'Qué es Peaky aventuras')),
      filaModos(),
      el('div', { class: 'ini-rejilla' },
        cel('btn-tienda', 'Tienda', 'tienda', () => ir('tienda')), cel('btn-arbol', 'Habilidades', 'habilidades', () => ir('arbol')), cel('btn-stickers', 'Stickers', 'stickers', () => ir('stickers')),
        cel('btn-ayudas', 'Ayudas', 'ayudas', () => ir('ayudas')), cel('btn-ajustes', 'Ajustes', 'ajustes', () => ir('ajustes')), botonCasaInicio()),
      el('div', { class: 'pie-inicio' }, monedasEl(), el('span', { class: 'estrellas-total', id: 'estrellas-total', title: 'Huesos para gastar en el árbol' }, icoHueso(), ' ' + J.huesosSaldo(perfil)),
        el('span', { class: 'chuches-total', id: 'chuches-total', title: 'Peaky chuches' }, icoChuche(true), ' ' + (perfil.chuches || 0)))));
  }

  const mundoDe = id => J.MUNDOS.find(x => x.id === id) || J.MUNDOS[0];
  const nombreReliquia = (e, mundo) => (mundoDe(mundo).reliquias || {})[e] || e;
  const nombreHab = id => (J.HABILIDADES[id] || {}).nombre || id;
  // 0.2.3: Peaky de cada mundo (mientras no llegue su arte, la cavernícola)
  const absUrl = r => new URL(r, location.href).href;   // las url() de variables CSS se resolverían desde css/
  const icoObst = (mundo, extra = '') => { const o = A.obstaculos[mundoDe(mundo).obstaculo.id]; return o ? el('img', { class: 'ico-cubo ico-obst ' + extra, src: o.entera, alt: '' }) : el('span', { class: 'ico-piedra ' + mundoDe(mundo).obstaculo.id }); };
  // 0.2.9: iconos de los objetivos nuevos (crear reliquias / combinar reliquias) con la reliquia del mundo
  const icoObjExtra = (tipo, mundo) => { const r = (A.reliquias && A.reliquias[mundo]) || A.especiales; return el('span', { class: 'ico-obj-extra ' + tipo }, el('img', { class: 'ico-cubo', src: tipo === 'combo' ? r.disco || A.especiales.disco : r.bomba || A.especiales.bomba, alt: '' }), tipo === 'combo' ? el('b', { class: 'mas', text: '+' }) : null); };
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
    if (o.tipo === 'reliquia') return [icoObjExtra('reliquia', mundo), 'Crea ' + o.cantidad + (o.cantidad === 1 ? ' reliquia' : ' reliquias')];
    if (o.tipo === 'combo') return [icoObjExtra('combo', mundo), 'Combina 2 reliquias ' + (o.cantidad === 1 ? '1 vez' : o.cantidad + ' veces')];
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
      mecanicaNivel(N) ? el('p', { class: 'nota mecanica', id: 'pre-mecanica', text: mecanicaNivel(N) }) : null,
      J0 && J.ATAQUES[J0.ataque || ''] ? el('p', { class: 'nota', id: 'pre-ataque', text: 'Su ataque: ' + J.ATAQUES[J0.ataque] + '.' }) : null,
      el('p', { class: 'nota', id: 'pre-movs' }, N.movimientos + ' movimientos · ', icoMoneda(), ' ' + N.monedas + ' + ' + Math.round(10 * J.MODOS[modo].monedas) + ' por hueso'),
      el('div', { class: 'botones' }, boton('Cerrar', 'btn-cerrar', cerrarCapa), boton('¡Jugar!', 'btn-jugar-nivel', () => ir('nivel', N), 'principal'))));
  }

  // 0.2.9: aviso de la mecánica en el pre-nivel (solo cuando el nivel la tiene)
  const mecanicaNivel = N => (N.muros && N.muros.length) ? J.MECANICAS[5] : (N.sellos && N.sellos.length) ? J.MECANICAS[6] : N.marea ? J.MECANICAS[7] : (N.lazos && N.lazos.length) ? J.MECANICAS[8] : (N.engranajes && N.engranajes.length) ? J.MECANICAS[9] : (N.campos && N.campos.length) ? J.MECANICAS[10] : null;
  // ---------- nivel ----------
  let P = null, bloqueado = false, potSel = null, elems = new Map(), nodosN = null, habs = [];
  function nivel(m, N) {
    const enCaz = !!(N && (N.cazadora || N.cazSiguiente)), enRap = !!(N && N.rapida), enInf = !!(N && N.infinito);
    if (enInf && !J.infinitoDesbloqueado(perfil)) return ir('inicio');
    if (enCaz && !CZ) return ir('inicio');
    if (enRap && (!RS || !J.rapidaDesbloqueada(perfil))) return ir('inicio');
    if (enInf) { P = J.crearPartidaInfinito(perfil, PRUEBAS && Q.get('semilla') ? Q.get('semilla') : Date.now()); N = P.N; }
    else if (enRap) { P = J.empezarMapaRapida(perfil); N = P.N; guardar(); }   // el contador «Mapa N» sube al empezar (cuenta aunque pierdas)
    else if (N && N.cazSiguiente) { P = J.siguienteNivelCazadora(CZ); N = P.N; }
    else if (enCaz) P = J.crearPartidaCazadora(CZ, 0);
    else P = J.crearPartida(N, PRUEBAS && Q.get('semilla') ? Q.get('semilla') : (PRUEBAS ? N.semilla : Date.now()), { arbol: J.arbolDe(perfil), mejoras: J.mejorasDe(perfil), bonosCasa: J.bonosCasa(perfil) });
    bloqueado = false; potSel = null; elems = new Map();
    const arriba = el('section', { class: 'zona-monster panel' + (P.jefe ? ' con-jefe' : '') });
    const movs = el('div', { class: 'marcadores' }, enInf ? el('div', { class: 'movs', id: 'movs' }, el('small', { text: 'Tramo' }), el('b', { id: 'inf-tramo', text: '1' })) : el('div', { class: 'movs', id: 'movs' }, el('small', { text: 'Movimientos' }), el('b', { text: String(P.movimientos) })),
      enInf ? el('div', { class: 'puntos inf-puntos', id: 'puntos' }, el('small', { text: 'Daño total' }), el('b', { id: 'inf-danio-hud', text: '0' }), el('span', { class: 'inf-record-hud', id: 'inf-record-hud', text: 'Récord: ' + (J.infinitoDe(perfil).record || 0) }))
      : enCaz ? el('div', { class: 'puntos', id: 'puntos' }, el('small', { text: 'Puntos de la partida' }), el('b', { text: '0' }), el('span', { class: 'caz-hud-chuches', id: 'caz-hud-chuches' }))
      : el('div', { class: 'puntos', id: 'puntos' }, el('small', { text: 'Puntos' }), el('b', { id: 'objetivo-puntos' }),
        el('span', { class: 'objetivo-linea', id: 'objetivo-linea' }, el('span', { id: 'objetivo-texto' }), el('span', { class: 'estrella-obj', id: 'estrella-obj', text: '★' })),
        el('span', { class: 'barra-obj', id: 'barra-obj' }, el('i', {})),
        el('span', { class: 'estrella-mov', id: 'estrella-mov', title: 'Estrella de movimientos: sobran 3 o más' }, el('span', { text: '★' }), el('small', { text: '3+ mov.' })),
        enRap ? el('span', { class: 'rap-hud', id: 'rap-hud', title: 'Estrellas de esta partida' }) : null));
    P.objetivoAvisado = false;
    if (P.jefe) {
      arriba.append(movs, el('div', { class: 'jefe-caja' },
        el('img', { class: 'jefe-img' + (A.jefes[P.jefe.id].provisional ? ' provisional' : ''), id: 'jefe-img', src: enInf ? caraInfinito(false) : A.jefes[P.jefe.id].normal, alt: P.jefe.nombre }),
        el('div', { class: 'jefe-info' }, el('div', { class: 'jefe-nombre', text: P.jefe.nombre }),
          el('div', { class: 'barra-vida' }, el('div', { class: 'barra-relleno', id: 'jefe-pv' }), el('span', { id: 'jefe-pv-texto' })),
          el('div', { class: 'jefe-datos' }, enInf ? el('span', { class: 'debil inf-vida', id: 'inf-vida', text: 'Vida ∞' }) : el('span', { class: 'debil' }, 'Débil: ', el('img', { class: 'ico-cubo', src: A.cubos[P.jefe.debil], alt: J.COLORES[P.jefe.debil] })),
            el('span', { class: 'cuenta', id: 'jefe-cuenta' })))));
    } else {
      arriba.append(movs, el('img', { class: 'monster-img' + (enCaz && (A.cazadora || {}).icono ? ' peaky-cazadora' : ''), src: enCaz && (A.cazadora || {}).icono ? A.cazadora.icono : peakyDe(N.mundo), alt: 'Peaky' }), el('div', { class: 'objetivos', id: 'objetivos' }));
    }
    m.classList.add('mundo-' + N.mundo);
    m.classList.toggle('dificil', !enCaz && !enRap && N.modo === 'dificil');
    m.classList.toggle('modo-rapida', enRap); m.classList.toggle('modo-infinito', enInf);   // 0.2.7: brillo rojo del marco en difícil (historia)
    const Mn = mundoDe(N.mundo); m.style.setProperty('--fondo-nivel', 'url("' + absUrl(enRap ? A.inicio.fondo : (A.fondosNivel && A.fondosNivel[N.mundo]) || A.tiras[Mn.tiras[0]]) + '")');   // 0.3.0: la rápida usa el fondo general del juego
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
    habs = enCaz ? CZ.sel.slice() : enRap ? J.COMUNES.slice() : enInf ? [...new Set([].concat(...J.MUNDOS.map(M => J.habilidadesDe(perfil, M.id))))] : J.habilidadesDe(perfil, N.mundo);   // 0.3.2: en el Jefe infinito, todas las habilidades desbloqueadas
    const abajo = el('section', { class: 'zona-pot panel' },
      el('span', { class: 'zona-pot-titulo', text: 'Habilidades' }),
      el('div', { class: 'pot-caja' }, el('div', { class: 'pot-lista', id: 'pot-lista' }, habs.map(id => el('button', { class: 'pot', id: 'pot-' + id, onclick: () => elegirPot(id) },
        el('span', { class: 'pot-ico' + (A.potenciadores[id] ? '' : ' ico-' + id) }, A.potenciadores[id] ? el('img', { src: A.potenciadores[id], alt: '' }) : null), el('span', { class: 'pot-nombre', text: J.HABILIDADES[id].corto || J.HABILIDADES[id].nombre }), el('span', { class: 'pot-num', id: 'pot-num-' + id }))),
        J.tiene(P, 'buen_ojo') ? el('button', { class: 'pot buen-ojo', id: 'btn-buen-ojo', onclick: buenOjo }, el('span', { class: 'pot-ico' }, A.arbol && A.arbol.iconos ? el('img', { src: A.arbol.iconos.buen_ojo, alt: '' }) : '👁'), el('span', { class: 'pot-nombre', text: 'Buen ojo' })) : null)),
      );
    // 0.2: menú arriba a la derecha (fuera de la zona de gestos del sistema). Responde a pointerup y a click (sin repetir)
    const menu = el('button', { class: 'btn btn-redondo btn-menu', id: 'btn-pausa', 'aria-label': 'Menú' }, el('span', { class: 'ico-menu' }));
    let ultimoMenu = 0; const abrirMenu = () => { if (Date.now() - ultimoMenu < 400) return; ultimoMenu = Date.now(); S.efecto('clic'); pausa(); };
    menu.addEventListener('pointerup', abrirMenu); menu.addEventListener('click', abrirMenu);
    m.append(el('div', { class: 'barra-nivel' }, el('span', { class: 'hueco' }), el('div', { class: 'nivel-titulo', text: enInf ? 'Jefe infinito · Anubark' : enRap ? 'Mapa ' + N.mapa : enCaz ? 'Cazadora · Nivel ' + N.nivelCaz + (N.jefe ? ' · Jefe' : '') : (N.jefe ? (J.JEFES[N.jefe].mini ? 'Mini-jefe' : 'Jefe final') + ' · Nivel ' + N.n : 'Nivel ' + N.n) + (N.modo === 'dificil' ? ' · Difícil' : '') }), menu), arriba, ...(P.T.prox ? [el('div', { class: 'proximos-fila', id: 'proximos-fila' }, el('div', { class: 'proximos', id: 'proximos', title: 'Rastreadora: siguiente cubo de cada columna', style: '--w:' + P.T.w }))] : []), el('div', { class: 'tablero-marco' }, el('div', { class: 'marco-mundo marco-' + N.mundo + (marco ? ' con-arte' : ' provisional'), id: 'marco-tablero', style: marco ? '--marco:url("' + absUrl(marco.img) + '");--marco-corte:' + marco.corte + ';--marco-borde:' + marco.borde + 'px;--fuera-f:' + (marco.fuera || 0.8) : null }, tab)), abajo);
    S.musica(N.jefe ? 'jefe' : 'mapa');
    if (nivelLS(P)) abajo.prepend(el('div', { class: 'ladrido-barra', id: 'ladrido-barra', title: 'Ladrido sónico' }, el('span', { class: 'ladrido-ico' }, A.mejoras && A.mejoras.ladrido_sonico ? el('img', { src: A.mejoras.ladrido_sonico, alt: '' }) : '📢'), el('span', { class: 'ladrido-pista' }, el('i', { id: 'ladrido-relleno' }))));
    pintarTablero(); pintarHud(); alinearProximos();
    // 0.3.0: barra de habilidades deslizable (kk-barra-deslizable): no se encoge; si no caben, se desliza con el dedo y avisa con difuminado y flecha
    if (g.KKBarraDeslizable) { barraPot = g.KKBarraDeslizable.montar($('#pot-lista'), { caja: $('#pot-lista').parentElement }); requestAnimationFrame(() => barraPot && barraPot.actualizar()); }
  }
  let barraPot = null;
  const nivelLS = P => (P && P.mejoras && P.mejoras.ladrido_sonico) || 0;
  // 0.2.9 Rastreadora: la tira va justo encima del tablero, con el mismo ancho y posición que el tablero (una casilla por columna)
  let roProx = null;
  function alinearProximos() {
    const fila = $('#proximos-fila'), tira = $('#proximos'), tab = $('#tablero'); if (!fila || !tira || !tab) return;
    const ajustar = () => { const r = tab.getBoundingClientRect(), f = fila.getBoundingClientRect(); if (!r.width) return; tira.style.width = r.width + 'px'; tira.style.marginLeft = (r.left - f.left) + 'px'; };
    ajustar(); requestAnimationFrame(ajustar);
    if (roProx) roProx.disconnect(); if (g.ResizeObserver) { roProx = new ResizeObserver(ajustar); roProx.observe(tab); roProx.observe(fila); }
  }
  const pos = (x, y) => 'left:' + (x * 100 / P.T.w) + '%;top:' + (y * 100 / P.T.h) + '%';
  // 0.2.8: piezas especiales propias de la Cazadora: hueso (cohete), pelota (bomba) y chuche (disco, limpia un color)
  function piezaCazadora(e) {
    if (P && P.rapida) return ((A.rapida || {}).especiales || {})[e] || null;   // 0.3.0: cohete h/v, bomba y disco de la Partida rápida
    if (!P || !P.cazadora) return null;
    const C6 = A.cazadora || {};
    if (e === 'cohete_h' || e === 'cohete_v') return A.arbol && A.arbol.hueso;
    if (e === 'bomba') return 'img/fase7/pelota.png';
    if (e === 'disco') return C6.chuche;
    return null;
  }
  function crearPieza(v, x, y, desdeY) {
    const d = el('div', { class: 'pieza ' + v.t + (v.e ? ' ' + v.e : '') + (v.arena ? ' arena' : ''), 'data-id': v.id, style: pos(x, desdeY != null ? desdeY : y) });
    if (v.t === 'cubo') { d.append(el('img', { src: A.cubos[v.c], alt: '', draggable: 'false' })); capa(d, v); }
    if (v.t === 'esp') { const cz = piezaCazadora(v.e); d.append(el('img', { class: cz ? 'esp-caz esp-' + v.e : null, src: cz || (A.reliquias[P.N.mundo] || A.especiales)[v.e] || A.especiales[v.e], alt: nombreReliquia(v.e, P.N.mundo), draggable: 'false' })); }
    if (v.t === 'piedra') d.append(el('img', { src: imgPiedra(v), alt: '', draggable: 'false' }));
    if (v.t === 'muro') { d.classList.toggle('agrietada', v.v < 2); d.append(el('img', { class: A.muro.provisional ? 'provisional-muro' : null, src: imgMuro(v), alt: 'muralla', draggable: 'false' })); }
    elems.set(v.id, d); $('#tablero').append(d); return d;
  }
  // 0.2.5: capas encima del cubo (hielo entero/agrietado, cadena) y arena
  const capaSrc = v => !A.capas ? null : v.h >= 2 ? A.capas.hielo2 : v.h === 1 ? A.capas.hielo1 : v.cad ? A.capas.cadena : v.sel ? A.capas.sello
    : v.bl > 0 ? (v.bl >= 2 ? AI().blindado.cerrado : AI().blindado.abierto) : v.cand > 0 ? null
    : v.lz > 0 ? A.capas['lazo' + (v.lz >= 2 ? 2 : 1)] : v.eng > 0 ? A.capas['engranaje' + (v.eng >= 2 ? 2 : 1)] : v.cf > 0 ? A.capas['campo' + (v.cf >= 2 ? 2 : 1)] : null;   // 0.3.0: lazo, engranaje y campo de fuerza
  const imgMuro = v => v.v < 2 ? A.muro.agrietada : A.muro.entera;
  function capa(d, v) {
    d.classList.toggle('helado', v.h > 0); d.classList.toggle('agrietado', v.h === 1); d.classList.toggle('encadenado', v.cad > 0); d.classList.toggle('sellado', v.sel > 0); d.classList.toggle('atado', v.lz > 0); d.classList.toggle('clavado', v.eng > 0); d.classList.toggle('campo', v.cf > 0);
    const src = capaSrc(v); let im = d.querySelector('.capa');
    d.classList.toggle('blindado', v.bl > 0); d.classList.toggle('con-candado', v.cand > 0);
    if (!src) { if (im && !im.classList.contains('rompe')) { if ((im.dataset.tipo === 'cadena' || (im.dataset.tipo === 'sello' && A.capas.sello_roto)) && A.capas) { im.src = im.dataset.tipo === 'sello' ? A.capas.sello_roto : A.capas.cadena_rota; im.classList.add('rompe'); setTimeout(() => im.remove(), 450); } else im.remove(); } return; }
    if (!im) { im = el('img', { class: 'capa', alt: '', draggable: 'false' }); d.append(im); }
    im.dataset.tipo = v.cad ? 'cadena' : v.sel ? 'sello' : v.lz ? 'lazo' : v.eng ? 'engranaje' : v.cf ? 'campo' : 'hielo'; if (!im.src.endsWith(src)) im.src = src;
  }
  const imgPiedra = v => { if (P && P.infinito && v.max > 1 && !v.arena && AI().piedraDoble) return v.v <= 1 ? AI().piedraDoble.agrietada : AI().piedraDoble.entera;   // 0.3.2: piedra doble de Anubark
    if (v.arena) return (A.arena && A.arena[v.v >= 2 ? '2' : '1']) || (A.obstaculos.arenisca || A.piedra).entera; const o = A.obstaculos[(P && P.N.obstaculo) || 'piedra'] || A.piedra; return (v.max > 1 && v.v <= 1) ? o.agrietada : o.entera; };
  function pintarTablero() {
    const vivos = new Set();
    for (let y = 0; y < P.T.h; y++) for (let x = 0; x < P.T.w; x++) {
      const v = TB.celda(P.T, x, y); if (!v) continue; vivos.add(v.id);
      const d = elems.get(v.id); if (d) { d.style.cssText = pos(x, y); d.classList.toggle('arena', !!v.arena); if (v.t === 'cubo') capa(d, v); if (v.t === 'piedra') { const im = d.querySelector('img'); if (im && !im.src.endsWith(imgPiedra(v))) im.src = imgPiedra(v); } if (v.t === 'muro') { const im = d.querySelector('img'); d.classList.toggle('agrietada', v.v < 2); if (im && im.getAttribute('src') !== imgMuro(v)) im.src = imgMuro(v); } } else crearPieza(v, x, y);
    }
    for (const [id, d] of elems) if (!vivos.has(id) && !(conservar && conservar.has(id))) { d.remove(); elems.delete(id); }
    if (P.T.prox && $('#proximos')) $('#proximos').replaceChildren(...P.T.prox.map(c => el('span', { class: 'prox' }, el('img', { src: A.cubos[c], alt: '' }))));
    // 0.2.9 La marea: un turno antes se marca la fila que se va a mover y hacia dónde
    const av = $('#marea-aviso'), M8 = P.mareaAviso;
    if (M8 && P.estado === 'jugando') { const d = av || el('div', { class: 'marea-aviso', id: 'marea-aviso' }); d.style.cssText = 'top:' + (M8.y * 100 / P.T.h) + '%;height:' + (100 / P.T.h) + '%'; d.dataset.dir = M8.dir > 0 ? 'der' : 'izq'; if (A.marea && A.marea.fila) { d.classList.add('con-arte'); d.style.setProperty('--marea', 'url("' + absUrl(A.marea.fila) + '")'); d.replaceChildren(...[0, 1, 2].map(() => el('img', { class: 'flecha-marea' + (M8.dir > 0 ? '' : ' izq'), src: A.marea.flecha, alt: '' }))); } else d.textContent = M8.dir > 0 ? '➜ ➜ ➜' : '⬅ ⬅ ⬅'; if (!av) $('#tablero').append(d); }
    else if (av) av.remove();
    document.querySelectorAll('.pieza.brilla, .pieza.pista').forEach(d => d.classList.remove('brilla', 'pista'));
    clearTimeout(tHocico); if (J.tiene(P, 'hocico_fino')) tHocico = setTimeout(() => { if (!P || P.estado !== 'jugando') return; for (const gr of TB.gruposGrandes(P.T, 4)) for (const [a, b] of gr) { const c = TB.celda(P.T, a, b), d = c && elems.get(c.id); if (d) d.classList.add('brilla'); } }, PRUEBAS && Q.has('rapido') ? 50 : 4000);
  }
  let tHocico = null, conservar = null;   // conservar: cubos que rompe el Ladrido sónico (se animan después de la jugada)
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
    if (ev.ancla) toast('¡Ancla! La marea se para 3 turnos');
    if (ev.recarga && ev.recarga.length) toast(ev.recarga.length === 1 ? 'Un campo de fuerza se recarga' : ev.recarga.length + ' campos de fuerza se recargan');
  }
  function pintarHud() {
    if (!P.infinito) { $('#movs b').textContent = String(P.movimientos); $('#movs').classList.toggle('pocos', P.movimientos <= 5); }
    $('#puntos b').textContent = String(P.infinito ? P.danioTotal : P.puntos);
    if (P.infinito) { /* 0.3.2: el daño y el tramo se pintan abajo, en el bloque del jefe */ }
    else if (P.cazadora) { $('#puntos b').textContent = String(CZ.puntos + P.puntos); $('#caz-hud-chuches').replaceChildren(icoChuche(true), ' ' + (perfil.chuches || 0)); }
    else {
      const marca = P.N.marca3 || Infinity, llegado = P.puntos >= marca, sobran = P.movFin != null ? P.movFin : P.movimientos;
      $('#objetivo-puntos').hidden = true;
      $('#objetivo-texto').textContent = P.puntos + ' / ' + marca;
      $('#barra-obj i').style.width = Math.min(100, P.puntos / marca * 100) + '%';
      $('#estrella-obj').classList.toggle('si', llegado); $('#objetivo-linea').classList.toggle('llegado', llegado);
      const movOk = sobran >= 3 && (P.usosAyuda || 0) < 3; $('#estrella-mov').classList.toggle('apagada', !movOk);
      $('#estrella-mov').title = movOk ? 'Estrella de movimientos: vas bien (3 o más)' : 'Estrella de movimientos apagada: quedan menos de 3 movimientos o 3 ayudas usadas';
      if (llegado && !P.objetivoAvisado) { P.objetivoAvisado = true; if (P.puntos > 0) { S.efecto('especial'); $('#estrella-obj').classList.add('brilla'); } }
    }
    if (P.rapida && $('#rap-hud')) $('#rap-hud').replaceChildren(icoEstrellaR(), ' ' + ((RS && RS.estrellas) || 0));
    if ($('#ladrido-relleno')) { const L = J.LADRIDO_SONICO[nivelLS(P) - 1]; $('#ladrido-relleno').style.width = Math.min(100, P.ladridoCarga / L.cada * 100) + '%'; }
    for (const id of habs) { const n = P.cazadora ? (CZ.stock[id] || 0) : (perfil.potenciadores[id] || 0); $('#pot-num-' + id).textContent = String(n); $('#pot-' + id).classList.toggle('vacio', n <= 0); $('#pot-' + id).classList.toggle('elegido', potSel === id); }
    if (P.jefe && P.infinito) {
      const J0 = P.jefe; $('#jefe-pv').style.width = '100%'; $('#jefe-pv-texto').textContent = '∞';
      $('#jefe-cuenta').textContent = 'Ataca en ' + J0.cuenta + (J0.cuenta === 1 ? ' turno' : ' turnos'); $('#jefe-cuenta').classList.toggle('inminente', J0.cuenta <= 1);
      if ($('#inf-danio-hud')) $('#inf-danio-hud').textContent = String(P.danioTotal); if ($('#inf-tramo')) $('#inf-tramo').textContent = String(P.tramo + 1);
      const im = $('#jefe-img'); if (im && !im.classList.contains('golpeado')) im.src = caraInfinito(false);
    } else if (P.jefe) {
      const J0 = P.jefe; $('#jefe-pv').style.width = (J0.pv / J0.pvMax * 100) + '%'; $('#jefe-pv-texto').textContent = J0.pv + ' / ' + J0.pvMax;
      $('#jefe-cuenta').textContent = 'Ataca en ' + J0.cuenta + (J0.cuenta === 1 ? ' turno' : ' turnos'); $('#jefe-cuenta').classList.toggle('inminente', J0.cuenta <= 1);
      document.querySelector('.zona-monster').classList.toggle('fase2', J0.fase === 2);
    } else {
      $('#objetivos').replaceChildren(...P.objetivos.map(o => el('div', { class: 'obj' + (o.falta <= 0 ? ' hecho' : ''), 'data-obj': o.tipo + (o.color ? '-' + o.color : '') },
        o.tipo === 'color' ? el('img', { class: 'ico-cubo', src: A.cubos[o.color], alt: '' }) : o.tipo === 'reliquia' || o.tipo === 'combo' ? icoObjExtra(o.tipo, P.N.mundo) : icoObst(P.N.mundo), el('b', { text: o.falta <= 0 ? '✓' : String(o.falta) }))),
        ...(P.N.marea ? [el('div', { class: 'obj marea-cuenta', id: 'marea-cuenta', title: 'La marea' }, el('span', { text: '🌊' }), el('b', { text: P.mareaParada > 0 ? '⚓' + P.mareaParada : String(P.N.marea.cada - P.mareaCont) }))] : []));
    }
  }
  function elegirPot(id) {
    if (bloqueado || P.estado !== 'jugando') return;
    if (!((P.cazadora ? (CZ.stock[id] || 0) : (perfil.potenciadores[id] || 0)) > 0)) { S.efecto('error'); return toast(P.cazadora ? 'No te quedan usos de esta ayuda en esta partida' : 'No te quedan. Consigue más en la Tienda con monedas.'); }
    S.efecto('clic');
    if (id === 'escudo') { if (P.cazadora) J.usarAyudaCazadora(CZ, P, 'escudo'); else { J.usarPotenciador(P, 'escudo'); J.gastarPotenciador(perfil, 'escudo'); guardar(); } pintarHud(); return toast('Escudo vikingo: 3 movimientos rompiendo también lo de alrededor'); }
    if (id === 'barajar') { if (P.cazadora) J.usarAyudaCazadora(CZ, P, 'barajar'); else { J.usarPotenciador(P, 'barajar'); J.gastarPotenciador(perfil, 'barajar'); guardar(); } pintarTablero(); pintarHud(); return toast('Cubos mezclados'); }
    if (id === 'herradura') {   // 0.3.0: Herradura de la suerte: se usa al momento (pone 2 reliquias al azar)
      const ev = P.cazadora ? J.usarAyudaCazadora(CZ, P, 'herradura') : J.usarPotenciador(P, 'herradura'); if (!ev) { S.efecto('error'); return toast('No hay sitio para la herradura'); }
      if (!P.cazadora) J.gastarPotenciador(perfil, 'herradura'); guardar(); S.efecto('especial'); pintarTablero(); pintarHud();
      for (const q of (ev.puestos || [])) { const c = TB.celda(P.T, q.x, q.y), d = c && elems.get(c.id); if (d) d.classList.add('aparece'); }
      return toast('¡Herradura de la suerte! ' + (ev.puestos || []).length + ' reliquias en el tablero');
    }
    potSel = potSel === id ? null : id; pintarHud(); if (potSel) toast(({ bisontes: 'Toca el centro de la estampida en X', vapor: 'Toca la casilla: el vapor sube por 3 columnas', cinta: 'Toca el tablero: la cinta rompe todo el borde', laser: 'Toca el centro del rayo láser (#)', teletransporte: 'Toca un cubo: se llevan todos los de su color',  martillo: 'Toca la casilla que quieres romper', bomba: 'Toca dónde poner la bomba', lanza: 'Toca la columna que quieres romper', hoguera: 'Toca el centro de la cruz de fuego', estampida: 'Toca el tablero: la estampida rompe las 2 filas de abajo', pintura: 'Toca el cubo que quieres pintar', rayo: 'Toca la columna donde empieza el rayo', catapulta: 'Toca el centro del 5×5', ola: 'Toca la columna central de la ola (rompe 3)', ariete: 'Toca la fila que quieres romper', flechas: 'Toca el tablero: caen flechas sobre 10 cubos al azar', samurai: 'Toca el centro del corte en cruz', kamikaze: 'Toca la fila de arriba de las 2 que rompe', canonazo: 'Toca el centro del 3×3', ancla: 'Toca la columna donde cae el ancla' })[id] || 'Toca el tablero');
  }
  const espera = ms => new Promise(ok => setTimeout(ok, PRUEBAS && Q.has('rapido') ? 0 : ms));
  async function tocarCelda(x, y) {
    if (bloqueado || !P || P.estado !== 'jugando' || x < 0 || y < 0 || x >= P.T.w || y >= P.T.h) return false;
    let ev;
    if (potSel) {
      const id = potSel;
      if (id === 'pintura') { const c = TB.celda(P.T, x, y); if (!c || c.t !== 'cubo') { S.efecto('error'); toast('Solo se pueden pintar cubos'); return false; } elegirColor(x, y); return true; }
      ev = P.cazadora ? J.usarAyudaCazadora(CZ, P, id, x, y) : J.usarPotenciador(P, id, x, y); if (!ev) return false;
      if (!P.cazadora) J.gastarPotenciador(perfil, id); potSel = null; guardar();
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
        if (P.cazadora) CZ.stock.pintura = Math.max(0, (CZ.stock.pintura || 0) - 1); else J.gastarPotenciador(perfil, 'pintura'); potSel = null; guardar(); S.efecto('especial'); const d = elems.get(TB.celda(P.T, x, y).id); if (d) { d.remove(); elems.delete(TB.celda(P.T, x, y).id); } pintarTablero(); pintarHud();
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
    conservar = ev.ladrido ? new Set(ev.ladrido.R.eliminados.map(e => e.id)) : null;
    const R = ev.R;
    const snd = sonidoDe(R); if (snd) S.efecto(snd); if (R.creado) { setTimeout(() => S.efecto('especial'), 120); if (!enFinal) toast('¡' + nombreReliquia(R.creado.e || R.creado, P.N.mundo) + '!', 900); }
    if (ev.puntos) puntosFlotantes(ev.puntos, R);
    for (const e of R.eliminados) { const d = elems.get(e.id); if (d) d.classList.add('explota'); }
    for (const p of R.piedras) { const d = elems.get(p.id); if (d) d.classList.add(p.rota ? 'explota' : 'golpe'); }
    if (P.jefe && ev.danio > 0) golpeJefe(ev.danio);
    await espera(200);
    for (const e of R.eliminados) { const d = elems.get(e.id); if (d) { d.remove(); elems.delete(e.id); } }
    for (const p of R.piedras) if (p.rota) { const d = elems.get(p.id); if (d) { d.remove(); elems.delete(p.id); } }
    for (const n of R.nuevos) { const v = TB.celda(P.T, n.x, n.y); crearPieza(v && v.id === n.id ? v : { id: n.id, t: 'cubo', c: n.c }, n.x, n.y, n.desde); }
    for (const mu of (R.muros || [])) { const d = elems.get(mu.id); if (d) { d.classList.add(mu.rota ? 'explota' : 'golpe'); } }
    void $('#tablero').offsetWidth;
    pintarTablero(); pintarHud();
    await espera(240);
    if (ev.fase2) { toast('¡' + P.jefe.nombre + ' se enfurece! Ataca más a menudo', 2200); }
    if (ev.tramoNuevo) { toast('¡Tramo ' + ev.tramoNuevo + '! Anubark pega más fuerte', 2000); pintarHud(); }
    if (ev.ataqueInf && ev.ataqueInf.length) {
      const at = ev.ataqueInf; S.efecto('jefe_ataque'); document.querySelector('.tablero-marco').classList.add('temblor');
      const txt = at.tipo === 'mezcla' ? at.tipos.map(t => J.NOMBRE_ATAQUE_INF[t]).join(' y ') : J.NOMBRE_ATAQUE_INF[at.tipo];
      toast('Anubark ataca: ' + txt + '!', 1600); await efectoAtaqueInfinito();
      pintarTablero(); for (const a of at) { const d = elems.get(a.id); if (d) d.classList.add('aparece'); }
      await espera(300); document.querySelector('.tablero-marco').classList.remove('temblor');
    }
    if (ev.ataque && ev.ataque.length) {
      S.efecto('jefe_ataque'); document.querySelector('.tablero-marco').classList.add('temblor'); toast(P.jefe.nombre + ' ataca: ' + (J.ATAQUES[ev.ataque.tipo] || J.ATAQUES.piedra) + '!');
      if (ev.ataque.marea && ev.ataque.marea.vuelta) { const dv = elems.get(ev.ataque.marea.vuelta); if (dv) { dv.remove(); elems.delete(ev.ataque.marea.vuelta); } }
      pintarTablero(); for (const a of ev.ataque) { const d = elems.get(a.id); if (d) d.classList.add('aparece'); }
      await espera(420); document.querySelector('.tablero-marco').classList.remove('temblor');
    }
    if (ev.fallo) await falloJefe();
    if (ev.marea) { toast('¡La marea mueve una fila!', 1300); S.efecto('deslizar'); const dv = ev.marea.vuelta && elems.get(ev.marea.vuelta); if (dv) { dv.remove(); elems.delete(ev.marea.vuelta); } pintarTablero(); await espera(260); }
    if (ev.ladrido) await animarLadrido(ev.ladrido);
    if (R.barajado && !P.infinito) { toast('Sin jugadas: se mezclan los cubos'); pintarTablero(); }
    pintarTablero(); pintarHud();
  }
  // 0.2.9 Pelaje duro: el ataque del jefe falla y Peaky se sacude
  async function falloJefe() {
    S.efecto('ok'); const m = document.querySelector('.tablero-marco'); if (!m) return;
    const d = el('div', { class: 'fallo-peaky', id: 'fallo-peaky' }, el('img', { src: peakyDe(P.N.mundo), alt: 'Peaky' }), el('b', { text: '¡Fallo!' }));
    m.append(d); setTimeout(() => d.remove(), PRUEBAS && Q.has('rapido') ? 1500 : 1300); await espera(500);
  }
  // 0.2.9 Ladrido sónico: Peaky ladra y rompen los cubos al azar
  async function animarLadrido(L) {
    S.efecto('bomba'); toast('¡Guau! Ladrido sónico', 1100); const b = $('#ladrido-barra'); if (b) { b.classList.remove('ladra'); void b.offsetWidth; b.classList.add('ladra'); }
    const R = L.R; if (L.puntos) puntosFlotantes(L.puntos, R);
    for (const e of R.eliminados) { const d = elems.get(e.id); if (d) d.classList.add('explota', 'ladrido'); }
    if (P.jefe && L.danio > 0) golpeJefe(L.danio);
    await espera(220);
    for (const e of R.eliminados) { const d = elems.get(e.id); if (d) { d.remove(); elems.delete(e.id); } }
    conservar = null;
    void $('#tablero').offsetWidth; pintarTablero(); pintarHud(); await espera(200);
  }
  function golpeJefe(danio) {
    const img = $('#jefe-img'); if (!img) return;
    img.src = P.infinito ? caraInfinito(true) : A.jefes[P.jefe.id].golpe; img.classList.add('golpeado'); S.efecto('jefe_golpe');
    clearTimeout(golpeJefe.t); golpeJefe.t = setTimeout(() => { img.src = P.infinito ? caraInfinito(false) : A.jefes[P.jefe.id].normal; img.classList.remove('golpeado'); }, 380);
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
      el('div', { class: 'botones columna' }, jugando ? boton('Seguir', 'btn-seguir', cerrarCapa, 'principal') : null, P && (P.cazadora || P.rapida) ? null : boton('Reintentar', 'btn-reintentar-pausa', () => { if (P) ir('nivel', P.N); }), boton(P && P.cazadora ? 'Abandonar partida' : P && (P.rapida || P.infinito) ? 'Salir' : 'Salir al mapa', 'btn-salir', () => P && P.cazadora ? ir('cazadora') : P && P.infinito ? ir('infinito') : P && P.rapida ? ir('inicio') : ir('mapa', P ? P.N.mundo : null))),
      el('div', { class: 'pausa-ajustes' }, filaAjuste('pausa-sonido', 'Efectos de sonido', 'sonido'), filaAjuste('pausa-musica', 'Música', 'musica'))));
  }
  function finPartida() {
    ocultarToast();
    if (P.estado === 'ganada') return finalNivel();
    finDerrota();
  }
  // 0.2: al ganar explotan los especiales que queden y cada movimiento sobrante es un cohete con puntos. Tocar la pantalla lo salta.
  let saltarFinal = false, enFinal = false;
  async function finalNivel() {
    if (P.cazadora || P.rapida) { P.finHecho = true; return victoria(); }   // sin bonus final en la Cazadora ni en la rápida   // 0.2.8: en la Cazadora no hay bonus final: los movimientos sobrantes pasan al siguiente sin dar puntos
    bloqueado = true; saltarFinal = false; enFinal = true;
    if (!P.cazadora) J.marcarSuperado(perfil, P.N); guardar();   // el nivel queda superado aunque se salga durante el bonus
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
    if (P.rapida) { P.resultado = J.terminarMapaRapida(perfil, P, RS || (RS = { mapas: 0, estrellas: 0, ganados: 0 })); guardar(); return P.resultado; }
    if (P.cazadora) { if (!P.finHecho) J.terminarFinal(P); CZ.ultimo = J.ganarNivelCazadora(perfil, CZ, P); CZ.elegirExtraPendiente = CZ.ultimo.elegirExtra; P.resultado = CZ.ultimo; guardar(); return P.resultado; }
    if (!P.finHecho) J.terminarFinal(P);
    P.resultado = J.aplicarResultado(perfil, P.N, true, J.estrellas(P), P.puntos); guardar(); return P.resultado;
  }
  function victoria() {
    if (P.cazadora) { aplicarVictoria(); return victoriaCazadora(); }
    if (P.rapida) return victoriaRapida();
    {
      const est = J.estrellas(P), r = aplicarVictoria(); S.efecto('victoria');
      if (J.esFinalDelJuego(P.N) && !perfil.finalVisto) return pantallaFinal();   // 0.3.0: final del juego
      const sig = J.generarNivel(P.N.mundo, P.N.n + 1, P.N.modo);
      const sobranF = P.movFin != null ? P.movFin : 0, usos = P.usosAyuda || 0, llegaObj = P.puntos >= P.N.marca3;
      const nota = usos >= 3 ? 'Has usado ' + usos + ' ayudas: con 3 o más el nivel da solo 1 hueso.' : [sobranF >= 3 ? 'Movimientos: te sobraron ' + sobranF + ' (estrella conseguida).' : 'Movimientos: te sobraron ' + sobranF + '; guarda 3 o más para su estrella.', llegaObj ? 'Puntuación: ' + P.puntos + ' de ' + P.N.marca3 + ' (estrella conseguida).' : 'Puntuación: ' + P.puntos + ' de ' + P.N.marca3 + ' para su estrella.'].join(' ');
      const avisos = (r.regalo ? ['Mimos de Anabel: +1 ' + nombreHab(r.regalo)] : []).concat((r.nuevas || []).map(id => '¡Nueva habilidad: ' + nombreHab(id) + '! Tienes 2 de regalo')).concat((r.stickers || []).map(id => '¡Nuevo sticker! ' + J.STICKERS.find(x => x.id === id).nombre + ' (en Peaky Stickers)'));
      avisos.forEach((t, i) => setTimeout(() => toast(t, 2600), 900 + i * 2700));
      const abreMundo = P.N.n === 50 && J.MUNDOS.some(M => M.id === P.N.mundo + 1);
      abrirCapa(el('div', { class: 'victoria', id: 'victoria' }, el('h2', { text: P.jefe ? '¡Has vencido a ' + P.jefe.nombre + '!' : '¡Nivel superado!' }),
        el('div', { class: 'estrellas-grandes', id: 'estrellas-victoria', 'data-estrellas': est }, [1, 2, 3].map(i => el('i', { class: i <= est ? 'si' : 'no', style: 'animation-delay:' + (i * 0.18) + 's' }, ''))),
        el('p', { class: 'puntos-victoria', id: 'puntos-victoria' }, P.puntos + ' puntos'),
        el('p', { class: 'nota nota-estrellas', id: 'nota-estrellas', text: nota }),
        abreMundo ? el('p', { class: 'nota nuevo-mundo', id: 'nuevo-mundo', text: '¡Nuevo mundo abierto: ' + mundoDe(P.N.mundo + 1).nombre + '!' }) : null,
        el('p', { class: 'premio' }, icoMoneda(), '+' + r.monedas + ' monedas'),
        el('div', { class: 'botones' }, boton('Mapa', 'btn-mapa', () => ir('mapa')), boton(sig ? 'Siguiente' : 'Mapamundi', 'btn-siguiente', () => sig ? ir('nivel', sig) : ir('mundos'), 'principal'))), () => ir('mapa'));
    }
  }
  function finDerrota() {
    if (P.infinito) return finInfinito();
    if (P.cazadora) return derrotaCazadora();
    if (P.rapida) return derrotaRapida();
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


  // ---------- 0.2.7 · Cazadora de chuches: selección de ayudas, récords y partida ----------
  let CZ = null, selTmp = [];
  function cazadora(m) {
    if (!J.cazadoraDesbloqueada(perfil)) return ir('inicio');
    const cz = perfil.cazadora || {}, disp = J.ayudasCazadora(perfil);
    selTmp = (cz.seleccion || []).filter(id => disp.includes(id));
    const lista = el('div', { class: 'caz-lista', id: 'caz-lista' });
    const pintar = () => {
      lista.replaceChildren(...disp.map(id => el('button', { class: 'caz-ayuda panel' + (selTmp.includes(id) ? ' elegida' : ''), id: 'caz-ayuda-' + id, 'aria-pressed': String(selTmp.includes(id)), onclick: () => {
        S.efecto('clic');
        if (selTmp.includes(id)) selTmp = selTmp.filter(x => x !== id); else if (selTmp.length < 3) selTmp.push(id); else { S.efecto('error'); return toast('Ya has elegido 3 ayudas: quita una para cambiar'); }
        pintar();
      } }, icoHab(id), el('div', { class: 'art-texto' }, el('b', { text: nombreHab(id) }), el('small', { text: J.AYUDA[id] || J.HABILIDADES[id].texto })), el('span', { class: 'caz-marca', text: selTmp.includes(id) ? '✓' : '' }))));
      $('#caz-cuenta').textContent = 'Elegidas: ' + selTmp.length + ' de 3';
      $('#btn-jugar-cazadora').disabled = selTmp.length !== 3;
    };
    m.append(cabecera('Cazadora de chuches', () => ir('inicio')), el('div', { class: 'tienda-scroll caz-pantalla' },
      el('div', { class: 'caz-records panel', id: 'caz-records' }, el('span', {}, icoChuche(), ' ' + (perfil.chuches || 0) + ' chuches'), el('span', { id: 'caz-record-nivel', text: 'Mejor nivel: ' + (cz.recordNivel || 0) }), el('span', { id: 'caz-record-puntos', text: 'Mejor puntuación: ' + (cz.recordPuntos || 0) })),
      (cz.stickers || []).length ? el('p', { class: 'nota centro', id: 'caz-stickers', text: 'Stickers: ' + cz.stickers.map(s => 'Nivel ' + s.split('-')[1]).join(' · ') }) : null,
      el('p', { class: 'nota centro', text: 'Elige 3 ayudas. Empiezas con 1 uso de cada una y cada 3 niveles ganas 1 uso extra de una de ellas.' }),
      el('p', { class: 'centro', id: 'caz-cuenta' }), lista,
      boton('¡Jugar!', 'btn-jugar-cazadora', () => { if (!J.guardarSeleccion(perfil, selTmp)) return; guardar(); CZ = J.crearCazadora(perfil, PRUEBAS ? 'caz-prueba' : Date.now()); ir('nivel', CZ.N); }, 'principal')));
    pintar();
  }
  function elegirExtraCazadora(luego) {
    abrirCapa(el('div', { class: 'caz-extra', id: 'caz-extra' }, el('h2', { text: '¡Uso extra!' }), el('p', { class: 'nota', text: 'Elige 1 uso más de una de tus 3 ayudas.' }),
      el('div', { class: 'botones columna' }, CZ.sel.map(id => boton(nombreHab(id) + ' (tienes ' + (CZ.stock[id] || 0) + ')', 'extra-' + id, () => { J.darUsoExtra(CZ, id); cerrarCapa(); toast('+1 ' + nombreHab(id)); luego(); }, 'principal')))));
  }
  function pasarNivelCazadora() {
    const seguir = () => ir('nivel', { cazSiguiente: true });
    if (CZ.elegirExtraPendiente) { CZ.elegirExtraPendiente = false; elegirExtraCazadora(seguir); } else seguir();
  }
  function victoriaCazadora() {
    const r = CZ.ultimo; S.efecto('victoria');
    const avisos = (r.stickers || []).map(n => '¡Sticker de la Cazadora: nivel ' + n + '!');
    avisos.forEach((t, i) => setTimeout(() => toast(t, 2600), 900 + i * 2700));
    abrirCapa(el('div', { class: 'victoria', id: 'victoria-cazadora' }, el('h2', { text: r.jefe ? '¡Jefe vencido!' : '¡Nivel ' + CZ.superados + ' superado!' }),
      el('p', { class: 'puntos-victoria', text: P.puntos + ' puntos · total ' + CZ.puntos }),
      el('p', { class: 'premio', id: 'premio-chuches' }, icoChuche(), '+' + r.chuches + (r.chuches === 1 ? ' Peaky chuche' : ' Peaky chuches')),
      el('p', { class: 'nota', id: 'caz-sobran', text: 'Te sobran ' + r.sobran + ' movimientos: pasan al nivel ' + (CZ.superados + 1) }),
      r.recNivel || r.recPuntos ? el('p', { class: 'nota', text: '¡Nuevo récord!' }) : null,
      el('div', { class: 'botones' }, boton('Salir', 'btn-salir-cazadora', () => ir('cazadora')), boton('Siguiente', 'btn-siguiente-caz', pasarNivelCazadora, 'principal'))), () => ir('cazadora'));
  }
  function derrotaCazadora() {
    S.efecto('derrota');
    const puede = !CZ.seguida, alcanza = perfil.monedas >= J.CAZ.precioSeguir;
    abrirCapa(el('div', { class: 'derrota', id: 'derrota-cazadora' }, el('h2', { text: 'Sin movimientos' }),
      el('p', { id: 'caz-fin-resumen', text: 'Has llegado al nivel ' + CZ.nivel + ' con ' + CZ.puntos + ' puntos y ' + CZ.chuches + ' chuches.' }),
      el('p', { class: 'nota', text: 'Mejor nivel: ' + (perfil.cazadora.recordNivel || 0) + ' · Mejor puntuación: ' + (perfil.cazadora.recordPuntos || 0) }),
      el('div', { class: 'botones columna' },
        puede ? boton('Seguir: +3 movimientos (' + J.CAZ.precioSeguir + ' monedas)', 'btn-seguir-cazadora', () => {
          if (!alcanza) { S.efecto('error'); return toast('No tienes monedas suficientes'); }
          if (J.seguirCazadora(perfil, CZ, P)) { guardar(); cerrarCapa(); pintarHud(); }
        }, 'principal') : el('p', { class: 'nota', text: 'Ya has usado la segunda oportunidad de esta partida.' }),
        boton('Terminar partida', 'btn-terminar-cazadora', () => ir('cazadora')))), () => ir('cazadora'));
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
    const cont = [el('h2', { class: 'tienda-titulo', id: 'ayudas-globales', text: 'Globales' }), el('p', { class: 'nota centro', text: 'Sirven en todos los mundos. No gastan movimiento, pero si usas 3 ayudas o más en una partida (aunque repitas la misma) el nivel da solo 1 hueso.' }),
      ...J.COMUNES.map(id => fila(icoHab(id), J.HABILIDADES[id].nombre, J.AYUDA[id], 'Precio en la tienda: ' + J.HABILIDADES[id].precio + ' monedas'))];
    for (const M of J.MUNDOS) {
      const rel = (A.reliquias && A.reliquias[M.id]) || A.especiales;
      cont.push(el('h2', { class: 'tienda-titulo ayudas-mundo', 'data-mundo': M.id, text: M.nombre }),
        J.MECANICAS[M.id] ? el('p', { class: 'nota mecanica', 'data-mecanica': M.id, text: J.MECANICAS[M.id] }) : null,
        el('h3', { class: 'tienda-mundo', text: 'Habilidades' }),
        ...M.habilidades.map(id => fila(icoHab(id), J.HABILIDADES[id].nombre, J.AYUDA[id], textoDesbloqueo(id) + ' (2 de regalo) · luego ' + J.HABILIDADES[id].precio + ' monedas en la tienda')),
        el('h3', { class: 'tienda-mundo', text: 'Reliquias' }),
        ...['cohete_h', 'bomba', 'disco'].map(e => fila(el('span', { class: 'pot-ico' }, el('img', { src: rel[e] || A.especiales[e], alt: '' })), M.reliquias[e], TEXTO_RELIQUIA[e] + '.', 'Sale al explotar un ' + COMO_RELIQUIA[e] + ' (tocando o deslizando). Se activa al tocarla o deslizarla; dos reliquias juntas se combinan.')));
    }
    cont.push(el('h2', { class: 'tienda-titulo', id: 'ayudas-arbol', text: 'Huesos y Habilidades de Peaky' }),
      el('p', { class: 'nota centro', text: 'Cada nivel da de 1 a 3 huesos (los del modo normal y los del difícil cuentan por separado). Con los huesos aprendes casillas del árbol: son mejoras pasivas y para siempre. Cada rama se compra en orden (15, 30, 60 y 105 huesos; 630 todo el árbol). Reiniciar el árbol cuesta ' + J.REINICIO_ARBOL + ' monedas y te devuelve todos los huesos.' }),
      ...J.ARBOL.flatMap(r => r.casillas.map(c => fila(icoArbol(c.id), r.nombre + ' · ' + c.nombre, c.texto, c.precio + ' huesos'))),
      el('h2', { class: 'tienda-titulo', id: 'ayudas-mejoras', text: 'Mejoras de Peaky' }),
      el('p', { class: 'nota centro', text: 'Debajo del árbol. Cada mejora se sube del nivel 1 al 5 con huesos (' + J.PRECIOS_MEJORA.join(', ') + '). El reinicio del árbol también las devuelve.' }),
      ...J.MEJORAS.map(mj => fila(icoMejora(mj.id), mj.nombre, mj.texto, mj.niveles.map((t, i) => 'Nivel ' + (i + 1) + ': ' + t).join(' · '))));
    m.append(cabecera('¿Qué hace cada ayuda?', () => ir('inicio')), el('div', { class: 'tienda-scroll', id: 'ayudas-lista' }, ...cont));
  }
  // ---------- Habilidades de Peaky (0.2.5): árbol pagado con huesos ----------
  function icoHueso(vacio) { return A.arbol && A.arbol.hueso ? el('img', { class: 'ico-hueso', src: vacio ? A.arbol.hueso_vacio : A.arbol.hueso, alt: 'huesos' }) : el('span', { class: 'ico-hueso', text: '🦴' }); }
  function icoArbol(id) { return el('span', { class: 'pot-ico arbol-ico' }, A.arbol && A.arbol.iconos && A.arbol.iconos[id] ? el('img', { src: A.arbol.iconos[id], alt: '' }) : '🐾'); }
  // Centros de las casillas sobre fondo_arbol_v2 (en % de la imagen): verde arriba izquierda, roja arriba derecha, rosa abajo. Orden de la punta hacia la base;
  // la 4.ª de la verde y la roja va en la base de su rama, junto a la plataforma.
  // 0.2.9 · Mejoras de Peaky: debajo del árbol, se suben del nivel 1 al 5 con huesos
  function icoMejora(id) { return el('span', { class: 'pot-ico mejora-ico' }, A.mejoras && A.mejoras[id] ? el('img', { src: A.mejoras[id], alt: '' }) : el('span', { class: 'mejora-prov', text: id === 'ladrido_sonico' ? '📢' : '🐕' })); }
  function zonaMejoras() {
    return el('section', { class: 'mejoras panel', id: 'mejoras' }, el('h2', { class: 'mejoras-titulo', text: 'Mejoras de Peaky' }),
      el('p', { class: 'nota centro', text: 'Súbelas del nivel 1 al 5 con huesos. Cuentan en el reinicio del árbol.' }),
      ...J.MEJORAS.map(mj => { const lv = J.nivelMejoraPerfil(perfil, mj.id), st = J.estadoMejora(perfil, mj.id), pr = J.precioMejora(perfil, mj.id);
        return el('div', { class: 'mejora', id: 'mejora-' + mj.id, 'data-nivel': lv }, icoMejora(mj.id),
          el('div', { class: 'mejora-texto' }, el('b', { text: mj.nombre + (lv ? ' · nivel ' + lv : '') }),
            el('span', { class: 'mejora-puntos' }, [1, 2, 3, 4, 5].map(i => el('i', { class: i <= lv ? 'on' : '' }))),
            el('small', { text: lv ? 'Ahora: ' + mj.niveles[lv - 1] + '.' : mj.texto }),
            lv < 5 ? el('small', { class: 'mejora-sig', text: 'Nivel ' + (lv + 1) + ': ' + mj.niveles[lv] + '.' }) : el('small', { class: 'mejora-sig', text: 'Nivel máximo.' })),
          lv < 5 ? el('button', { class: 'btn btn-precio mejora-btn' + (st === 'disponible' ? '' : ' apagado'), id: 'btn-subir-' + mj.id, onclick: () => {
            if (J.subirMejora(perfil, mj.id)) { S.efecto('ok'); guardar(); ir('arbol'); toast('¡' + mj.nombre + ' sube al nivel ' + (lv + 1) + '!'); const z = $('#mejoras'); if (z) z.scrollIntoView(); }
            else { S.efecto('error'); toast('Te faltan ' + (pr - J.huesosSaldo(perfil)) + ' huesos'); } } }, String(pr) + ' ', icoHueso()) : el('span', { class: 'mejora-max', text: '✓' })); }));
  }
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
      zonaMejoras(),
      boton('Reiniciar árbol (' + J.REINICIO_ARBOL + ' monedas)', 'btn-reiniciar-arbol', () => abrirCapa(el('div', {}, el('h2', { text: '¿Reiniciar el árbol?' }), el('p', { text: 'Cuesta ' + J.REINICIO_ARBOL + ' monedas y te devuelve todos los huesos (también los de las Mejoras de Peaky) para repartirlos otra vez.' }),
        el('div', { class: 'botones' }, boton('Cancelar', 'btn-cancelar-reinicio', cerrarCapa), boton('Reiniciar', 'btn-confirmar-reinicio', () => { if (J.reiniciarArbol(perfil)) { S.efecto('ok'); guardar(); ir('arbol'); toast('Árbol reiniciado: huesos devueltos'); } else { S.efecto('error'); cerrarCapa(); toast(perfil.monedas < J.REINICIO_ARBOL ? 'Te faltan monedas' : 'No tienes nada aprendido'); } }, 'principal')))), 'secundario')));
  }
  // ---------- Peaky Stickers (0.2.3): un hueco por mundo del mapamundi ----------
  function stickers(m) {
    const ganados = perfil.stickers || [];
    m.append(cabecera('Peaky Stickers', () => ir('inicio')), el('div', { class: 'tienda-scroll' },
      el('p', { class: 'nota centro', id: 'stickers-cuenta', text: ganados.length + ' de ' + J.STICKERS.length + ' stickers' }),
      el('div', { class: 'stickers', id: 'stickers' }, J.STICKERS.map(S => { const si = ganados.includes(S.id);
        return el('div', { class: 'sticker panel' + (si ? ' ganado' : ' bloqueado'), id: 'sticker-' + S.id },
          el('div', { class: 'sticker-img' }, el('img', { class: S.mundo && A.provisionales && A.provisionales.peaky[S.mundo] ? 'provisional' : null, src: S.mundo ? peakyDe(S.mundo) : peakyDe(1), alt: si ? S.nombre : 'Sticker bloqueado' }), si ? null : el('span', { class: 'candado' })),
          el('b', { text: si ? S.nombre : '???' }), el('small', { text: si ? (J.EPOCAS.find(e => e.id === S.id) || {}).nombre : S.como }));
      }))));
  }
  // ---------- 0.2.7 · Guardar y cargar partida en archivo .json (kk-partida-archivo) ----------
  const PA = g.KKPartidaArchivo ? g.KKPartidaArchivo.crear({ app: 'peakyblast', nombreApp: 'Peaky Blast', formato: 3, prefijo: 'peaky-blast-partida',
    validar: d => J.validarPerfil(d) ? null : 'no es una partida de Peaky Blast', version: () => (g.KK_VERSION || {}).versionName || '' }) : null;
  async function guardarArchivo() {
    if (!PA) return toast('No disponible');
    try { const r = await PA.exportar(JSON.parse(JSON.stringify(perfil)));
      toast(r.estado === 'CANCELADO' ? 'Guardado cancelado' : r.estado === 'COMPARTIDO' ? 'Partida compartida: ' + r.nombre : 'Partida guardada en ' + (r.carpeta || 'Descargas') + ': ' + r.nombre, 3200);
    } catch (e) { S.efecto('error'); toast('No se ha podido guardar la partida'); }
  }
  async function cargarArchivo() {
    if (!PA) return toast('No disponible');
    let f = null; try { f = await PA.elegir(); } catch (_) { S.efecto('error'); return toast('No se ha podido abrir el archivo'); }
    if (!f) return;
    const r = await PA.leer(f);
    if (!r.ok || !J.validarPerfil(r.datos)) { S.efecto('error'); return toast('Ese archivo no es una partida válida de Peaky Blast', 3000); }
    const d = r.datos, huesos = J.huesosTotales(d), niveles = Object.keys(d.niveles || {}).length;
    abrirCapa(el('div', { id: 'confirmar-carga' }, el('h2', { text: '¿Cargar esta partida?' }),
      el('p', { text: 'El archivo tiene ' + (d.monedas || 0) + ' monedas, ' + huesos + ' huesos y ' + niveles + ' niveles jugados' + (r.info && r.info.fecha ? ' (guardado el ' + new Date(r.info.fecha).toLocaleDateString('es-ES') + ')' : '') + '.' }),
      el('p', { class: 'nota', text: 'Sustituirá la partida de este dispositivo: ' + perfil.monedas + ' monedas, ' + J.huesosTotales(perfil) + ' huesos y ' + Object.keys(perfil.niveles).length + ' niveles jugados.' }),
      el('div', { class: 'botones' }, boton('Cancelar', 'btn-cancelar-carga', cerrarCapa), boton('Cargar', 'btn-confirmar-carga', async () => {
        perfil = J.migrar(d); await guardar(); S.configurar(perfil.ajustes); cerrarCapa(); ir('inicio'); toast('Partida cargada'); }, 'principal'))));
  }
  // ---------- ajustes ----------
  function filaAjuste(id, texto, clave) { return el('label', { class: 'ajuste panel' }, el('span', { text: texto }),
      el('input', { type: 'checkbox', id, checked: perfil.ajustes[clave], onchange: e => { perfil.ajustes[clave] = e.target.checked; S.configurar(perfil.ajustes); guardar(); } })); }
  function ajustes(m) {
    const fila = filaAjuste;
    m.append(cabecera('Ajustes', () => ir('inicio')), el('div', { class: 'ajustes-lista' }, fila('aj-sonido', 'Efectos de sonido', 'sonido'), fila('aj-musica', 'Música', 'musica'),
      el('div', { class: 'ajustes-archivo panel', id: 'ajustes-archivo' }, el('b', { text: 'Pasar la partida a otro dispositivo' }), el('p', { class: 'nota', text: 'Guarda tu partida en un archivo y cárgala en la app, en la web o en otro móvil.' }),
        el('div', { class: 'botones' }, boton('Guardar partida', 'btn-guardar-partida', guardarArchivo, 'secundario'), boton('Cargar partida', 'btn-cargar-partida', cargarArchivo, 'secundario'))),
      el('p', { class: 'nota', text: 'Vidas ilimitadas, sin anuncios y sin pagos. Tu partida se guarda sola en este dispositivo.' }),
      boton('Acerca de', 'btn-acerca', () => ir('acerca'), 'secundario'),
      boton('Borrar progreso', 'btn-borrar', () => abrirCapa(el('div', {}, el('h2', { text: '¿Borrar todo el progreso?' }), el('p', { text: 'Se pierden huesos, monedas y habilidades.' }),
        el('div', { class: 'botones' }, boton('Cancelar', 'btn-cancelar', cerrarCapa), boton('Borrar', 'btn-confirmar-borrar', () => { perfil = J.perfilNuevo(); guardar(); ir('inicio'); toast('Progreso borrado'); }, 'peligro')))), 'secundario'),
      // 0.3.0 · norma de Jose (17/12/2026): la versión se ve en Ajustes junto a la firma del estudio. Sale de KK_VERSION (version.js, generado desde build.gradle)
      el('p', { class: 'estudio firma-version', id: 'ajustes-firma', text: firmaVersion(), onclick: tocarVersion })));
  }
  async function tocarVersion() {
    if (!MP || !MP.toque()) return;
    if (MP.activo()) { const real = await MP.desactivar(perfil); perfil = J.migrar(real); toast('Modo prueba desactivado: vuelve tu partida', 2200); }
    else { perfil = J.migrar(await MP.activar(perfil, () => J.perfilPrueba())); toast('Modo prueba activado: todo desbloqueado en una partida aparte', 2400); }
    await guardar(); S.configurar(perfil.ajustes); MP.montarEtiqueta(); ir('ajustes');
  }
  function firmaVersion() { const v = (g.KK_VERSION || {}).versionName; return 'KK Digital Studio' + (v ? ' · v' + v : ''); }
  // ---------- acerca de ----------
  let ACT = null;
  function acerca(m) {
    const v = g.KK_VERSION || {}, estado = el('p', { id: 'estado-actualizacion', class: 'nota' });
    m.append(cabecera('Acerca de', () => ir('ajustes')), el('div', { class: 'texto-largo panel acerca' },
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
    ir(pantalla === 'acerca' ? 'ajustes' : pantalla === 'mapa' ? 'mundos' : pantalla === 'mundos' || pantalla === 'ayudas' || pantalla === 'stickers' || pantalla === 'arbol' || pantalla === 'casa' || pantalla === 'infinito' ? 'inicio' : pantalla === 'tienda' || pantalla === 'ajustes' || pantalla === 'cazadora' ? 'inicio' : 'mapa'); return true;
  };
  g.PBPausaSistema = si => S.fondo(si);
  if (g.KKAudioFondo) g.KKAudioFondo.vigilar({ alPausar: () => S.fondo(true), alVolver: () => S.fondo(false) });

  // ---------- arranque ----------
  (async () => {
    try { perfil = J.migrar(await DB.getMeta('perfil')); } catch (_) { perfil = J.perfilNuevo(); }
    if (MP && await MP.iniciar()) MP.montarEtiqueta();
    S.configurar(perfil.ajustes);
    ACT = g.KKActualizador.crear({ db: DB, app: 'Peaky Blast', urlDefecto: Q.get('vj') || URL_VERSION, version: () => g.KK_VERSION });
    ir('inicio');
    if ((!PRUEBAS || Q.has('conAviso')) && !g.KK_PWA) ACT.montarAviso($('#aviso-actualizacion')).catch(() => { });
  })();
  // API para las pruebas automáticas (solo con ?pruebas=1)
  if (PRUEBAS) g.PB = { partida: () => P, perfil: () => perfil, ir, tocarCelda, guardar,
    mejorJugada() { let mejor = null, val = -1; for (let y = 0; y < P.T.h; y++) for (let x = 0; x < P.T.w; x++) { const c = TB.celda(P.T, x, y); if (!c || c.t === 'piedra') continue; const v = c.t === 'esp' ? 99 : TB.grupo(P.T, x, y).length; if (v >= TB.MIN_GRUPO && v > val) { val = v; mejor = [x, y]; } } return mejor; },
    modoPrueba: () => !!(MP && MP.activo()), real: () => DB.getMeta('kk-perfil-real'), ponerMonedas(n) { perfil.monedas = n; return guardar(); }, preNivel, J, sesionRapida: () => RS, pintar: () => { pintarTablero(); pintarHud(); }, finSiAcabada: () => { if (P && P.estado !== 'jugando') finPartida(); }, empezarRapida, pantallaFinal, barraPot: () => barraPot, completar(m, hasta, est = 3) { for (let n = 1; n <= hasta; n++) { const k = J.claveNivel(m, n); perfil.niveles[k] = perfil.niveles[k] || { estrellas: est }; } J.revisarDesbloqueos(perfil); return guardar(); } };
})(window);
