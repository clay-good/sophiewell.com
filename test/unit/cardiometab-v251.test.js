// spec-v251: worked examples for the cardiometabolic formulas. Formulas spec-v97
// verified (Gibson 1996; Gupta 2008; Paulmichl 2016; Dobiasova 2001).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { correctedTimiFrameCount, tpeQtRatio, spise, atherogenicIndexOfPlasma } from '../../lib/cardiometab-v251.js';

test('cTFC: LAD divided by 1.7', () => {
  const r = correctedTimiFrameCount({ frames: 34, fps: 30, vessel: 'lad' });
  assert.equal(r.score, 20);
  assert.equal(r.abnormal, false);
});
test('cTFC: slow flow flagged', () => {
  const r = correctedTimiFrameCount({ frames: 40, fps: 30, vessel: 'other' });
  assert.equal(r.score, 40);
  assert.equal(r.abnormal, true);
});

test('tpe-qt-ratio: > 0.25 increased', () => {
  const r = tpeQtRatio({ tpe: 120, qt: 400 });
  assert.equal(r.score, 0.3);
  assert.equal(r.abnormal, true);
});

test('spise: < 5.4 insulin resistance', () => {
  const r = spise({ hdl: 40, tg: 150, bmi: 30 });
  assert.equal(r.score, 4.6);
  assert.equal(r.abnormal, true);
});

test('atherogenic-index-of-plasma: > 0.21 high risk', () => {
  const r = atherogenicIndexOfPlasma({ tg: 1.7, hdl: 1.0 });
  assert.equal(r.score, 0.23);
  assert.equal(r.abnormal, true);
});
test('atherogenic-index-of-plasma: low risk', () => {
  const r = atherogenicIndexOfPlasma({ tg: 1.0, hdl: 1.5 });
  assert.ok(r.score < 0.11);
  assert.equal(r.abnormal, false);
});

// spec-v1755: a frame count has no value between its steps; a fraction was normalized.
test('spec-v1755: correctedTimiFrameCount refuses a half frame; whole counts and the worked example answer', () => {
  const ex = { frames: 34, fps: 30, vessel: 'lad' };
  assert.equal(correctedTimiFrameCount(ex).score, 20);
  const half = correctedTimiFrameCount({ ...ex, frames: '34.5' });
  assert.equal(half.valid, false);
  assert.match(half.message, /whole number/);
  assert.equal(correctedTimiFrameCount({ ...ex, frames: '35' }).valid, true);
});

// spec-v2036: each line is read from the unrounded value, not its two-decimal print.
test('Tp-e/QT, AIP and cTFC grade the unrounded value (spec-v2036)', () => {
  const t = tpeQtRatio({ tpe: 101, qt: 400 }); // 0.2525
  assert.equal(t.abnormal, true);
  assert.ok(t.score > 0.25);
  const a = atherogenicIndexOfPlasma({ tg: 1.64, hdl: 1 }); // log10 1.64 = 0.2148
  assert.match(a.band, /high cardiovascular risk/);
  assert.ok(a.score > 0.21);
  const c = correctedTimiFrameCount({ frames: 27, fps: 29.997, vessel: 'rca' }); // 27.0027 frames
  assert.equal(c.abnormal, true);
  assert.ok(c.score > 27);
});
