/* Peaky Blast · datos de mundos, generación de niveles, jefes, partida y progreso (sin DOM; navegador y Node).
   0.2.2: mundo 2 (Antiguo Egipto), modos normal/difícil, estrellas por movimientos sobrantes/ayudas/bonus, monedas nuevas,
   habilidades de mundo (lanza, hoguera, estampida, pintura), épocas del mapamundi y guardado formato 3.
   0.2.3: mundo 3 (Grecia y Roma: rayo, catapulta, mármol, Minotauro e Hidra), inicio de mundo menos fácil, monedas con numeración global y Peaky Stickers.
   0.2.5: mundo 4 (Vikingos: hielo, Ola de Njord, Escudo vikingo, Draugr y Kraken), arena en Egipto, cadenas en Grecia, color débil del jefe siempre
   presente, stickers al abrirse cada mundo y árbol de habilidades de Peaky pagado con huesos (las antiguas estrellas).
   0.3.0: mundos 8-10 (Salvaje Oeste: lazo; Revolución industrial: engranaje oxidado; Futuro: campo de fuerza), final del juego y Partida rápida. */
(function (g) {
  'use strict';
  const TB = (typeof module !== 'undefined' && module.exports) ? require('./tablero.js') : g.PBTablero;
  const AZ = () => (typeof module !== 'undefined' && module.exports) ? require('../kk/kk-azar.js') : g.KKAzar;
  const TANDAS = () => (typeof module !== 'undefined' && module.exports) ? require('../kk/kk-tandas.js') : g.KKTandas;
  const COLORES = { rojo: 'Rojo', azul: 'Azul', verde: 'Verde', amarillo: 'Amarillo', morado: 'Morado', naranja: 'Naranja' };
  const ORDEN_COLORES = ['rojo', 'azul', 'verde', 'amarillo', 'morado', 'naranja'];
  // Jefes: color débil (recibe ×2), PV, cada cuántos turnos ataca y cuántos obstáculos pone; fase 2 al 50 %
  const JEFES = {
    tigre: { id: 'tigre', nombre: 'Tigre Dientes de Sable', mini: true, pv: 5350, debil: 'azul', ataqueCada: 4, piedras: 3, fase2: { ataqueCada: 3, piedras: 4 } },
    mamut: { id: 'mamut', nombre: 'Mamut Furioso', mini: false, pv: 3950, debil: 'rojo', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 6 } },
    momia: { id: 'momia', nombre: 'La Momia', mini: true, pv: 4800, debil: 'naranja', ataqueCada: 4, piedras: 3, fase2: { ataqueCada: 3, piedras: 5 } },
    esfinge: { id: 'esfinge', nombre: 'La Esfinge', mini: false, pv: 3900, debil: 'morado', ataqueCada: 4, piedras: 5, fase2: { ataqueCada: 3, piedras: 6 } },
    minotauro: { id: 'minotauro', nombre: 'El Minotauro', mini: true, pv: 4950, debil: 'verde', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 5 } },
    hidra: { id: 'hidra', nombre: 'La Hidra', mini: false, pv: 4000, debil: 'amarillo', ataqueCada: 4, piedras: 5, fase2: { ataqueCada: 3, piedras: 7 } },
    draugr: { id: 'draugr', nombre: 'El Draugr', mini: true, pv: 4250, debil: 'rojo', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 5 } },
    kraken: { id: 'kraken', nombre: 'El Kraken', mini: false, pv: 3400, debil: 'naranja', ataqueCada: 4, piedras: 5, fase2: { ataqueCada: 3, piedras: 7 } },
    // 0.2.9: cada jefe nuevo tiene su propio ataque (ver ataqueJefe)
    caballero: { id: 'caballero', nombre: 'El Caballero negro', mini: true, pv: 4550, debil: 'azul', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 5 }, ataque: 'embestida' },
    dragon: { id: 'dragon', nombre: 'El Dragón', mini: false, pv: 3350, debil: 'naranja', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 5 }, ataque: 'fuego' },
    ninja: { id: 'ninja', nombre: 'El Ninja sombra', mini: true, pv: 4100, debil: 'morado', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 5 }, ataque: 'sello' },
    oni: { id: 'oni', nombre: 'El Oni', mini: false, pv: 3750, debil: 'rojo', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 6 }, ataque: 'terremoto' },
    calavera: { id: 'calavera', nombre: 'El Capitán Calavera', mini: true, pv: 4850, debil: 'amarillo', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 5 }, ataque: 'cofres' },
    barco: { id: 'barco', nombre: 'El Barco fantasma', mini: false, pv: 4000, debil: 'verde', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 6 }, ataque: 'andanada' },
    // 0.3.0: mundos 8, 9 y 10 (la Nave nodriza es el JEFE FINAL del juego)
    bandido: { id: 'bandido', nombre: 'El Bandido enmascarado', mini: true, pv: 4950, debil: 'rojo', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 5 }, ataque: 'lazo' },
    tren: { id: 'tren', nombre: 'El Tren desbocado', mini: false, pv: 4100, debil: 'morado', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 6 }, ataque: 'tren' },
    automata: { id: 'automata', nombre: 'El Autómata de latón', mini: true, pv: 5400, debil: 'azul', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 5 }, ataque: 'engranaje' },
    maquina: { id: 'maquina', nombre: 'La Gran máquina de vapor', mini: false, pv: 4200, debil: 'naranja', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 6 }, ataque: 'vapor' },
    centinela: { id: 'centinela', nombre: 'El Robot centinela', mini: true, pv: 5450, debil: 'verde', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 5 }, ataque: 'campo' },
    nave: { id: 'nave', nombre: 'La Nave nodriza', mini: false, final: true, pv: 4400, debil: 'amarillo', ataqueCada: 4, piedras: 4, fase2: { ataqueCada: 3, piedras: 5 }, ataque: 'nodriza' }
  };
  // Texto del ataque de cada jefe (para el aviso de la interfaz)
  const ATAQUES = { piedra: 'convierte cubos en piedra', hielo: 'congela cubos', embestida: 'embiste y levanta una fila de barricadas', fuego: 'escupe fuego: brasas de 2 golpes',
    sello: 'sella cubos con su color', terremoto: 'da un pisotón: sella cubos y mueve una fila', cofres: 'tira cofres al tablero', andanada: 'dispara una andanada: cofres en una columna y una ola mueve una fila',
    lazo: 'echa el lazo y ata cubos', tren: 'arrolla una fila: la mueve y ata sus cubos', engranaje: 'clava engranajes oxidados en los cubos', vapor: 'suelta vapor: oxida cubos en una columna',
    campo: 'encierra cubos en campos de fuerza', nodriza: 'dispara su rayo tractor: encierra una fila en campos de fuerza y la mueve' };
  /* Mundos: obstáculo (piedra/arenisca: misma lógica, 1 o 2 golpes), nombres de las reliquias (la lógica no cambia),
     habilidades propias y ajuste de dificultad sobre DIF (Egipto algo más difícil). */
  const MUNDOS = [
    { id: 1, nombre: 'Prehistoria', niveles: 50, jefes: { 25: 'tigre', 50: 'mamut' }, tiras: ['tira_selva', 'tira_poblado', 'tira_volcan'],
      obstaculo: { id: 'piedra', nombre: 'piedra', plural: 'piedras' },
      reliquias: { cohete_h: 'Hueso volador', cohete_v: 'Hueso volador', bomba: 'Roca volcánica', disco: 'Piedra del sol' },
      habilidades: ['lanza', 'hoguera'], premios: [150, 300], ajuste: { mov: 0, obj: 1, piedras: 0, colores5: 0, colores6: 0, dobles: 0, dMin: 0, movInicio: 3 } },
    { id: 2, nombre: 'Antiguo Egipto', niveles: 50, jefes: { 25: 'momia', 50: 'esfinge' }, tiras: ['tira_nilo', 'tira_piramides', 'tira_templo'],
      obstaculo: { id: 'arenisca', nombre: 'arenisca', plural: 'bloques de arenisca' },
      reliquias: { cohete_h: 'Escarabajo', cohete_v: 'Escarabajo', bomba: 'Vasija de fuego', disco: 'Ojo de Horus' },
      habilidades: ['estampida', 'pintura'], premios: [150, 300], arena: { desde: 8, cada: 3, mov: 2 }, ajuste: { mov: -1, obj: 1, piedras: 1, colores5: -1, colores6: 0, dobles: 0, dMin: 0.2, movInicio: -1 } },
    { id: 3, nombre: 'Grecia y Roma', niveles: 50, jefes: { 25: 'minotauro', 50: 'hidra' }, tiras: ['tira_olivar_costa', 'tira_ciudad_templo', 'tira_coliseo'],
      obstaculo: { id: 'marmol', nombre: 'mármol', plural: 'bloques de mármol' },
      reliquias: { cohete_h: 'Jabalina', cohete_v: 'Jabalina', bomba: 'Ánfora de fuego', disco: 'Corona de laurel' },
      habilidades: ['rayo', 'catapulta'], premios: [200, 400], cadenas: { desde: 12, mov: 2 }, ajuste: { mov: -1, obj: 1.03, piedras: 1, colores5: -1, colores6: -2, dobles: 0, dMin: 0.25, movInicio: -1 } },
    { id: 4, nombre: 'Vikingos', niveles: 50, jefes: { 25: 'draugr', 50: 'kraken' }, tiras: ['tira_fiordo', 'tira_bosque_nevado', 'tira_aldea_vikinga'],
      obstaculo: { id: 'hielo', nombre: 'hielo', plural: 'cubos helados' },
      reliquias: { cohete_h: 'Hacha arrojadiza', cohete_v: 'Hacha arrojadiza', bomba: 'Cuerno de guerra', disco: 'Runa de Odín' },
      habilidades: ['ola', 'escudo'], premios: [250, 500], ajuste: { mov: 0, obj: 0.97, piedras: -4, colores5: -1, colores6: -3, dobles: 0, dMin: 0.3, movInicio: -1 } },
    /* 0.2.9 · mundos 5, 6 y 7. Su mecánica crece a lo largo del mundo (más murallas, más sellos, marea más seguida) y van variando los objetivos
       (crear reliquias y combinar reliquias, además de colores y obstáculos). */
    { id: 5, nombre: 'Edad Media', niveles: 50, jefes: { 25: 'caballero', 50: 'dragon' }, tiras: ['tira_castillo', 'tira_aldea_medieval', 'tira_bosque_torreon'],
      obstaculo: { id: 'barricada', nombre: 'barricada', plural: 'barricadas' },
      reliquias: { cohete_h: 'Ballesta', cohete_v: 'Ballesta', bomba: 'Caldero de aceite hirviendo', disco: 'Cáliz dorado' },
      habilidades: ['ariete', 'flechas'], premios: [250, 500], murallas: { desde: 3, min: 1, max: 5, mov: 1 }, objetivosExtra: { desde: 8 },
      ajuste: { mov: 0, obj: 0.94, piedras: -6, colores5: -1, colores6: -3, dobles: 5, dMin: 0.32, movInicio: -1 } },
    { id: 6, nombre: 'Japón feudal', niveles: 50, jefes: { 25: 'ninja', 50: 'oni' }, tiras: ['tira_templo_cerezos', 'tira_puente_rojo', 'tira_monte_fuji'],
      obstaculo: { id: 'sello', nombre: 'sello', plural: 'cubos sellados' },
      reliquias: { cohete_h: 'Katana', cohete_v: 'Katana', bomba: 'Farolillo explosivo', disco: 'Espejo sagrado' },
      habilidades: ['samurai', 'kamikaze'], premios: [300, 600], objetivosExtra: { desde: 6 },
      ajuste: { mov: 0, obj: 0.95, piedras: -5, colores5: -1, colores6: -3, dobles: 0, dMin: 0.34, movInicio: -1 } },
    { id: 7, nombre: 'Piratas', niveles: 50, jefes: { 25: 'calavera', 50: 'barco' }, tiras: ['tira_isla_tesoro', 'tira_puerto_pirata', 'tira_cubierta_galeon'],
      obstaculo: { id: 'cofre', nombre: 'cofre', plural: 'cofres' },
      reliquias: { cohete_h: 'Sable', cohete_v: 'Sable', bomba: 'Barril de pólvora', disco: 'Brújula del tesoro' },
      habilidades: ['canonazo', 'ancla'], premios: [300, 600], marea: { desde: 4, cada: [5, 4, 3], mov: 1 }, objetivosExtra: { desde: 6 },
      ajuste: { mov: -1, obj: 1.1, piedras: -3, colores5: -1, colores6: -3, dobles: 0, dMin: 0.36, movInicio: 0 } },
    /* 0.3.0 · mundos 8, 9 y 10. Su obstáculo ES la mecánica (cubos con una capa de 2 golpes, como el hielo), cada uno con su regla propia:
       el lazo aguanta las reliquias, el engranaje clava el cubo (no cae) y el campo de fuerza se recarga. */
    { id: 8, nombre: 'Salvaje Oeste', niveles: 50, jefes: { 25: 'bandido', 50: 'tren' }, tiras: ['tira_desierto_cactus', 'tira_pueblo_oeste', 'tira_canon_atardecer'],
      obstaculo: { id: 'lazo', nombre: 'lazo', plural: 'cubos atados' },
      reliquias: { cohete_h: 'Lazo', cohete_v: 'Lazo', bomba: 'Barril de dinamita', disco: 'Estrella de sheriff' },
      habilidades: ['bisontes', 'herradura'], premios: [350, 700], objetivosExtra: { desde: 6 },
      ajuste: { mov: 0, obj: 1.0, piedras: -6, colores5: -1, colores6: -3, dobles: 0, dMin: 0.37, movInicio: 0 } },
    { id: 9, nombre: 'Revolución industrial', niveles: 50, jefes: { 25: 'automata', 50: 'maquina' }, tiras: ['tira_fabrica_chimeneas', 'tira_estacion_tren', 'tira_taller_inventor'],
      obstaculo: { id: 'engranaje', nombre: 'engranaje', plural: 'cubos oxidados' },
      reliquias: { cohete_h: 'Llave inglesa', cohete_v: 'Llave inglesa', bomba: 'Caldera de vapor', disco: 'Bombilla' },
      habilidades: ['vapor', 'cinta'], premios: [400, 800], objetivosExtra: { desde: 6 },
      ajuste: { mov: 0, obj: 1.12, piedras: -6, colores5: -1, colores6: -3, dobles: 0, dMin: 0.38, movInicio: 0 } },
    { id: 10, nombre: 'Futuro', niveles: 50, jefes: { 25: 'centinela', 50: 'nave' }, tiras: ['tira_ciudad_neon', 'tira_estacion_espacial', 'tira_planeta_alienigena'],
      obstaculo: { id: 'campo', nombre: 'campo de fuerza', plural: 'campos de fuerza' },
      reliquias: { cohete_h: 'Láser', cohete_v: 'Láser', bomba: 'Bomba de plasma', disco: 'Núcleo de energía' },
      habilidades: ['laser', 'teletransporte'], premios: [450, 1000], objetivosExtra: { desde: 6 },
      ajuste: { mov: 0, obj: 1.06, piedras: -6, colores5: -1, colores6: -3, dobles: 0, dMin: 0.39, movInicio: 0 } }
  ];
  // Textos de la mecánica de cada mundo (pre-nivel y «¿Qué hace cada ayuda?»)
  const MECANICAS = { 2: 'Arena: si no la limpias, se extiende a una casilla vecina cada 3 movimientos.', 3: 'Cadenas: el cubo encadenado no se mueve; un grupo al lado o una reliquia rompe la cadena.',
    4: 'Hielo: el cubo helado no se mueve; un grupo al lado lo agrieta y el segundo golpe lo libera. Una reliquia lo libera de una vez.',
    5: 'Murallas: casillas de muralla que no caen y que ningún grupo, reliquia ni habilidad rompe. Solo el Ariete las agrieta (2 golpes la derriban). Debajo de una muralla los cubos nuevos aparecen en su sitio.',
    6: 'Cubos sellados: el sello solo se rompe con un grupo de SU color al lado o con una reliquia o habilidad. Al romperse, el cubo queda libre.',
    7: 'La marea: cada pocos movimientos una fila se desplaza un paso hacia un lado (la pieza del borde da la vuelta). Un turno antes se marca la fila y la dirección. El Ancla la para 3 turnos.',
    8: 'Lazo: el cubo atado no se mueve. Cada golpe (un grupo al lado, una reliquia o una habilidad) deshilacha un poco la cuerda: hacen falta 2 golpes, también con reliquias.',
    9: 'Engranaje oxidado: el cubo queda clavado y no cae (los de encima se paran en él). Un grupo al lado lo rompe en 2 golpes; una reliquia, de una vez.',
    10: 'Campo de fuerza: el cubo encerrado no se mueve. Un grupo al lado lo agrieta y el 2.º golpe lo rompe; una reliquia, de una vez. Si no lo vuelves a golpear en 3 movimientos, se recarga entero.' };
  // Peaky Stickers (0.2.3): un hueco por época del mapamundi; la cavernícola desde el principio y cada una al vencer al jefe final de su mundo
  const STICKERS = [];
  // Épocas del mapamundi (línea temporal). Solo las que tienen mundo están activas; el resto, «Próximamente»
  const EPOCAS = [
    { id: 'prehistoria', nombre: 'Prehistoria', mundo: 1 }, { id: 'egipto', nombre: 'Antiguo Egipto', mundo: 2 },
    { id: 'grecia-roma', nombre: 'Grecia y Roma', mundo: 3 }, { id: 'vikingos', nombre: 'Vikingos', mundo: 4 }, { id: 'edad-media', nombre: 'Edad Media', mundo: 5 },
    { id: 'japon', nombre: 'Japón feudal', mundo: 6 }, { id: 'piratas', nombre: 'Piratas del Caribe', mundo: 7 }, { id: 'oeste', nombre: 'Salvaje Oeste', mundo: 8 },
    { id: 'industrial', nombre: 'Revolución industrial', mundo: 9 }, { id: 'futuro', nombre: 'Futuro', mundo: 10 }
  ];
  // Daño al jefe
  const DANIO = { cubo: 10, especial: { cohete_h: 60, cohete_v: 60, bomba: 90, disco: 120 },
    combo: { 'cohete+cohete': 250, 'bomba+cohete': 350, 'bomba+bomba': 400, 'cohete+disco': 600, 'bomba+disco': 700, 'disco+disco': 1000 } };
  // Puntos: cubos ×10 (×grupo grande), obstáculo 20, reliquia 50, combinación su bono, final: 150 por movimiento sobrante
  const PUNTOS = { cubo: 10, piedra: 20, especial: 50, movSobrante: 150 };
  const multGrupo = n => n >= 9 ? 2 : n >= 6 ? 1.5 : n >= 4 ? 1.25 : 1;

  // Dificultad (modo DIFÍCIL = DIF tal cual; el normal da un 15 % más de movimientos, redondeando hacia arriba)
  const DIF = { colores5: 4, colores6: 34, movBase: 14, movBajada: -4, movPorColor: 2, piedrasDesde: 5, piedras2Desde: 41,
    pedido: [0.5, 0.3], pedidoTope: 0.6, factorObj: [2, 2, 1.4], piedras: [6, 10, 12], jefeMov: { tigre: 24, mamut: 30, momia: 24, esfinge: 30, minotauro: 24, hidra: 30, draugr: 24, kraken: 30, caballero: 24, dragon: 30, ninja: 24, oni: 30, calavera: 24, barco: 30, bandido: 27, tren: 36, automata: 24, maquina: 37, centinela: 31, nave: 46 }, movInicio: 3, dobleFactor: 0.25,
    marca3: 250 };   // 0.2.6: puntos de PARTIDA TOTAL por movimiento del difícil para la 3.ª estrella (≈ la mediana del jugador experto)
  const MODOS = { normal: { nombre: 'Normal', movimientos: 1.15, monedas: 1 }, dificil: { nombre: 'Difícil', movimientos: 1, monedas: 1.25 } };   // monedas ×1,25 como el oro del difícil de MvA
  const modoValido = m => m === 'normal' ? 'normal' : 'dificil';
  // Monedas (0.2.3): base 30 + 3 cada 5 niveles con la numeración GLOBAL (Egipto 1 = nivel 51); jefes con el premio de su mundo; +10 por estrella
  const nivelGlobal = (M, n) => MUNDOS.filter(x => x.id < M.id).reduce((a, x) => a + x.niveles, 0) + n;
  const monedasBase = (M, n) => M.jefes[n] ? M.premios[JEFES[M.jefes[n]].mini ? 0 : 1] : 30 + Math.floor(nivelGlobal(M, n) / 5) * 3;

  function generarNivel(mundoId, n, modo = 'dificil') {
    const M = MUNDOS.find(m => m.id === mundoId); if (!M || n < 1 || n > M.niveles) return null;
    modo = modoValido(modo);
    const aj = M.ajuste, az = AZ().crear('pb-' + mundoId + '-' + n), d0 = M.niveles > 1 ? (n - 1) / (M.niveles - 1) : 0;
    const d = (aj.dMin || 0) + (1 - (aj.dMin || 0)) * d0;   // 0.2.3: los mundos 2 y 3 empiezan más arriba en la curva (no vuelven a lo más fácil)
    const ncol = n < DIF.colores5 + aj.colores5 ? 4 : n < DIF.colores6 + aj.colores6 ? 5 : 6;
    const colores = ORDEN_COLORES.slice(0, ncol);
    const jefe = M.jefes[n] || null;
    if (jefe && !colores.includes(JEFES[jefe].debil)) colores[colores.length - 1] = JEFES[jefe].debil;   // 0.2.5: el color débil del jefe sale SIEMPRE
    const N = { mundo: mundoId, n, id: mundoId + '-' + n, modo, ancho: 8, alto: 9, colores, semilla: 'pb-' + mundoId + '-' + n, piedras: [], objetivos: [], jefe, obstaculo: M.obstaculo.id };
    if (jefe) { N.movimientos = DIF.jefeMov[jefe]; N.objetivos = [{ tipo: 'jefe', jefe }]; }
    else {
      N.movimientos = Math.round(DIF.movBase - d * DIF.movBajada + (ncol - 4) * DIF.movPorColor) - (n % 2 ? 1 : 0) + aj.mov;
      // Objetivos: recoger colores (1 → 2 → 3) y romper obstáculos
      const nObj = n <= 3 ? 1 : n <= 18 ? 2 : 3;
      const elegidos = az.barajar(colores.slice()).slice(0, nObj);
      const porMov = (8 / ncol) * (DIF.pedido[0] + Math.min(d, DIF.pedidoTope) * DIF.pedido[1]);
      const total = Math.round(N.movimientos * porMov * DIF.factorObj[nObj - 1] * aj.obj);
      for (const c of elegidos) N.objetivos.push({ tipo: 'color', color: c, cantidad: Math.max(10, Math.round(total / 5) * 5) });
      if (n <= 5) N.movimientos += aj.movInicio != null ? aj.movInicio : DIF.movInicio;   // los primeros niveles, con margen extra (no sube lo pedido)
      if (n >= DIF.piedrasDesde) {   // desde piedras2Desde, obstáculos de 2 golpes (entero → agrietado)
        const dobles = !CAPAS[M.obstaculo.id] && M.obstaculo.id !== 'hielo' && M.obstaculo.id !== 'sello' && n >= DIF.piedras2Desde + (aj.dobles || 0);   // el hielo ya es de 2 golpes siempre
        const np0 = Math.round(DIF.piedras[0] + d * (DIF.piedras[1] - DIF.piedras[0])) + (n % 5 === 0 ? 1 : 0) + aj.piedras, np = dobles ? Math.max(3, Math.round(np0 * DIF.dobleFactor)) : Math.min(DIF.piedras[2] + aj.piedras, np0);
        const usados = new Set();
        while (N.piedras.length < np) { const x = az.entero(0, 7), y = az.entero(4, 8), k = x + ',' + y; if (!usados.has(k)) { usados.add(k); N.piedras.push(dobles ? [x, y, 2] : [x, y]); } }
        N.objetivos.push({ tipo: 'piedra', cantidad: np });
        if (M.obstaculo.id === 'hielo') { N.hielos = N.piedras.map(([x, y]) => [x, y]); N.piedras = []; }   // Vikingos: cubos helados en vez de piedras
        if (M.obstaculo.id === 'sello') { N.sellos = N.piedras.map(([x, y]) => [x, y]); N.piedras = []; }   // 0.2.9 Japón: cubos sellados en vez de piedras
        if (CAPAS[M.obstaculo.id]) { N[CAPAS[M.obstaculo.id]] = N.piedras.map(([x, y]) => [x, y]); N.piedras = []; }   // 0.3.0: lazos, engranajes o campos
      }
      // 0.2.9: objetivos nuevos en los mundos 5-7 (sustituyen al último color): crear reliquias o combinar dos reliquias
      if (M.objetivosExtra && n >= M.objetivosExtra.desde && nObj >= 2) {
        const i = N.objetivos.map(o => o.tipo).lastIndexOf('color'), ciclo = n % 4;
        if (i >= 0 && ciclo === 1) N.objetivos[i] = { tipo: 'reliquia', cantidad: 2 + Math.floor(d * 3) };
        else if (i >= 0 && ciclo === 3 && n >= M.objetivosExtra.desde + 6) N.objetivos[i] = { tipo: 'combo', cantidad: d < 0.6 ? 1 : 2 };
      }
      // 0.2.5: arena de Egipto (se extiende si no se limpia) y cadenas de Grecia, en parte de los niveles y cada vez más
      const ocupado = new Set(N.piedras.concat(N.hielos || [], N.sellos || [], N.lazos || [], N.engranajes || [], N.campos || []).map(([x, y]) => x + ',' + y));
      const sitio = (y0, y1) => { for (let t = 0; t < 40; t++) { const x = az.entero(0, 7), y = az.entero(y0, y1), k = x + ',' + y; if (!ocupado.has(k)) { ocupado.add(k); return [x, y]; } } return null; };
      if (M.arena && n >= M.arena.desde && (n % 2 === 0 || n >= 30)) {
        N.arena = []; const na = 1 + Math.floor(d * 3);
        for (let i = 0; i < na; i++) { const p = sitio(2, 6); if (p) N.arena.push([p[0], p[1], 2]); }
        N.arenaCada = M.arena.cada; N.movimientos += M.arena.mov || 0;
      }
      // 0.2.9 Edad Media: murallas fijas, cada vez más (1 → 6). Nunca en la fila de abajo, nunca juntas en horizontal ni encima de un obstáculo
      if (M.murallas && n >= M.murallas.desde) {
        N.muros = []; const nm = Math.round(M.murallas.min + d * (M.murallas.max - M.murallas.min)), usadosM = new Set();
        for (let t = 0; t < 80 && N.muros.length < nm; t++) { const x = az.entero(0, 7), y = az.entero(1, 7), k = x + ',' + y;
          if (ocupado.has(k) || usadosM.has((x - 1) + ',' + y) || usadosM.has((x + 1) + ',' + y) || usadosM.has(x + ',' + (y - 1)) || usadosM.has(x + ',' + (y + 1))) continue;
          ocupado.add(k); usadosM.add(k); N.muros.push([x, y, 2]); }
        N.movimientos += M.murallas.mov || 0;
      }
      // 0.2.9 Piratas: la marea mueve una fila cada N movimientos (5 → 4 → 3 a lo largo del mundo)
      if (M.marea && n >= M.marea.desde) { N.marea = { cada: M.marea.cada[n < 20 ? 0 : n < 38 ? 1 : 2] }; N.movimientos += M.marea.mov || 0; }
      if (M.cadenas && n >= M.cadenas.desde && (n % 2 === 1 || n >= 35)) {
        N.cadenas = []; const nc = 2 + Math.floor(d * 5);
        for (let i = 0; i < nc; i++) { const p = sitio(0, 8); if (p) N.cadenas.push(p); }
        N.movimientos += M.cadenas.mov || 0;
      }
    }
    N.movBase = N.movimientos;   // movimientos del difícil (la marca de 3 estrellas es la misma en los dos modos)
    if (modo === 'normal') N.movimientos = Math.ceil(N.movBase * MODOS.normal.movimientos);
    N.monedas = Math.round(monedasBase(M, n) * MODOS[modo].monedas);
    N.marca3 = Math.round(DIF.marca3 * N.movBase / 50) * 50;   // 0.2.6: puntuación TOTAL (partida + bonus final) para la 3.ª estrella, calibrada con el jugador experto
    return N;
  }
  // 0.3.0: obstáculo de capa de cada mundo nuevo → lista del nivel
  const CAPAS = { lazo: 'lazos', engranaje: 'engranajes', campo: 'campos' };
  const nivelesDe = (mundoId, modo) => { const M = MUNDOS.find(m => m.id === mundoId); return M ? Array.from({ length: M.niveles }, (_, i) => generarNivel(mundoId, i + 1, modo)) : []; };

  function crearJefe(id) { const J = JEFES[id]; return { ...J, pvMax: J.pv, pv: J.pv, fase: 1, cuenta: J.ataqueCada }; }
  function danioJefe(J, R, P) {
    if (!R) return 0;
    let d = 0;
    const mult = (R.tipo === 'grupo' || R.tipo === 'linea') ? multGrupo(R.tamano) : 1;
    for (const e of R.eliminados) if (e.t === 'cubo') d += DANIO.cubo * mult * (e.c === J.debil ? 2 : 1);
    for (const a of R.activados) d += a.combo ? 0 : (DANIO.especial[a.e] || 0);
    if (R.combo) d += DANIO.combo[R.combo] || 0;
    if (P && tiene(P, 'mordisco')) d *= 1.05;
    if (P && P.bonosCasa && P.bonosCasa.danio > 0) d *= (1 + P.bonosCasa.danio);
    return Math.round(d);
  }

  /* Partida de un nivel: tablero + movimientos + objetivos (+ jefe). estado: 'jugando' | 'ganada' | 'perdida'.
     ayudas: true si se usó cualquier habilidad o se compraron movimientos (máximo 1 estrella). */
  // opc.arbol: casillas del árbol de Peaky aprendidas (0.2.5; las pasivas de partida se aplican aquí y en anotar)
  const tiene = (P, id) => !!P.arbol && P.arbol.includes(id);
  function crearPartida(N, semilla, opc = {}) {
    const az = AZ().crear(semilla !== undefined && semilla !== null ? semilla : N.semilla);
    const T = TB.crear({ ancho: N.ancho, alto: N.alto, colores: N.colores, azar: az, piedras: N.piedras, hielos: N.hielos, cadenas: N.cadenas, arena: N.arena, sellos: N.sellos, muros: N.muros, lazos: N.lazos, engranajes: N.engranajes, campos: N.campos });
    const P = { N, T, movimientos: N.movimientos, usados: 0, puntos: 0, puntosFinal: 0, movFin: null, ayudas: false, usosAyuda: 0, estado: 'jugando', jefe: N.jefe ? crearJefe(N.jefe) : null,
      objetivos: N.objetivos.map(o => ({ ...o, falta: o.cantidad || 0 })), arbol: (opc.arbol || []).slice(), arenaCont: 0, racha: 0, furia: false, segundaUsada: false, buenOjoUsado: false,
      mejoras: { ...(opc.mejoras || {}) }, bonosCasa: { ...(opc.bonosCasa || {}) }, ladridoCarga: 0, mareaCont: 0, mareaParada: 0, mareaProx: null, mareaAviso: null };
    // 0.2.9: azar propio para el Pelaje duro y la marea (no cambia el tablero que sale con la misma semilla)
    const sem = String(semilla !== undefined && semilla !== null ? semilla : N.semilla);
    P.azPelaje = AZ().crear(sem + '-pelaje'); P.azMarea = AZ().crear(sem + '-marea');
    if (N.marea) { P.mareaProx = elegirMarea(P); P.mareaAviso = N.marea.cada <= 1 ? P.mareaProx : null; }
    if (tiene(P, 'merienda')) P.movimientos++;
    if (P.bonosCasa && P.bonosCasa.movs > 0 && !N.infinito) P.movimientos += P.bonosCasa.movs;
    // Reto con árbol: con las mejoras más fuertes (Merienda, Cola explosiva, Segunda oportunidad) los niveles normales piden un poco más (+5 % cada una)
    const fuertes = ['merienda', 'cola_explosiva', 'segunda_oportunidad'].filter(id => tiene(P, id)).length;
    if (fuertes && !P.jefe) for (const o of P.objetivos) if (o.tipo === 'color') { o.falta = Math.round(o.falta * (1 + 0.05 * fuertes)); o.cantidad = o.falta; }
    if (tiene(P, 'ladrido') && P.jefe) { P.jefe.pv = Math.round(P.jefe.pvMax * 0.97); P.objetivos[0].falta = P.jefe.pv; }
    if (tiene(P, 'cola_explosiva')) T.cola = true;
    if (tiene(P, 'rastreadora')) TB.activarProximos(T);
    return P;
  }
  const elegirMarea = P => ({ y: Math.floor(P.azMarea.siguiente() * P.T.h), dir: P.azMarea.siguiente() < 0.5 ? -1 : 1 });
  // 0.2.9 · Mejoras de Peaky (se suben del nivel 1 al 5 con huesos)
  const PRECIOS_MEJORA = [20, 40, 70, 110, 160];
  const LADRIDO_SONICO = [{ cada: 60, cubos: 3 }, { cada: 55, cubos: 4 }, { cada: 50, cubos: 6 }, { cada: 45, cubos: 7, jefe: true }, { cada: 40, cubos: 8, jefe: true }];
  const PELAJE_DURO = [0.15, 0.25, 0.35, 0.45, 0.6];
  const MEJORAS = [
    { id: 'ladrido_sonico', nombre: 'Ladrido sónico', texto: 'Una barra se llena al romper cubos; al llenarse, Peaky ladra y rompe cubos al azar (nunca murallas).',
      niveles: LADRIDO_SONICO.map(l => l.cubos + ' cubos cada ' + l.cada + ' piezas' + (l.jefe ? ' y también daña al jefe' : '')) },
    { id: 'pelaje_duro', nombre: 'Pelaje duro', texto: 'Cada ataque de un jefe puede fallar: Peaky se sacude y sale «¡Fallo!».',
      niveles: PELAJE_DURO.map(q => Math.round(q * 100) + ' % de que falle cada ataque de un jefe') }
  ];
  const nivelMejora = (P, id) => Math.max(0, Math.min(5, (P.mejoras && P.mejoras[id]) || 0));
  // Ataque del jefe: cada jefe tiene el suyo (los de los mundos 1-4 convierten cubos en piedra o hielo)
  function ataqueJefe(P, J) {
    const T = P.T, n = J.piedras;
    let out;
    if (J.ataque === 'embestida') out = TB.petrificar(T, n, 'piedra', { fila: true });
    else if (J.ataque === 'fuego') out = TB.petrificar(T, n, 'piedra2');
    else if (J.ataque === 'sello') out = TB.petrificar(T, n, 'sello');
    else if (J.ataque === 'terremoto') { out = TB.petrificar(T, Math.max(2, n - 2), 'sello'); const m = elegirMarea(P); out.marea = TB.desplazarFila(T, m.y, m.dir); }
    else if (J.ataque === 'cofres') out = TB.petrificar(T, n, 'piedra');
    else if (J.ataque === 'andanada') { out = TB.petrificar(T, n - 1, 'piedra', { columna: true }); const m = elegirMarea(P); out.marea = TB.desplazarFila(T, m.y, m.dir); }
    // 0.3.0
    else if (J.ataque === 'lazo') out = TB.petrificar(T, n, 'lazo');
    else if (J.ataque === 'tren') { out = TB.petrificar(T, Math.max(2, n - 1), 'lazo', { fila: true }); const y = out.length ? out[0].y : elegirMarea(P).y; out.marea = TB.desplazarFila(T, y, P.azMarea.siguiente() < 0.5 ? -1 : 1); }
    else if (J.ataque === 'engranaje') out = TB.petrificar(T, n, 'engranaje');
    else if (J.ataque === 'vapor') out = TB.petrificar(T, n, 'engranaje', { columna: true });
    else if (J.ataque === 'campo') out = TB.petrificar(T, n, 'campo');
    else if (J.ataque === 'nodriza') { out = TB.petrificar(T, n, 'campo', { fila: true }); const y = out.length ? out[0].y : elegirMarea(P).y; out.marea = TB.desplazarFila(T, y, P.azMarea.siguiente() < 0.5 ? -1 : 1); }
    else out = TB.petrificar(T, n, P.N.obstaculo === 'hielo' ? 'hielo' : 'piedra');
    out.tipo = J.ataque || (P.N.obstaculo === 'hielo' ? 'hielo' : 'piedra');
    return out;
  }
  // Suma a objetivos, puntos y jefe un resultado que no es una jugada (Ladrido sónico)
  function anotarExtra(P, R, conDanio) {
    for (const o of P.objetivos) { if (o.tipo === 'color') o.falta = Math.max(0, o.falta - (R.porColor[o.color] || 0)); }
    const pts = puntosDe(R, P); P.puntos += pts; let danio = 0;
    if (P.jefe && P.infinito && conDanio) { danio = danioJefe({ debil: null }, R, P); }
    else if (P.jefe && conDanio) { danio = danioJefe(P.jefe, R, P); P.jefe.pv = Math.max(0, P.jefe.pv - danio); P.objetivos[0].falta = P.jefe.pv; }
    return { R, puntos: pts, danio };
  }
  // 0.2.8 seguro: si queda un objetivo de obstaculos pendiente y ya no hay ninguno en el tablero, se da por cumplido
  function quedanObstaculos(T) { let n = 0; for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) { const v = TB.celda(T, x, y); if (v && ((v.t === 'piedra' && !v.arena) || (v.t === 'cubo' && (v.h > 0 || v.sel > 0 || v.lz > 0 || v.eng > 0 || v.cf > 0)))) n++; } return n; }
  function asegurarObstaculos(P) { for (const o of P.objetivos) if (o.tipo === 'piedra' && o.falta > 0 && quedanObstaculos(P.T) === 0) o.falta = 0; }
  function anotar(P, R, cuentaMov) {
    const ev = { R, danio: 0, ataque: null, fase2: false };
    for (const o of P.objetivos) {
      if (o.tipo === 'color') o.falta = Math.max(0, o.falta - (R.porColor[o.color] || 0));
      if (o.tipo === 'piedra') o.falta = Math.max(0, o.falta - R.piedrasRotas);
      if (o.tipo === 'reliquia') o.falta = Math.max(0, o.falta - ((R.creados && R.creados.length) || (R.creado ? 1 : 0)));   // 0.2.9: crear reliquias
      if (o.tipo === 'combo' && R.combo) o.falta = Math.max(0, o.falta - 1);   // 0.2.9: combinar dos reliquias
    }
    // Furia de Peaky: tras 3 combinaciones de reliquias seguidas, la siguiente hace el doble
    let doble = false;
    if (tiene(P, 'furia')) { if (R.combo) { if (P.furia) { doble = true; P.furia = false; P.racha = 0; } else if (++P.racha >= 3) P.furia = true; } else if (cuentaMov && !P.furia) P.racha = 0; ev.furia = doble; }
    ev.puntos = puntosDe(R, P) * (doble ? 2 : 1); P.puntos += ev.puntos;
    if (P.jefe && P.infinito) {   // 0.3.2: Anubark tiene vida infinita; el daño se acumula como puntuación
      ev.danio = danioJefe({ debil: null }, R, P) * (doble ? 2 : 1);
    } else if (P.jefe) {
      const J = P.jefe; ev.danio = danioJefe(J, R, P) * (doble ? 2 : 1); J.pv = Math.max(0, J.pv - ev.danio);
      if (J.fase === 1 && J.pv > 0 && J.pv <= J.pvMax / 2) { J.fase = 2; J.ataqueCada = J.fase2.ataqueCada; J.piedras = J.fase2.piedras; J.cuenta = Math.min(J.cuenta, J.ataqueCada); ev.fase2 = true; }
      if (J.pv > 0 && cuentaMov) { J.cuenta--; if (J.cuenta <= 0) {
        const lp = nivelMejora(P, 'pelaje_duro');   // 0.2.9 Pelaje duro: el ataque puede fallar
        if (lp && P.azPelaje.siguiente() < PELAJE_DURO[lp - 1]) ev.fallo = true; else ev.ataque = ataqueJefe(P, J);
        J.cuenta = J.ataqueCada; } }
      P.objetivos[0].falta = J.pv;
    }
    if (cuentaMov) {
      P.movimientos--; P.usados++;
      if (P.T.escudo > 0) P.T.escudo--;
      const rec = TB.recargarCampos(P.T); if (rec.length) ev.recarga = rec;   // 0.3.0: campos de fuerza que se recargan
      if (P.N.arenaCada) { if (R.arena) P.arenaCont = 0; else if (++P.arenaCont >= P.N.arenaCada) { ev.arena = TB.extenderArena(P.T); P.arenaCont = 0; } }
      // Sin jugadas: el tablero se baraja solo; sin «Instinto» cuesta 1 movimiento (nunca el último)
      if (R.barajado && !tiene(P, 'instinto') && P.movimientos > 1) { P.movimientos--; ev.barajadoCoste = true; }
      // 0.2.9 La marea (Piratas): cada N movimientos mueve la fila avisada; el Ancla la para 3 turnos
      if (P.N.marea) {
        if (P.mareaParada > 0) P.mareaParada--;
        else if (++P.mareaCont >= P.N.marea.cada) { ev.marea = TB.desplazarFila(P.T, P.mareaProx.y, P.mareaProx.dir); P.mareaCont = 0; P.mareaProx = elegirMarea(P); }
      }
    }
    if (P.N.marea) P.mareaAviso = P.mareaParada === 0 && P.mareaCont === P.N.marea.cada - 1 ? P.mareaProx : null;
    // 0.2.9 Ladrido sónico: la barra se llena con los cubos rotos; al llenarse Peaky ladra y rompe cubos al azar (desde el nivel 4 también daña al jefe)
    const ls = nivelMejora(P, 'ladrido_sonico');
    if (ls && R.tipo !== 'ladrido') {
      const L = LADRIDO_SONICO[ls - 1]; P.ladridoCarga += R.eliminados.filter(e => e.t === 'cubo').length;
      const yaGana = P.infinito ? false : P.jefe ? P.jefe.pv <= 0 : P.objetivos.every(o => o.falta <= 0);
      if (P.ladridoCarga >= L.cada && !yaGana) { P.ladridoCarga -= L.cada; const R2 = TB.romperCubosAzar(P.T, L.cubos, 'ladrido'); if (R2) ev.ladrido = anotarExtra(P, R2, !!L.jefe); }
      P.ladridoCarga = Math.min(P.ladridoCarga, L.cada);
    }
    if (!P.jefe) asegurarObstaculos(P);
    if (P.infinito) { pasoInfinito(P, ev, cuentaMov); return ev; }   // 0.3.2
    const hecho = P.jefe ? P.jefe.pv <= 0 : P.objetivos.every(o => o.falta <= 0);
    if (hecho) { P.estado = 'ganada'; P.movFin = P.movimientos; } else if (P.movimientos <= 0) {
      if (tiene(P, 'segunda_oportunidad') && !P.segundaUsada && !P.jefe) {   // (no en jefes: así el árbol completo sigue siendo un reto)
 P.segundaUsada = true; P.movimientos += 3; ev.segunda = true; }   // no cuenta como ayuda
      else P.estado = 'perdida';
    }
    return ev;
  }
  const esComboOCascada = R => !!(R && (R.combo || (R.activados && R.activados.length > 0) || R.tamano >= 4 || R.tipo === 'combo' || R.tipo === 'especial' || R.tipo === 'disco'));
  function puntosDe(R, P) {
    const mult = (R.tipo === 'grupo' || R.tipo === 'linea') ? multGrupo(R.tamano) : 1;
    let p = 0; for (const e of R.eliminados) if (e.t === 'cubo') p += PUNTOS.cubo * mult;
    p += R.piedrasRotas * PUNTOS.piedra + R.activados.filter(a => !a.combo).length * PUNTOS.especial + (R.combo ? DANIO.combo[R.combo] : 0);
    if (P && P.bonosCasa && P.bonosCasa.puntos > 0 && esComboOCascada(R)) p *= (1 + P.bonosCasa.puntos);
    return Math.round(p);
  }
  // Deslizar: intercambio, línea de 3+ (explota el grupo entero), disco hacia un color o combinación de reliquias. Gasta 1 movimiento.
  function deslizar(P, x1, y1, x2, y2) { if (P.estado !== 'jugando') return null; const R = TB.deslizar(P.T, x1, y1, x2, y2); return R ? anotar(P, R, true) : null; }
  /* Final de nivel: primero explotan las reliquias que queden; después cada movimiento sobrante se convierte en un cohete (+150).
     pasoFinal(P) devuelve un evento por paso o null al acabar; terminarFinal(P) lo hace todo de golpe (para «saltar»). Suma también en P.puntosFinal. */
  function pasoFinal(P) {
    if (P.estado !== 'ganada' || P.finHecho) return null;
    for (let y = 0; y < P.T.h; y++) for (let x = 0; x < P.T.w; x++) { const c = TB.celda(P.T, x, y); if (c && c.t === 'esp') { const R = TB.tocar(P.T, x, y); const pts = puntosDe(R, P); P.puntos += pts; P.puntosFinal += pts; return { R, puntos: pts, tipo: 'especial' }; } }
    if (P.movimientos > 0) {
      const cubos = []; P.T.celdas.forEach((v, k) => { if (TB.libre(v)) cubos.push(k); });
      if (cubos.length) {
        const k = cubos[Math.floor(P.T.az.siguiente() * cubos.length)], x = k % P.T.w, y = Math.floor(k / P.T.w);
        P.movimientos--; TB.ponerEspecial(P.T, x, y, P.movimientos % 2 ? 'cohete_h' : 'cohete_v');
        const R = TB.tocar(P.T, x, y), pts = puntosDe(R, P) + PUNTOS.movSobrante; P.puntos += pts; P.puntosFinal += pts; return { R, puntos: pts, tipo: 'cohete', x, y };
      }
    }
    P.finHecho = true; return null;
  }
  function terminarFinal(P) { let n = 0; while (pasoFinal(P) && n++ < 500); return P.puntos; }
  function tocar(P, x, y) { if (P.estado !== 'jugando') return null; const R = TB.tocar(P.T, x, y); return R ? anotar(P, R, true) : null; }

  /* Habilidades (antes «potenciadores»): no gastan movimiento y cuentan como ayuda (máximo 1 estrella).
     Comunes: martillo, bomba, barajar. De mundo (2 por mundo): se desbloquean con 2 usos de regalo. */
  const HABILIDADES = {
    martillo: { nombre: 'Martillo', precio: 60, texto: 'Rompe una casilla' },
    bomba: { nombre: 'Bomba', precio: 90, texto: 'Pon una reliquia explosiva 3×3' },
    barajar: { nombre: 'Barajar', precio: 40, texto: 'Mezcla los cubos' },
    lanza: { nombre: 'Lanza del cazador', precio: 80, texto: 'Rompe la columna que toques', mundo: 1, desbloqueo: { n: 10, tipo: 'nivel' } },
    hoguera: { nombre: 'Hoguera', precio: 100, texto: 'Quema en cruz y daña las piedras', mundo: 1, desbloqueo: { n: 25, tipo: 'jefe' } },
    estampida: { nombre: 'Estampida', precio: 110, texto: 'Rompe las 2 filas de abajo', mundo: 2, desbloqueo: { n: 10, tipo: 'nivel' } },
    pintura: { nombre: 'Pintura', precio: 70, texto: 'Cambia el color de un cubo', mundo: 2, desbloqueo: { n: 25, tipo: 'jefe' } },
    rayo: { nombre: 'Rayo de Zeus', precio: 100, texto: 'Rayo en zigzag de arriba abajo que daña los obstáculos', mundo: 3, desbloqueo: { n: 10, tipo: 'nivel' } },
    catapulta: { nombre: 'Catapulta romana', precio: 120, texto: 'Rompe un área de 5×5 donde toques', mundo: 3, desbloqueo: { n: 25, tipo: 'jefe' } },
    ola: { nombre: 'Ola de Njord', precio: 110, texto: 'Una ola rompe 3 columnas', mundo: 4, desbloqueo: { n: 10, tipo: 'nivel' } },
    escudo: { nombre: 'Escudo vikingo', precio: 130, texto: '3 movimientos: cada grupo rompe también lo de alrededor', mundo: 4, desbloqueo: { n: 25, tipo: 'jefe' } },
    // 0.2.9
    ariete: { nombre: 'Ariete', precio: 120, texto: 'Rompe una fila entera y agrieta las murallas', mundo: 5, desbloqueo: { n: 10, tipo: 'nivel' } },
    flechas: { nombre: 'Lluvia de flechas', corto: 'Flechas', precio: 120, texto: 'Rompe 10 cubos al azar', mundo: 5, desbloqueo: { n: 25, tipo: 'jefe' } },
    samurai: { nombre: 'Corte del samurái', corto: 'Samurái', precio: 130, texto: 'Rompe la fila y la columna en cruz', mundo: 6, desbloqueo: { n: 10, tipo: 'nivel' } },
    kamikaze: { nombre: 'Viento kamikaze', corto: 'Kamikaze', precio: 130, texto: 'Rompe 2 filas', mundo: 6, desbloqueo: { n: 25, tipo: 'jefe' } },
    canonazo: { nombre: 'Cañonazo', precio: 120, texto: 'Rompe un bloque de 3×3', mundo: 7, desbloqueo: { n: 10, tipo: 'nivel' } },
    ancla: { nombre: 'Ancla', precio: 130, texto: 'Para la marea 3 turnos y rompe una columna', mundo: 7, desbloqueo: { n: 25, tipo: 'jefe' } },
    // 0.3.0 (la Estampida del Oeste se llama «Estampida de bisontes» y va en diagonal: la Estampida de Egipto ya rompe las 2 filas de abajo)
    bisontes: { nombre: 'Estampida de bisontes', corto: 'Bisontes', precio: 130, texto: 'Los bisontes cruzan el tablero en X (las 2 diagonales)', mundo: 8, desbloqueo: { n: 10, tipo: 'nivel' } },
    herradura: { nombre: 'Herradura de la suerte', corto: 'Herradura', precio: 140, texto: 'Convierte 2 cubos al azar en reliquias', mundo: 8, desbloqueo: { n: 25, tipo: 'jefe' } },
    vapor: { nombre: 'Chorro de vapor', corto: 'Vapor', precio: 130, texto: 'Rompe 3 columnas desde la casilla hacia arriba', mundo: 9, desbloqueo: { n: 10, tipo: 'nivel' } },
    cinta: { nombre: 'Cinta transportadora', corto: 'Cinta', precio: 140, texto: 'Rompe todo el borde del tablero', mundo: 9, desbloqueo: { n: 25, tipo: 'jefe' } },
    laser: { nombre: 'Rayo láser', corto: 'Láser', precio: 150, texto: '2 filas y 2 columnas en #; rompe los obstáculos de un golpe', mundo: 10, desbloqueo: { n: 10, tipo: 'nivel' } },
    teletransporte: { nombre: 'Teletransporte', corto: 'Teletransp.', precio: 150, texto: 'Junta todos los cubos de un color y crea su reliquia', mundo: 10, desbloqueo: { n: 25, tipo: 'jefe' } }
  };
  // Explicaciones largas para «¿Qué hace cada ayuda?»
  const AYUDA = {
    martillo: 'Toca una casilla y la rompe: un cubo, un obstáculo (le quita un golpe) o una reliquia (la activa).',
    bomba: 'Pon una reliquia explosiva donde toques. Al tocarla rompe un área de 3×3.',
    barajar: 'Mezcla todos los cubos del tablero. Útil cuando no ves jugadas buenas.',
    lanza: 'Toca una columna y la lanza la atraviesa entera de arriba abajo.',
    hoguera: 'Toca una casilla: el fuego quema una cruz de 2 casillas hacia cada lado y daña los obstáculos.',
    estampida: 'Los camellos arrasan las 2 filas de abajo del tablero.',
    pintura: 'Toca un cubo y elige su nuevo color, para unir grupos o completar objetivos.',
    rayo: 'Toca una columna: un rayo baja en zigzag desde arriba hasta abajo, rompe los cubos y daña los obstáculos.',
    catapulta: 'Toca una casilla y una piedra gigante rompe el área de 5×5 que la rodea.',
    ola: 'Toca una columna: una ola gigante arrasa esa columna y las dos de los lados (3 columnas), rompe los cubos, daña los obstáculos y libera el hielo.',
    escudo: 'Se activa al momento y dura 3 movimientos: cada grupo que rompas rompe también todos los cubos que lo rodean.',
    ariete: 'Toca una fila: el ariete la atraviesa entera, rompe los cubos, daña los obstáculos y agrieta las murallas (2 golpes de ariete derriban una muralla).',
    flechas: 'Toca el tablero: cae una lluvia de flechas que rompe 10 cubos al azar.',
    samurai: 'Toca una casilla: un corte en cruz rompe su fila y su columna enteras.',
    kamikaze: 'Toca una fila: el viento arrasa esa fila y la de debajo (o la de encima si es la última).',
    canonazo: 'Toca una casilla: la bala de cañón rompe el bloque de 3×3 que la rodea.',
    ancla: 'Toca una columna: el ancla la rompe entera y para la marea durante 3 turnos.',
    bisontes: 'Toca una casilla: una manada de bisontes cruza el tablero en X por sus 2 diagonales y rompe todo lo que pisa.',
    herradura: 'Toca el tablero: la suerte convierte 2 cubos al azar en reliquias (lazo o barril de dinamita).',
    vapor: 'Toca una casilla: un chorro de vapor sube desde ella hasta arriba por su columna y las 2 de los lados.',
    cinta: 'Toca el tablero: la cinta transportadora da la vuelta al tablero y se lleva todo el borde (las 30 casillas de fuera).',
    laser: 'Toca una casilla: el láser barre las 2 filas y las 2 columnas que la rodean (en forma de #) y rompe los obstáculos de un solo golpe, aunque les queden 2.',
    teletransporte: 'Toca un cubo: todos los cubos libres de su color se teletransportan a su lado y explotan como un solo grupo, que deja su reliquia (5 cubos cohete, 7 bomba, 9 o más disco).'
  };
  const POTENCIADORES = HABILIDADES;   // nombre antiguo (compatibilidad)
  const COMUNES = ['martillo', 'bomba', 'barajar'];
  function usarPotenciador(P, tipo, x, y, extra) {
    if (P.estado !== 'jugando') return null;
    let ev = null;
    if (tipo === 'martillo') { const R = TB.romper(P.T, x, y); ev = R ? anotar(P, R, false) : null; }
    else if (tipo === 'bomba') ev = TB.ponerEspecial(P.T, x, y, 'bomba') ? { R: null, puesto: true } : null;
    else if (tipo === 'barajar') { TB.barajar(P.T); ev = { R: null, barajado: true }; }
    else if (tipo === 'escudo') { P.T.escudo = 3; ev = { R: null, escudo: true }; }
    else if (tipo === 'herradura') { const h = TB.usarHabilidad(P.T, 'herradura'); ev = h ? { R: null, puesto: true, puestos: h.puestos } : null; }
    else if (['lanza', 'hoguera', 'estampida', 'rayo', 'catapulta', 'ola', 'ariete', 'flechas', 'samurai', 'kamikaze', 'canonazo', 'ancla', 'bisontes', 'vapor', 'cinta', 'laser', 'teletransporte'].includes(tipo)) { const R = TB.usarHabilidad(P.T, tipo, x, y); ev = R ? anotar(P, R, false) : null; if (ev && tipo === 'ancla') { P.mareaParada = 3; ev.ancla = true; if (P.N.marea) P.mareaAviso = null; } }
    else if (tipo === 'pintura') ev = TB.pintar(P.T, x, y, extra) ? { R: null, pintado: true } : null;
    if (ev) { P.ayudas = true; P.usosAyuda = (P.usosAyuda || 0) + 1; }
    return ev;
  }
  function sumarMovimientos(P, n) { P.movimientos += n; P.ayudas = true; P.usosAyuda = (P.usosAyuda || 0) + 1; if (P.estado === 'perdida') P.estado = 'jugando'; }
  /* Estrellas (0.2.7): independientes. 1 por ganar; +1 si sobran 3 movimientos o más; +1 si la PUNTUACIÓN TOTAL (partida + bonus final)
     llega a la marca del nivel (la rebajada en la 0.2.6). Con 3 usos de ayudas o más en la partida (usos totales, aunque se repita la misma
     ayuda o se compren movimientos) se queda en 1; con menos usos no penaliza. Calcular después del final (terminarFinal). */
  function estrellas(P) {
    if (P.estado !== 'ganada') return 0;
    if ((P.usosAyuda || 0) >= 3) return 1;
    const sobran = P.movFin != null ? P.movFin : P.movimientos;
    return 1 + (sobran >= 3 ? 1 : 0) + (P.puntos >= (P.N.marca3 || Infinity) ? 1 : 0);
  }

  /* Progreso guardado (un objeto JSON en IndexedDB). Formato 3:
     niveles['m-n'] = { estrellas, puntos } del modo normal (los récords de la 0.2.1 quedan aquí) y .dificil = { estrellas, puntos } del difícil.
     desbloqueadas: habilidades de mundo ya regaladas. ajustes.modo: último modo elegido. */
  const TIENDA = [
    { id: 'martillo', cantidad: 1, precio: 60 }, { id: 'bomba', cantidad: 1, precio: 90 }, { id: 'barajar', cantidad: 1, precio: 40 },
    { id: 'lanza', cantidad: 1, precio: 80 }, { id: 'hoguera', cantidad: 1, precio: 100 }, { id: 'estampida', cantidad: 1, precio: 110 }, { id: 'pintura', cantidad: 1, precio: 70 }, { id: 'rayo', cantidad: 1, precio: 100 }, { id: 'catapulta', cantidad: 1, precio: 120 }, { id: 'ola', cantidad: 1, precio: 110 }, { id: 'escudo', cantidad: 1, precio: 130 },
    { id: 'ariete', cantidad: 1, precio: 120 }, { id: 'flechas', cantidad: 1, precio: 120 }, { id: 'samurai', cantidad: 1, precio: 130 }, { id: 'kamikaze', cantidad: 1, precio: 130 }, { id: 'canonazo', cantidad: 1, precio: 120 }, { id: 'ancla', cantidad: 1, precio: 130 },
    { id: 'bisontes', cantidad: 1, precio: 130 }, { id: 'herradura', cantidad: 1, precio: 140 }, { id: 'vapor', cantidad: 1, precio: 130 }, { id: 'cinta', cantidad: 1, precio: 140 }, { id: 'laser', cantidad: 1, precio: 150 }, { id: 'teletransporte', cantidad: 1, precio: 150 },
    { id: 'martillo', cantidad: 3, precio: 150 }, { id: 'bomba', cantidad: 3, precio: 230 }, { id: 'barajar', cantidad: 3, precio: 100 },
    { id: 'lanza', cantidad: 3, precio: 200 }, { id: 'hoguera', cantidad: 3, precio: 250 }, { id: 'estampida', cantidad: 3, precio: 280 }, { id: 'pintura', cantidad: 3, precio: 180 }, { id: 'rayo', cantidad: 3, precio: 250 }, { id: 'catapulta', cantidad: 3, precio: 300 }, { id: 'ola', cantidad: 3, precio: 280 }, { id: 'escudo', cantidad: 3, precio: 320 },
    { id: 'ariete', cantidad: 3, precio: 300 }, { id: 'flechas', cantidad: 3, precio: 300 }, { id: 'samurai', cantidad: 3, precio: 320 }, { id: 'kamikaze', cantidad: 3, precio: 320 }, { id: 'canonazo', cantidad: 3, precio: 300 }, { id: 'ancla', cantidad: 3, precio: 320 },
    { id: 'bisontes', cantidad: 3, precio: 320 }, { id: 'herradura', cantidad: 3, precio: 340 }, { id: 'vapor', cantidad: 3, precio: 320 }, { id: 'cinta', cantidad: 3, precio: 340 }, { id: 'laser', cantidad: 3, precio: 360 }, { id: 'teletransporte', cantidad: 3, precio: 360 }
  ];
  const MOVS_EXTRA = { cantidad: 5, precio: 80 };
  function perfilNuevo() { return { formato: 3, monedas: 100, niveles: {}, desbloqueadas: [], potenciadores: { martillo: 2, bomba: 1, barajar: 2, lanza: 0, hoguera: 0, estampida: 0, pintura: 0, rayo: 0, catapulta: 0, ola: 0, escudo: 0, ariete: 0, flechas: 0, samurai: 0, kamikaze: 0, canonazo: 0, ancla: 0, bisontes: 0, herradura: 0, vapor: 0, cinta: 0, laser: 0, teletransporte: 0 }, stickers: ['prehistoria'], arbol: { aprendidas: [], gastado: 0, mimos: 0, mejoras: { ladrido_sonico: 0, pelaje_duro: 0 } }, ajustes: { sonido: true, musica: true, modo: 'normal' }, stats: { partidas: 0, victorias: 0 }, chuches: 0, cazadora: { seleccion: [], recordNivel: 0, recordPuntos: 0, stickers: [] }, rapida: rapidaNueva(), finalVisto: false, casa: casaNueva() }; }
  function validarPerfil(p) { return !!p && typeof p === 'object' && [1, 2, 3].includes(p.formato) && typeof p.monedas === 'number' && p.niveles && typeof p.niveles === 'object' && p.potenciadores && p.ajustes; }
  // Migra 0.1/0.2/0.2.1 → formato 3 sin perder nada (los récords antiguos pasan al modo normal) y regala las habilidades ya ganadas
  function migrar(p) {
    const b = perfilNuevo(); if (!validarPerfil(p)) return b;
    const q = { ...b, ...p, formato: 3, desbloqueadas: Array.isArray(p.desbloqueadas) ? p.desbloqueadas.slice() : [], stickers: Array.isArray(p.stickers) ? p.stickers.slice() : ['prehistoria'], potenciadores: { ...b.potenciadores, ...p.potenciadores }, ajustes: { ...b.ajustes, ...p.ajustes }, stats: { ...b.stats, ...(p.stats || {}) }, arbol: { ...b.arbol, ...(p.arbol || {}), aprendidas: (p.arbol && Array.isArray(p.arbol.aprendidas)) ? p.arbol.aprendidas.slice() : [] } };
    q.arbol.mejoras = { ...b.arbol.mejoras, ...((p.arbol && p.arbol.mejoras) || {}) };   // 0.2.9: Mejoras de Peaky
    q.chuches = typeof p.chuches === 'number' && p.chuches >= 0 ? p.chuches : 0;
    q.cazadora = { ...b.cazadora, ...(p.cazadora || {}), seleccion: (p.cazadora && Array.isArray(p.cazadora.seleccion)) ? p.cazadora.seleccion.slice() : [], stickers: (p.cazadora && Array.isArray(p.cazadora.stickers)) ? p.cazadora.stickers.slice() : [] };
    q.rapida = { ...rapidaNueva(), ...((p.rapida && typeof p.rapida === 'object') ? p.rapida : {}) };   // 0.3.0: Partida rápida (las partidas de la 0.2.9 empiezan con candado y en el Mapa 1)
    q.finalVisto = !!p.finalVisto;
    q.infinito = { record: 0, mejorTramo: 0, medalla: null, partidas: 0, ...((p.infinito && typeof p.infinito === 'object') ? p.infinito : {}) };   // 0.3.2: Jefe infinito
    q.casa = p.casa; casaDe(q);   // 0.3.2: Casa de Peaky (migración segura desde 0.3.1)
    q.casaChuchesFrac = typeof p.casaChuchesFrac === 'number' && Number.isFinite(p.casaChuchesFrac) ? p.casaChuchesFrac : 0;
    revisarDesbloqueos(q); revisarStickers(q); return q;
  }
  const claveNivel = (m, n) => m + '-' + n;
  const registro = (perfil, m, n, modo) => { const r = perfil.niveles[claveNivel(m, n)]; if (!r) return null; return modoValido(modo) === 'dificil' ? (r.dificil || null) : (r.estrellas != null ? r : null); };
  const estrellasNivel = (perfil, m, n, modo) => { if (modo) { const r = registro(perfil, m, n, modo); return r ? (r.estrellas || 0) : 0; } return Math.max(estrellasNivel(perfil, m, n, 'normal'), estrellasNivel(perfil, m, n, 'dificil')); };
  const superado = (perfil, m, n) => estrellasNivel(perfil, m, n) > 0;
  const mundoDesbloqueado = (perfil, m) => m === 1 || (!!MUNDOS.find(x => x.id === m) && superado(perfil, m - 1, MUNDOS.find(x => x.id === m - 1).niveles));
  function nivelDesbloqueado(perfil, m, n) { return mundoDesbloqueado(perfil, m) && (n === 1 || superado(perfil, m, n - 1)); }
  function nivelActual(perfil, m) { const M = MUNDOS.find(x => x.id === m); for (let n = 1; n <= M.niveles; n++) if (!superado(perfil, m, n)) return n; return M.niveles; }
  function mundoActual(perfil) { let a = 1; for (const M of MUNDOS) if (mundoDesbloqueado(perfil, M.id)) a = M.id; return a; }
  // Habilidad de mundo disponible: «nivel» = al llegar a ese nivel (anterior superado); «jefe» = al vencer al jefe de ese nivel
  function habilidadDesbloqueada(perfil, id) { const H = HABILIDADES[id]; if (!H || !H.desbloqueo) return true; const { n, tipo } = H.desbloqueo; return tipo === 'nivel' ? nivelDesbloqueado(perfil, H.mundo, n) : superado(perfil, H.mundo, n); }
  function revisarDesbloqueos(perfil) {
    const nuevas = []; perfil.desbloqueadas = perfil.desbloqueadas || [];
    for (const id of Object.keys(HABILIDADES)) if (HABILIDADES[id].desbloqueo && !perfil.desbloqueadas.includes(id) && habilidadDesbloqueada(perfil, id)) { perfil.desbloqueadas.push(id); perfil.potenciadores[id] = (perfil.potenciadores[id] || 0) + 2; nuevas.push(id); }
    return nuevas;
  }
  // Habilidades que se ven en un nivel de ese mundo: las 3 comunes + las 2 del mundo ya desbloqueadas
  const habilidadesDe = (perfil, m) => COMUNES.concat((MUNDOS.find(x => x.id === m) || { habilidades: [] }).habilidades.filter(id => (perfil.desbloqueadas || []).includes(id)));
  // Aplica el resultado: estrellas y puntos (se queda el mejor, por modo) y monedas (siempre las del nivel: base × modo + 10 por estrella)
  function aplicarResultado(perfil, N, gano, est, puntos = 0) {
    perfil.stats.partidas++;
    if (!gano) return { monedas: 0, primera: false, nuevas: [] };
    perfil.stats.victorias++;
    const k = claveNivel(N.mundo, N.n), modo = modoValido(N.modo), raiz = perfil.niveles[k] || (perfil.niveles[k] = {});
    const prev = modo === 'dificil' ? raiz.dificil : (raiz.estrellas != null ? raiz : null), primera = !prev || !!prev.pendiente;
    const monedas = N.monedas + est * Math.round(10 * MODOS[modo].monedas);
    const nuevo = { estrellas: Math.max(est, prev && !prev.pendiente ? prev.estrellas : 0), puntos: Math.max(puntos, (prev && prev.puntos) || 0) };
    if (modo === 'dificil') raiz.dificil = nuevo; else { Object.assign(raiz, nuevo); delete raiz.pendiente; }
    const ar = perfil.arbol || (perfil.arbol = { aprendidas: [], gastado: 0, mimos: 0 }), sabe = id => ar.aprendidas.includes(id);
    const extra = sabe('hucha') ? Math.round(monedas * 0.1) : 0;   // Hucha: +10 %
    const bonoMon = bonosCasa(perfil).monedas;
    const extraCasa = bonoMon > 0 ? Math.round(monedas * bonoMon) : 0;
    perfil.monedas += monedas + extra + extraCasa;
    let regalo = null;   // Mimos de Anabel: 1 ayuda global al azar cada 10 niveles superados (primera vez)
    if (primera && sabe('mimos')) { ar.mimos = (ar.mimos || 0) + 1; if (ar.mimos % 10 === 0) { regalo = COMUNES[Math.floor(Math.random() * COMUNES.length)]; perfil.potenciadores[regalo] = (perfil.potenciadores[regalo] || 0) + 1; } }
    return { monedas: monedas + extra + extraCasa, hucha: extra, casaMonedas: extraCasa, regalo, primera, nuevas: revisarDesbloqueos(perfil), stickers: revisarStickers(perfil) };
  }
  // Marca el nivel como superado (1 estrella) sin dar monedas, por si se sale durante el bonus final; aplicarResultado lo completa después
  function marcarSuperado(perfil, N) {
    const k = claveNivel(N.mundo, N.n), raiz = perfil.niveles[k] || (perfil.niveles[k] = {});
    if (modoValido(N.modo) === 'dificil') { if (!raiz.dificil) raiz.dificil = { estrellas: 1, puntos: 0, pendiente: true }; }
    else if (raiz.estrellas == null) Object.assign(raiz, { estrellas: 1, puntos: 0, pendiente: true });
  }
  function comprar(perfil, item) { if (perfil.monedas < item.precio) return false; perfil.monedas -= item.precio; perfil.potenciadores[item.id] = (perfil.potenciadores[item.id] || 0) + item.cantidad; return true; }
  function gastarPotenciador(perfil, id) { if (!(perfil.potenciadores[id] > 0)) return false; perfil.potenciadores[id]--; return true; }
  // Stickers (0.2.5): cada uno se gana al ABRIRSE su mundo (vencer al jefe final del anterior); la cavernícola, siempre
  for (const E of EPOCAS) { const ant = E.mundo > 1 ? MUNDOS.find(M => M.id === E.mundo - 1) : null;
    STICKERS.push({ id: E.id, nombre: 'Peaky ' + ({ prehistoria: 'cavernícola', egipto: 'egipcia', 'grecia-roma': 'griega', vikingos: 'vikinga', 'edad-media': 'caballera', japon: 'samurái', piratas: 'pirata', oeste: 'vaquera', industrial: 'mecánica', futuro: 'astronauta' }[E.id] || E.nombre), mundo: E.mundo || null,
      como: E.id === 'prehistoria' ? 'Desde el principio' : ant ? 'Vence a ' + JEFES[ant.jefes[ant.niveles]].nombre + ' (final de ' + ant.nombre + ')' : 'Llega a ' + E.nombre + ' cuando se abra ese mundo' }); }
  const stickerGanado = (perfil, id) => { const S = STICKERS.find(x => x.id === id); if (!S || !S.mundo) return false; return mundoDesbloqueado(perfil, S.mundo); };
  /* Árbol de habilidades de Peaky (0.2.5): se paga con HUESOS (las antiguas estrellas: normal y difícil cuentan por separado).
     Saldo = huesos ganados − gastados. 3 ramas × 4 casillas en orden; reiniciar cuesta 300 monedas y devuelve todo. */
  const PRECIOS_ARBOL = [15, 30, 60, 105], REINICIO_ARBOL = 300;
  const ARBOL = [
    { id: 'olfato', nombre: 'Olfato', casillas: [
      { id: 'hocico_fino', nombre: 'Hocico fino', texto: 'Si te paras unos segundos, brillan los grupos de 4 o más.' },
      { id: 'rastreadora', nombre: 'Rastreadora', texto: 'Ves el siguiente cubo que va a caer en cada columna.' },
      { id: 'buen_ojo', nombre: 'Buen ojo', texto: 'Una vez por nivel, Peaky te marca la mejor jugada.' },
      { id: 'instinto', nombre: 'Instinto', texto: 'Si no quedan jugadas, el tablero se baraja gratis sin gastar movimiento (sin ella cuesta 1).' }] },
    { id: 'fuerza', nombre: 'Fuerza', casillas: [
      { id: 'mordisco', nombre: 'Mordisco', texto: '+5 % de daño a los jefes.' },
      { id: 'cola_explosiva', nombre: 'Cola explosiva', texto: 'Los grupos de 4 tienen un 25 % de probabilidad de dar un cohete.' },
      { id: 'ladrido', nombre: 'Ladrido', texto: 'Los jefes empiezan con un 3 % menos de vida.' },
      { id: 'furia', nombre: 'Furia de Peaky', texto: 'Tras 3 combinaciones de reliquias seguidas, la siguiente hace el doble.' }] },
    { id: 'corazon', nombre: 'Corazón', casillas: [
      { id: 'merienda', nombre: 'Merienda', texto: '+1 movimiento al empezar cada nivel.' },
      { id: 'hucha', nombre: 'Hucha', texto: '+10 % de monedas por nivel.' },
      { id: 'segunda_oportunidad', nombre: 'Segunda oportunidad', texto: 'Una vez por nivel, al quedarte sin movimientos, +3 gratis.' },
      { id: 'mimos', nombre: 'Mimos de Anabel', texto: 'Una ayuda global al azar de regalo cada 10 niveles superados.' }] }
  ];
  ARBOL.forEach(r => r.casillas.forEach((c, i) => { c.rama = r.id; c.pos = i; c.precio = PRECIOS_ARBOL[i]; }));
  const casillaArbol = id => { for (const r of ARBOL) for (const c of r.casillas) if (c.id === id) return c; return null; };
  function huesosTotales(perfil) { let s = 0; for (const k of Object.keys(perfil.niveles)) { const r = perfil.niveles[k]; s += (r.estrellas || 0) + ((r.dificil && r.dificil.estrellas) || 0); } const bono = bonosCasa(perfil).huesos; return bono > 0 ? Math.floor(s * (1 + bono) + 1e-9) : s; }
  const huesosSaldo = perfil => huesosTotales(perfil) - ((perfil.arbol && perfil.arbol.gastado) || 0);
  function estadoCasilla(perfil, id) {
    const c = casillaArbol(id); if (!c) return 'no';
    const ap = (perfil.arbol && perfil.arbol.aprendidas) || [];
    if (ap.includes(id)) return 'aprendida';
    const prev = c.pos > 0 ? ARBOL.find(r => r.id === c.rama).casillas[c.pos - 1].id : null;
    if (prev && !ap.includes(prev)) return 'bloqueada';
    return huesosSaldo(perfil) >= c.precio ? 'disponible' : 'faltan';
  }
  function aprender(perfil, id) { if (estadoCasilla(perfil, id) !== 'disponible') return false; perfil.arbol.aprendidas.push(id); perfil.arbol.gastado += casillaArbol(id).precio; return true; }
  // 0.2.9: el reinicio devuelve también los huesos de las Mejoras de Peaky (y las deja a 0)
  const hayMejoras = perfil => !!(perfil.arbol && perfil.arbol.mejoras && Object.values(perfil.arbol.mejoras).some(v => v > 0));
  function reiniciarArbol(perfil) { if (perfil.monedas < REINICIO_ARBOL || !perfil.arbol || !(perfil.arbol.aprendidas.length || hayMejoras(perfil))) return false; perfil.monedas -= REINICIO_ARBOL; perfil.arbol.aprendidas = []; perfil.arbol.gastado = 0; perfil.arbol.mejoras = { ladrido_sonico: 0, pelaje_duro: 0 }; return true; }
  const mejoraDe = id => MEJORAS.find(m => m.id === id) || null;
  const nivelMejoraPerfil = (perfil, id) => (perfil.arbol && perfil.arbol.mejoras && perfil.arbol.mejoras[id]) || 0;
  const precioMejora = (perfil, id) => { const l = nivelMejoraPerfil(perfil, id); return l >= 5 ? null : PRECIOS_MEJORA[l]; };
  function estadoMejora(perfil, id) { if (!mejoraDe(id)) return 'no'; const pr = precioMejora(perfil, id); return pr == null ? 'maximo' : huesosSaldo(perfil) >= pr ? 'disponible' : 'faltan'; }
  function subirMejora(perfil, id) { if (estadoMejora(perfil, id) !== 'disponible') return false; const pr = precioMejora(perfil, id); perfil.arbol.mejoras = perfil.arbol.mejoras || { ladrido_sonico: 0, pelaje_duro: 0 }; perfil.arbol.mejoras[id] = nivelMejoraPerfil(perfil, id) + 1; perfil.arbol.gastado += pr; return true; }
  const mejorasDe = perfil => ({ ladrido_sonico: nivelMejoraPerfil(perfil, 'ladrido_sonico'), pelaje_duro: nivelMejoraPerfil(perfil, 'pelaje_duro') });
  const arbolDe = perfil => ((perfil && perfil.arbol && perfil.arbol.aprendidas) || []).slice();
  function revisarStickers(perfil) {
    perfil.stickers = Array.isArray(perfil.stickers) ? perfil.stickers : []; const nuevos = [];
    for (const S of STICKERS) if (!perfil.stickers.includes(S.id) && stickerGanado(perfil, S.id)) { perfil.stickers.push(S.id); if (S.id !== 'prehistoria') nuevos.push(S.id); }
    return nuevos;
  }
  const totalEstrellas = (perfil, mundo) => Object.keys(perfil.niveles).reduce((s, k) => { const [m, n] = k.split('-').map(Number); return (mundo && m !== mundo) ? s : s + estrellasNivel(perfil, m, n); }, 0);

  /* ===== 0.2.7 · Cazadora de chuches (modo infinito) =====
     Se abre al vencer al jefe final de Grecia y Roma (mundo 3). 3 ayudas elegidas de las desbloqueadas en la historia, 1 uso de cada una al empezar
     y +1 uso de una de ellas cada 3 niveles. Niveles encadenados: los movimientos sobrantes pasan al siguiente. Jefe cada 10 niveles.
     Fondo, bloques y obstáculos rotan de mundo cada 10 niveles, solo entre mundos abiertos. Una sola dificultad. */
  const CAZ = { precioSeguir: 150, movsSeguir: 3, chuchesNivel: 1, chuchesJefe: 5, movMin: 9, factorMov: 0.68, factorMovD: 0.10, factorMovJefe: 0.72 };   // 0.3.1: ~15 % menos movimientos (normales 0.85 × (0.8 − 0.12·d); jefes 0.85 × 0.85)
  const cazadoraDesbloqueada = perfil => mundoDesbloqueado(perfil, 4);
  const ayudasCazadora = perfil => COMUNES.concat(MUNDOS.flatMap(M => M.habilidades).filter(id => (perfil.desbloqueadas || []).includes(id) && habilidadDesbloqueada(perfil, id)));
  const seleccionValida = (perfil, sel) => Array.isArray(sel) && sel.length === 3 && new Set(sel).size === 3 && sel.every(id => ayudasCazadora(perfil).includes(id));
  function guardarSeleccion(perfil, sel) { if (!seleccionValida(perfil, sel)) return false; perfil.cazadora = perfil.cazadora || {}; perfil.cazadora.seleccion = sel.slice(); return true; }
  const mundosCazadora = perfil => MUNDOS.filter(M => mundoDesbloqueado(perfil, M.id)).map(M => M.id);
  const mundoDeNivelCaz = (C, k) => { const ms = C.mundos; return ms[Math.floor((k - 1) / 10) % ms.length]; };
  function nivelCazadora(C, k) {
    const mundo = mundoDeNivelCaz(C, k), az = AZ().crear(C.semilla + '-n' + k);
    const d = Math.min(1, (k - 1) / 120);
    if (k % 10 === 0) {
      const posibles = C.mundos.flatMap(m => Object.values(MUNDOS.find(x => x.id === m).jefes));
      const jefe = posibles[az.entero(0, posibles.length - 1)], J0 = JEFES[jefe], Mj = MUNDOS.find(x => Object.values(x.jefes).includes(jefe));
      const ncol = k < 30 ? 5 : 6, colores = ORDEN_COLORES.slice(0, ncol); if (!colores.includes(J0.debil)) colores[colores.length - 1] = J0.debil;
      const N = { cazadora: true, nivelCaz: k, mundo: Mj.id, n: k, id: 'caz-' + k, modo: 'normal', ancho: 8, alto: 9, colores, semilla: C.semilla + '-n' + k, piedras: [], jefe, obstaculo: Mj.obstaculo.id,
        movimientos: Math.max(CAZ.movMin, Math.round(DIF.jefeMov[jefe] * CAZ.factorMovJefe)), objetivos: [{ tipo: 'jefe', jefe }], pv: Math.round(J0.pv * (0.8 + 0.06 * (k / 10 - 1)) * (J0.mini ? 1 : 0.9)) };
      N.movBase = N.movimientos; N.marca3 = Infinity; return N;
    }
    let base = 1 + Math.floor(az.siguiente() * 22) + Math.floor(d * 14); if (base === 25) base = 24;
    const N = generarNivel(mundo, Math.min(48, base), 'normal');
    N.cazadora = true; N.nivelCaz = k; N.n = k; N.id = 'caz-' + k; N.semilla = C.semilla + '-n' + k;
    N.movimientos = Math.max(CAZ.movMin, Math.round(N.movimientos * (CAZ.factorMov - CAZ.factorMovD * d)));
    // 0.2.8: los objetivos de obstáculos (piedra, hielo, arenisca) NO se reescalan: nunca pueden pedir más de los que hay en el tablero
    for (const o of N.objetivos) if (o.cantidad && o.tipo === 'color') o.cantidad = Math.max(8, Math.round(o.cantidad * (0.7 + 0.25 * d) / 5) * 5);
    N.movBase = N.movimientos; N.marca3 = Infinity; return N;
  }
  function crearCazadora(perfil, semilla) {
    const sel = (perfil.cazadora && perfil.cazadora.seleccion) || [];
    const C = { sel: sel.slice(), mundos: mundosCazadora(perfil), semilla: String(semilla != null ? semilla : Date.now()), nivel: 1, puntos: 0, chuches: 0, superados: 0,
      stock: {}, seguida: false, terminada: false, arbol: arbolDe(perfil), mejoras: mejorasDe(perfil), bonosCasa: bonosCasa(perfil), sobran: 0 };
    for (const id of sel) C.stock[id] = 1;
    C.N = nivelCazadora(C, 1); return C;
  }
  function crearPartidaCazadora(C, sobran = 0) {
    const P = crearPartida(C.N, C.N.semilla, { arbol: C.arbol, mejoras: C.mejoras, bonosCasa: C.bonosCasa || {} });
    if (P.jefe) { P.jefe.pv = P.jefe.pvMax = C.N.pv; P.objetivos[0].falta = C.N.pv; }
    P.movimientos += sobran; P.cazadora = C; return P;
  }
  function ganarNivelCazadora(perfil, C, P) {
    const jefe = !!P.jefe, chBase = jefe ? CAZ.chuchesJefe : CAZ.chuchesNivel;
    const bonoCh = bonosCasa(perfil).chuches;
    let extraCh = 0;
    if (bonoCh > 0) { const acc = (perfil.casaChuchesFrac || 0) + chBase * bonoCh; extraCh = Math.floor(acc + 1e-9); perfil.casaChuchesFrac = +(acc - extraCh).toFixed(4); }
    const ch = chBase + extraCh;
    C.puntos += P.puntos; C.chuches += ch; C.superados = C.N.nivelCaz; C.sobran = P.movFin != null ? P.movFin : P.movimientos;
    perfil.chuches = (perfil.chuches || 0) + ch;
    const cz = perfil.cazadora || (perfil.cazadora = { seleccion: [], recordNivel: 0, recordPuntos: 0, stickers: [] });
    const recNivel = C.superados > (cz.recordNivel || 0), recPuntos = C.puntos > (cz.recordPuntos || 0);
    if (recNivel) cz.recordNivel = C.superados; if (recPuntos) cz.recordPuntos = C.puntos;
    cz.stickers = cz.stickers || []; const nuevos = [];
    for (const n of [50, 100]) if (C.superados >= n && !cz.stickers.includes('cazadora-' + n)) { cz.stickers.push('cazadora-' + n); nuevos.push(n); }
    return { chuches: ch, jefe, recNivel, recPuntos, stickers: nuevos, elegirExtra: C.superados % 3 === 0, sobran: C.sobran };
  }
  function darUsoExtra(C, id) { if (!C.sel.includes(id)) return false; C.stock[id] = (C.stock[id] || 0) + 1; return true; }
  function siguienteNivelCazadora(C) { C.nivel = C.superados + 1; C.N = nivelCazadora(C, C.nivel); return crearPartidaCazadora(C, C.sobran || 0); }
  function puedeSeguirCazadora(perfil, C) { return !C.seguida && perfil.monedas >= CAZ.precioSeguir; }
  function seguirCazadora(perfil, C, P) { if (C.seguida || perfil.monedas < CAZ.precioSeguir || P.estado !== 'perdida') return false; perfil.monedas -= CAZ.precioSeguir; C.seguida = true; P.movimientos += CAZ.movsSeguir; P.estado = 'jugando'; return true; }
  function usarAyudaCazadora(C, P, id, x, y, extra) { if (!(C.stock[id] > 0)) return null; const antes = P.usosAyuda; const ev = usarPotenciador(P, id, x, y, extra); P.usosAyuda = antes; if (ev) C.stock[id]--; return ev; }

  /* ===== 0.3.0 · Partida rápida =====
     Se desbloquea UNA vez pagando RAPIDA.precio monedas (Jose lo subirá: solo hay que cambiar el número). Mapas cortos de 10-12 movimientos,
     uno detrás de otro, con el contador «Mapa N» (total de mapas jugados; sube aunque pierdas). Sin mapa, sin jefes y sin contar para la aventura.
     La puntuación va en ESTRELLAS (1-3 por mapa, solo para presumir). Premios: en cada tanda de 5 mapas ganados, 4 dan pocas monedas y 1 una Peaky chuche
     (al azar dentro de la tanda, kk-tandas). Ayudas: las 3 comunes (del inventario) y las pasivas del árbol y las Mejoras de Peaky. */
  const RAPIDA = { precio: 200, monedas: 10, tanda: 5, chuchesTanda: 1, movs: [10, 12], porMov: 2.5, marca: 140 };
  function rapidaNueva() { return { desbloqueada: false, mapas: 0, ganados: 0, estrellas: 0, recordSesion: 0, racha: 0, mejorRacha: 0, tanda: null }; }
  const rapidaDe = perfil => perfil.rapida || (perfil.rapida = rapidaNueva());
  const rapidaDesbloqueada = perfil => !!rapidaDe(perfil).desbloqueada;
  function desbloquearRapida(perfil) { const R = rapidaDe(perfil); if (R.desbloqueada) return true; if (perfil.monedas < RAPIDA.precio) return false; perfil.monedas -= RAPIDA.precio; R.desbloqueada = true; return true; }
  function nivelRapida(k) {
    const az = AZ().crear('rapida-' + k);
    const d = Math.min(1, (k - 1) / 80) * 0.6 + az.siguiente() * 0.4;   // sube poco a poco (hasta el mapa 80) y varía de un mapa a otro
    const ncol = d < 0.35 ? 4 : 5, colores = ORDEN_COLORES.slice(0, ncol);
    const movs = RAPIDA.movs[0] + az.entero(0, RAPIDA.movs[1] - RAPIDA.movs[0]);
    const N = { rapida: true, mapa: k, mundo: 1, n: k, id: 'rap-' + k, modo: 'normal', ancho: 8, alto: 9, colores, semilla: 'rapida-' + k, piedras: [], objetivos: [], jefe: null, obstaculo: 'piedra', movimientos: movs };
    const nObj = d < 0.3 ? 1 : 2, elegidos = az.barajar(colores.slice()).slice(0, nObj);
    const cant = Math.max(10, Math.round(movs * (8 / ncol) * RAPIDA.porMov * (0.42 + d * 0.16) * (nObj === 2 ? 0.8 : 1)));
    for (const c of elegidos) N.objetivos.push({ tipo: 'color', color: c, cantidad: cant });
    if (k % 3 === 0 && d >= 0.3) {   // uno de cada 3 mapas trae piedras
      const np = 3 + Math.floor(d * 3), usados = new Set();
      while (N.piedras.length < np) { const x = az.entero(0, 7), y = az.entero(4, 8), q = x + ',' + y; if (!usados.has(q)) { usados.add(q); N.piedras.push([x, y]); } }
      N.objetivos.push({ tipo: 'piedra', cantidad: np }); N.movimientos += 1;
    }
    N.movBase = N.movimientos; N.monedas = RAPIDA.monedas; N.marca3 = Math.round(RAPIDA.marca * N.movBase / 10) * 10;   // 3.ª estrella: puntos del mapa (sin bonus final)
    return N;
  }
  function crearPartidaRapida(perfil, k) { const N = nivelRapida(k); const P = crearPartida(N, N.semilla, { arbol: arbolDe(perfil), mejoras: mejorasDe(perfil), bonosCasa: bonosCasa(perfil) }); P.rapida = true; return P; }
  // Empieza el mapa siguiente: el contador sube ya (cuenta los mapas jugados, ganes o pierdas)
  function empezarMapaRapida(perfil) { const R = rapidaDe(perfil); R.mapas = (R.mapas || 0) + 1; return crearPartidaRapida(perfil, R.mapas); }
  // Al acabar un mapa (S = sesión en curso: estrellas y mapas desde que se entró). Devuelve lo ganado
  function terminarMapaRapida(perfil, P, S = {}) {
    const R = rapidaDe(perfil), gano = P.estado === 'ganada';
    S.mapas = (S.mapas || 0) + 1; S.estrellas = S.estrellas || 0; S.ganados = S.ganados || 0;
    if (!gano) { R.racha = 0; return { gano: false, estrellas: 0, monedas: 0, chuche: 0, mapa: P.N.mapa }; }
    if (P.movFin == null) P.movFin = P.movimientos;
    const est = estrellas(P);
    R.ganados = (R.ganados || 0) + 1; R.estrellas = (R.estrellas || 0) + est; R.racha = (R.racha || 0) + 1; R.mejorRacha = Math.max(R.mejorRacha || 0, R.racha);
    S.estrellas += est; S.ganados++;
    const record = S.estrellas > (R.recordSesion || 0); if (record) R.recordSesion = S.estrellas;
    const t = TANDAS().siguiente(R.tanda, { tamano: RAPIDA.tanda, especiales: RAPIDA.chuchesTanda, azar: P.azTanda || Math.random }); R.tanda = t.estado;
    let monedas = 0, chuche = 0;
    if (t.especial) { chuche = 1; perfil.chuches = (perfil.chuches || 0) + 1; }
    else { const bMon = bonosCasa(perfil).monedas; monedas = RAPIDA.monedas + (tiene(P, 'hucha') ? Math.round(RAPIDA.monedas * 0.1) : 0) + (bMon > 0 ? Math.round(RAPIDA.monedas * bMon) : 0); perfil.monedas += monedas; }
    return { gano: true, estrellas: est, monedas, chuche, record, racha: R.racha, mapa: P.N.mapa, posTanda: t.posicion };
  }
  /* ===== 0.3.0 · Final del juego: vencer a la Nave nodriza (mundo 10, nivel 50) =====
     Abre el TERCER hueco de modos del inicio (el modo nuevo se definirá más adelante). */
  const juegoTerminado = perfil => superado(perfil, 10, 50);
  /* ===== 0.3.1 · Modo prueba: partida aparte con todo desbloqueado y monedas y chuches de sobra ===== */
  function perfilPrueba() {
    const q = perfilNuevo();
    for (const M of MUNDOS) for (let n = 1; n <= M.niveles; n++) q.niveles[claveNivel(M.id, n)] = { estrellas: 3, puntos: 0, dificil: { estrellas: 3, puntos: 0 } };
    q.arbol.aprendidas = ARBOL.flatMap(r => r.casillas.map(c => c.id));
    q.arbol.mejoras = { ladrido_sonico: 5, pelaje_duro: 5 };
    q.monedas = 99999; q.chuches = 9999;
    for (const id of Object.keys(q.potenciadores)) q.potenciadores[id] = 99;
    q.rapida = Object.assign(rapidaNueva(), { desbloqueada: true });
    q.finalVisto = true;
    revisarDesbloqueos(q); revisarStickers(q);
    return q;
  }

  // ---------- 0.3.2 · Jefe infinito (Anubark) ----------
  // Constantes fáciles de ajustar. Tramos por DAÑO TOTAL acumulado (desde = daño a partir del cual empieza el tramo).
  //   ataques: tipos que puede elegir al azar en ese tramo ('piedra', 'piedra2' = piedra doble, 'blindado' = cubo blindado de 2 golpes,
  //   'candado' = cubo con candado de 1 golpe, 'mezcla' = dos tipos distintos en el mismo ataque). bloques: cuántos cubos afecta cada ataque.
  const INF = {
    nombre: 'Anubark', ancho: 8, alto: 9, colores: 5,
    ataqueCada: 4,            // ataca cada 4 movimientos, siempre igual (el ritmo no acelera)
    tramos: [
      { desde: 0,     cara: 'tranquilo', ataques: ['piedra'],                                                   bloques: 3 },
      { desde: 2500,  cara: 'molesto',   ataques: ['piedra', 'piedra2'],                                        bloques: 4 },
      { desde: 5500,  cara: 'enfadado',  ataques: ['piedra', 'piedra2', 'blindado'],                            bloques: 5 },
      { desde: 9000,  cara: 'furioso',   ataques: ['piedra', 'piedra2', 'blindado', 'candado'],                 bloques: 6 },
      { desde: 12000, cara: 'furioso',   ataques: ['piedra', 'piedra2', 'blindado', 'candado', 'mezcla'],       bloques: 7 },
      { desde: 16000, cara: 'furioso',   ataques: ['piedra', 'piedra2', 'blindado', 'candado', 'mezcla'],       bloques: 8 }
    ],
    // Medallas por tramo alcanzado (número de tramo, empezando en 1)
    medallas: [{ id: 'bronce', tramo: 2 }, { id: 'plata', tramo: 3 }, { id: 'oro', tramo: 4 }, { id: 'diamante', tramo: 5 }]
  };
  const NOMBRE_ATAQUE_INF = { piedra: 'piedra', piedra2: 'piedra doble', blindado: 'cubo blindado', candado: 'candados', mezcla: 'mezcla' };
  const infinitoDesbloqueado = perfil => juegoTerminado(perfil);   // al terminar Peaky aventuras (vencer a la Nave nodriza); el modo prueba lo tiene superado
  function infinitoDe(perfil) { if (!perfil.infinito || typeof perfil.infinito !== 'object') perfil.infinito = { record: 0, mejorTramo: 0, medalla: null, partidas: 0 }; return perfil.infinito; }
  function tramoInfinito(danio) { let t = 0; INF.tramos.forEach((T, i) => { if (danio >= T.desde) t = i; }); return t; }
  function medallaInfinito(tramo) { let m = null; for (const M of INF.medallas) if (tramo + 1 >= M.tramo) m = M.id; return m; }
  const ORDEN_MEDALLA = [null, 'bronce', 'plata', 'oro', 'diamante'];
  function nivelInfinito() {
    return { infinito: true, mundo: 2, n: 0, ancho: INF.ancho, alto: INF.alto, colores: ORDEN_COLORES.slice(0, INF.colores), movimientos: 999999, objetivos: [], jefe: null, semilla: 'inf' };
  }
  function crearPartidaInfinito(perfil, semilla) {
    const N = nivelInfinito();
    const P = crearPartida(N, semilla !== undefined ? semilla : Date.now(), { arbol: arbolDe(perfil), mejoras: mejorasDe(perfil), bonosCasa: bonosCasa(perfil) });
    P.infinito = true; P.danioTotal = 0; P.tramo = 0; P.ataquesInf = 0; P.T.sinBarajar = true; P.movimientos = 999999;
    P.jefe = { id: 'anubark', nombre: INF.nombre, infinito: true, pv: Infinity, pvMax: Infinity, fase: 1, debil: null, ataqueCada: INF.ataqueCada, cuenta: INF.ataqueCada };
    P.azInf = AZ().crear(String(semilla !== undefined ? semilla : Date.now()) + '-infinito');
    return P;
  }
  // Ataque de Anubark: elige al azar entre los ataques desbloqueados del tramo actual
  function ataqueInfinito(P) {
    const T = INF.tramos[P.tramo], tipo = T.ataques[Math.floor(P.azInf.siguiente() * T.ataques.length)] || T.ataques[0];
    const base = ['piedra', 'piedra2', 'blindado', 'candado'].filter(a => T.ataques.includes(a));
    let out;
    if (tipo === 'mezcla') {
      const a = base[Math.floor(P.azInf.siguiente() * base.length)]; let b = a;
      for (let i = 0; i < 10 && b === a && base.length > 1; i++) b = base[Math.floor(P.azInf.siguiente() * base.length)];
      const n1 = Math.ceil(T.bloques / 2);
      out = TB.petrificar(P.T, n1, a); const o2 = TB.petrificar(P.T, T.bloques - n1, b); for (const x of o2) out.push(x);
      out.tipos = [a, b];
    } else out = TB.petrificar(P.T, T.bloques, tipo);
    out.tipo = tipo; out.tramo = P.tramo + 1; P.ataquesInf++;
    return out;
  }
  // Después de cada jugada del Jefe infinito: daño acumulado, tramo, ataque a ritmo fijo y fin si no quedan jugadas
  function pasoInfinito(P, ev, cuentaMov) {
    let d = ev.danio || 0; if (ev.ladrido && ev.ladrido.danio) d += ev.ladrido.danio;
    P.danioTotal += d;
    const t = tramoInfinito(P.danioTotal);
    if (t > P.tramo) { P.tramo = t; ev.tramoNuevo = t + 1; }
    const J0 = P.jefe;
    if (cuentaMov && --J0.cuenta <= 0) {
      const lp = nivelMejora(P, 'pelaje_duro');
      if (lp && P.azPelaje.siguiente() < PELAJE_DURO[lp - 1]) ev.fallo = true; else ev.ataqueInf = ataqueInfinito(P);
      J0.cuenta = INF.ataqueCada;
    }
    if (!TB.hayJugada(P.T)) { P.estado = 'perdida'; ev.sinJugadas = true; }
    P.movimientos = 999999;
    ev.danioTotal = P.danioTotal;
  }
  // Fin de la partida: guarda récord (daño total), mejor tramo y mejor medalla. Devuelve el resumen.
  function terminarInfinito(perfil, P) {
    const I = infinitoDe(perfil), tramo = P.tramo, medalla = medallaInfinito(tramo), record = P.danioTotal > (I.record || 0);
    if (record) I.record = P.danioTotal;
    I.mejorTramo = Math.max(I.mejorTramo || 0, tramo + 1); I.partidas = (I.partidas || 0) + 1;
    const nuevaMedalla = !!medalla && ORDEN_MEDALLA.indexOf(medalla) > ORDEN_MEDALLA.indexOf(I.medalla || null);
    if (nuevaMedalla) I.medalla = medalla;
    return { danio: P.danioTotal, tramo: tramo + 1, medalla, record, nuevaMedalla, recordTotal: I.record, movimientos: P.usados, ataques: P.ataquesInf };
  }

  // ---------- 0.3.2 · La Casa de Peaky ----------
  // Se desbloquea a la vez que Cazadora de chuches (al pasar Grecia y Roma) y todo se compra con Peaky chuches (perfil.chuches).
  const CASA = {
    precios: { sencilla: 15, chula: 40, lujo: 100 },
    calidades: ['sencilla', 'chula', 'lujo'],
    nombresCalidad: { sencilla: 'Sencilla', chula: 'Chula', lujo: 'De lujo' },
    huecos: [
      { id: 'cama',     nombre: 'Cama',     pose: 'durmiendo' },
      { id: 'comedero', nombre: 'Comedero', pose: 'comiendo' },
      { id: 'juguetes', nombre: 'Juguetes', pose: 'jugando' },
      { id: 'sofa',     nombre: 'Sofá',     pose: null },
      { id: 'alfombra', nombre: 'Alfombra', pose: null },
      { id: 'cuadro',   nombre: 'Cuadro',   pose: null }
    ],
    poses: ['quieta', 'durmiendo', 'comiendo', 'jugando'],
    bonos: {
      cama:     { tipo: 'movs',    valores: { sencilla: 1,    chula: 2,    lujo: 3    }, corto: 'Movs',    desc: 'Movimientos extra al empezar cada nivel' },
      comedero: { tipo: 'chuches', valores: { sencilla: 0.10, chula: 0.25, lujo: 0.50 }, corto: 'Chuches', desc: 'Más Peaky chuches en Cazadora' },
      juguetes: { tipo: 'danio',   valores: { sencilla: 0.05, chula: 0.12, lujo: 0.20 }, corto: 'Daño',    desc: 'Más daño a jefes y Jefe infinito' },
      sofa:     { tipo: 'monedas', valores: { sencilla: 0.10, chula: 0.20, lujo: 0.35 }, corto: 'Monedas', desc: 'Más monedas al ganar niveles' },
      alfombra: { tipo: 'puntos',  valores: { sencilla: 0.08, chula: 0.15, lujo: 0.25 }, corto: 'Puntos',  desc: 'Más puntos en combos y cascadas' },
      cuadro:   { tipo: 'huesos',  valores: { sencilla: 0.10, chula: 0.20, lujo: 0.35 }, corto: 'Huesos',  desc: 'Más huesos de recompensa' }
    }
  };
  function mejorCalidadCasa(perfil, huecoId) {
    if (!perfil || !perfil.casa || !perfil.casa.comprados) return null;
    const comp = perfil.casa.comprados[huecoId];
    if (!Array.isArray(comp) || !comp.length) return null;
    for (let i = CASA.calidades.length - 1; i >= 0; i--) if (comp.includes(CASA.calidades[i])) return CASA.calidades[i];
    return null;
  }
  function etiquetaBonoCasa(huecoId, calidad) {
    const b = CASA.bonos[huecoId]; if (!b || !calidad || b.valores[calidad] == null) return '';
    const v = b.valores[calidad];
    if (b.tipo === 'movs') return '+' + v + ' mov';
    return '+' + Math.round(v * 100) + '% ' + b.corto.toLowerCase();
  }
  function bonosCasa(perfil) {
    const out = { movs: 0, chuches: 0, danio: 0, monedas: 0, puntos: 0, huesos: 0 };
    if (!perfil || !perfil.casa || !perfil.casa.comprados) return out;
    for (const h of CASA.huecos) {
      const best = mejorCalidadCasa(perfil, h.id), b = CASA.bonos[h.id];
      if (best && b) out[b.tipo] = b.valores[best];
    }
    return out;
  }
  const casaDesbloqueada = perfil => cazadoraDesbloqueada(perfil);
  function casaNueva() {
    const comprados = {}, equipados = {};
    for (const h of CASA.huecos) { comprados[h.id] = []; equipados[h.id] = null; }
    return { comprados, equipados, pose: 'quieta' };
  }
  function casaDe(perfil) {
    const raw = (perfil.casa && typeof perfil.casa === 'object') ? perfil.casa : {};
    const c = { comprados: {}, equipados: {}, pose: CASA.poses.includes(raw.pose) ? raw.pose : 'quieta' };
    for (const h of CASA.huecos) {
      const comp = (raw.comprados && Array.isArray(raw.comprados[h.id])) ? raw.comprados[h.id].filter(q => CASA.calidades.includes(q)) : [];
      c.comprados[h.id] = [...new Set(comp)];
      const eq = raw.equipados && raw.equipados[h.id];
      c.equipados[h.id] = (eq && c.comprados[h.id].includes(eq)) ? eq : null;
    }
    perfil.casa = c;
    if (!posesDisponiblesCasa(perfil).includes(c.pose)) c.pose = 'quieta';
    return c;
  }
  function posesDisponiblesCasa(perfil) {
    const c = (perfil.casa && perfil.casa.equipados) ? perfil.casa : casaNueva();
    const out = ['quieta'];
    if (c.equipados.cama) out.push('durmiendo');
    if (c.equipados.comedero) out.push('comiendo');
    if (c.equipados.juguetes) out.push('jugando');
    return out;
  }
  function comprarMueble(perfil, huecoId, calidad) {
    const H = CASA.huecos.find(h => h.id === huecoId);
    if (!H || !CASA.calidades.includes(calidad)) return { ok: false, motivo: 'invalido' };
    const C = casaDe(perfil);
    if (C.comprados[huecoId].includes(calidad)) return { ok: false, motivo: 'ya_comprado' };
    const precio = CASA.precios[calidad];
    if ((perfil.chuches || 0) < precio) return { ok: false, motivo: 'sin_chuches', precio };
    perfil.chuches -= precio;
    C.comprados[huecoId].push(calidad);
    C.equipados[huecoId] = calidad;
    if (H.pose) C.pose = H.pose;
    return { ok: true, precio, pose: C.pose };
  }
  function equiparMueble(perfil, huecoId, calidad) {
    const H = CASA.huecos.find(h => h.id === huecoId);
    if (!H) return false;
    const C = casaDe(perfil);
    if (calidad === null) {
      C.equipados[huecoId] = null;
      if (!posesDisponiblesCasa(perfil).includes(C.pose)) C.pose = 'quieta';
      return true;
    }
    if (!CASA.calidades.includes(calidad) || !C.comprados[huecoId].includes(calidad)) return false;
    C.equipados[huecoId] = calidad;
    if (H.pose) C.pose = H.pose;
    return true;
  }
  function siguientePoseCasa(perfil) {
    const C = casaDe(perfil);
    const disp = posesDisponiblesCasa(perfil);
    const idx = disp.indexOf(C.pose);
    C.pose = disp[(idx + 1) % disp.length];
    return C.pose;
  }
  const esFinalDelJuego = N => !!N && !N.cazadora && !N.rapida && N.mundo === 10 && N.n === 50;

  const API = { CASA, casaDesbloqueada, casaNueva, casaDe, posesDisponiblesCasa, comprarMueble, equiparMueble, siguientePoseCasa, mejorCalidadCasa, etiquetaBonoCasa, bonosCasa, esComboOCascada, INF, NOMBRE_ATAQUE_INF, infinitoDesbloqueado, infinitoDe, tramoInfinito, medallaInfinito, nivelInfinito, crearPartidaInfinito, ataqueInfinito, terminarInfinito, RAPIDA, rapidaNueva, rapidaDe, rapidaDesbloqueada, desbloquearRapida, nivelRapida, crearPartidaRapida, empezarMapaRapida, terminarMapaRapida, juegoTerminado, esFinalDelJuego, perfilPrueba, CAPAS, MEJORAS, PRECIOS_MEJORA, LADRIDO_SONICO, PELAJE_DURO, mejoraDe, nivelMejoraPerfil, precioMejora, estadoMejora, subirMejora, mejorasDe, hayMejoras, ataqueJefe, ATAQUES, MECANICAS, ARBOL, PRECIOS_ARBOL, REINICIO_ARBOL, casillaArbol, huesosTotales, huesosSaldo, estadoCasilla, aprender, reiniciarArbol, arbolDe, tiene, STICKERS, stickerGanado, revisarStickers, AYUDA, nivelGlobal, DIF, MODOS, EPOCAS, HABILIDADES, COMUNES, marcarSuperado, PUNTOS, puntosDe, deslizar, pasoFinal, terminarFinal, COLORES, ORDEN_COLORES, JEFES, MUNDOS, DANIO, POTENCIADORES, TIENDA, MOVS_EXTRA, multGrupo,
    CAZ, cazadoraDesbloqueada, ayudasCazadora, seleccionValida, guardarSeleccion, mundosCazadora, nivelCazadora, crearCazadora, crearPartidaCazadora, ganarNivelCazadora, darUsoExtra, siguienteNivelCazadora, puedeSeguirCazadora, seguirCazadora, usarAyudaCazadora, monedasBase, generarNivel, nivelesDe, crearJefe, danioJefe, crearPartida, tocar, usarPotenciador, sumarMovimientos, estrellas,
    perfilNuevo, validarPerfil, migrar, claveNivel, registro, estrellasNivel, superado, mundoDesbloqueado, mundoActual, nivelDesbloqueado, nivelActual,
    habilidadDesbloqueada, revisarDesbloqueos, habilidadesDe, aplicarResultado, comprar, gastarPotenciador, totalEstrellas };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else g.PBJuego = API;
})(typeof window !== 'undefined' ? window : globalThis);
