// V60.7.0 · Misión especial PISTA DE CROSS (terracería, montañas de tierra, flips, trucos, aterrizajes y victorias).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const NS = load();
const MX = NS.Motocross;
const DT = NS.CONFIG.sim.fixedDt;
const ROOT = path.resolve(__dirname, '..');

function mockCanvas() {
  const calls = [];
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => ({ addColorStop() {} });
      return (...args) => calls.push(key);
    },
    set(target, key, value) { target[key] = value; return true; }
  });
  return { canvas: { width: 1280, height: 720, getContext: () => ctx }, calls };
}

test('Pista de Cross: tres pistas con montañas de tierra continuas, rampas, zanjas, checkpoints y cristales en arco', () => {
  assert.equal(MX.TRACKS.length, 3);
  for (let i = 0; i < MX.TRACKS.length; i++) {
    const tr = MX.buildTrack(i);
    assert.ok(tr.length >= 7000, tr.id + ': largo suficiente');
    assert.ok(tr.features.length >= 7, tr.id + ': múltiples montañas de tierra');
    assert.ok(tr.gaps.length >= 1, tr.id + ': zanjas para saltar');
    assert.ok(tr.checkpoints.length >= 3, tr.id + ': checkpoints intermedios');
    assert.ok(tr.pickups.filter((p) => p.kind === 'gem').length >= 30, tr.id + ': arcos de cristales');
    assert.ok(tr.pickups.filter((p) => p.kind === 'nitro').length >= 3, tr.id + ': latas de nitro');
    // Verifica continuidad y elevaciones reales de las montañas de tierra.
    let maxH = 0;
    for (let x = 0; x <= tr.length; x += 20) {
      const y = tr.groundY(x);
      assert.ok(Number.isFinite(y), `${tr.id} groundY(${x}) finito`);
      if (!tr.gapAt(x)) maxH = Math.max(maxH, y);
    }
    assert.ok(maxH >= 220, `${tr.id}: montañas altas para rampear (maxH=${maxH})`);
  }
});

test('Despegue en montaña de tierra, backflip, trucos en el aire (Superman, Sin Manos, Látigo) y aterrizaje perfecto', () => {
  const S = MX.createMotocross({ difficulty: 'normal' });
  S.newRun({ track: 0 });
  const P = S.P;

  // Acelera con nitro directo hacia la primera rampa grande (x ≈ 1480).
  P.x = 1260; P.y = S.track.groundY(P.x); P.vx = 560; P.grounded = true;
  let launched = false;
  for (let step = 0; step < 60; step++) {
    S.step(DT, { right: true, jumpPressed: P.x >= 1460 && P.grounded });
    if (!P.grounded) { launched = true; break; }
  }
  assert.ok(launched, 'la moto despega limpiamente de la rampa de tierra');

  // En el aire alto: da altura suficiente para encadenar backflip + Superman + Sin Manos + Látigo.
  P.y = S.track.groundY(P.x) + 260;
  P.vy = 480;
  P.grounded = false;
  let sawBackflip = false, sawSuperman = false, sawNohander = false, sawWhip = false, landed = null;
  for (let step = 0; step < 260 && !landed; step++) {
    const inp = {
      left: !sawBackflip,
      kickPressed: step === 4,
      catsPressed: step === 36,
      downPressed: step === 68
    };
    // Cuando termina el backflip, endereza hacia la pendiente del suelo para aterrizar perfecto.
    if (sawBackflip) {
      const gAng = S.track.slopeAngle(P.x);
      const diff = MX.wrapAngle(gAng - P.angle);
      inp.left = diff < -0.04;
      inp.right = diff > 0.04;
    }
    S.step(DT, inp);
    for (const e of S.drainEvents()) {
      if (e.type === 'trick' && e.id === 'backflip') sawBackflip = true;
      if (e.type === 'trick' && e.id === 'superman') sawSuperman = true;
      if (e.type === 'trick' && e.id === 'nohander') sawNohander = true;
      if (e.type === 'trick' && e.id === 'whip') sawWhip = true;
      if (e.type === 'land') landed = e;
    }
  }
  assert.ok(sawBackflip, 'completó un BACKFLIP en el aire');
  assert.ok(sawSuperman, 'ejecutó SUPERMAN');
  assert.ok(sawNohander, 'ejecutó SIN MANOS');
  assert.ok(sawWhip, 'ejecutó LÁTIGO');
  assert.ok(landed && (landed.quality === 'perfect' || landed.quality === 'clean'), 'aterrizaje limpio o perfecto');
  assert.ok(S.stats.score >= 1000, 'acreditó combo multiplicado: ' + S.stats.score);
  assert.ok(S.stats.flips >= 1 && S.stats.tricks >= 4, 'registró giros y trucos');
});

test('Caer de cabeza o en una zanja provoca caída, descuenta casco, reaparece y termina en gameover al agotarlos', () => {
  const S = MX.createMotocross({ difficulty: 'dificil' });
  S.newRun({ track: 1 });
  const P = S.P;
  assert.equal(P.lives, 3);

  // Caída de cabeza al aterrizar invertida.
  P.x = 400; P.y = S.track.groundY(400) + 12; P.vy = -260; P.grounded = false; P.airT = 0.8;
  P.angle = Math.PI; // boca abajo
  P.airPts = 500;
  let crashed = false;
  for (let i = 0; i < 10 && !crashed; i++) {
    S.step(DT, {});
    if (S.drainEvents().some((e) => e.type === 'crash')) crashed = true;
  }
  assert.ok(crashed, 'emite crash al caer de cabeza');
  assert.equal(P.lives, 2);
  assert.equal(P.airPts, 0, 'el combo aéreo pendiente se pierde en la caída');

  // Espera recuperación y verifica que reaparece de pie y segura.
  for (let i = 0; i < 120 && P.crashT > 0; i++) S.step(DT, {});
  assert.equal(P.crashT, 0);
  assert.equal(P.grounded, true);

  // Agota los cascos restantes (incluyendo caída en zanja).
  const gap = S.track.gaps[0];
  P.x = (gap.x1 + gap.x2) / 2; P.y = -60; P.grounded = false; P.airT = 0.5;
  S.step(DT, {});
  assert.equal(P.lives, 1);
  for (let i = 0; i < 120 && P.crashT > 0; i++) S.step(DT, {});

  S.triggerCrash('flip');
  assert.equal(P.lives, 0);
  for (let i = 0; i < 120 && S.state === 'playing'; i++) S.step(DT, {});
  assert.equal(S.state, 'gameover');
  assert.ok(S.drainEvents().some((e) => e.type === 'gameover'));
});

test('Bot determinista completa las 3 pistas de terracería, guarda récords y deposita cristales al banco', () => {
  const save = NS.Game.defaultSave();
  for (let ti = 0; ti < MX.TRACKS.length; ti++) {
    const S = MX.createMotocross({ difficulty: 'normal' });
    S.newRun({ track: ti });
    let victory = null;
    for (let step = 0; step < 3600 && S.state === 'playing'; step++) {
      const P = S.P, TR = S.track;
      const gAng = TR.gapAt(P.x) ? 0 : TR.slopeAngle(P.x);
      const nearGap = TR.gaps.some((g) => P.x > g.x1 - 280 && P.x < g.x1 + 30);
      const slope = TR.slopeAt(P.x);
      const inp = { right: true, left: false, jumpPressed: false, dashPressed: false, kickPressed: false };
      if (P.grounded) {
        if ((nearGap || slope > 0.22) && P.vx > 320) inp.jumpPressed = true;
        if (nearGap && P.nitro >= MX.TUNE.boostCost) inp.dashPressed = true;
      } else {
        // En el aire: truco rápido si va alto y endereza la moto hacia el suelo.
        const alt = P.y - Math.max(0, TR.groundY(P.x));
        if (alt > 95 && P.trickT <= 0 && P.airTricks.length === 0) inp.kickPressed = true;
        const diff = MX.wrapAngle(gAng - P.angle);
        inp.right = diff > 0.08;
        inp.left = diff < -0.08;
      }
      S.step(DT, inp);
      const v = S.drainEvents().find((e) => e.type === 'victory');
      if (v) victory = v;
    }
    assert.equal(S.state, 'won', `pista ${ti + 1} (${S.track.id}) completada`);
    assert.ok(victory && victory.stats.score > 500, `pista ${ti + 1} con puntaje`);
    const banked = MX.applyVictory(save, victory.stats);
    assert.ok(banked > 0, `pista ${ti + 1} depositó cristales al banco`);
  }
  assert.equal(save.motocross.wins, 3);
  assert.ok(save.cleared.motocross >= 1);
  assert.ok(save.bank > 0);
  assert.ok(['S', 'A', 'B', 'C'].includes(save.ranks.motocross));
});

test('MotocrossRender dibuja la pista, las montañas, la moto y el HUD sin errores y el WebP existe en precache', () => {
  require('../js/app/motocross_render.js');
  const { canvas, calls } = mockCanvas();
  NS.MotocrossRender.init(canvas);
  const S = MX.createMotocross({ difficulty: 'normal' });
  S.newRun({ track: 0 });
  for (let i = 0; i < 40; i++) S.step(DT, { right: true, jumpPressed: i === 25 });
  NS.MotocrossRender.draw(S, 1.2);
  for (const op of ['fillRect', 'fill', 'stroke', 'fillText']) assert.ok(calls.includes(op), 'dibuja ' + op);

  const webp = fs.readFileSync(path.join(ROOT, 'assets/motocross/pista_cross.webp'));
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.equal(webp.subarray(0, 4).toString(), 'RIFF');
  assert.equal(webp.subarray(8, 12).toString(), 'WEBP');
  assert.ok(sw.includes('"assets/motocross/pista_cross.webp"'));
});
