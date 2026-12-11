// V60.14.0 · Banda sonora dinámica multimundo + 16 frames completos para Sofía (uniforme, rosa y astronauta).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('./helpers');

const ROOT = path.join(__dirname, '..');
const NS = load();
require('../js/app/audio.js');

function fakeAudioEnv() {
  const made = [];
  class FakeAudio {
    constructor(src) { this.src = src; this.volume = 1; this.paused = true; this.loop = false; this.currentTime = 0; this.l = {}; made.push(this); }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    addEventListener(t, fn) { (this.l[t] = this.l[t] || []).push(fn); }
  }
  const node = () => ({ connect() {}, disconnect() {} });
  class FakeAC {
    constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; this.sampleRate = 44100; }
    resume() { this.state = 'running'; } suspend() { this.state = 'suspended'; }
    createMediaElementSource() { return node(); }
    createGain() { return Object.assign(node(), { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} } }); }
    createOscillator() { return Object.assign(node(), { frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, start() {}, stop() {} }); }
    createBiquadFilter() { return Object.assign(node(), { frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, Q: { value: 1 } }); }
    createBuffer() { return { getChannelData: () => new Float32Array(8) }; }
    createBufferSource() { return Object.assign(node(), { start() {}, stop() {} }); }
  }
  global.Audio = FakeAudio;
  global.AudioContext = FakeAC;
  return { made, restore() { delete global.Audio; delete global.AudioContext; } };
}

test('V60.14.0: existen los 16 frames nuevos de Sofía (uniforme, rosa y astronauta) y están precargados en sw.js', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const render = fs.readFileSync(path.join(ROOT, 'js/app/render.js'), 'utf8');
  const variantFrames = ['jump_01', 'fall_01', 'hurt_01', 'dead_01', 'climb_01', 'hang_01'];
  for (const look of ['uniforme', 'rosa']) {
    for (const f of variantFrames) {
      const rel = `assets/player/variants/${look}/${f}.png`;
      const full = path.join(ROOT, rel);
      assert.ok(fs.existsSync(full), 'falta archivo ' + rel);
      assert.ok(fs.statSync(full).size > 2000, 'archivo demasiado pequeño: ' + rel);
      assert.ok(sw.includes(`'${f}'`), 'sw.js NINA_VARIANTS debe incluir ' + f);
    }
  }
  for (const f of ['climb', 'dead', 'hang', 'jetpack']) {
    const rel = `assets/player/astronauta/${f}.webp`;
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), 'falta archivo ' + rel);
    assert.ok(fs.statSync(full).size > 2000, 'archivo demasiado pequeño: ' + rel);
    assert.ok(sw.includes(`"${rel}"`), 'sw.js CAST debe incluir ' + rel);
  }
  assert.ok(render.includes("jetpack: ['jetpack']"), 'render.js debe mapear pose jetpack en ASTRO');
  assert.ok(render.includes("climb: ['climb']"), 'render.js debe mapear pose climb en ASTRO');
  assert.ok(render.includes("dead: ['dead']"), 'render.js debe mapear pose dead en ASTRO');
});

test('V60.14.0: banda sonora multimundo cambia pistas synth/MP3, silencia calle en mundos no urbanos y soporta modo Fever', () => {
  const env = fakeAudioEnv();
  const A = NS.Audio.createAudio({ music: true, sfx: true, vib: false });
  try {
    assert.equal(typeof A.setFever, 'function');
    assert.equal(typeof A.trackInfo, 'function');
    A.start();

    // Escuela y Submarino mantienen sus MP3 clásicos
    A.setTramo(0, false, 'escuela');
    assert.equal(A.trackInfo().synth, false);
    A.setTramo(0, false, 'submarino');
    assert.equal(A.trackInfo().synth, false);

    // Espacial, Parafalls, Cross y Calzada usan pistas synth dedicadas con nombres distintos
    const seen = new Set();
    for (const theme of ['espacial', 'parafalls', 'cross', 'calzada']) {
      A.setTramo(0, false, theme);
      const info = A.trackInfo();
      assert.equal(info.synth, true, theme + ' debe usar pista synth');
      assert.equal(info.theme, theme);
      assert.ok(info.name && info.name.length > 5, theme + ' debe tener nombre de pista');
      seen.add(info.name);
      // En temas synth no hay MP3 activo en el canal principal; en espacial/parafalls/cross tampoco hay tráfico callejero
      const lv = A.levels();
      assert.equal(lv.music, null, 'musicEl debe liberarse al usar pista synth en ' + theme);
      if (theme !== 'calzada') assert.equal(lv.ambience, null, 'sin ambiente callejero en ' + theme);
    }
    assert.equal(seen.size, 4, 'los 4 mundos synth deben tener pistas distintas');

    // Modo Fever se activa y desactiva limpiamente
    A.setFever(true);
    assert.equal(A.trackInfo().fever, true);
    A.setFever(false);
    assert.equal(A.trackInfo().fever, false);
  } finally {
    A.stop();
    env.restore();
  }
});

test('V60.14.0: HTML, Service Worker y main.js sincronizan audio/render y gancho Fever', () => {
  const html = fs.readFileSync(path.join(ROOT, 'Se_Me_Fue_El_Camion.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const mainJs = fs.readFileSync(path.join(ROOT, 'js/app/main.js'), 'utf8');
  for (const file of ['js/app/render.js', 'js/app/audio.js']) {
    assert.ok(html.includes(`<script src="${file}?v=`), 'HTML sin ' + file);
    assert.ok(sw.includes(`"${file}?v=`), 'sw.js sin ' + file);
  }
  assert.ok(mainJs.includes('audio.setFever('), 'main.js debe conectar audio.setFever');
  assert.ok(mainJs.includes("audio.setTramo(0, false, 'calzada')"), 'startChase debe activar tema calzada');
  assert.ok(mainJs.includes("audio.setTramo(0, false, 'cross')"), 'startCross debe activar tema cross');
});
