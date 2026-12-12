// spec-v106 2.5: original Geneva score (Wicki 2001). Objective items + ABG +
// chest film, total 0-16, bands low 0-4 / intermediate 5-8 / high >= 9.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { genevaOriginal } from '../../lib/vte-v106.js';

test('young, no findings -> 0 points, low probability', () => {
  // spec-v1064: an explicit normal rate. The low band is withheld while the rate
  // is blank, because the point it can add takes the score out of that band.
  const r = genevaOriginal({ age: 40, heartRate: 80, paco2Band: 'normal', pao2Band: 'normal' });
  assert.equal(r.total, 0);
  assert.equal(r.probability, 'low');
  assert.equal(r.prevalence, 10);
});

test('age bands: 60-79 +1, >= 80 +2', () => {
  assert.equal(genevaOriginal({ age: 65, heartRate: 80, paco2Band: 'normal', pao2Band: 'normal' }).total, 1);
  assert.equal(genevaOriginal({ age: 85, heartRate: 80, paco2Band: 'normal', pao2Band: 'normal' }).total, 2);
});

test('band flip: total crossing into the high band (8 -> 9)', () => {
  // age >=80 (2) + prior VTE (2) + surgery (3) + HR>100 (1) = 8 -> intermediate
  const inter = genevaOriginal({ age: 85, priorVte: true, recentSurgery: true, heartRate: 110 });
  assert.equal(inter.total, 8);
  assert.equal(inter.probability, 'intermediate');
  // + band atelectasis (1) = 9 -> high
  const hi = genevaOriginal({ age: 85, priorVte: true, recentSurgery: true, heartRate: 110, bandAtelectasis: true });
  assert.equal(hi.total, 9);
  assert.equal(hi.probability, 'high');
  assert.equal(hi.prevalence, 81);
});

test('ABG bands score per the paper (PaCO2 < 36 +2, PaO2 < 48.7 +4)', () => {
  const r = genevaOriginal({ age: 40, paco2Band: 'low2', pao2Band: 'b4' });
  assert.equal(r.total, 6); // 2 + 4
  assert.equal(r.probability, 'intermediate');
});

// spec-v1944: a blank or unrecognized blood gas used to read as the 0-point normal band,
// so an agent that sent no ABG got a score up to 6 points short and no word that it was.
test('spec-v1944: a blank or unrecognized ABG band is missing, not normal', () => {
  const r = genevaOriginal({ age: 40, heartRate: 80, paco2Band: 'bogus', pao2Band: '' });
  assert.equal(r.valid, false, 'a low score without the gases must not read as low probability');
  assert.match(r.band, /Enter a PaCO2 and a PaO2/);
  // Entered as normal, the same patient reads as low.
  const n = genevaOriginal({ age: 40, heartRate: 80, paco2Band: 'normal', pao2Band: 'normal' });
  assert.equal(n.valid, true);
  assert.equal(n.probability, 'low');
  assert.deepEqual(n.abgMissing, []);
  // Above the low band it scores and names the gas it was scored without.
  const hi = genevaOriginal({ age: 85, heartRate: 110, priorVte: true, recentSurgery: true, paco2Band: 'low2' });
  assert.equal(hi.valid, true);
  assert.equal(hi.total, 10);
  assert.deepEqual(hi.abgMissing, ['PaO2']);
  assert.match(hi.band, /Scored without a PaO2, which can only raise it\./);
});

test('age required; blank age -> fallback', () => {
  assert.equal(genevaOriginal({}).valid, false);
});

test('a blank heart rate may not read as low probability (spec-v1064)', () => {
  // The rate adds a point or nothing, so a total scored without it is a floor.
  // That is safe once the score has left the low band and unsafe at the boundary:
  // "low clinical probability" is the sentence a PE gets ruled out on.
  const low = genevaOriginal({ age: 65, paco2Band: 'normal', pao2Band: 'normal' });
  assert.equal(low.valid, false);
  assert.match(low.band, /Enter a heart rate/);

  // Above the boundary it still scores, and says what it was scored from.
  const high = genevaOriginal({
    age: 85, priorVte: true, recentSurgery: true, pao2Band: 'b4', paco2Band: 'normal',
    bandAtelectasis: true, elevatedHemidiaphragm: true,
  });
  assert.equal(high.valid, true);
  assert.equal(high.hrMissing, true);
  assert.match(high.band, /can only raise it/);

  // With the rate entered nothing is appended.
  const full = genevaOriginal({ age: 65, heartRate: 110, paco2Band: 'normal', pao2Band: 'normal' });
  assert.equal(full.hrMissing, false);
  assert.doesNotMatch(full.band, /can only raise it/);
});

// spec-v1740: a negative heart rate fell below the > 100 cut and read as a normal pulse.
test('a negative heart rate is refused, not read as a normal pulse', () => {
  const ex = { age: 85, priorVte: true, recentSurgery: true, heartRate: 110, paco2Band: 'low2', pao2Band: 'b4' };
  const r = genevaOriginal({ ...ex, heartRate: -110 });
  assert.equal(r.valid, false);
  assert.match(r.band, /heart rate/);
  // spec-v1742: the rate envelope (lib/bounds.js) now refuses a rate below its floor, so a low REAL rate stands in for 0.
  assert.equal(genevaOriginal({ ...ex, heartRate: 0 }).valid, false);
  assert.equal(genevaOriginal({ ...ex, heartRate: 40 }).valid, true);
  assert.equal(genevaOriginal(ex).valid, true);
});

// spec-v1746: an entered value outside the range read as blank and was asked for again.
test('spec-v1746: geneva-original names the range of an impossible age and still asks for a blank one', () => {
  const ex = { age: 85, heartRate: 110, priorVte: false, recentSurgery: false, paco2Band: 'low2', pao2Band: 'b4' };
  assert.equal(genevaOriginal(ex).valid, true);
  const r = genevaOriginal({ ...ex, age: -999999 });
  assert.equal(r.valid, false);
  assert.match(r.band, /patient age \(years\) must be greater than 0/);
  assert.equal(genevaOriginal({ ...ex, age: undefined }).band, 'Enter the patient age (years) to compute the original Geneva score.');
});
