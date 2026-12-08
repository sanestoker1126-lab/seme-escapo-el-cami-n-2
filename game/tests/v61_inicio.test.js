// V61.0.0 · EL INICIO: prólogo en la escuela y de noche (posada larga), una sola noche hasta el mercado, menú en el
// orden de la historia con fila EXTRAS · DESAFÍOS y textos visibles sin la marca Roblox.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');
const NS = load();
require('../js/core/toxifamilia.js');
const M = NS.TOXIFAMILIA;
const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const SETS = ['SCENES', 'EPILOGUE', 'MARINO', 'GDL_TRANSITION', 'CALZADA', 'CALZADA_FIN', 'ESPACIO', 'PARAFALLS'];
const fxOf = (s) => (s.fx == null ? [] : [].concat(s.fx));
const scene = (set, id) => M.validate(M[set]).find((s) => s.id === id);

test('V61: el prólogo pasa entero en la escuela (campana → base → objetivo → azotea)', () => {
  assert.deepEqual(M.validate(M.SCENES).map((s) => s.id), ['esc_aula_inicio', 'e1_sombras', 'e3_start', 'esc_azotea']);
  // Las escenas del mercado (ropa de calle y lluvia) van al llegar al centro, después de cambiarse en el camión.
  assert.deepEqual(M.validate(M.GDL_TRANSITION).map((s) => s.id), ['gdl_salida', 'gdl_camion', 'gdl_llegada', 'e2_mercado', 'e2_voz', 'e2_usb', 'gdl_terraza']);
  // El objetivo se da en el mismo salón donde sonó la campana: mismo fondo y misma franja de suelo.
  const a = scene('SCENES', 'esc_aula_inicio'), b = scene('SCENES', 'e3_start');
  assert.equal(b.background, a.background);
  assert.deepEqual(M.CONTACTS.e3_start, M.CONTACTS.esc_aula_inicio);
  assert.deepEqual(scene('SCENES', 'esc_azotea').nextMission, { mission: 0, tramo: 0 });
});

test('V61: ninguna etiqueta de escena trae notas de producción del guion', () => {
  for (const set of SETS) for (const s of M.validate(M[set])) {
    assert.doesNotMatch(String(s.tag || ''), /ESCENA \d|CLOSE-UP|ZUMBIDO/i, set + ' · ' + s.id);
  }
});

test('V61: horario canónico de la posada larga (21:22 campana, 21:30 portón, 21:40 última Ruta 6, 21:45 reloj)', () => {
  const ST = NS.STORY;
  assert.match(ST.INTRO[0].tag, /21:22/);
  assert.match(scene('SCENES', 'esc_aula_inicio').tag, /21:22/);
  assert.ok(ST.SIGNS.story.some((t) => /21:30/.test(t)), 'letrero del portón');
  assert.ok(ST.SIGNS.story.some((t) => /RUTA 6.*21:40/.test(t)), 'letrero de la última salida');
  assert.match(read('js/app/toxifamilia_cinematic.js'), /'21:45 HRS'/);
  // Ya no quedan horas de mañana del guion viejo en los textos de la historia.
  for (const f of ['js/core/story.js', 'js/core/toxifamilia.js', 'js/core/levels.js', 'js/app/ui.js']) {
    assert.doesNotMatch(read(f), /\b(6:52|7:00|7:15)\b/, f);
  }
});

test('V61: una sola noche de la campana al mercado (cinemáticas con fx noche y escuela jugable de noche)', () => {
  for (const [set, id] of [['SCENES', 'esc_aula_inicio'], ['SCENES', 'e3_start'], ['GDL_TRANSITION', 'gdl_salida'], ['GDL_TRANSITION', 'gdl_camion'],
    ['GDL_TRANSITION', 'gdl_llegada'], ['GDL_TRANSITION', 'e2_mercado'], ['GDL_TRANSITION', 'e2_voz'], ['GDL_TRANSITION', 'e2_usb']]) {
    assert.ok(fxOf(scene(set, id)).includes('noche'), set + ' · ' + id);
  }
  for (const id of ['e2_mercado', 'e2_voz', 'e2_usb']) assert.ok(fxOf(scene('GDL_TRANSITION', id)).includes('lluvia'), id + ' conserva la lluvia');
  const school = NS.LEVELS.MISSIONS[0];
  assert.equal(school.id, 'escuela');
  assert.ok(school.levels.every((d) => d.night === true), 'los tres tramos de la escuela');
  // El arte de la escuela se dibuja por páginas de profundidad (no usa tint): la noche la pone gradeNight en render.js.
  const render = read('js/app/render.js');
  assert.match(render, /if \(schoolAtNight\(W\)\) gradeNight\(V\);/);
  assert.match(read('css/toxifamilia.css'), /\.toxi-noche \.toxi-tint\{display:block/);
  assert.match(read('js/app/toxifamilia_cinematic.js'), /classList\.toggle\('toxi-noche', has\('noche'\)\)/);
  // No se colaron palabras de otra hora del día en los textos del inicio.
  for (const id of ['esc_aula_inicio', 'e1_sombras', 'e3_start', 'esc_azotea']) {
    const s = scene('SCENES', id);
    assert.doesNotMatch([s.tag, s.title, s.text].join(' '), /mediod[ií]a|amanecer|atardecer|ma[ñn]ana/i, id);
  }
});

test('V61: menú en el orden de la historia, fila EXTRAS al final y detalle correcto de cada extra', () => {
  const nodes = new Map();
  function element() {
    return { children: [], dataset: {}, style: {}, className: '', textContent: '',
      set innerHTML(v) { this.children = []; this.html = v; }, get innerHTML() { return this.html; },
      appendChild(x) { this.children.push(x); }, addEventListener() {}, setAttribute(k, v) { this['attr_' + k] = v; }, querySelector() { return null; } };
  }
  global.document = { getElementById(id) { if (!nodes.has(id)) nodes.set(id, element()); return nodes.get(id); }, createElement: element, querySelectorAll() { return []; }, addEventListener() {} };
  try {
    require('../js/app/ui.js');
    const ui = NS.UI.createUI({ click() {}, start() {} }), G = NS.Game.createGame({});
    ui.paintMenu(G, { freeSelect: false, difficulty: 'normal' });
    const cards = nodes.get('missions').children;
    assert.deepEqual(cards.map((b) => b.dataset.m), ['escuela', 'guadalajara', 'calzada', 'submarino', 'espacial', 'parafalls', 'motocross', 'huentitan', 'metro_l3']);
    assert.deepEqual(cards.map((b) => / extra\b/.test(b.className)), [false, false, false, false, false, false, true, true, true]);
    for (const id of ['huentitan', 'metro_l3', 'motocross']) {
      const b = cards.find((c) => c.dataset.m === id);
      b.onclick();
      assert.equal(nodes.get('worldKicker').textContent, 'EXTRA · DESAFÍO', id);
      assert.match(b['attr_aria-label'], /^Desafío extra: /, id);
      // V61: Huentitán y Metro L3 son `special`, pero no son la persecución de La Calzada.
      assert.doesNotMatch(nodes.get('tramoInfo').innerHTML, /AVENIDA ALCALDE|PERSECUCI[ÓO]N/, id);
    }
    cards.find((c) => c.dataset.m === 'calzada').onclick();
    assert.equal(nodes.get('worldKicker').textContent, 'MISIÓN ESPECIAL');
    assert.match(nodes.get('tramoInfo').innerHTML, /PERSECUCI[ÓO]N/);
    cards.find((c) => c.dataset.m === 'submarino').onclick();
    assert.equal(nodes.get('worldKicker').textContent, 'MUNDO 03 / 05');
  } finally { delete global.document; }
  const html = read('Se_Me_Fue_El_Camion.html'), sw = read('sw.js'), css = read('css/v61_inicio.css');
  assert.ok(html.includes('<link rel="stylesheet" href="css/v61_inicio.css?v=61.0.0">'));
  assert.ok(sw.includes('"css/v61_inicio.css?v=61.0.0"'));
  assert.ok(html.indexOf('css/v60_2_cine.css') < html.indexOf('css/v61_inicio.css'), 'la hoja V61 va al final (gana la cascada)');
  assert.match(css, /#menu #missions::after\{content:'EXTRAS · DESAFÍOS'/);
  // JUGAR fijo solo en teléfonos en retrato; sin «contain: layout» en .menuBody (si no, el botón se fija a él).
  assert.match(css, /@media\(orientation:portrait\) and \(max-width:600px\)\{\s*\/\*[^*]*\*\/\s*#menu \.menuBody\{contain:style\}/);
  assert.match(css, /#menu #start\{position:fixed;/);
  // Con la entrada V60 (transform + fill both) .menuBody sería el bloque contenedor de la barra durante body.menuEnter.
  assert.match(css, /body\.menuEnter #menu \.menuBody\{animation-name:v61Fade\}/);
  assert.match(css, /@keyframes v61Fade\{from\{opacity:0\}to\{opacity:1\}\}/);
});

test('V61: los textos que ve la jugadora no dicen «Roblox» (ids, archivos y arte se quedan igual)', () => {
  const LIT = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g;
  const INTERNAL = /assets\/|\.webp|\.png|\.js\b|schema|roblox_|_roblox|ROBLOX_|_ROBLOX|^.robloxPunch.$/;
  const files = [];
  for (const dir of ['js/core', 'js/app']) for (const f of fs.readdirSync(path.join(ROOT, dir))) if (f.endsWith('.js')) files.push(dir + '/' + f);
  const found = [];
  for (const f of files) {
    const src = read(f);
    for (const m of src.matchAll(LIT)) if (/roblox/i.test(m[0]) && !INTERNAL.test(m[0])) found.push(f + ': ' + m[0]);
  }
  assert.deepEqual(found, []);
  // Texto del HTML (sin contar las rutas de los scripts).
  const visible = read('Se_Me_Fue_El_Camion.html').split('\n').filter((l) => !/<script|<link|src=/.test(l)).join('\n');
  assert.doesNotMatch(visible, /roblox/i);
  assert.equal(scene('PARAFALLS', 'pf_llegada').lines[0].text, '¡Wow! ¡Estamos dentro del mundo de bloques!');
  assert.deepEqual(NS.ParafallsBuilds.PLANS.map((p) => p.label), ['PUENTE BLOX', 'ELEVADOR BLOX', 'PASADIZO SECRETO']);
});

test('V61.0.0: versión, caché PWA y módulos renovados', () => {
  const html = read('Se_Me_Fue_El_Camion.html'), sw = read('sw.js');
  assert.equal(NS.CONFIG.version, '61.0.0');
  assert.equal(NS.CONFIG.build, 'v61-0-0-inicio');
  assert.match(sw, /CACHE_PREFIX \+ '61\.0\.0'/);
  for (const f of ['js/core/config.js', 'js/core/story.js', 'js/core/levels.js', 'js/core/toxifamilia.js', 'js/core/game.js', 'js/core/parafalls_builds.js',
    'js/core/parafalls_roblox.js', 'js/app/render.js', 'js/app/ui.js', 'js/app/toxifamilia_cinematic.js']) {
    assert.ok(html.includes('<script src="' + f + '?v=61.0.0"></script>'), 'HTML: ' + f);
    assert.match(sw, new RegExp('["\']' + f.replace(/[.]/g, '\\.') + '\\?v=61\\.0\\.0["\']'), 'PWA: ' + f);   // CODE usa " y EXTRA_CODE usa '
  }
  assert.ok(html.includes('<link rel="stylesheet" href="css/toxifamilia.css?v=61.0.0">'));
  assert.ok(sw.includes('"css/toxifamilia.css?v=61.0.0"'));
  // El fondo del salón se limpió (sin el grafiti ilegible) y sigue en el precache con la misma ruta.
  assert.ok(sw.includes("'assets/backgrounds/secretos/aula_escolar_oculta.webp'"));
});
