const test = require('node:test');
const assert = require('node:assert/strict');
const NS = require('./helpers').load();
const PB = NS.ParafallsBuilds;
const missionIndex = NS.LEVELS.MISSIONS.findIndex((m) => m.id === 'parafalls');
const { input, run } = require('./helpers');

function game(mission = missionIndex, seed = 821) {
  const G = NS.Game.createGame({});
  G.setView(390, 844);
  G.newRun({ mission, practice: true, seed });
  return G;
}

function standAt(site) {
  const P = NS.Physics.createPlayer(site.x, site.y);
  P.ground = site.anchor;
  P.y = site.anchor.y - P.h / 2;
  P.prevFoot = site.anchor.y;
  return P;
}

function materialPlayer(m) {
  const P = NS.Physics.createPlayer(m.x, m.y + NS.CONFIG.player.h / 2);
  P.ground = null;
  return P;
}

function buildAt(W, state, site) {
  const P = standAt(site);
  state.parts = site.cost;
  const result = PB.tryBuild(W, P, state, site.region);
  assert.equal(result.type, 'built');
  return W.platforms.filter((p) => p.id.startsWith(site.id + ':'));
}

test('Parafalls builds: registra los tres planos sobre anclajes transitables en las grutas existentes', () => {
  const G = game();
  const state = G.run.parafallsBuild;
  assert.ok(state);
  assert.equal(state.max, 4);
  assert.equal(state.sites.length, 3);
  assert.deepEqual(state.sites.map((s) => s.type), ['bridge', 'lift', 'passage']);
  for (const site of state.sites) {
    assert.equal(site.anchor.region, site.region);
    assert.ok(site.anchor.x1 <= site.x && site.anchor.x2 >= site.x);
    assert.equal(site.y, site.anchor.y);
    assert.ok(G.world.platforms.includes(site.anchor));
  }
  assert.ok(state.materials.length >= 12, 'hay tablones en las grutas, además del alijo que desbloquea el pasadizo');
});

test('Parafalls builds: recoger tablones aumenta inventario sin tocar cristales y respeta el tope de cuatro', () => {
  const G = game(), W = G.world, state = G.run.parafallsBuild;
  const [first, second] = state.materials;
  const third = state.materials.find((m) => m !== first && m !== second);
  for (const m of state.materials) m.got = m !== first && m !== second && m !== third;
  const gems = G.run.gems;
  const got = PB.update(W, materialPlayer(first), state, first.region, 1 / 60);
  assert.equal(got.length, 1);
  assert.equal(got[0].type, 'material');
  assert.equal(state.parts, 1);
  assert.equal(G.run.gems, gems, 'los tablones son un recurso independiente de los cristales');
  state.parts = state.max - 1;
  const lastSlot = PB.update(W, materialPlayer(second), state, second.region, 1 / 60);
  assert.equal(state.parts, state.max);
  assert.equal(lastSlot[0].type, 'material');
  const full = PB.update(W, materialPlayer(third), state, third.region, 1 / 60);
  assert.equal(state.parts, 4);
  assert.equal(third.got, false, 'un tablón no desaparece si el taller está lleno');
  assert.ok(full.some((e) => e.type === 'full'));
});

test('Parafalls builds: el puente cuesta dos tablones, crea colisión física y no duplica piezas al repetir', () => {
  const G = game(), W = G.world, state = G.run.parafallsBuild, site = state.sites[0];
  state.parts = 1;
  const insufficient = PB.tryBuild(W, standAt(site), state, site.region);
  assert.equal(insufficient.type, 'missing');
  assert.equal(insufficient.missing, 1);
  assert.equal(W.platforms.some((p) => p.builderId === site.id), false);
  state.parts = 2;
  const built = PB.tryBuild(W, standAt(site), state, site.region);
  assert.equal(built.type, 'built');
  assert.equal(built.parts, 0);
  const bridge = W.platforms.find((p) => p.builderId === site.id);
  assert.ok(bridge);
  assert.equal(bridge.kind, 'thin');
  assert.equal(bridge.skin, 'plank');
  assert.ok(W.platformsSorted);
  const repeated = PB.tryBuild(W, standAt(site), state, site.region);
  assert.equal(repeated.handled, false);
  assert.equal(repeated.type, 'already');
  assert.equal(W.platforms.filter((p) => p.builderId === site.id).length, 1);
  assert.equal(state.parts, 0);

  const P = NS.Physics.createPlayer(site.room.x1 + 480, bridge.y - 90);
  run(NS, P, W, 90, input());
  assert.equal(P.ground, bridge, 'la caída aterriza sobre el puente construido');
});

test('Parafalls builds: el elevador oscila y sigue dentro de la franja de colisión ordenada', () => {
  const G = game(), W = G.world, state = G.run.parafallsBuild, site = state.sites[1];
  const [lift] = buildAt(W, state, site);
  assert.ok(lift && lift.kind === 'moving');
  const startX = lift.x1, startY = lift.y;
  const rider = NS.Physics.createPlayer((lift.x1 + lift.x2) / 2, lift.y);
  rider.ground = lift;
  const riderStartX = rider.x;
  const samples = [];
  for (let i = 1; i <= 240; i++) {
    W.t = i / 60;
    NS.Physics.updatePlatforms(W, W.t, 1 / 60);
    NS.Physics.stepPlayer(rider, W, input(), 1 / 60, []);
    if (i === 120 || i === 240) samples.push({ x: lift.x1, y: lift.y });
    assert.ok(Math.abs(lift.y - lift.sortY) <= 40, 'el elevador nunca sale de la ventana PLAT_SLACK');
  }
  assert.ok(Math.abs(samples[0].x - startX) > 50 || Math.abs(samples[1].x - startX) > 50, 'el elevador recorre horizontalmente la gruta');
  assert.ok(Math.abs(samples[0].y - startY) > 5, 'el elevador también cambia de altura');
  assert.equal(rider.ground, lift, 'la plataforma transporta físicamente a quien va encima');
  assert.ok(Math.abs(rider.x - riderStartX) > 50, 'el jugador se desplaza con el elevador');
});

test('Parafalls builds: el pasadizo crea dos tablones conectados que soportan el descenso con la física del juego', () => {
  const G = game(), W = G.world, state = G.run.parafallsBuild, site = state.sites[2];
  const [a, b] = buildAt(W, state, site);
  assert.ok(a && b);
  assert.ok(a.x2 >= b.x1, 'las superficies se solapan para que no quede un hueco horizontal');
  assert.ok(b.y > a.y, 'el pasadizo baja hacia la salida de la gruta');
  const P = NS.Physics.createPlayer(a.x1 + 45, a.y);
  P.ground = a;
  run(NS, P, W, 150, (i) => input({ right: i < 20 }));
  assert.equal(P.ground, b, 'Sofía cae desde el primer tramo y aterriza en el siguiente');
});

test('Parafalls builds: el plano solo responde al flanco BAJAR junto a la estación dentro del nivel', () => {
  const G = game(), state = G.run.parafallsBuild, site = state.sites[0];
  state.parts = 2;
  G.region = site.region;
  G.room = site.room;
  G.P.x = site.x;
  G.P.y = site.anchor.y - G.P.h / 2;
  G.P.vx = G.P.vy = 0;
  G.P.ground = site.anchor;
  G.step(1 / 60, input({ downPressed: true }));
  assert.ok(state.built.has(site.id));
  assert.ok(G.events.some((e) => e.type === 'builderBuild' && e.siteId === site.id));
  const count = G.world.platforms.filter((p) => p.builderId === site.id).length;
  G.P.ground = site.anchor;
  G.P.x = site.x;
  G.P.y = site.anchor.y - G.P.h / 2;
  G.step(1 / 60, input({ downPressed: true }));
  assert.equal(G.world.platforms.filter((p) => p.builderId === site.id).length, count, 'repetir BAJAR no duplica el puente');
});

test('Parafalls builds: el estado construido y los tablones sobreviven al reintento', () => {
  const G = game(), state = G.run.parafallsBuild, site = state.sites[0];
  const pickup = state.materials[0];
  pickup.got = true;
  state.parts = 3;
  const result = PB.tryBuild(G.world, standAt(site), state, site.region);
  assert.equal(result.type, 'built');
  G.retry();
  const next = G.run.parafallsBuild;
  assert.ok(next.built.has(site.id));
  assert.equal(next.parts, 1);
  assert.ok(next.materials.some((m) => m.id === pickup.id && m.got));
  assert.ok(G.world.platforms.some((p) => p.builderId === site.id), 'la estructura se reinstala en la partida rehecha');
});

test('Parafalls builds: mundos distintos no reciben inventario, HUD ni estructuras de esta mecánica', () => {
  const other = game(NS.LEVELS.MISSIONS.findIndex((m) => m.id === 'escuela'));
  assert.equal(other.missionId, 'escuela');
  assert.equal(other.run.parafallsBuild, undefined);
  assert.equal(PB.create(other.world, null), null);
  assert.ok(!other.world.platforms.some((p) => p.builderId), 'el módulo no agrega plataformas a otro nivel');
});
