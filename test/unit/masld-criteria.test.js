import test from 'node:test';
import assert from 'node:assert/strict';
import { masldCriteria as masld, BMI_GENERAL, BMI_ASIAN, HDL_MALE, HDL_FEMALE } from '../../lib/masld-criteria-v837.js';

// spec-v1104: a complete cardiometabolic workup in which nothing reaches a cut.
//
// Every "X does not meet the criterion -> Cryptogenic SLD" assertion below used to
// pass one measurement and leave the other four criteria blank -- which is the
// defect that wave fixed, not a test of the cut. Cryptogenic SLD is the diagnosis
// of EXCLUSION, so the exclusions have to have been made. Each value here is
// deliberately under the lowest cut any ancestry or sex applies to it.
const ASSESSED_NORMAL = {
  bmi: 22, waistCm: 70, fastingGlucose: 85, hba1c: 5, systolic: 110, diastolic: 70,
  triglycerides: 90, hdl: 60,
};

test('masld: steatosis plus any one cardiometabolic criterion is MASLD', () => {
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, bmi: 31 }).category, 'MASLD');
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, fastingGlucose: 110 }).category, 'MASLD');
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, hba1c: 6.1 }).category, 'MASLD');
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, systolic: 140 }).category, 'MASLD');
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, triglycerides: 200 }).category, 'MASLD');
  assert.equal(masld({ hepaticSteatosis: true, hdl: 35, sex: 'male' }).category, 'MASLD');
});

test('masld: steatosis is the entry finding', () => {
  assert.equal(masld({ sex: 'female', bmi: 31 }).category, null);
  assert.equal(masld({ sex: 'female', ...ASSESSED_NORMAL, hepaticSteatosis: true }).category, 'Cryptogenic SLD');
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, otherCause: true }).category, 'SLD of specific etiology');
});

test('spec-v1104: cryptogenic SLD is not given from criteria nobody assessed', () => {
  // The whole point of the category is that all five were looked for and none found.
  const nothing = masld({ sex: 'female', hepaticSteatosis: true });
  assert.equal(nothing.valid, false);
  assert.equal(nothing.incomplete, true);
  assert.equal(nothing.category, undefined);
  assert.equal(nothing.unassessed.length, 5);
  assert.match(nothing.message, /^Enter /);
  assert.match(nothing.message, /would make this MASLD/);

  // One left out is still one too many, and the refusal names only that one.
  const { hdl, ...fourOfFive } = ASSESSED_NORMAL;
  const missingHdl = masld({ sex: 'female', ...fourOfFive, hepaticSteatosis: true });
  assert.equal(missingHdl.valid, false);
  assert.deepEqual(missingHdl.unassessed, ['an HDL cholesterol']);
  assert.match(missingHdl.message, /Enter an HDL cholesterol/);
});

test('spec-v1104: a criterion that IS met rules in without waiting for the rest', () => {
  // Rule 13: the missing four cannot lower a count that already reached one.
  const r = masld({ sex: 'female', hepaticSteatosis: true, bmi: 46.5 });
  assert.equal(r.valid, true);
  assert.equal(r.category, 'MASLD');
  assert.equal(r.unassessed.length, 4);
});

test('spec-v1104: an unticked treatment box does not assess the measurement beside it', () => {
  // Rule 4 says the box is a real "no" -- not being on an antihypertensive is an
  // answer about treatment, and says nothing about the blood pressure.
  const { systolic, diastolic, ...noBp } = ASSESSED_NORMAL;
  const r = masld({ sex: 'female', ...noBp, hepaticSteatosis: true, antihypertensive: false });
  assert.equal(r.valid, false);
  assert.deepEqual(r.unassessed, ['a blood pressure']);

  // A TICKED one meets the criterion outright, so it assesses it either way.
  const treated = masld({ sex: 'female', ...noBp, hepaticSteatosis: true, antihypertensive: true });
  assert.equal(treated.valid, true);
  assert.equal(treated.category, 'MASLD');
});

test('spec-v1104: a specific other cause rules in, and says what was not assessed', () => {
  const r = masld({ sex: 'female', hepaticSteatosis: true, otherCause: true });
  assert.equal(r.category, 'SLD of specific etiology');
  assert.match(r.band, /Not assessed:/);
  assert.match(r.band, /would also make this MASLD/);

  // With the workup complete there is nothing to disclose.
  const full = masld({ sex: 'female', ...ASSESSED_NORMAL, hepaticSteatosis: true, otherCause: true });
  assert.doesNotMatch(full.band, /Not assessed/);
});

test('masld: alcohol moves the CATEGORY rather than removing the diagnosis', () => {
  // The change that matters. Under the old nomenclature this patient was excluded entirely.
  const base = { hepaticSteatosis: true, bmi: 31, sex: 'female' };
  assert.equal(masld({ sex: 'female', ...base, alcoholGramsPerWeek: 100 }).category, 'MASLD');
  const metald = masld({ sex: 'female', ...base, alcoholGramsPerWeek: 200 });
  assert.equal(metald.category, 'MetALD');
  assert.ok(metald.nomenclatureNote.includes('excluded from a fatty liver diagnosis'));
  assert.equal(masld({ sex: 'female', ...base, alcoholGramsPerWeek: 500 }).category, 'ALD, alcohol-related liver disease');
});

test('masld: the MetALD band is sex-specific and per WEEK', () => {
  const base = { hepaticSteatosis: true, bmi: 31 };
  // 200 g/week is MetALD in a female (band 140-350) and still MASLD in a male (band 210-420).
  assert.equal(masld({ ...base, sex: 'female', alcoholGramsPerWeek: 200 }).category, 'MetALD');
  assert.equal(masld({ ...base, sex: 'male', alcoholGramsPerWeek: 200 }).category, 'MASLD');
  assert.deepEqual(masld({ ...base, sex: 'male' }).metaldBand, [210, 420]);
  assert.deepEqual(masld({ ...base, sex: 'female' }).metaldBand, [140, 350]);
  assert.ok(masld({ sex: 'female', ...base, alcoholGramsPerWeek: 100 }).alcoholUnitNote.includes('per WEEK'));
});

test('masld: the BMI cut is ancestry-specific', () => {
  assert.equal(BMI_GENERAL, 25);
  assert.equal(BMI_ASIAN, 23);
  // A BMI of 24 meets it under the Asian cut and not the general one.
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, bmi: 24, ancestry: 'south-asian-chinese' }).category, 'MASLD');
  assert.equal(masld({ sex: 'female', ...ASSESSED_NORMAL, hepaticSteatosis: true, bmi: 24, ancestry: 'european' }).category, 'Cryptogenic SLD');
  assert.ok(masld({ sex: 'female', hepaticSteatosis: true, bmi: 24, ancestry: 'japanese' }).thresholdNote.includes('ancestry-specific'));
});

test('spec-v837: a blank ancestry is asked for only where it flips the adiposity criterion', () => {
  // Regression: a blank ancestry used to default to the European cuts, so a BMI of 24 (which meets
  // the Asian cut of 23) was read as not meeting the criterion -- a silent under-call.
  const near = { sex: 'female', hepaticSteatosis: true, bmi: 24 };
  assert.equal(masld(near).valid, false);
  assert.match(masld(near).message, /ancestry/i);
  // A waist between the lowest and highest cut for the sex also depends on it (male: 85 to 94).
  assert.equal(masld({ sex: 'male', hepaticSteatosis: true, waistCm: 88 }).valid, false);
  // Outside the ancestry-sensitive zone the choice changes nothing, so it is not asked: a BMI of 31
  // meets every cut, and a BMI of 20 meets none.
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, bmi: 31 }).category, 'MASLD');
  assert.equal(masld({ sex: 'female', ...ASSESSED_NORMAL, hepaticSteatosis: true, bmi: 20 }).category, 'Cryptogenic SLD');
});

test('masld: the HDL cut is sex-specific', () => {
  assert.equal(HDL_MALE, 40);
  assert.equal(HDL_FEMALE, 50);
  // An HDL of 45 meets it in a female and not in a male.
  assert.equal(masld({ hepaticSteatosis: true, hdl: 45, sex: 'female' }).category, 'MASLD');
  assert.equal(masld({ ...ASSESSED_NORMAL, hepaticSteatosis: true, hdl: 45, sex: 'male' }).category, 'Cryptogenic SLD');
  assert.ok(masld({ hepaticSteatosis: true, hdl: 45, sex: 'female' }).thresholdNote.includes('sex-specific'));
});

test('masld: waist thresholds vary by ancestry AND sex', () => {
  // Japanese thresholds invert the usual sex ordering: 85 male, 90 female.
  assert.equal(masld({ hepaticSteatosis: true, waistCm: 87, ancestry: 'japanese', sex: 'male' }).category, 'MASLD');
  assert.equal(masld({ ...ASSESSED_NORMAL, hepaticSteatosis: true, waistCm: 87, ancestry: 'japanese', sex: 'female' }).category, 'Cryptogenic SLD');
  assert.equal(masld({ hepaticSteatosis: true, sex: 'male', ancestry: 'european' }).waistCut, 94);
});

test('masld: treatment clauses satisfy their criteria without a measurement', () => {
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, type2Diabetes: true }).category, 'MASLD');
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, antihypertensive: true }).category, 'MASLD');
  assert.equal(masld({ sex: 'female', hepaticSteatosis: true, lipidLowering: true }).criteriaMet.length, 2);
});

test('masld: empty, invalid and out-of-range input', () => {
  const empty = masld({ sex: 'female' });
  assert.equal(empty.valid, true);
  assert.equal(empty.category, null);
  assert.equal(masld({ sex: 'other' }).valid, false);
  assert.equal(masld({ sex: 'female', ancestry: 'martian' }).valid, false);
  assert.equal(masld({ sex: 'female', bmi: 1e308 }).valid, false);
  assert.equal(masld({ sex: 'female', alcoholGramsPerWeek: -1 }).valid, false);
  // spec-v1403: a blank sex read as female; it is asked now.
  assert.equal(masld().valid, false);
  assert.match(masld({ hepaticSteatosis: true, hdl: 45 }).message, /sex/);
  assert.doesNotMatch(JSON.stringify(masld({ sex: 'female', hepaticSteatosis: true, bmi: 31 })), /NaN|Infinity/);
});

// spec-v1887: cryptogenic SLD means steatosis with NONE of the five cardiometabolic criteria, so a criterion
// left unassessed is not the same as one assessed and not met -- a criterion count can only RISE, and any
// one of the five would move the answer to MASLD. The tool refuses rather than label, and names which
// criteria are outstanding. No test had rendered that message
// (scripts/probe-clause-no-test-renders.mjs); these drive both of its forms.
test('an unassessed criterion refuses a cryptogenic SLD label and names what is outstanding', () => {
  const measured = { hepaticSteatosis: true, sex: 'female', bmi: 22, waistCm: 70, fastingGlucose: 85, systolic: 110, diastolic: 70 };

  // One outstanding: singular.
  const one = masld({ ...measured, triglycerides: 90 });
  assert.equal(one.valid, false);
  assert.equal(one.incomplete, true);
  assert.match(one.message, /^Enter an HDL cholesterol: /);
  assert.match(one.message, /1 of them has not been assessed\. Any one of them would make this MASLD\.$/);

  // Two outstanding: plural, and both are named.
  const two = masld(measured);
  assert.match(two.message, /^Enter a triglyceride level, an HDL cholesterol: /);
  assert.match(two.message, /2 of them have not been assessed\./);

  // THE SIBLING (spec-v1888): where a specific other cause IS recorded the tool does not refuse, because
  // something has been ruled in -- so the same fact has to be said in the band instead. One function, two
  // clauses, and pinning only the refusal would have left this one unrendered.
  const other = masld({ ...measured, otherCause: true });
  assert.equal(other.valid, true);
  assert.equal(other.category, 'SLD of specific etiology');
  // \u2014 is the em-dash the band uses; scripts/grep-check.mjs forbids the literal character in source.
  assert.match(other.band, /Not assessed: a triglyceride level, an HDL cholesterol \u2014 any one of them would also make this MASLD\.$/);

  const otherComplete = masld({ ...measured, otherCause: true, triglycerides: 90, hdl: 70 });
  assert.ok(!otherComplete.band.includes('Not assessed'), otherComplete.band);

  // All five assessed and none met: now the label is earned.
  const all = masld({ ...measured, triglycerides: 90, hdl: 70 });
  assert.equal(all.valid, true);
  assert.equal(all.category, 'Cryptogenic SLD');
});
