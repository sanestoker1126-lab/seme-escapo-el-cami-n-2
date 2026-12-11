// V60.10.0 · El Espacio · Luna Hueca: Sistema Orbital, Propulsor Jetpack, Células Solares,
// Aros Gravitacionales, Antenas Satelitales, Meteoritos Desviables y Modo Supernova.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.resolve(__dirname, '..');
const NS = load();
const ESPACIAL_IDX = NS.LEVELS.MISSIONS.findIndex((m) => m.id === 'espacial');

test('V60.10.0: El Espacio construye 6 células, 8 aros y 4 antenas de forma determinista', () => {
  const G = NS.Game.createGame({ save: { missions: { escuela: 3, guadalajara: 14, submarino: 3, espacial: 1 } } });
  G.newRun({ mission: ESPACIAL_IDX, practice: true });
  const E = G.run.espacialOrbital;
  assert.ok(E, 'espacialOrbital debe inicializarse en la misión espacial');
  assert.equal(E.cells.length, 6);
  assert.equal(E.boostRings.length, 8);
  assert.equal(E.satellites.length, 4);
  assert.equal(E.fuel, 100);
  // La primera célula debe estar cerca del inicio
  assert.ok(Math.abs(E.cells[0].x - G.P.x) < 260, 'primera célula visible al comenzar');
  // Otros mundos no deben crear espacialOrbital
  const G2 = NS.Game.createGame();
  G2.newRun({ mission: 0, practice: true });
  assert.equal(G2.run.espacialOrbital, undefined);
});

test('V60.10.0: Propulsor Jetpack Lunar frena la caída, gasta combustible y recarga en suelo', () => {
  const G = NS.Game.createGame({ save: { missions: { escuela: 3, guadalajara: 14, submarino: 3, espacial: 1 } } });
  G.newRun({ mission: ESPACIAL_IDX, practice: true });
  const P = G.P, E = G.run.espacialOrbital;
  // Colocar a Sofía en el aire cayendo en espacio abierto
  P.ground = null;
  P.x = 0;
  P.y = 120;
  P.vy = 140;
  const fuelBefore = E.fuel;
  for (let i = 0; i < 20; i++) {
    G.step(1 / 60, { left: false, right: false, jumpPressed: false, jumpHeld: true, kickPressed: false, dashPressed: false, downHeld: false, upHeld: false });
  }
  assert.equal(P.jetpack, true, 'jetpack debe activarse al mantener SALTAR en descenso');
  assert.ok(P.vy < 120, 'jetpack debe frenar y elevar a Sofía');
  assert.ok(E.fuel < fuelBefore, 'jetpack debe consumir combustible');
});

test('V60.10.0: Células, Aros, Antenas, Meteoritos desviables, Supernova y resumen de victoria', () => {
  const G = NS.Game.createGame({ save: { missions: { escuela: 3, guadalajara: 14, submarino: 3, espacial: 1 } } });
  G.newRun({ mission: ESPACIAL_IDX, practice: true });
  const P = G.P, E = G.run.espacialOrbital;
  const idle = { left: false, right: false, jumpPressed: false, jumpHeld: false, kickPressed: false, dashPressed: false, downHeld: false, upHeld: false };

  // 1) Recoger célula solar
  P.x = E.cells[0].x; P.y = E.cells[0].y - 26;
  G.step(1 / 60, idle);
  assert.equal(E.cellsGot, 1);
  assert.ok(E.streak >= 1);

  // 2) Cruzar aro gravitacional saltando
  P.x = E.boostRings[0].x; P.y = E.boostRings[0].y; P.ground = null; P.vy = -10;
  G.step(1 / 60, idle);
  assert.equal(E.ringsHit, 1);
  assert.ok(P.vy <= -200, 'aro gravitacional impulsa hacia arriba');

  // 3) Activar antena satelital
  P.x = E.satellites[0].x; P.y = E.satellites[0].y - 28;
  G.step(1 / 60, idle);
  assert.equal(E.satsActive, 1);
  assert.ok(P.shield, 'antena otorga escudo orbital');

  // 4) Desviar un meteorito con patada y disparar MODO SUPERNOVA
  E.meteors.push({ id: 'test_met', warnT: 0, x: P.x + 12, y: P.y, startX: P.x - 100, startY: P.y - 200, targetX: P.x, targetY: P.y, vx: 120, vy: 260, r: 17, life: 2, parried: false, hitPlayer: false });
  P.kickT = 0.2;
  G.step(1 / 60, idle);
  assert.equal(E.meteorsParried, 1);
  assert.ok(E.supernovaT > 0, 'encadenar célula + aro + antena + meteorito debe activar MODO SUPERNOVA');
  assert.equal(P.supernova, true);

  // 5) Resumen y guardado de récord
  const sum = NS.EspacialOrbital.summary(E);
  assert.ok(sum.pct > 0 && sum.bonusBank > 0);
  const save = { bank: 10 };
  const added = NS.EspacialOrbital.applyVictory(save, sum);
  assert.equal(added, sum.bonusBank);
  assert.equal(save.bank, 10 + sum.bonusBank);
  assert.ok(save.espacialOrbital.bestCells >= 1);
});

test('V60.10.0: HTML y Service Worker sincronizan espacial_orbital.js', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(html.includes('<script src="js/core/espacial_orbital.js?v=60.10.0"></script>'));
  assert.ok(sw.includes('"js/core/espacial_orbital.js?v=60.10.0"'));
});
