// V60.11.0 · Misión 1 · La Escuela: Posada Escolar Interactiva (piñatas, casilleros, timbres,
// pelotas pateables, colchonetas, papel picado, aviones de papel y Modo ¡Hora del Recreo!).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.resolve(__dirname, '..');
const NS = load();

test('V60.11.0: La Escuela construye 9 piñatas, 9 casilleros, 6 timbres, 6 pelotas, 6 colchonetas y guirnaldas', () => {
  const G = NS.Game.createGame();
  G.newRun({ mission: 0, practice: true });
  const S = G.run.escuelaPosada;
  assert.ok(S, 'escuelaPosada debe inicializarse en Misión 1');
  assert.equal(S.pinatas.length, 9);
  assert.equal(S.lockers.length, 9);
  assert.equal(S.bells.length, 6);
  assert.equal(S.balls.length, 6);
  assert.equal(S.mats.length, 6);
  assert.equal(S.garlands.length, 12);
  assert.equal(S.planes.length, 6);
  // Otros mundos no crean escuelaPosada
  const G2 = NS.Game.createGame();
  G2.newRun({ mission: 1, practice: true });
  assert.equal(G2.run.escuelaPosada, undefined);
});

test('V60.11.0: Piñatas, casilleros, timbres, pelotas, colchonetas y Modo ¡Hora del Recreo!', () => {
  const G = NS.Game.createGame();
  G.newRun({ mission: 0, practice: true });
  const P = G.P, S = G.run.escuelaPosada;
  const idle = { left: false, right: false, jumpPressed: false, jumpHeld: false, kickPressed: false, dashPressed: false, downHeld: false, upHeld: false };

  // 1) Romper piñata con dash (golpe fuerte de 2 HP)
  const pin = S.pinatas[0];
  P.x = pin.x; P.y = pin.y; P.dashT = 0.15;
  G.step(1 / 60, idle);
  assert.equal(pin.broken, true);
  assert.equal(S.pinatasBroken, 1);

  // 2) Abrir casillero con patada
  const loc = S.lockers[0];
  P.x = loc.x; P.y = loc.y - 28; P.dashT = 0; P.kickT = 0.15;
  G.step(1 / 60, idle);
  assert.equal(loc.opened, true);
  assert.equal(S.lockersOpened, 1);

  // 3) Tocar timbre escolar y aturdir enemigo cercano
  const bell = S.bells[0];
  const foe = G.world.foes.find((f) => f.scene === bell.scene && f.region === 'main' && !f.dead);
  if (foe) { foe.x = bell.x + 80; foe.y = bell.y; foe.stunT = 0; }
  P.x = bell.x; P.y = bell.y; P.kickT = 0;
  G.step(1 / 60, idle);
  assert.equal(bell.rung, true);
  assert.equal(S.bellsRung, 1);
  if (foe) assert.ok(foe.stunT >= 2.0, 'timbre debe aturdir enemigos cercanos');

  // 4) Patear pelota contra enemigo y disparar ¡HORA DEL RECREO!
  const ball = S.balls[0];
  P.x = ball.x - 10; P.y = ball.y; P.face = 1; P.kickT = 0.15;
  G.step(1 / 60, idle);
  assert.equal(ball.active, true);
  if (foe) {
    P.kickT = 0; P.x = ball.x - 160;
    foe.dead = false; foe.hp = 2; foe.hurtT = 0; foe.scene = ball.scene; foe.region = 'main';
    foe.x = ball.x + Math.sign(ball.vx || 1) * 10; foe.y = ball.y;
    G.step(1 / 60, idle);
    G.step(1 / 60, idle);
    assert.ok(S.ballGoals >= 1);
  }
  // Completar carga de Recreo
  const pin2 = S.pinatas[1];
  P.x = pin2.x; P.y = pin2.y; P.dashT = 0.15;
  G.step(1 / 60, idle);
  assert.ok(S.recreoT > 0, 'encadenar interacciones escolares debe activar ¡HORA DEL RECREO!');
  assert.equal(P.recreo, true);

  // 5) Colchoneta impulsa al mantener SALTAR
  const mat = S.mats[0];
  P.x = mat.x; P.y = mat.y - P.h / 2 - 2; P.vx = 0; P.vy = 10; P.dashT = 0; P.ground = null;
  G.step(1 / 60, Object.assign({}, idle, { jumpHeld: true }));
  assert.ok(P.vy <= -500, 'colchoneta debe impulsar hacia arriba');

  // 6) Resumen y guardado de récord
  const sum = NS.EscuelaPosada.summary(S);
  assert.ok(sum.pct > 0 && sum.bonusBank > 0);
  const save = { bank: 5 };
  const added = NS.EscuelaPosada.applyVictory(save, sum);
  assert.equal(added, sum.bonusBank);
  assert.equal(save.bank, 5 + sum.bonusBank);
  assert.ok(save.escuelaPosada.bestPinatas >= 2);
});

test('V60.11.0: HTML y Service Worker sincronizan escuela_posada.js', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(html.includes('<script src="js/core/escuela_posada.js?v=60.11.0"></script>'));
  assert.ok(sw.includes('"js/core/escuela_posada.js?v=60.11.0"'));
});
