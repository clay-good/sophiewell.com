import test from 'node:test';
import assert from 'node:assert/strict';
import { dkaResolution as d, KETONE_MAX, PH_MIN, BICARB_MIN, GLUCOSE_MAX } from '../../lib/dka-resolution-v905.js';

// spec-v2029: the 2024 ADA/EASD/JBDS consensus (Umpierrez GE, et al, Diabetes Care
// 2024;47(8):1257-1275, "Criteria for Resolution of DKA and HHS"): plasma ketone < 0.6 mmol/L
// and venous pH >= 7.3 or bicarbonate >= 18 mmol/L; glucose ideally < 200 mg/dL; the anion gap
// "should not be used as a criterion". The tile shipped the superseded 2009 rule (glucose < 200
// with two of bicarbonate >= 15, pH > 7.30, gap <= 12).

const full = { betaHydroxybutyrate: 0.4, venousPh: 7.34, bicarbonate: 16, glucoseMgDl: 180 };

test('dka-resolution: the 2024 consensus thresholds', () => {
  assert.equal(KETONE_MAX, 0.6);
  assert.equal(PH_MIN, 7.3);
  assert.equal(BICARB_MIN, 18);
  assert.equal(GLUCOSE_MAX, 200);
});

test('dka-resolution: a closed gap and a bicarbonate of 16 with no ketone no longer read resolved', () => {
  // The 2009 rule called this resolved (glucose 180, bicarbonate >= 15, gap <= 12) with no ketone measured.
  const r = d({ glucoseMgDl: 180, bicarbonate: 16, venousPh: 7.28, anionGap: 10 });
  assert.equal(r.valid, false);
  assert.match(r.message, /^Enter the blood beta-hydroxybutyrate/);
  // With the ketone entered, the bicarbonate of 16 and the pH of 7.28 meet neither half.
  const k = d({ betaHydroxybutyrate: 0.3, glucoseMgDl: 180, bicarbonate: 16, venousPh: 7.28 });
  assert.equal(k.resolved, false);
  assert.match(k.band, /pH of 7.28 is below 7.3 and the bicarbonate of 16 mmol\/L is below 18/);
});

test('dka-resolution: the ketone decides, and each edge is read as the consensus prints it', () => {
  assert.equal(d({ betaHydroxybutyrate: 0.59, bicarbonate: 18 }).resolved, true);
  assert.equal(d({ betaHydroxybutyrate: 0.6, bicarbonate: 25 }).resolved, false);
  assert.equal(d({ betaHydroxybutyrate: 0.3, venousPh: 7.3 }).resolved, true);
  assert.equal(d({ betaHydroxybutyrate: 0.3, venousPh: 7.29 }).resolved, false);
  assert.equal(d({ betaHydroxybutyrate: 0.3, bicarbonate: 17.9 }).resolved, false);
  // pH OR bicarbonate: one is enough.
  assert.equal(d({ betaHydroxybutyrate: 0.3, venousPh: 7.25, bicarbonate: 19 }).resolved, true);
});

test('dka-resolution: the glucose does not decide it', () => {
  assert.equal(d({ ...full, glucoseMgDl: 320 }).resolved, true);
  assert.match(d({ ...full, glucoseMgDl: 320 }).glucoseNote, /does not decide resolution/);
  assert.equal(d({ betaHydroxybutyrate: 1.2, venousPh: 7.2, glucoseMgDl: 150 }).resolved, false);
});

test('dka-resolution: a missing value is not a met value, and it says so', () => {
  const r = d({ betaHydroxybutyrate: 0.4, venousPh: 7.25 });
  assert.equal(r.resolved, false);
  assert.match(r.missingNote, /bicarbonate is not entered/);
  assert.equal(d(full).missingNote, null);
  const none = d({ betaHydroxybutyrate: 0.4 });
  assert.equal(none.valid, false);
  assert.match(none.message, /^Enter the venous pH or the serum bicarbonate/);
  // A ketone at or above 0.6 decides by itself; nothing more is asked.
  assert.equal(d({ betaHydroxybutyrate: 1.5 }).resolved, false);
});

test('dka-resolution: the overlap warning belongs to the resolved result', () => {
  assert.match(d(full).overlapNote, /1 to 2 hours before the intravenous insulin is stopped/);
  assert.equal(d({ betaHydroxybutyrate: 2 }).overlapNote, null);
  assert.match(d(full).ketoneNote, /not the anion gap/);
  assert.match(d(full).scopeNote, /does not decide when to transition/);
});

test('dka-resolution: out-of-range values are refused', () => {
  assert.equal(d({ betaHydroxybutyrate: 0.4, glucoseMgDl: 3001, venousPh: 7.4 }).valid, false);
  assert.equal(d({ betaHydroxybutyrate: 0.4, venousPh: 9 }).valid, false);
  assert.equal(d({ betaHydroxybutyrate: 0.4, bicarbonate: 76 }).valid, false);
  assert.equal(d({ betaHydroxybutyrate: -1, venousPh: 7.4 }).valid, false);
  assert.equal(d({ betaHydroxybutyrate: 31, venousPh: 7.4 }).valid, false);
});

test('dka-resolution: the documented example', () => {
  const r = d({ betaHydroxybutyrate: '0.4', venousPh: '7.34', bicarbonate: '16', glucoseMgDl: '180' });
  assert.equal(r.resolved, true);
  assert.equal(r.band, 'Resolved: a ketone of 0.4 mmol/L, below 0.6, with a venous pH of 7.34, at or above 7.3.');
});
