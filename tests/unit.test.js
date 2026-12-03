/* ચલાવો:  node --test tests/   (કોઈ વધારાના પેકેજની જરૂર નથી) */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
['utils', 'storage', 'engine', 'timer'].forEach(n => require(path.join(root, 'js', n + '.js')));
const GEP = globalThis.GEP;
const { engine } = GEP;

const json = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const subjects = json('data/subjects.json').subjects;
const manifest = json('data/manifest.json');
const pool = manifest.questionBanks.flatMap(f => {
  const b = json('data/questions/' + f);
  return b.questions.map(q => ({ ...q, bankId: b.bankId }));
});
const configs = manifest.exams.map(f => json('data/exams/' + f));
const q = (id, correctAnswer = 'A', subject = 'quant') => ({
  id, question: 'પ્રશ્ન', options: ['ક', 'ખ', 'ગ', 'ઘ'], correctAnswer, subject
});
// એન્જિન ટેસ્ટ માટે સ્વતંત્ર નમૂના (તમારી data/ બદલાય તો પણ ચાલે)
const sample = ['quant', 'gk'].flatMap(s => Array.from({ length: 6 }, (_, i) => ({ ...q(s + i, 'A', s), bankId: 'x' })));
const config = (extra = {}) => ({
  id: 't', name: 'ટેસ્ટ', totalQuestions: 4, durationMinutes: 1, positiveMarks: 1, negativeMarks: 0.25, ...extra
});
const session = n => engine.createSession(config(), {
  questions: Array.from({ length: n }, (_, i) => q('q' + i, 'ABCD'[i % 4])), official: false
}, 1000);

function fakeBackend(limit = Infinity) {
  const map = new Map();
  return {
    map,
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem(k, v) {
      let size = v.length;
      for (const [key, val] of map) if (key !== k) size += val.length;
      if (size > limit) throw new Error('QuotaExceededError');
      map.set(k, v);
    },
    removeItem: k => map.delete(k)
  };
}

test('data files are valid and question ids unique', () => {
  const ids = new Set();
  for (const item of pool) {
    assert.deepEqual(engine.validateQuestion(item, subjects).errors, [], item.id);
    assert.ok(!ids.has(item.id), 'duplicate id ' + item.id); ids.add(item.id);
    if (item.demo) assert.match(item.id, /^demo-/);
  }
  for (const c of configs) {
    assert.deepEqual(engine.validateConfig(c, subjects).errors, [], c.id);
    const paper = engine.buildPaper(c, pool, subjects);
    assert.ok(paper.questions.length > 0, c.id + ' has no questions');
    assert.equal(new Set(paper.questions.map(x => x.id)).size, paper.questions.length);
    if (!engine.isVerified(c)) assert.equal(paper.official, false);
  }
});

test('data/bundle.js matches the JSON files', () => {
  execFileSync(process.execPath, [path.join(root, 'tools/build-data.js'), '--check']);
});

test('scoring: formula, negative marking, unattempted not penalised', () => {
  const qs = [q('a', 'A'), q('b', 'B'), q('c', 'C'), q('d', 'D'), q('e', 'A', 'gk')];
  const r = engine.score(qs, { a: 0, b: 1, c: 0, d: 0 }, 1, 0.25);
  assert.deepEqual([r.correct, r.incorrect, r.unattempted], [2, 2, 1]);
  assert.equal(r.score, 1.5);
  assert.equal(r.totalMarks, 5);
  assert.equal(r.accuracy, 50);
  assert.equal(r.subjects.length, 2);
  assert.equal(r.subjects[1].score, 0);
  assert.equal(r.subjects[1].accuracy, null);
});

test('scoring: custom marks, negative totals, float safety, every option index', () => {
  const qs = ['A', 'B', 'C', 'D'].map((l, i) => q('x' + i, l));
  assert.equal(engine.score(qs, { x0: 0, x1: 1, x2: 2, x3: 3 }, 2, 0.5).score, 8);
  assert.equal(engine.score(qs, { x0: 1, x1: 2, x2: 3, x3: 0 }, 2, 0.5).score, -2);
  assert.equal(engine.score(qs, { x0: 0, x1: 0, x2: 0 }, 0.3, 0.1).score, 0.1);
  assert.equal(engine.score(qs, { x0: 1 }, 1, 0).score, 0);
});

test('empty submission', () => {
  const r = engine.finalize(session(4), 'manual', 5, 6000);
  assert.deepEqual([r.score, r.correct, r.incorrect, r.unattempted, r.accuracy], [0, 0, 0, 4, null]);
});

test('answers survive navigation; change, clear, mark, five palette states', () => {
  const s = session(5);
  engine.select(s, 0); engine.select(s, 2);
  assert.equal(s.answers.q0, 2);
  engine.saveAndNext(s); engine.markAndNext(s);
  engine.select(s, 1); engine.markAndNext(s);
  engine.goTo(s, 0);
  assert.equal(s.answers.q0, 2);
  assert.deepEqual(s.questions.map(x => engine.statusOf(s, x.id)),
    ['answered', 'marked', 'answeredMarked', 'notAnswered', 'notVisited']);
  assert.deepEqual(engine.counts(s), { answered: 1, notAnswered: 1, marked: 1, answeredMarked: 1, notVisited: 1 });
  engine.clear(s);
  assert.equal(engine.statusOf(s, 'q0'), 'notAnswered');
  engine.goTo(s, 2); engine.saveAndNext(s);
  assert.equal(engine.statusOf(s, 'q2'), 'answered');
  assert.equal(engine.goTo(s, -1), false);
  assert.equal(engine.goTo(s, 5), false);
  assert.equal(engine.select(s, 4), false);
});

test('marked-and-answered questions are evaluated', () => {
  const s = session(2);
  engine.select(s, 0); engine.markAndNext(s);
  assert.equal(engine.finalize(s, 'manual', 1, 2000).correct, 1);
});

test('time taken is capped; timeout uses full duration', () => {
  assert.equal(engine.finalize(session(1), 'manual', 999, 5000).timeTakenSec, 60);
  const r = engine.finalize(session(1), 'timeout', 61.2, 999999);
  assert.equal(r.timeTakenSec, 60);
  assert.equal(r.submittedAt, 61000);
});

function clock(durationSec, elapsedSec = 0, startedAt = 0) {
  const c = { wall: 0, mono: 0, fired: 0, fn: null, cleared: false };
  c.timer = GEP.createTimer({
    durationSec, startedAt, elapsedSec, now: () => c.wall, mono: () => c.mono,
    setInterval: f => { c.fn = f; return 1; }, clearInterval: () => { c.cleared = true; },
    onExpire: () => c.fired++
  });
  return c;
}

test('timer is based on timestamps, not tick count', () => {
  const c = clock(600); c.timer.start();
  c.wall = 100000; c.mono = 100000; c.fn();
  assert.equal(c.timer.remaining(), 500);
});
test('timer expires exactly once and stops', () => {
  const c = clock(10); c.timer.start();
  c.wall = c.mono = 9999; c.fn(); assert.equal(c.fired, 0);
  c.wall = c.mono = 60000; c.fn(); c.fn(); c.timer.tick();
  assert.equal(c.fired, 1); assert.equal(c.cleared, true); assert.equal(c.timer.running(), false);
});
test('timer does not run after stop', () => {
  const c = clock(10); c.timer.start(); c.timer.stop();
  c.wall = c.mono = 60000; c.fn(); c.timer.start();
  assert.equal(c.fired, 0); assert.equal(c.timer.running(), false);
});
test('turning the system clock back does not add time', () => {
  const c = clock(100, 40); c.wall = -500000; c.mono = 10000;
  assert.equal(c.timer.remaining(), 50);
});
test('sleep (monotonic clock paused) still counts wall time', () => {
  const c = clock(100); c.wall = 70000; c.mono = 1000;
  assert.equal(c.timer.remaining(), 30);
});

test('storage persists, never duplicates an attempt', () => {
  const b = fakeBackend();
  const a = GEP.createStorage(b);
  a.saveSession(session(2));
  assert.equal(GEP.createStorage(b).getSession().questions.length, 2);
  const r = engine.finalize(session(2), 'manual', 1, 2000);
  a.addResult(r);
  assert.equal(a.addResult(r).duplicate, true);
  assert.equal(GEP.createStorage(b).getHistory().length, 1);
});
test('storage caps history, trims old detail when full, keeps newest', () => {
  const one = i => ({ ...engine.finalize(session(5), 'manual', 1, 2000), attemptId: 'a' + i });
  const small = GEP.createStorage(fakeBackend(JSON.stringify(one(0)).length * 3));
  let out;
  for (let i = 0; i < 8; i++) out = small.addResult(one(i));
  assert.equal(out.saved, true);
  assert.equal(small.getHistory()[0].attemptId, 'a7');
  assert.ok(small.getHistory()[0].questions);
  assert.ok(small.getHistory().some(r => r.detailsRemoved));
  const big = GEP.createStorage(fakeBackend());
  for (let i = 0; i < 55; i++) big.addResult(one(i));
  assert.equal(big.getHistory().length, 50);
});
test('storage failure is reported and old data left intact', () => {
  const b = fakeBackend();
  const s = GEP.createStorage(b);
  s.addResult({ attemptId: 'old' });
  b.setItem = () => { throw new Error('full'); };
  assert.equal(s.addResult({ attemptId: 'new' }).saved, false);
  assert.equal(s.addResult({ attemptId: 'new' }).saved, false);
  assert.deepEqual(s.getHistory().map(r => r.attemptId), ['new', 'old']);
  assert.match(b.map.get(s.KEYS.history), /old/);
  assert.equal(s.saveOverlay({ upserts: {}, deleted: {} }), false);
});
test('storage unavailable and corrupt data do not crash', () => {
  const none = GEP.createStorage(null);
  assert.equal(none.isAvailable(), false);
  none.saveSession(session(1));
  assert.ok(none.getSession());
  const b = fakeBackend(); b.setItem('gep.history.v1', '{bad');
  const s = GEP.createStorage(b);
  assert.deepEqual(s.getHistory(), []);
  assert.equal(b.getItem('gep.history.v1.corrupt'), '{bad');
});

test('question validation rejects bad input', () => {
  const bad = [
    { correctAnswer: 1 }, { correctAnswer: 'E' }, { options: ['1', '2', '3'] }, { options: ['1', '1', '2', '3'] },
    { id: '' }, { id: '__proto__' }, { id: 'toString' }, { subject: 'x' }, { image: 'javascript:alert(1)' }, { question: ' ' }
  ];
  for (const change of bad) {
    assert.equal(engine.validateQuestion({ ...q('ok'), ...change }, subjects).ok, false, JSON.stringify(change));
  }
  const ok = engine.validateQuestion({ ...q('ok'), correctAnswer: 'c', subject: 'ગણિત (Quantitative Aptitude)', options: [1, 2, 3, 4] }, subjects);
  assert.equal(ok.ok, true);
  assert.deepEqual([ok.question.subject, ok.question.correctAnswer], ['quant', 'C']);
});
test('import analysis: new, conflicts, duplicates inside file, invalid', () => {
  const r = engine.analyzeImport({ questions: [q('new1'), q('old'), q('new1'), { id: 'z' }] }, [q('old')], subjects);
  assert.deepEqual([r.fresh.length, r.conflicts.length, r.invalid.length], [1, 1, 2]);
  assert.ok(engine.analyzeImport({}, [], subjects).error);
});
test('merging browser changes with base bank', () => {
  const base = [{ ...q('a'), bankId: 'b' }, { ...q('c'), bankId: 'b' }];
  const out = engine.mergeQuestions(base, { upserts: { a: q('a', 'D'), n: q('n') }, deleted: { c: true } });
  assert.deepEqual(out.map(x => [x.id, x.correctAnswer, x.bankId]), [['a', 'D', 'b'], ['n', 'A', 'local']]);
});
test('changing totals redistributes; shortage is reported', () => {
  const dist = [{ subject: 'quant', questions: 3 }, { subject: 'gk', questions: 1 }];
  const p = engine.buildPaper(config({ totalQuestions: 8, distribution: dist }), sample, subjects);
  assert.equal(p.questions.filter(x => x.subject === 'quant').length, 6);
  assert.equal(p.questions.length, 8);
  const short = engine.buildPaper(config({ totalQuestions: 500 }), sample, subjects);
  assert.equal(short.questions.length, sample.length);
  assert.equal(short.notices.length, 1);
  assert.equal(engine.buildPaper(config({ questionBanks: ['none'] }), sample, subjects).questions.length, 0);
  for (let n = 1; n < 60; n++) {
    assert.equal(engine.allocate(dist, n).reduce((a, d) => a + d.questions, 0), n);
  }
});
test('verified label needs a complete source and a complete paper', () => {
  assert.equal(engine.isVerified(config({ patternStatus: 'verified' })), false);
  const v = config({ patternStatus: 'verified', patternSource: { title: 'x', url: 'https://example.org', checkedOn: '2026-01-01' } });
  assert.equal(engine.buildPaper(v, sample, subjects).official, true);
  assert.equal(engine.buildPaper({ ...v, totalQuestions: 999 }, sample, subjects).official, false);
});
test('config validation', () => {
  assert.ok(engine.validateConfig(config({ negativeMarks: -1 }), subjects).errors.length);
  assert.ok(engine.validateConfig(config({ durationMinutes: 0 }), subjects).errors.length);
  assert.ok(engine.validateConfig(config({ totalQuestions: 1.5 }), subjects).errors.length);
  assert.equal(engine.validateConfig(config({ totalMarks: 9 }), subjects).warnings.length, 1);
});
