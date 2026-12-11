// V60.15.0 · Menú Pro y Optimizado (reciclaje DOM, sin blur 100vw, banco de cristales e insignia de banda sonora).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const NS = load();

test('V60.15.0: HTML, CSS y JS integran el menú Pro (Banco, Banda Sonora, reciclaje DOM y fondo GPU sin blur 100vw)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css/v60_pro.css'), 'utf8');
  const uiJs = fs.readFileSync(path.join(ROOT, 'js/app/ui.js'), 'utf8');
  const mainJs = fs.readFileSync(path.join(ROOT, 'js/app/main.js'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

  // Elementos nuevos del menú Pro
  assert.ok(html.includes('id="menuBank"'), 'HTML debe incluir contador #menuBank en el encabezado');
  assert.ok(html.includes('id="worldTrack"'), 'HTML debe incluir insignia #worldTrack en worldHero');
  assert.ok(html.includes('css/v60_pro.css?v='), 'HTML debe versionar v60_pro.css');
  assert.ok(sw.includes('"css/v60_pro.css?v='), 'sw.js debe precargar v60_pro.css');

  // Optimizaciones de rendimiento
  assert.ok(!css.includes('blur(1.5px)'), 'css/v60_pro.css no debe aplicar blur() sobre la capa animada de 100vw');
  assert.ok(css.includes('contain:layout style'), 'css/v60_pro.css debe aislar layout/style en el menú');
  assert.ok(uiJs.includes('missionBtnCache'), 'ui.js debe reciclar nodos DOM de tarjetas de mundo');
  assert.ok(uiJs.includes('worldTracks'), 'ui.js debe mostrar la pista musical de cada mundo');
  assert.ok(!uiJs.includes('void menuEl.offsetWidth'), 'ui.js no debe forzar reflow síncrono al cambiar de mundo');
  assert.ok(mainJs.includes('lastMenuPaint >= 1200'), 'main.js debe reducir repintados del canvas detrás del menú opaco');
});
