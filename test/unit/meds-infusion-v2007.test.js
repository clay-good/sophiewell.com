// spec-v2007: infusion and pediatric-dose defects found in the group F medication audit.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as C from '../../lib/clinical.js';
import * as C8 from '../../lib/clinical-v8.js';
import clinicalAdapters from '../../mcp/adapters/clinical.js';
import medAdapters from '../../mcp/adapters/medication-v4.js';

const viewF = readFileSync(new URL('../../views/group-f.js', import.meta.url), 'utf8');

test('conc-rate: the page presets are in mcg/mL, and mcg/mL is now a unit (64 mcg/mL = 0.064 mg/mL)', () => {
  const asMcg = C.concentrationToRate({ doseValue: 0.1, doseUnit: 'mcg/kg/min', weightKg: 80, concentrationValue: 64, concentrationUnit: 'mcg/mL' });
  const asMg = C.concentrationToRate({ doseValue: 0.1, doseUnit: 'mcg/kg/min', weightKg: 80, concentrationValue: 0.064, concentrationUnit: 'mg/mL' });
  assert.equal(asMcg.mlPerHr, 7.5);
  assert.equal(asMg.mlPerHr, 7.5);
  assert.match(viewF, /value: 'mcg\/mL', text: 'mcg\/mL'/);
  assert.match(viewF, /norepinephrine 16 mg \/ 250 mL = 64 mcg\/mL/);
});

test('conc-rate: a dose in units against a bag by mass (or the reverse) is refused, not divided', () => {
  assert.throws(() => C.concentrationToRate({ doseValue: 1000, doseUnit: 'units/hr', concentrationValue: 50, concentrationUnit: 'mg/mL' }), /units\/mL/);
  assert.throws(() => C.concentrationToRate({ doseValue: 0.1, doseUnit: 'mcg/kg/min', weightKg: 80, concentrationValue: 64, concentrationUnit: 'units/mL' }), /units\/mL/);
  // The matched pairs still answer.
  assert.equal(C.concentrationToRate({ doseValue: 1000, doseUnit: 'units/hr', concentrationValue: 50, concentrationUnit: 'units/mL' }).mlPerHr, 20);
});

test('conc-rate: mg/hr and mcg/hr doses (the search routes "mg/hr to ml/hr" here)', () => {
  assert.equal(C.concentrationToRate({ doseValue: 50, doseUnit: 'mcg/hr', concentrationValue: 50, concentrationUnit: 'mcg/mL' }).mlPerHr, 1);
  assert.equal(C.concentrationToRate({ doseValue: 5, doseUnit: 'mg/hr', concentrationValue: 1, concentrationUnit: 'mg/mL' }).mlPerHr, 5);
  const a = clinicalAdapters.find((x) => x.id === 'conc-rate');
  const du = a.fields.find((f) => f.arg === 'doseUnit').values;
  const cu = a.fields.find((f) => f.arg === 'concentrationUnit').values;
  for (const u of ['mcg/hr', 'mg/hr']) assert.ok(du.includes(u));
  assert.ok(cu.includes('mcg/mL'));
  assert.equal(a.compute({ doseValue: 0.1, doseUnit: 'mcg/kg/min', weightKg: 80, concentrationValue: 64, concentrationUnit: 'mcg/mL' }).concentrationUgPerMl, 64);
});

test('drip-rate: a drop factor of 0 is refused, not answered as 0 gtts/min', () => {
  assert.throws(() => C.dripRate({ volumeMl: 100, durationMin: 60, dropFactor: 0 }), RangeError);
  assert.deepEqual(C.dripRate({ volumeMl: 100, durationMin: 60, dropFactor: 60 }), { mlPerHr: 100, gttsPerMin: 100 });
});

test('peds-dose: amoxicillin is a daily total at the label 20-45 mg/kg/day, capped at the adult 1,750 mg/day', () => {
  const amox = (w) => C8.pedsDosePanel({ weightKg: w }).rows.find((r) => /Amoxicillin/.test(r.drug));
  // 30 kg: 600-1,350 mg/day. It was 750-1,000 mg, "capped at per-dose max".
  assert.deepEqual([amox(30).lowMg, amox(30).highMg, amox(30).capped, amox(30).perDay], [600, 1350, false, true]);
  assert.deepEqual([amox(50).highMg, amox(50).capped], [1750, true]);
  assert.match(amox(30).freq, /per day/);
  assert.match(amox(30).note, /80 to 90 mg\/kg\/day/);
  assert.doesNotMatch(amox(30).note, /80-100/);
  // A per-dose row keeps its per-dose cap.
  const apap = C8.pedsDosePanel({ weightKg: 80 }).rows[0];
  assert.equal(apap.highMg, 1000);
  assert.ok(!apap.perDay);
});

test('vasopressor: epinephrine is dosed in mcg/kg/min, the unit of the label range it prints', () => {
  const shard = JSON.parse(readFileSync(new URL('../../data/vasopressor-doses/vasopressors.json', import.meta.url), 'utf8'));
  const epi = shard.find((r) => r.drug === 'epinephrine');
  assert.equal(epi.units, 'mcg/kg/min');
  assert.match(epi.typicalRange, /0\.05-2 mcg\/kg\/min/);
  const a = medAdapters.find((x) => x.id === 'vasopressor');
  // 0.1 mcg/kg/min at 80 kg on 4 mg/250 mL (16 mcg/mL) is 30 mL/hr; as mcg/min it was 0.375 mL/hr.
  assert.equal(a.compute({ drug: 'epinephrine', dose: 0.1, weightKg: 80, concUgPerMl: 16 }).rateMlHr, 30);
});

test('vasopressor: the concentration label follows the drug (units/mL for vasopressin)', () => {
  assert.match(viewF, /'Bag concentration \(units\/mL\)'/);
  assert.doesNotMatch(viewF, /units below/);
});

test('norepi-equiv: an empty form asks for a dose and prints no total', () => {
  const block = viewF.slice(viewF.indexOf("'norepi-equiv'(root)"), viewF.indexOf("'opioid-mme'(root)"));
  const guard = block.indexOf("some((id) => nv(id) > 0)");
  assert.ok(guard > 0 && guard < block.indexOf("label: 'Total norepinephrine-equivalent'"));
});

test('opioid-mme: hydromorphone is 5.0 MME per mg (CDC 2022 table), not the 2016 guideline\'s 4.0', () => {
  const mme = JSON.parse(readFileSync(new URL('../../data/mme-factors/mme.json', import.meta.url), 'utf8'));
  assert.equal(mme.find((r) => r.drug === 'hydromorphone').mmeFactor, 5);
});

test('hiet-dosing: a clamped bolus or a raised starting rate is said, not applied silently', async () => {
  const { hietDosing } = await import('../../lib/tox-v110.js');
  const low = hietDosing({ weight: 80, rate: 0.2 });
  assert.equal(low.rateRaised, true);
  assert.match(low.band, /0\.2 unit\/kg\/hr was entered/);
  const big = hietDosing({ weight: 80, bolus: 2 });
  assert.equal(big.bolusClamped, true);
  assert.match(big.band, /2 unit\/kg was entered/);
  const plain = hietDosing({ weight: 80 });
  assert.equal(plain.rateRaised, false);
  assert.equal(plain.bolusClamped, false);
  assert.doesNotMatch(plain.band, /was entered/);
});

test('insulin-drip: a hypoglycemic glucose is named with the ADA level beside the 0 units/hr stop', async () => {
  const { insulinDripRate } = await import('../../lib/insulin-drip.js');
  assert.match(insulinDripRate({ protocol: 'mod', bg: 40 }).hypoglycemia, /Level 2/);
  assert.match(insulinDripRate({ protocol: 'mod', bg: 54 }).hypoglycemia, /Level 1/);
  assert.match(insulinDripRate({ protocol: 'low', bg: 69 }).hypoglycemia, /Level 1/);
  assert.equal(insulinDripRate({ protocol: 'mod', bg: 70 }).hypoglycemia, null);
  assert.equal(insulinDripRate({ protocol: 'mod', bg: 40 }).rate, 0);
});
