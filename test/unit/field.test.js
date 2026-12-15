// Unit tests for lib/field.js per spec-v3 5.1 worked examples.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIELD_TRIAGE_STEPS, pedsDose, cincinnatiStroke, fast, fieldTriage, startTriage, jumpStartTriage, ruleOfNines, lundBrowder, burnFluid, pediatricEtt, naloxoneDose, selectEmsChecklist, RULE_OF_NINES_ADULT, PEDS_DOSE_RECIPES } from '../../lib/field.js';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const __dirname_field = dirname(fileURLToPath(import.meta.url));
const ROOT_field = join(__dirname_field, '..', '..');

// ---- Pediatric weight-to-dose ----
test('pedsDose: epi 0.01 mg/kg IV/IO at 10 kg = 0.1 mg', () => {
  const r = pedsDose({ weightKg: 10, recipe: 'epinephrine-iv-io' });
  assert.equal(r.dose, 0.1);
  assert.equal(r.units, 'mg');
});
test('pedsDose: epi capped at 1 mg even when weight is 200 kg', () => {
  const r = pedsDose({ weightKg: 200, recipe: 'epinephrine-iv-io' });
  assert.equal(r.dose, 1);
  assert.equal(r.capped, true);
});
test('pedsDose: atropine has min 0.1 mg even at very low weight', () => {
  const r = pedsDose({ weightKg: 1, recipe: 'atropine' });
  assert.equal(r.dose, 0.1);
});
test('pedsDose: amiodarone capped at 300 mg', () => {
  const r = pedsDose({ weightKg: 100, recipe: 'amiodarone' });
  assert.equal(r.dose, 300);
});
test('pedsDose: NS bolus 20 mL/kg at 25 kg = 500 mL (uncapped)', () => {
  const r = pedsDose({ weightKg: 25, recipe: 'fluid-bolus-ns' });
  assert.equal(r.dose, 500);
  assert.equal(r.capped, false);
});
test('pedsDose: rejects unknown recipe', () => {
  assert.throws(() => pedsDose({ weightKg: 10, recipe: 'fake' }));
});
test('pedsDose: rejects out-of-range weight', () => {
  assert.throws(() => pedsDose({ weightKg: 0, recipe: 'epinephrine-iv-io' }));
});
test('pedsDose: every recipe in registry is callable at 10 kg', () => {
  for (const k of Object.keys(PEDS_DOSE_RECIPES)) {
    const r = pedsDose({ weightKg: 10, recipe: k });
    assert.ok(r.dose >= 0, `${k}: dose missing`);
    assert.ok(r.units, `${k}: units missing`);
  }
});

// Defibrillation tests removed with the defib tile (spec-v29 wave 29-2
// Group I).

// ---- Cincinnati ----
test('cincinnati: all normal = negative', () => {
  const r = cincinnatiStroke({ facialDroop: 0, armDrift: 0, abnormalSpeech: 0 });
  assert.equal(r.positive, false);
  assert.equal(r.total, 0);
});
test('cincinnati: any one abnormal = positive', () => {
  const r = cincinnatiStroke({ facialDroop: 1, armDrift: 0, abnormalSpeech: 0 });
  assert.equal(r.positive, true);
  assert.equal(r.total, 1);
});
test('cincinnati: all abnormal = positive total 3', () => {
  const r = cincinnatiStroke({ facialDroop: 1, armDrift: 1, abnormalSpeech: 1 });
  assert.equal(r.total, 3);
});

// ---- FAST / BE-FAST ----
test('fast: positive on speech alone', () => {
  const r = fast({ face: false, arms: false, speech: true });
  assert.equal(r.positive, true);
});
test('fast: BE-FAST positive on balance alone', () => {
  const r = fast({ balance: true }, { extended: true });
  assert.equal(r.positive, true);
});
test('fast: all negative = negative', () => {
  const r = fast({ face: false, arms: false, speech: false });
  assert.equal(r.positive, false);
});

// ---- Field triage ----
test('fieldTriage: any step 1 criterion -> highest-level trauma', () => {
  const r = fieldTriage({ 'cannot-follow-commands': true });
  assert.equal(r.step, 1);
  assert.match(r.destination, /Highest-level/);
});
test('fieldTriage: step 2 anatomy criterion', () => {
  const r = fieldTriage({ 'amputation-proximal-wrist-ankle': true });
  assert.equal(r.step, 2);
});
test('fieldTriage: step 3 mechanism only -> consider trauma center', () => {
  const r = fieldTriage({ 'mvc-high-risk': true });
  assert.equal(r.step, 3);
});
test('fieldTriage: step 4 special considerations', () => {
  const r = fieldTriage({ 'anticoagulant-use': true });
  assert.equal(r.step, 4);
});
test('fieldTriage: no criteria -> closest appropriate', () => {
  const r = fieldTriage({});
  assert.equal(r.step, 0);
  assert.match(r.destination, /closest appropriate facility/);
});

// ---- START ----
test('startTriage: walking -> minor', () => {
  const r = startTriage({ canWalk: true });
  assert.match(r.category, /Minor/);
});
test('startTriage: not breathing, no return -> expectant', () => {
  const r = startTriage({ canWalk: false, isBreathing: false, breathsAfterReposition: false });
  assert.match(r.category, /Expectant/);
});
test('startTriage: not breathing, returns after reposition -> immediate', () => {
  const r = startTriage({ canWalk: false, isBreathing: false, breathsAfterReposition: true });
  assert.match(r.category, /Immediate/);
});
test('startTriage: RR > 30 -> immediate', () => {
  const r = startTriage({ canWalk: false, isBreathing: true, respiratoryRate: 35,
                          hasRadialPulseAndCapRefillUnder2s: true, followsCommands: true });
  assert.match(r.category, /Immediate/);
});
test('startTriage: perfusion failure -> immediate', () => {
  const r = startTriage({ canWalk: false, isBreathing: true, respiratoryRate: 20,
                          hasRadialPulseAndCapRefillUnder2s: false, followsCommands: true });
  assert.match(r.category, /Immediate/);
});
test('startTriage: cannot follow commands -> immediate', () => {
  const r = startTriage({ canWalk: false, isBreathing: true, respiratoryRate: 20,
                          hasRadialPulseAndCapRefillUnder2s: true, followsCommands: false });
  assert.match(r.category, /Immediate/);
});
test('startTriage: all checks pass -> delayed', () => {
  const r = startTriage({ canWalk: false, isBreathing: true, respiratoryRate: 20,
                          hasRadialPulseAndCapRefillUnder2s: true, followsCommands: true });
  assert.match(r.category, /Delayed/);
});

// ---- JumpSTART ----
test('jumpStartTriage: walking -> minor', () => {
  assert.match(jumpStartTriage({ canWalk: true }).category, /Minor/);
});
test('jumpStartTriage: apnea after rescue -> expectant', () => {
  const r = jumpStartTriage({ canWalk: false, isBreathing: false, breathsAfterRescue: false });
  assert.match(r.category, /Expectant/);
});
test('jumpStartTriage: breathing returns after rescue -> immediate', () => {
  const r = jumpStartTriage({ canWalk: false, isBreathing: false, breathsAfterRescue: true });
  assert.match(r.category, /Immediate/);
});
test('jumpStartTriage: RR outside 15-45 -> immediate', () => {
  const r = jumpStartTriage({ canWalk: false, isBreathing: true, respiratoryRate: 50,
                              palpablePulse: true, avpuAppropriate: true });
  assert.match(r.category, /Immediate/);
});
test('jumpStartTriage: in normal envelope -> delayed', () => {
  const r = jumpStartTriage({ canWalk: false, isBreathing: true, respiratoryRate: 30,
                              palpablePulse: true, avpuAppropriate: true });
  assert.match(r.category, /Delayed/);
});

// ---- Burn surface area ----
test('ruleOfNines: anterior trunk only = 18%', () => {
  assert.equal(ruleOfNines({ 'trunk-anterior': true }).tbsa, 18);
});
test('ruleOfNines: full body cap at 100', () => {
  const sel = {};
  for (const k of Object.keys(RULE_OF_NINES_ADULT)) sel[k] = true;
  assert.equal(ruleOfNines(sel).tbsa, 100);
});
test('lundBrowder: sums entered percentages', () => {
  assert.equal(lundBrowder({ head: 5, 'arm-left': 4, 'leg-right': 9 }).tbsa, 18);
});

// ---- Burn fluid ----
test('burnFluid: 70 kg, 20% TBSA -> Parkland 5600 mL/24h, 2800 mL first 8h', () => {
  const r = burnFluid({ weightKg: 70, tbsaPercent: 20 });
  assert.equal(r.parkland.total24h, 5600);
  assert.equal(r.parkland.first8h, 2800);
  assert.equal(r.brooke.total24h, 2800);
});
test('burnFluid: hours since injury computes remaining-in-first-8h', () => {
  const r = burnFluid({ weightKg: 70, tbsaPercent: 20, hoursSinceInjury: 2 });
  // 6 of the first 8 hours remain. Parkland first 8h = 2800; remaining = 2800 * 6/8 = 2100.
  assert.equal(r.parkland.remainingInFirst8h, 2100);
  // 2100 / 6 = 350 mL/hr.
  assert.equal(r.parkland.ratePerHourRemainingFirst8h, 350);
});
test('burnFluid: rejects out-of-range TBSA', () => {
  assert.throws(() => burnFluid({ weightKg: 70, tbsaPercent: 150 }));
});

// ---- Pediatric ETT ----
test('pediatricEtt: age 4 uncuffed -> 5.0 mm, depth 15 cm', () => {
  const r = pediatricEtt({ ageYears: 4, cuffed: false });
  assert.equal(r.sizeMm, 5);
  assert.equal(r.depthCm, 15);
});
test('pediatricEtt: age 4 cuffed -> 4.5 mm, depth 13.5 cm', () => {
  const r = pediatricEtt({ ageYears: 4, cuffed: true });
  assert.equal(r.sizeMm, 4.5);
  assert.equal(r.depthCm, 13.5);
});
test('pediatricEtt: age 8 uncuffed -> 6.0 mm, depth 18 cm', () => {
  const r = pediatricEtt({ ageYears: 8, cuffed: false });
  assert.equal(r.sizeMm, 6);
  assert.equal(r.depthCm, 18);
});
// spec-v2010: PALS 2010 (Circulation 2010;122:S876, "Endotracheal Tube Size") gives fixed sizes under 2;
// the formula gave a newborn a 4.0 mm uncuffed tube.
test('pediatricEtt: under 2 uses the PALS fixed sizes, not the age formula', () => {
  assert.equal(pediatricEtt({ ageYears: 0, cuffed: false }).sizeMm, 3.5);
  assert.equal(pediatricEtt({ ageYears: 0.5, cuffed: true }).sizeMm, 3);
  assert.equal(pediatricEtt({ ageYears: 1, cuffed: false }).sizeMm, 4);
  assert.equal(pediatricEtt({ ageYears: 1.5, cuffed: true }).sizeMm, 3.5);
  assert.equal(pediatricEtt({ ageYears: 2, cuffed: false }).sizeMm, 4.5);
  assert.equal(pediatricEtt({ ageYears: 2, cuffed: true }).sizeMm, 4);
});
test('pediatricEtt: rejects out-of-range age', () => {
  assert.throws(() => pediatricEtt({ ageYears: -1, cuffed: false }));
});

// ---- Naloxone ----
test('naloxoneDose: adult IN -> 4 mg per spray', () => {
  const r = naloxoneDose({ population: 'adult', route: 'in' });
  assert.match(r.dose, /4 mg intranasal/);
});
test('naloxoneDose: adult IV -> 0.4-2 mg', () => {
  const r = naloxoneDose({ population: 'adult', route: 'iv' });
  assert.match(r.dose, /0.4-2 mg IV/);
});
test('naloxoneDose: pediatric 20 kg = 2 mg cap', () => {
  const r = naloxoneDose({ population: 'pediatric', route: 'iv', weightKg: 20 });
  assert.match(r.dose, /2 mg/);
});
test('naloxoneDose: pediatric 10 kg = 1 mg', () => {
  const r = naloxoneDose({ population: 'pediatric', route: 'iv', weightKg: 10 });
  assert.match(r.dose, /1 mg/);
});
test('naloxoneDose: rejects unknown route', () => {
  assert.throws(() => naloxoneDose({ population: 'adult', route: 'aerosol' }));
});

// ---- EMS doc helper ----
test('selectEmsChecklist: returns named run-type', async () => {
  const bank = JSON.parse(await readFile(join(ROOT_field, 'data', 'workflow', 'ems-runtypes.json'), 'utf8'));
  const c = selectEmsChecklist(bank, 'cardiac-arrest');
  assert.ok(c);
  assert.ok(c.items.length >= 5);
});
test('selectEmsChecklist: unknown id returns null', async () => {
  const bank = JSON.parse(await readFile(join(ROOT_field, 'data', 'workflow', 'ems-runtypes.json'), 'utf8'));
  assert.equal(selectEmsChecklist(bank, 'nope'), null);
});

// spec-v2022: CHEMM START / JumpSTART algorithm charts. Expectant only after the airway is positioned and apnea
// persists; an unanswered repositioning question is not a black tag. A blank respiratory rate is not 0.
test('startTriage: not breathing, repositioning unanswered -> asks, no black tag (spec-v2022)', () => {
  assert.throws(() => startTriage({ canWalk: false, isBreathing: false }), /position the airway/);
});
test('startTriage: breathing with a blank rate -> asks for it, no Delayed tag (spec-v2022)', () => {
  const base = { canWalk: false, isBreathing: true, hasRadialPulseAndCapRefillUnder2s: true, followsCommands: true };
  assert.throws(() => startTriage({ ...base, respiratoryRate: null }), /Enter the respiratory rate/);
  assert.throws(() => startTriage({ ...base, respiratoryRate: '' }), /Enter the respiratory rate/);
});
test('jumpStartTriage: apnea with the rescue question unanswered -> asks (spec-v2022)', () => {
  assert.throws(() => jumpStartTriage({ canWalk: false, isBreathing: false }), /position the airway/);
  assert.match(jumpStartTriage({ canWalk: false, isBreathing: false, breathsAfterRescue: true }).category, /Immediate/);
});
test('jumpStartTriage: breathing with a blank rate -> asks, no Immediate tag (spec-v2022)', () => {
  assert.throws(() => jumpStartTriage({ canWalk: false, isBreathing: true, respiratoryRate: null, palpablePulse: true, avpuAppropriate: true }), /Enter the respiratory rate/);
});

// spec-v2022: the 2021 national guideline (Newgard 2022, Red/Yellow criteria figure). Under the 2011 set an adult
// fall of 15 ft met nothing ("falls: adult > 20 ft") and went to the closest facility.
test('fieldTriage: a fall over 10 ft is a yellow criterion at any age (spec-v2022)', () => {
  const r = fieldTriage({ 'fall-gt-10-ft': true });
  assert.equal(r.step, 3);
  assert.match(r.destination, /Trauma center/);
});
test('fieldTriage: the age-banded blood pressure and SpO2 criteria are red (spec-v2022)', () => {
  for (const id of ['sbp-age-0-9', 'sbp-age-10-64', 'sbp-age-65-plus', 'spo2-lt-90-room-air']) {
    assert.equal(fieldTriage({ [id]: true }).step, 1, id);
  }
  assert.equal(fieldTriage({ 'active-bleeding-tourniquet-packing': true }).step, 2);
});
test('fieldTriage: the data shard, the agent adapter and the compute name the same criteria (spec-v2022)', async () => {
  const { readFileSync } = await import('node:fs');
  const data = JSON.parse(readFileSync(new URL('../../data/field-triage/guidelines.json', import.meta.url), 'utf8'));
  const fromData = data.steps.flatMap((s) => s.criteria.map((c) => `${s.step}:${c.id}`)).sort();
  const fromLib = Object.entries(FIELD_TRIAGE_STEPS).flatMap(([k, ids]) => ids.map((id) => `${k}:${id}`)).sort();
  assert.deepEqual(fromData, fromLib);
  const adapters = (await import('../../mcp/adapters/field.js')).default;
  const ft = adapters.find((t) => t.id === 'field-triage');
  assert.deepEqual(ft.fields.map((f) => f.arg).sort(), fromLib.map((x) => x.split(':')[1]).sort());
});
