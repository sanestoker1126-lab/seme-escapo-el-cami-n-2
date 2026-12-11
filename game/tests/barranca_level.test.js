// V60.6.0 · Arte generado y contratos de progresión, mapa y narrativa para Barranca Verde.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');
const NS = load();

test('Barranca Verde queda antes de la Plaza final y desplaza la historia sin romper las misiones extra', () => {
  const seq = NS.LEVELS.LEVEL_SEQUENCE;
  const index = seq.findIndex((level) => level.id === 'barranca_verde');
  const gdl = NS.LEVELS.MISSIONS.find((mission) => mission.id === 'guadalajara');
  assert.equal(index, 15);
  assert.equal(seq[index].storyIndex, index);
  assert.equal(seq[index + 1].id, 'plaza_jacarandas');
  assert.equal(seq[index + 1].final, true);
  assert.equal(seq[index].final, undefined);
  assert.deepEqual(gdl.levels.slice(-2).map((level) => level.id), ['barranca_verde', 'plaza_jacarandas']);
  assert.equal(gdl.levels.length, 14);
  assert.equal(NS.STORY.CHAPTERS[index].title, 'BARRANCA VERDE');
  assert.match(NS.STORY.CHAPTERS[index].line, /barranca.*raíces.*cauce/i);
  assert.match(NS.STORY.SIGNS.story[index], /^BARRANCA:/);
  assert.match(NS.STORY.SIGNS.story[index + 1], /^PLAZA FINAL:/);

  const submarine = NS.LEVELS.MISSIONS.find((mission) => mission.id === 'submarino');
  const space = NS.LEVELS.MISSIONS.find((mission) => mission.id === 'espacial');
  const falls = NS.LEVELS.MISSIONS.find((mission) => mission.id === 'parafalls');
  assert.deepEqual(submarine.levels.map((level) => level.storyIndex), [17, 22, 23]);
  assert.equal(space.levels[0].storyIndex, 18);
  assert.deepEqual(falls.levels.map((level) => level.storyIndex), [19, 20, 21]);
  assert.equal(NS.STORY.CHAPTERS.length, 24);
});

test('el mundo de Guadalajara construye las plataformas, lianas y el letrero de la Barranca', () => {
  const missionIndex = NS.LEVELS.MISSIONS.findIndex((mission) => mission.id === 'guadalajara');
  const mission = NS.LEVELS.MISSIONS[missionIndex];
  const localIndex = mission.levels.findIndex((level) => level.id === 'barranca_verde');
  const def = mission.levels[localIndex];
  const world = NS.World.buildWorld({ levels: mission.levels, difficulty: 'normal', seed: 60217 });
  const scene = world.scenes[localIndex];

  assert.equal(def.bg, 'barranca');
  assert.equal(def.file, 'assets/scenes/generated/barranca_verde.webp');
  assert.equal(def.baseMap.id, 'barranca_verde');
  assert.ok(def.map.surfaces.some((surface) => surface.gen), 'la mitad V58 se amplía con filas jugables');
  assert.ok(def.map.gems.length >= 10);
  assert.ok(def.map.zips.some((zip) => zip.look === 'liana'));
  assert.equal(scene.chapter.title, 'BARRANCA VERDE');
  assert.ok(world.signs.some((sign) => sign.scene === localIndex && sign.text === NS.STORY.SIGNS.story[15]));
  assert.ok(world.zips.some((zip) => zip.scene === localIndex && zip.look === 'liana'));
  assert.ok(world.foes.some((foe) => foe.scene === localIndex && foe.isBoss));
});

test('el PNG fuente y el WebP de Barranca existen y el runtime precarga el WebP', () => {
  const root = path.resolve(__dirname, '..');
  const png = fs.readFileSync(path.join(root, 'assets/scenes/generated/barranca_verde.png'));
  const webp = fs.readFileSync(path.join(root, 'assets/scenes/generated/barranca_verde.webp'));
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(webp.subarray(0, 4).toString(), 'RIFF');
  assert.ok(sw.includes('"assets/scenes/generated/barranca_verde.webp"'));
});

test('el fondo procedural de Barranca pinta el paisaje en el lienzo de escena', () => {
  require('../js/app/render.js');
  const painter = NS.Render.PAINTERS.barranca;
  assert.equal(typeof painter, 'function');
  const calls = [];
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => ({ addColorStop() {} });
      return (...args) => calls.push(key);
    },
    set(target, key, value) { target[key] = value; return true; }
  });
  assert.equal(painter(ctx, 820, 960), true);
  for (const primitive of ['fillRect', 'fill', 'stroke', 'ellipse']) assert.ok(calls.includes(primitive), primitive + ' del paisaje');
});
