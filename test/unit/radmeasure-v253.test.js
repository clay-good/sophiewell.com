// spec-v253: worked examples for the radiologic measurements & scores. Formulas /
// point systems spec-v97 verified (NASCET 1991; Raj 2014; Genant 1993; Lambert).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nascetCarotidStenosis, helsinkiCtScore, genantVertebralFracture, testicularVolume, HELSINKI_MASS, HELSINKI_CISTERNS } from '../../lib/radmeasure-v253.js';

test('nascet: moderate band', () => {
  const r = nascetCarotidStenosis({ narrowest: 3, distal: 8 });
  assert.equal(r.score, 62.5);
  assert.match(r.band, /moderate/);
});
test('nascet: severe >= 70%', () => {
  const r = nascetCarotidStenosis({ narrowest: 2, distal: 8 }); // 75%
  assert.equal(r.score, 75);
  assert.equal(r.abnormal, true);
});

test('helsinki: sum with IVH and cisterns', () => {
  const r = helsinkiCtScore({ massType: 2, ivh: true, cisterns: 1 }); // 2+3+1
  assert.equal(r.score, 6);
  assert.equal(r.abnormal, true);
});
test('helsinki: epidural subtracts', () => {
  const r = helsinkiCtScore({ massType: -3 });
  assert.equal(r.score, -3);
});

test('genant: grade 2 moderate', () => {
  const r = genantVertebralFracture({ heightLoss: 30 });
  assert.equal(r.score, 2);
  assert.equal(r.abnormal, true);
});
test('genant: grade 0 no fracture', () => {
  const r = genantVertebralFracture({ heightLoss: 10 });
  assert.equal(r.score, 0);
  assert.equal(r.abnormal, false);
});

test('testicular-volume: Lambert 0.71', () => {
  const r = testicularVolume({ length: 4, width: 3, height: 2.5 });
  assert.equal(r.score, 21.3);
});

// spec-v1746: an entered value outside the range read as blank and was asked for again.
test('spec-v1746: genant-vertebral-fracture names the range of an impossible height loss and still asks for a blank one', () => {
  assert.equal(genantVertebralFracture({ heightLoss: 30 }).valid, true);
  const r = genantVertebralFracture({ heightLoss: 999999 });
  assert.equal(r.valid, false);
  assert.match(r.message, /vertebral height loss \(%\) must be between 0 and 100/);
  assert.equal(genantVertebralFracture({ heightLoss: '' }).message, 'Enter the vertebral height loss (%).');
});

// spec-v1775: the two Helsinki pickers have gaps, and the reader that took them returned 0 for anything
// outside its range -- so a mass lesion type of 99 scored as "none" without a word, and a 1 scored as a
// value the score does not have.
test('helsinki: a mass type or cistern value the score does not have is refused, not scored as none', () => {
  assert.deepEqual(HELSINKI_MASS, [0, 2, -3]);
  assert.deepEqual(HELSINKI_CISTERNS, [0, 1, 5]);
  for (const [field, bad] of [['massType', 1], ['massType', 99], ['massType', 2.5], ['cisterns', 2], ['cisterns', -1]]) {
    const r = helsinkiCtScore({ massType: 2, cisterns: 1, [field]: bad });
    assert.equal(r.valid, false, `${field} = ${bad}`);
    assert.match(r.message, /must be one of/);
  }
  for (const m of HELSINKI_MASS) for (const c of HELSINKI_CISTERNS) {
    assert.equal(helsinkiCtScore({ massType: m, cisterns: c }).valid, true, `${m} / ${c}`);
  }
});

// spec-v2038: graded on the raw value, the severe tier named as NASCET's 70-99% stratum, and an
// occlusion not called severe stenosis at the surgical threshold.
test('nascet: 69.96% is moderate, not rounded up into severe', () => {
  const r = nascetCarotidStenosis({ narrowest: 2.5012, distal: 8.33 }); // 69.973%
  assert.match(r.band, /moderate/);
  assert.doesNotMatch(r.band, /70\.0%/);
});
test('nascet: severe tier reads 70-99%, never 50-99%', () => {
  const r = nascetCarotidStenosis({ narrowest: 2, distal: 8 });
  assert.match(r.band, /severe \(70-99%/);
  assert.doesNotMatch(r.band, /50-99/);
});
test('nascet: no residual lumen is an occlusion, not the 70-99% surgical band', () => {
  const r = nascetCarotidStenosis({ narrowest: 0, distal: 8 });
  assert.equal(r.score, 100);
  assert.match(r.band, /occluded/);
  assert.doesNotMatch(r.band, /surgical threshold/);
});
test('spec-v2041: genant prints the height loss on the same side of 20, 25 and 40 that graded it', () => {
  // Genant 1993: grade 1 about 20-25%, grade 2 about 25-40%, grade 3 over 40%. A 25.04% loss is grade 2 and
  // printed "25% height loss, moderate"; 19.96% printed "20% height loss, no fracture (< 20%)".
  assert.match(genantVertebralFracture({ heightLoss: 19.96 }).band, /19\.96% height loss, no fracture/);
  assert.match(genantVertebralFracture({ heightLoss: 25.04 }).band, /25\.04% height loss, moderate/);
  assert.match(genantVertebralFracture({ heightLoss: 40.04 }).band, /40\.04% height loss, severe/);
  assert.match(genantVertebralFracture({ heightLoss: 33.333 }).band, /33\.3% height loss/);
});
