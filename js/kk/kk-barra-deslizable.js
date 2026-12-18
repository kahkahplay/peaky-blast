/* kk-comun · kk-barra-deslizable.js · barra horizontal que se desliza con el dedo cuando no caben todos sus botones.
   Pone en la caja las clases kk-desliza (hay más de lo que cabe), kk-hay-izq y kk-hay-der (queda contenido a ese lado) para pintar un
   difuminado y una flecha en el borde; el desplazamiento es el nativo (con el dedo no se pierden los toques: si arrastras, el navegador no
   manda el clic). Con ratón (PC/PWA) también se arrastra, y un arrastre de más de 6 px anula el clic de después.
   Origen: Peaky Blast 0.3.0 (barra de habilidades del nivel). Uso:
     const b = KKBarraDeslizable.montar(lista, { caja: lista.parentElement });  b.mostrar(boton) (o b.mostrar(boton, true) con animación); b.actualizar(); b.parar();
   CSS: KKBarraDeslizable.estilos() mete una vez un <style> con lo mínimo (difuminado y flechas por ::before/::after de .kk-barra-caja). */
(function (g) {
  'use strict';
  const CSS = '.kk-barra-caja{position:relative}.kk-barra{display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;touch-action:pan-x;scroll-behavior:smooth}' +
    '.kk-barra::-webkit-scrollbar{display:none}.kk-barra>*{flex:none}' +
    '.kk-barra-caja::before,.kk-barra-caja::after{content:"";position:absolute;top:0;bottom:0;width:30px;pointer-events:none;opacity:0;transition:opacity .2s;z-index:2;background-repeat:no-repeat;background-position:center}' +
    '.kk-barra-caja::before{left:0;background-image:linear-gradient(90deg,var(--kk-barra-fondo,rgba(10,14,22,.95)),transparent)}' +
    '.kk-barra-caja::after{right:0;background-image:linear-gradient(270deg,var(--kk-barra-fondo,rgba(10,14,22,.95)),transparent)}' +
    '.kk-barra-caja.kk-hay-izq::before,.kk-barra-caja.kk-hay-der::after{opacity:1}' +
    '.kk-barra-flecha{position:absolute;top:50%;transform:translateY(-50%);z-index:3;pointer-events:none;opacity:0;transition:opacity .2s;font:700 20px/1 sans-serif;color:var(--kk-barra-flecha,#ffe08a);text-shadow:0 0 4px #000}' +
    '.kk-barra-flecha.izq{left:2px}.kk-barra-flecha.der{right:2px}.kk-hay-izq>.kk-barra-flecha.izq,.kk-hay-der>.kk-barra-flecha.der{opacity:1}';
  function estilos() { if (typeof document === 'undefined' || document.getElementById('kk-barra-deslizable-css')) return; const s = document.createElement('style'); s.id = 'kk-barra-deslizable-css'; s.textContent = CSS; document.head.append(s); }
  function montar(barra, opc = {}) {
    estilos();
    const caja = opc.caja || barra.parentElement, umbral = opc.umbral == null ? 4 : opc.umbral;
    barra.classList.add('kk-barra'); caja.classList.add('kk-barra-caja');
    if (opc.flechas !== false && !caja.querySelector(':scope > .kk-barra-flecha')) {
      for (const [lado, txt] of [['izq', '‹'], ['der', '›']]) { const f = document.createElement('span'); f.className = 'kk-barra-flecha ' + lado; f.setAttribute('aria-hidden', 'true'); f.textContent = txt; caja.append(f); }
    }
    const actualizar = () => {
      const max = barra.scrollWidth - barra.clientWidth, x = barra.scrollLeft;
      caja.classList.toggle('kk-desliza', max > umbral); caja.classList.toggle('kk-hay-izq', x > umbral); caja.classList.toggle('kk-hay-der', x < max - umbral);
    };
    // Arrastre con ratón (en táctil manda el desplazamiento nativo)
    let arr = null, anular = false;
    const abajo = e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; arr = { x: e.clientX, s: barra.scrollLeft, movido: false }; };
    const mover = e => { if (!arr) return; const dx = e.clientX - arr.x; if (Math.abs(dx) > 6) arr.movido = true; if (arr.movido) { barra.style.scrollBehavior = 'auto'; barra.scrollLeft = arr.s - dx; } };
    const arriba = () => { if (arr && arr.movido) { anular = true; setTimeout(() => { anular = false; }, 0); } arr = null; barra.style.scrollBehavior = ''; };
    const clic = e => { if (anular) { e.stopPropagation(); e.preventDefault(); anular = false; } };
    barra.addEventListener('scroll', actualizar, { passive: true }); barra.addEventListener('pointerdown', abajo);
    g.addEventListener('pointermove', mover); g.addEventListener('pointerup', arriba); barra.addEventListener('click', clic, true);
    const ro = g.ResizeObserver ? new ResizeObserver(actualizar) : null; if (ro) { ro.observe(barra); for (const h of barra.children) ro.observe(h); }
    g.addEventListener('resize', actualizar);
    actualizar(); if (g.requestAnimationFrame) g.requestAnimationFrame(actualizar);
    return {
      actualizar,
      mostrar(el, suave) { if (!el) return; const b = barra.getBoundingClientRect(), r = el.getBoundingClientRect(), d = r.left < b.left ? r.left - b.left - 8 : r.right > b.right ? r.right - b.right + 8 : 0; if (!d) return; barra.style.scrollBehavior = suave ? 'smooth' : 'auto'; barra.scrollLeft += d; barra.style.scrollBehavior = ''; actualizar(); },   // salto directo (o suave si se pide)
      parar() { barra.removeEventListener('scroll', actualizar); barra.removeEventListener('pointerdown', abajo); g.removeEventListener('pointermove', mover); g.removeEventListener('pointerup', arriba); barra.removeEventListener('click', clic, true); g.removeEventListener('resize', actualizar); if (ro) ro.disconnect(); }
    };
  }
  g.KKBarraDeslizable = { montar, estilos, CSS };
})(typeof window !== 'undefined' ? window : globalThis);
