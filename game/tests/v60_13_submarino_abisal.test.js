// V60.13.0 · Misión 3 · El Submarino: Aventura Abisal Interactiva (perlas, aros turbo,
// cofres hundidos, caracolas sónicas y ¡Modo Marea de Poseidón!).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.resolve(__dirname, '..');
const NS = load();

test('V60.13.0: El Submarino construye 9 perlas, 9 aros turbo, 6 cofres, 6 caracolas y columnas de burbujas', () => {
  const G = NS.Game.createGame({ save: { missions: { escuela: 3, guadalajara: 14, submarino: 1 } } });
  G.newRun({ mission: 2, practice: true });
  const M = G.run.submarinoAbisal;
  assert.ok(M, 'submarinoAbisal debe inicializarse en Misión 3');
  assert.equal(M.pearls.length, 9);
  assert.equal(M.rings.length, 9);
  assert.equal(M.chests.length, 6);
  assert.equal(M.conches.length, 6);
  assert.equal(M.vents.length, 8);
  // Otros mundos no crean submarinoAbisal
  const G2 = NS.Game.createGame();
  G2.newRun({ mission: 0, practice: true });
  assert.equal(G2.run.submarinoAbisal, undefined);
});

test('V60.13.0: Perlas, aros turbo, cofres, caracolas sónicas y ¡Modo Marea de Poseidón!', () => {
  const G = NS.Game.createGame({ save: { missions: { escuela: 3, guadalajara: 14, submarino: 1 } } });
  G.newRun({ mission: 2, practice: true });
  const P = G.P, M = G.run.submarinoAbisal;
  const idle = { left: false, right: false, jumpPressed: false, jumpHeld: false, kickPressed: false, dashPressed: false, downHeld: false, upHeld: false };

  // 1) Perla Abisal
  const pr = M.pearls[0];
  P.x = pr.x; P.y = pr.y - 16;
  G.step(1 / 60, idle);
  assert.equal(pr.got, true);
  assert.equal(M.pearlsGot, 1);

  // 2) Aro de Corriente Turbo
  const r = M.rings[0];
  P.x = r.x; P.y = r.y;
  G.step(1 / 60, idle);
  assert.equal(r.used, true);
  assert.equal(M.ringsHit, 1);

  // 3) Cofre Hundido al patear
  const ch = M.chests[0];
  P.x = ch.x; P.y = ch.y - 16; P.kickT = 0.15;
  G.step(1 / 60, idle);
  assert.equal(ch.opened, true);
  assert.equal(M.chestsOpened, 1);

  // 4) Caracola Sónica aturde enemigos y dispara ¡MAREA DE POSEIDÓN!
  const cn = M.conches[0];
  const foe = G.world.foes.find((f) => f.scene === cn.scene && f.region === 'main' && !f.dead);
  if (foe) { foe.x = cn.x + 80; foe.y = cn.y; foe.stunT = 0; }
  P.x = cn.x; P.y = cn.y - 16; P.kickT = 0.15;
  G.step(1 / 60, idle);
  assert.equal(cn.blown, true);
  assert.equal(M.conchesBlown, 1);
  if (foe) assert.ok(foe.stunT >= 2.2, 'caracola debe aturdir enemigos marinos cercanos');
  assert.ok(M.mareaT > 0, 'encadenar perla + aro + cofre + caracola debe activar ¡MAREA DE POSEIDÓN!');
  assert.equal(P.mareaPoseidon, true);

  // 5) Resumen y guardado de récord
  const sum = NS.SubmarinoAbisal.summary(M);
  assert.ok(sum.pct > 0 && sum.bonusBank > 0);
  const save = { bank: 8 };
  const added = NS.SubmarinoAbisal.applyVictory(save, sum);
  assert.equal(added, sum.bonusBank);
  assert.equal(save.bank, 8 + sum.bonusBank);
  assert.ok(save.submarinoAbisal.bestPearls >= 1);
});

test('V60.13.0: HTML y Service Worker sincronizan submarino_abisal.js', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(html.includes('<script src="js/core/submarino_abisal.js?v=60.13.0"></script>'));
  assert.ok(sw.includes('"js/core/submarino_abisal.js?v=60.13.0"'));
});
