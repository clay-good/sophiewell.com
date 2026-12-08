// spec-v110 2.2, corrected by spec-v1641 row 2: IV acetylcysteine per the Acetadote label (three-bag; two-bag
// alternative for 41 kg and over). The dose is fixed at 100 kg and above.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nacDosing } from '../../lib/tox-v110.js';

test('three-bag at 70 kg: 10500 / 3500 / 7000 mg in 200 / 500 / 1000 mL', () => {
  const r = nacDosing({ weight: 70, regimen: 'three-bag' });
  assert.equal(r.valid, true);
  assert.deepEqual(r.bags.map((b) => b.mg), [10500, 3500, 7000]);
  assert.deepEqual(r.bags.map((b) => b.diluentMl), [200, 500, 1000]);
  assert.equal(r.totalMg, 21000); // 300 mg/kg x 70
  assert.equal(r.capped, false);
});

test('two-bag at 70 kg: 14000 / 7000 mg in 1000 / 500 mL, named as the label alternative', () => {
  const r = nacDosing({ weight: 70, regimen: 'two-bag' });
  assert.deepEqual(r.bags.map((b) => b.mg), [14000, 7000]);
  assert.deepEqual(r.bags.map((b) => b.diluentMl), [1000, 500]);
  assert.match(r.regimen, /label alternative/);
  assert.doesNotMatch(r.band + r.note, /SNAP|Bateman/);
});

test('the dose is fixed at 100 kg and above (label: 15,000 / 5,000 / 10,000 mg)', () => {
  for (const w of [100, 105, 120]) {
    const r = nacDosing({ weight: w, regimen: 'three-bag' });
    assert.equal(r.capped, true);
    assert.deepEqual(r.bags.map((b) => b.mg), [15000, 5000, 10000], `at ${w} kg`);
  }
  assert.deepEqual(nacDosing({ weight: 120, regimen: 'two-bag' }).bags.map((b) => b.mg), [20000, 10000]);
  assert.equal(nacDosing({ weight: 99, regimen: 'three-bag' }).capped, false);
});

test('the two-bag regimen is refused under 41 kg', () => {
  const r = nacDosing({ weight: 40, regimen: 'two-bag' });
  assert.equal(r.valid, false);
  assert.match(r.band, /41 kg and over/);
  assert.equal(nacDosing({ weight: 41, regimen: 'two-bag' }).valid, true);
});

test('diluent volumes by weight band; no dose under 5 kg', () => {
  assert.deepEqual(nacDosing({ weight: 10, regimen: 'three-bag' }).bags.map((b) => b.diluentMl), [30, 70, 140]);
  assert.deepEqual(nacDosing({ weight: 30, regimen: 'three-bag' }).bags.map((b) => b.diluentMl), [100, 250, 500]);
  const tiny = nacDosing({ weight: 4, regimen: 'three-bag' });
  assert.equal(tiny.valid, false);
  assert.match(tiny.band, /under 5 kg/);
});

test('guards zero / blank / negative weight', () => {
  assert.equal(nacDosing({ weight: 0 }).valid, false);
  assert.equal(nacDosing({}).valid, false);
  assert.equal(nacDosing({ weight: -5 }).valid, false);
});

// spec-v1636 backfill 1 / spec-v1641 row 2: the 110 kg ceiling only behind its own choice, citing MHRA 2017.
test('UK choice: 150/50/100 mg/kg with a 110 kg ceiling weight and no diluent volumes', () => {
  const at105 = nacDosing({ weight: 105, regimen: 'uk-three-bag' });
  assert.equal(at105.capped, false);
  assert.deepEqual(at105.bags.map((b) => b.mg), [15750, 5250, 10500]);
  const at120 = nacDosing({ weight: 120, regimen: 'uk-three-bag' });
  assert.equal(at120.capped, true);
  assert.equal(at120.dosingWt, 110);
  assert.equal(at120.totalMg, 33000);
  assert.ok(at120.bags.every((b) => b.diluentMl === null));
  assert.match(at120.note, /MHRA/);
  assert.equal(nacDosing({ weight: 105, regimen: 'three-bag' }).totalMg, 30000, 'the US label still fixes the dose at 100 kg');
});

test('spec-v1741: a weight past the envelope is refused, a heavy real one and the example answer', () => {
  const tenX = nacDosing({ weight: 5000, regimen: 'three-bag' });
  assert.equal(tenX.valid, false);
  assert.match(tenX.band, /plausible range for weight/);
  assert.equal(nacDosing({ weight: 250, regimen: 'three-bag' }).valid, true);
  assert.equal(nacDosing({ weight: 120, regimen: 'three-bag' }).band,
    'NAC three-bag (21 h), dose fixed at 100 kg and above (entered 120 kg): bag 1 15,000 mg in 200 mL over 1 h, bag 2 5000 mg in 500 mL over 4 h, bag 3 10,000 mg in 1000 mL over 16 h (total 30,000 mg).');
});
