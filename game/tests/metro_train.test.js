// Metro · trenes anunciados, refugios alcanzables y aislamiento del peligro.
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers');
const NS = load();

const METRO = NS.LEVELS.LEVEL_SEQUENCE.find((level) => level.id === 'metro');
const buildMetro = (difficulty = 'normal', seed = 321) => NS.World.buildWorld({ levels: [METRO], difficulty, seed });
const trainHazards = (W) => W.hazards.filter((hazard) => hazard.type === 'metroTrain');

function context(region = 'main', player = { x: 0, y: 0 }) {
  const hits = [];
  return {
    hits, region, busy: false, onScreen: () => true,
    hurtbox: () => ({ x1: player.x - 12, x2: player.x + 12, y1: player.y - 25, y2: player.y + 25 }),
    hurt: (...args) => hits.push(args)
  };
}

test('el mapa Metro efectivo de campaña construye dos cruces y cuatro andenes-refugio despejados', () => {
  const W = buildMetro();
  const sc = W.scenes[0], trains = trainHazards(W), refuges = W.platforms.filter((platform) => platform.trainShelter);

  assert.equal(METRO.map.id, 'metro_v58');
  assert.equal(METRO.map.trainCrossings.length, 2);
  assert.equal(trains.length, 2);
  assert.equal(refuges.length, 4);
  for (const train of trains) {
    assert.equal(train.scene, sc.index);
    assert.equal(train.region, 'main');
    assert.equal(train.state, 'idle');
    assert.equal(train.x1, sc.x0);
    assert.equal(train.x2, sc.x0 + sc.drawW);
    assert.equal(train.shelters.length, 2);
    assert.ok(train.shelters.every((shelter) => shelter.platform && shelter.platform.trainShelter));
  }
  for (const refuge of refuges) {
    assert.equal(refuge.region, 'main');
    assert.ok(refuge.w >= NS.CONFIG.player.w + 20, 'cabe la jugadora con margen');
    assert.ok(!W.foes.some((foe) => foe.plat === refuge), 'sin enemigos sobre el refugio');
    assert.ok(!W.hazards.some((hazard) => hazard.type !== 'metroTrain' && hazard.plat === refuge), 'sin obstáculos sobre el refugio');
    assert.ok(refuge.occupied.some(([x1, x2]) => x1 <= refuge.x1 && x2 >= refuge.x2), 'espacio reservado para mantenerlo despejado');
  }
});

test('los cuatro refugios se alcanzan desde una plataforma vecina con la física normal del juego', () => {
  const W = buildMetro(), sc = W.scenes[0], PHY = NS.Physics, dt = NS.CONFIG.sim.fixedDt;
  const refuges = W.platforms.filter((platform) => platform.trainShelter);

  for (const refuge of refuges) {
    const source = sc.surfaces.filter((platform) => !platform.trainShelter && platform.region === 'main')
      .map((platform) => ({ platform, overlap: Math.min(platform.x2, refuge.x2) - Math.max(platform.x1, refuge.x1) }))
      .filter(({ overlap }) => overlap >= NS.CONFIG.player.w)
      .sort((a, b) => Math.abs(a.platform.y - refuge.y) - Math.abs(b.platform.y - refuge.y))[0]?.platform;
    assert.ok(source, `el refugio ${refuge.trainIndex}/${refuge.shelterIndex} tiene plataforma de acceso`);

    const x = (Math.max(source.x1, refuge.x1) + Math.min(source.x2, refuge.x2)) / 2;
    const P = PHY.createPlayer(x, source.y);
    P.ground = source;
    let landed = false;
    for (let step = 0; step < 180; step++) {
      PHY.updatePlatforms(W, step * dt, dt);
      const jump = source.y > refuge.y;
      PHY.stepPlayer(P, W, jump ? { jumpPressed: step === 0, jumpHeld: true } : {}, dt, []);
      if (P.ground === refuge) { landed = true; break; }
    }
    assert.ok(landed, `la jugadora aterriza en el refugio ${refuge.trainIndex}/${refuge.shelterIndex}`);
  }
});

test('el aviso activa antes del paso y respeta los multiplicadores de reacción de cada dificultad', () => {
  const reaction = { facil: 1.35, normal: 1, dificil: 0.8 };
  for (const difficulty of Object.keys(reaction)) {
    const W = buildMetro(difficulty), h = trainHazards(W)[0];
    const P = NS.Physics.createPlayer(0, h.triggerY), ctx = context('main', P);
    const events = [];
    NS.Obstacles.update({ hazards: [h], scenes: W.scenes }, P, NS.CONFIG.sim.fixedDt, ctx, events);
    assert.equal(h.state, 'warning', difficulty + ': entra en aviso al cruzar la línea de activación');
    assert.ok(events.some((event) => event.type === 'metroTrainWarn'));
    assert.equal(h.warningSeconds, METRO.map.trainCrossings[0].warning * reaction[difficulty]);

    P.y = h.y;
    NS.Obstacles.update({ hazards: [h], scenes: W.scenes }, P, h.warningSeconds - 0.05, ctx, []);
    assert.equal(h.state, 'warning', difficulty + ': todavía hay tiempo de reacción');
    assert.equal(ctx.hits.length, 0, difficulty + ': el tren no daña durante el aviso');
    const passEvents = [];
    NS.Obstacles.update({ hazards: [h], scenes: W.scenes }, P, 0.06, ctx, passEvents);
    assert.equal(h.state, 'passing', difficulty + ': el peligro comienza al terminar la cuenta regresiva');
    assert.ok(passEvents.some((event) => event.type === 'metroTrainPass'));
    assert.equal(ctx.hits.length, 0, difficulty + ': la entrada del tren no daña antes de la colisión');
  }
});

test('el daño ocurre al solaparse durante el cruce y el andén activo protege incluso dentro de la caja del tren', () => {
  const W = buildMetro(), h = trainHazards(W)[0], dt = NS.CONFIG.sim.fixedDt;
  const trainWorld = { hazards: [h], scenes: W.scenes };
  const P = NS.Physics.createPlayer(0, h.y), ctx = context('main', P);
  P.y = h.y;
  h.state = 'passing'; h.x = P.x - h.dir * h.speed * dt;
  NS.Obstacles.update(trainWorld, P, dt, ctx, []);
  assert.equal(ctx.hits.length, 1, 'la caja del vagón causa daño durante el paso');
  assert.equal(ctx.hits[0][2], 'metroTrain');

  const sheltered = trainHazards(W)[1], refuge = sheltered.shelters[0], safeWorld = { hazards: [sheltered], scenes: W.scenes };
  const Q = NS.Physics.createPlayer((refuge.x1 + refuge.x2) / 2, refuge.platform.y), safeCtx = context('main', Q);
  Q.ground = refuge.platform;
  sheltered.state = 'passing'; sheltered.x = Q.x - sheltered.dir * sheltered.speed * dt;
  NS.Obstacles.update(safeWorld, Q, dt, safeCtx, []);
  assert.ok(NS.util.overlap(safeCtx.hurtbox(), NS.Obstacles.metroTrainBox(sheltered)), 'el vagón coincide geométricamente con la jugadora');
  assert.equal(safeCtx.hits.length, 0, 'estar sobre la plataforma refugio evita el daño');

  Q.ground = null;
  sheltered.x = Q.x - sheltered.dir * sheltered.speed * dt;
  NS.Obstacles.update(safeWorld, Q, dt, safeCtx, []);
  assert.equal(safeCtx.hits.length, 1, 'estar fuera de la plataforma ya no concede protección');
});

test('el peligro solo se activa en Metro y en la región principal; reconstruir el nivel reinicia los trenes', () => {
  const W = buildMetro(), h = trainHazards(W)[0], P = NS.Physics.createPlayer(0, h.triggerY);
  const otherRegion = context('gruta');
  NS.Obstacles.update({ hazards: [h], scenes: W.scenes }, P, 1 / 60, otherRegion, []);
  assert.equal(h.state, 'idle', 'un refugio interior no activa el tren');

  W.scenes[0].id = 'tlaquepaque';
  const main = context();
  NS.Obstacles.update({ hazards: [h], scenes: W.scenes }, P, 1 / 60, main, []);
  assert.equal(h.state, 'idle', 'el hazard no se ejecuta fuera de la escena Metro');

  const fresh = buildMetro();
  assert.equal(trainHazards(fresh).length, 2);
  assert.ok(trainHazards(fresh).every((train) => train.state === 'idle' && train.t === 0), 'un mundo nuevo reinicia ambos trenes');
  const school = NS.LEVELS.LEVEL_SEQUENCE.find((level) => level.id === 'escuela');
  assert.equal(trainHazards(NS.World.buildWorld({ levels: [school], difficulty: 'normal', seed: 321 })).length, 0);
});
