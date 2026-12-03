'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const root = path.join(__dirname, '..');
['utils', 'storage', 'engine', 'gen-data', 'generator'].forEach(n => require(path.join(root, 'js', n + '.js')));
const { gen, engine } = globalThis.GEP;
const subjects = require(path.join(root, 'data/subjects.json')).subjects;

function seeded(seed) { // mulberry32
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

test('every generated question is well-formed at every level', () => {
  gen.setRandom(seeded(7));
  for (const lv of [1, 2, 3, 4]) for (const sj of gen.ORDER) for (let i = 0; i < 300; i++) {
    const r = gen.finalize(gen.one(sj, lv), sj, lv, i);
    const v = engine.validateQuestion(r, subjects);
    assert.deepEqual(v.errors, [], sj + lv + ' ' + r.question);
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(r)), r.question);
    assert.ok(r.explanation.length > 3);
  }
});

test('paper is the official 150-question pattern: 15/15/30/30/60', () => {
  gen.setRandom(seeded(11));
  for (const lv of [1, 2, 3, 4]) {
    const p = gen.paper(lv);
    assert.equal(p.questions.length, 150);
    assert.equal(new Set(p.questions.map(q => q.question)).size, 150, 'no repeated question');
    const n = s => p.questions.filter(q => q.subject === s).length;
    assert.deepEqual([n('english'), n('gujarati'), n('gk'), n('quant'), n('reasoning')], [15, 15, 30, 30, 60]);
    assert.equal(p.official, false);
  }
});

test('papers differ every time (infinite questions)', () => {
  gen.setRandom(Math.random);
  const a = gen.paper(2).questions.map(q => q.question), b = gen.paper(2).questions.map(q => q.question);
  const same = a.filter(x => b.includes(x)).length;
  assert.ok(same < 60, 'two papers share too many questions: ' + same);
});

test('answer keys are balanced across A-D', () => {
  gen.setRandom(seeded(3));
  const c = { A: 0, B: 0, C: 0, D: 0 };
  gen.paper(3).questions.forEach(q => c[q.correctAnswer]++);
  Object.values(c).forEach(v => assert.ok(v > 15 && v < 60, JSON.stringify(c)));
});

test('computed answers are re-derivable (independent checks)', () => {
  gen.setRandom(seeded(5));
  const GD = '૦૧૨૩૪૫૬૭૮૯', num = s => Number(s.replace(/[૦-૯]/g, d => GD.indexOf(d)));
  let lcm = 0, hcf = 0, seq = 0;
  for (let i = 0; i < 3000; i++) {
    const r = gen.one('quant', 1 + i % 4), right = r.options[r.idx];
    let m = r.q.match(/^([૦-૯]+) અને ([૦-૯]+) નો (ગુ\.સા\.અ\.|લ\.સા\.અ\.)/);
    if (m) {
      const a = num(m[1]), b = num(m[2]), gc = (x, y) => y ? gc(y, x % y) : x;
      const want = m[3].startsWith('ગુ') ? gc(a, b) : a / gc(a, b) * b;
      assert.equal(num(right), want, r.q); m[3].startsWith('ગુ') ? hcf++ : lcm++;
    }
  }
  for (let i = 0; i < 3000; i++) {
    const r = gen.one('reasoning', 1), m = r.q.match(/^શ્રેણી પૂર્ણ કરો: ([૦-૯, ]+), \?$/);
    if (m) { const xs = m[1].split(', ').map(num); if (xs.length === 5 && xs.every((x, k) => k === 0 || x - xs[k - 1] === xs[1] - xs[0])) { assert.equal(num(r.options[r.idx]), xs[4] + xs[1] - xs[0], r.q); seq++; } }
  }
  assert.ok(lcm > 5 && hcf > 5 && seq > 20, `coverage lcm=${lcm} hcf=${hcf} seq=${seq}`);
});

test('imported (PYQ) questions are mixed in, capped at 30% per subject', () => {
  gen.setRandom(seeded(9));
  const mine = Array.from({ length: 40 }, (_, i) => ({ id: 'pyq' + i, question: 'PYQ પ્રશ્ન ' + i, options: ['ક', 'ખ', 'ગ', 'ઘ'], correctAnswer: 'A', subject: 'reasoning', source: 'GSSSB 2024', bankId: 'x' }));
  const p = gen.paper(2, mine), n = p.questions.filter(q => /^pyq/.test(q.id)).length;
  assert.equal(n, 18); // 30% of 60
  assert.equal(p.questions.length, 150);
});

test('four levels are labelled easy..expert', () => {
  assert.deepEqual(gen.LEVELS.map(l => l.id), ['easy', 'medium', 'hard', 'expert']);
});
