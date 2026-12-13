/* Peaky Blast 0.2 · sonido: efectos y música creados por código (CC0, ver audio/LICENCIAS.md); música de mapa y de jefe. Respeta los ajustes y se pausa en segundo plano. */
(function (g) {
  'use strict';
  const ext = (() => { try { return new Audio().canPlayType('audio/ogg; codecs=vorbis') ? 'ogg' : 'm4a'; } catch (_) { return 'm4a'; } })();
  const EF = { clic: 'sfx_clic', romper_1: 'sfx_romper_1', romper_2: 'sfx_romper_2', romper_3: 'sfx_romper_3', especial: 'sfx_especial', cohete: 'sfx_cohete', bomba: 'sfx_bomba', disco: 'sfx_disco',
    jefe_ataque: 'sfx_jefe_ataque', jefe_golpe: 'sfx_jefe_golpe', ok: 'sfx_clic', victoria: 'sfx_victoria', derrota: 'sfx_derrota', error: 'sfx_error', deslizar: 'sfx_deslizar' };
  const PISTAS = { mapa: 'musica_mapa', jefe: 'musica_jefe' }; let pista = 'mapa';
  let ajustes = { sonido: true, musica: true }, musica = null, enFondo = false;
  const cache = {};
  function efecto(n) {
    if (!ajustes.sonido || enFondo || !EF[n]) return;
    try { const a = (cache[n] = cache[n] || new Audio('audio/' + EF[n] + '.' + ext)); const c = a.paused ? a : a.cloneNode(); c.volume = 0.7; c.currentTime = 0; c.play().catch(() => { }); } catch (_) { }
  }
  function actualizarMusica() {
    try {
      if (musica && musica.dataset.pista !== pista) { musica.pause(); musica = null; }
      if (!musica) { if (!ajustes.musica) return; musica = new Audio('audio/' + PISTAS[pista] + '.' + ext); musica.dataset.pista = pista; musica.loop = true; musica.volume = 0.4; }
      if (ajustes.musica && !enFondo) musica.play().catch(() => { }); else musica.pause();
    } catch (_) { }
  }
  g.PBSonido = {
    configurar(a) { ajustes = { ...ajustes, ...a }; if (musica || ajustes.musica) actualizarMusica(); },
    efecto, arrancar() { actualizarMusica(); },
    musica(p) { if (!PISTAS[p] || p === pista) return; pista = p; if (musica) actualizarMusica(); },
    fondo(si) { enFondo = si; if (musica) actualizarMusica(); }
  };
})(window);
