// spec-v1997: QT dispersion, read with what the measurement literature says about it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { qtDispersion, QTD_LEADS, QTD_GROSS_MS } from '../../lib/cardio-v90.js';

const all = (v) => Object.fromEntries(QTD_LEADS.map((l) => [`qt${l}`, v]));

test('longest minus shortest, with the leads that set it', () => {
  const r = qtDispersion({ ...all(400), qtV2: 440, qtaVL: 380 });
  assert.equal(r.qtd, 60);
  assert.deepEqual([r.longest, r.shortest, r.leads], [['V2'], ['aVL'], 12]);
  assert.equal(r.abnormal, false);
  assert.match(r.band, /Below 100 ms/);
});

test('only 100 ms or more is read as grossly abnormal', () => {
  assert.equal(QTD_GROSS_MS, 100);
  assert.equal(qtDispersion({ ...all(400), qtV2: 499 }).abnormal, false);
  const r = qtDispersion({ ...all(400), qtV2: 500 });
  assert.equal(r.abnormal, true);
  assert.match(r.band, /At or above 100 ms/);
});

test('a lead not measured is named, and below 100 the value is a floor', () => {
  const r = qtDispersion({ qtI: 400, qtV2: 450 });
  assert.match(r.band, /^QT dispersion at least 50 ms over 2 leads/);
  assert.match(r.band, /Not measured: II, III, aVR.*could widen it\.$/);
  const g = qtDispersion({ qtI: 400, qtV2: 520 });
  assert.match(g.band, /^QT dispersion 120 ms/);
  assert.doesNotMatch(g.band, /could widen/);
});

test('refuses fewer than two leads, and a QT outside 200-800 ms', () => {
  assert.equal(qtDispersion({}).valid, false);
  assert.equal(qtDispersion({ qtI: 400 }).valid, false);
  assert.match(qtDispersion({ ...all(400), qtV3: 900 }).band, /between 200 and 800/);
  assert.match(qtDispersion({ ...all(400), qtV3: 0.4 }).band, /between 200 and 800/);
});

test('one lead missing reads in the singular', () => {
  const { qtV3, ...rest } = { ...all(400), qtV2: 440 };
  assert.equal(qtV3, 400);
  assert.match(qtDispersion(rest).band, /Not measured: V3, which could widen it\.$/);
});
