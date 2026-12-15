// spec-v191 §2: dermatology / urology severity & staging - SCORTEN, AJCC
// melanoma T category, PI-RADS v2.1, Guy's stone score. Criteria / boundaries
// cross-verified (spec-v97).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scorten, melanomaTStage, piRads, guysStoneScore } from '../../lib/dermuro-v191.js';

test('scorten: seven criteria and mortality bands', () => {
  // no criteria -> 0, band 0-1, 3.2%
  const none = scorten({ age: 30, heartRate: 80, bsaDetached: 5, bun: 15, bicarbonate: 24, glucose: 100 });
  assert.equal(none.score, 0);
  assert.equal(none.mortality, '3.2%');
  // age>=40 + HR>120 + BUN>28 = 3 -> 35.3%
  const three = scorten({ age: 55, heartRate: 130, bun: 40, bicarbonate: 24, glucose: 100, bsaDetached: 5 });
  assert.equal(three.score, 3);
  assert.equal(three.mortality, '35.3%');
  // five criteria -> >=5 band, 90%
  const five = scorten({ age: 60, heartRate: 130, malignancy: '1', bsaDetached: 20, bun: 40, bicarbonate: 24, glucose: 100 });
  assert.equal(five.score, 5);
  assert.equal(five.mortality, '90%');
  // an invalid filled lab blocks
  assert.equal(scorten({ age: 60, bun: -3 }).valid, false);
});

test('melanoma-t-stage: 0.8 mm split and ulceration suffix', () => {
  assert.equal(melanomaTStage({ breslow: 0.5 }).tCategory, 'T1a');            // <0.8, no ulcer
  assert.equal(melanomaTStage({ breslow: 0.5, ulceration: '1' }).tCategory, 'T1b'); // <0.8 with ulcer
  assert.equal(melanomaTStage({ breslow: 0.9 }).tCategory, 'T1b');            // 0.8-1.0 no ulcer -> T1b
  assert.equal(melanomaTStage({ breslow: 1.0 }).tCategory, 'T1b');            // exactly 1.0 -> T1
  assert.equal(melanomaTStage({ breslow: 1.5, ulceration: '1' }).tCategory, 'T2b');
  assert.equal(melanomaTStage({ breslow: 3.0 }).tCategory, 'T3a');
  assert.equal(melanomaTStage({ breslow: 5.0, ulceration: '1' }).tCategory, 'T4b');
  assert.equal(melanomaTStage({}).valid, false);
});

test('pi-rads: zone-specific score-3 upgrades', () => {
  // peripheral: DWI 3 stays 3 unless DCE positive
  assert.equal(piRads({ zone: 'peripheral', dwi: 3, dce: 'negative' }).category, 3);
  assert.equal(piRads({ zone: 'peripheral', dwi: 3, dce: 'positive' }).category, 4);
  assert.equal(piRads({ zone: 'peripheral', dwi: 5 }).category, 5);
  // transition: T2W 3 upgrades to 4 only if DWI = 5
  assert.equal(piRads({ zone: 'transition', t2w: 3, dwi: 4 }).category, 3);
  assert.equal(piRads({ zone: 'transition', t2w: 3, dwi: 5 }).category, 4);
  // transition: T2W 2 upgrades to 3 if DWI >= 4
  assert.equal(piRads({ zone: 'transition', t2w: 2, dwi: 4 }).category, 3);
  assert.equal(piRads({ zone: 'transition', t2w: 2, dwi: 3 }).category, 2);
  assert.equal(piRads({ zone: 'peripheral' }).valid, false);
});

test("guys-stone-score: grades I-IV with SFR", () => {
  assert.equal(guysStoneScore({ grade: 1 }).gradeLabel, 'Grade I');
  assert.match(guysStoneScore({ grade: 1 }).sfr, /81/);
  assert.equal(guysStoneScore({ grade: 4 }).gradeLabel, 'Grade IV');
  assert.equal(guysStoneScore({ grade: 4 }).abnormal, true);
  assert.equal(guysStoneScore({ grade: 2 }).abnormal, false);
  assert.equal(guysStoneScore({}).valid, false);
  assert.equal(guysStoneScore({ grade: 5 }).valid, false);
});

test('scorten: a partial total is a floor, and says so (spec-v1063)', () => {
  // Each measurement adds a point or leaves the total alone, so a total scored
  // from some of them can only rise. With age, heart rate and BUN blank this
  // returned SCORTEN 2 and "approximately 12.1%" where the full set gave 3 and
  // 35.3%, with nothing on screen saying three fields were empty.
  const partial = scorten({ bsaDetached: 30, bicarbonate: 18, glucose: 300 });
  assert.equal(partial.partial, true);
  assert.equal(partial.measured, 3);
  assert.match(partial.band, /Scored from 3 of the 6 measurements/);
  assert.match(partial.band, /can only raise it/);

  const full = scorten({ age: 55, heartRate: 130, bsaDetached: 30, bun: 35, bicarbonate: 18, glucose: 300 });
  assert.equal(full.partial, false);
  assert.equal(full.measured, 6);
  assert.doesNotMatch(full.band, /Scored from/);
});

test('spec-v1126: an unstated sequence that could upgrade the category says so', () => {
  // In both zones a second sequence exists only to UPGRADE, and an unstated one
  // simply did not upgrade -- so the reading came out at the lower category with
  // nothing said. Equivocal against likely is watching against biopsying.
  const noDce = piRads({ zone: 'peripheral', dwi: 3 });
  assert.equal(noDce.category, 3);
  assert.ok(noDce.couldUpgrade);
  assert.match(noDce.band, /PI-RADS at least 3/);
  assert.match(noDce.band, /Not entered: the dynamic contrast enhancement/);

  const withDce = piRads({ zone: 'peripheral', dwi: 3, dce: 'negative' });
  assert.equal(withDce.couldUpgrade, null);
  assert.match(withDce.band, /^PI-RADS 3 ./);
  assert.doesNotMatch(withDce.band, /at least/);

  const noDwi = piRads({ zone: 'transition', t2w: 3 });
  assert.match(noDwi.band, /PI-RADS at least 3/);
  assert.match(noDwi.band, /upgrades a T2W of 3 to category 4/);
});

test('spec-v1126: the guard is scoped to where the sequence can change the category', () => {
  // DCE upgrades only a DWI of 3; DWI upgrades only a T2W of 2 or 3. Everywhere
  // else the missing sequence cannot move the category, and refusing there would
  // break the ordinary case.
  assert.equal(piRads({ zone: 'peripheral', dwi: 5 }).couldUpgrade, null);
  assert.equal(piRads({ zone: 'peripheral', dwi: 2 }).couldUpgrade, null);
  assert.equal(piRads({ zone: 'transition', t2w: 5 }).couldUpgrade, null);
  assert.equal(piRads({ zone: 'transition', t2w: 1 }).couldUpgrade, null);
});

// spec-v2017: AJCC 8th edition categorizes the thickness rounded to the nearest 0.1 mm -- "0.75 mm to
// 0.84 mm are reported as 0.8 mm in thickness [and hence T1b]" (Gershenwald 2017, PMC5978683).
test('melanoma T: the category follows the thickness rounded to 0.1 mm', () => {
  assert.equal(melanomaTStage({ breslow: 0.75 }).tCategory, 'T1b');
  assert.equal(melanomaTStage({ breslow: 0.74 }).tCategory, 'T1a');
  assert.equal(melanomaTStage({ breslow: 1.04 }).tCategory, 'T1b');
  assert.equal(melanomaTStage({ breslow: 1.05 }).tCategory, 'T2a');
  assert.equal(melanomaTStage({ breslow: 2.04, ulceration: true }).tCategory, 'T2b');
  assert.equal(melanomaTStage({ breslow: 4.04 }).tCategory, 'T3a');
  assert.match(melanomaTStage({ breslow: 0.75 }).band, /^T1b \u2014 Breslow 0.8 mm/);
});
