// Run with: node tests/srs.test.js
'use strict';
const assert = require('assert');
const SRS = require('../js/srs.js');

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('PASS', name); }
  catch (e) { console.error('FAIL', name, '\n ', e.message); process.exitCode = 1; }
}

const T = '2026-11-27';

test('new card is "new"', () => {
  assert.strictEqual(SRS.statusOf(null), 'new');
  assert.strictEqual(SRS.statusOf(SRS.initial()), 'new');
});

test('first ratings give 0/1/2/4 days', () => {
  assert.deepStrictEqual(SRS.intervalsFor(null), { 1: 0, 2: 1, 3: 2, 4: 4 });
  const g = SRS.schedule(null, 3, T);
  assert.strictEqual(g.interval, 2);
  assert.strictEqual(g.due, '2026-11-29');
  assert.strictEqual(g.reps, 1);
  assert.strictEqual(SRS.statusOf(g), 'learning');
});

test('again keeps card due today and lowers ease', () => {
  const a = SRS.schedule(null, 1, T);
  assert.strictEqual(a.due, T);
  assert.ok(SRS.isDue(a, T));
  assert.strictEqual(a.ease, 2.3);
  assert.strictEqual(a.lapses, 0, 'lapse only counts after a successful review');
});

test('intervals strictly increase hard < good < easy', () => {
  let s = SRS.schedule(null, 3, T);
  for (let i = 0; i < 6; i++) {
    const iv = SRS.intervalsFor(s);
    assert.ok(iv[2] < iv[3] && iv[3] < iv[4], JSON.stringify(iv));
    s = SRS.schedule(s, 3, s.due);
  }
});

test('repeated Good reaches mastered', () => {
  let s = null; let day = T;
  for (let i = 0; i < 5; i++) { s = SRS.schedule(s, 3, day); day = s.due; }
  assert.strictEqual(SRS.statusOf(s), 'mastered', JSON.stringify(s));
});

test('lapse after review counts and resets reps', () => {
  let s = SRS.schedule(null, 3, T);
  s = SRS.schedule(s, 3, s.due);
  const l = SRS.schedule(s, 1, s.due);
  assert.strictEqual(l.lapses, 1);
  assert.strictEqual(l.reps, 0);
  assert.strictEqual(l.interval, 0);
});

test('ease never below 1.3', () => {
  let s = null;
  for (let i = 0; i < 20; i++) s = SRS.schedule(s, 1, T);
  assert.strictEqual(s.ease, 1.3);
});

test('month and year rollover', () => {
  assert.strictEqual(SRS.addDays('2026-12-30', 3), '2027-01-02');
  assert.strictEqual(SRS.addDays('2028-02-28', 1), '2028-02-29');
});

test('rejects bad input', () => {
  assert.throws(() => SRS.schedule(null, 5, T));
  assert.throws(() => SRS.schedule(null, 3, '27/11/2026'));
});

console.log(`\n${passed} tests passed${process.exitCode ? ' (with failures)' : ''}`);
