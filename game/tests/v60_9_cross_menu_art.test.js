// V60.9.0 · Manejo simplificado de Cross (ACELERAR + ATRÁS + ADELANTE), menú despejado,
// frames de moto de cross, nubes parallax en Parafalls y 6 nuevos frames de Sofía.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.resolve(__dirname, '..');
const NS = load();
const DT = NS.CONFIG.sim.fixedDt;

test('Cross V60.9: manejo de 3 botones (gasHeld + left/right) acelera, hace caballito y se autonivela al soltar', () => {
  const S = NS.Motocross.createMotocross({ difficulty: 'normal' });
  S.newRun({ track: 0 });
  const P = S.P;

  // Acelera con gasHeld sin necesidad de pulsar right ni jumpPressed.
  const startX = P.x;
  for (let i = 0; i < 45; i++) S.step(DT, { gasHeld: true });
  assert.ok(P.x > startX + 180, 'avanza acelerando solo con gasHeld');
  assert.ok(P.vx > 320, 'alcanza velocidad de rampa con gasHeld');

  // Acelerar + ATRÁS (left) levanta caballito manteniendo velocidad.
  P.grounded = true; P.vx = 320;
  for (let i = 0; i < 35; i++) S.step(DT, { gasHeld: true, left: true });
  assert.ok(P.wheelieT > 0.25, 'levanta caballito al combinar gasHeld + left');
  assert.ok(P.vx >= 300, 'no pierde empuje al hacer caballito acelerando');

  // En el aire, soltar ATRÁS y ADELANTE frena el giro y ayuda a nivelar hacia la pendiente.
  P.grounded = false; P.y = S.track.groundY(P.x) + 180; P.vy = 220;
  P.angle = -0.65; P.angVel = -1.2;
  for (let i = 0; i < 20; i++) S.step(DT, { gasHeld: true });
  assert.ok(Math.abs(P.angle) < 0.65, 'auto-nivelado suave reduce la inclinación al soltar');
});

test('HTML y CSS incluyen los 3 controles dedicados de Cross (ATRÁS, ADELANTE, ACELERAR) y layout de menú limpio', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css/v60_pro.css'), 'utf8');
  assert.ok(html.includes('class="crossControls"'), 'contenedor .crossControls en HTML');
  assert.ok(html.includes('data-key="left"') && html.includes('ATRÁS'), 'botón ATRÁS');
  assert.ok(html.includes('data-key="right"') && html.includes('ADELANTE'), 'botón ADELANTE');
  assert.ok(html.includes('data-key="gas"') && html.includes('ACELERAR'), 'botón ACELERAR');
  assert.ok(css.includes('body.crossMode #touch .crossControls'), 'CSS activa .crossControls en crossMode');
  assert.ok(css.includes('#menu #start{position:relative;z-index:4'), 'CSS protege #menu #start contra encimamientos');
});

test('Assets nuevos V60.9: moto de cross, nubes parallax de Parafalls y 6 frames faltantes de Sofía en disco y precache', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const expected = [
    'assets/motocross/moto_cross_sheet.webp',
    'assets/scenes/waterfalls/parafalls_v2/depth/clouds_back.webp',
    'assets/scenes/waterfalls/parafalls_v2/depth/clouds_front.webp',
    'assets/player/sofia/jump_01.png',
    'assets/player/sofia/fall_01.png',
    'assets/player/sofia/hurt_01.png',
    'assets/player/sofia/dead_01.png',
    'assets/player/sofia/climb_01.png',
    'assets/player/sofia/hang_01.png'
  ];
  for (const rel of expected) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), 'falta en disco: ' + rel);
    assert.ok(fs.statSync(full).size > 5000, 'archivo demasiado chico: ' + rel);
    assert.ok(sw.includes(rel), 'falta en sw.js PRECACHE: ' + rel);
  }
});
