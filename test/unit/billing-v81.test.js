// spec-v81 §5 acceptance: drug & infusion billing. Each of the three engines
// gets >=3 boundary worked examples, including the JZ/JW/multi-dose gate, the
// fractional-unit rounding boundary, the least-waste vial search, and the
// chemo + therapeutic + hydration + push hierarchy encounter. One file,
// mirroring the billing-v80.test.js precedent.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ndcHcpcsUnits, drugWastage, infusionHierarchy,
  JZ_REQUIRED_DATE, INFUSION_PUSH_FLOOR_MIN,
} from '../../lib/billing-v81.js';

// ---- 2.1 ndc-hcpcs-units ----------------------------------------------------
test('ndc-hcpcs-units: dose / billing-unit with the rounding rule and the non-multiple flag', () => {
  // 35 mg against a 10 mg unit = 3.5 -> 4 units rounded up; flagged non-multiple.
  const r = ndcHcpcsUnits({ dose: 35, doseUnit: 'mg', unitSize: 10, unitUnit: 'mg', rounding: 'up' });
  assert.equal(r.exactUnits, 3.5);
  assert.equal(r.billingUnits, 4);
  assert.equal(r.isCleanMultiple, false);
  // A clean multiple does not flag.
  const clean = ndcHcpcsUnits({ dose: 40, doseUnit: 'mg', unitSize: 10, unitUnit: 'mg' });
  assert.equal(clean.billingUnits, 4);
  assert.equal(clean.isCleanMultiple, true);
  // Rounding rules diverge on the 3.5 boundary.
  assert.equal(ndcHcpcsUnits({ dose: 35, doseUnit: 'mg', unitSize: 10, unitUnit: 'mg', rounding: 'down' }).billingUnits, 3);
  assert.equal(ndcHcpcsUnits({ dose: 35, doseUnit: 'mg', unitSize: 10, unitUnit: 'mg', rounding: 'nearest' }).billingUnits, 4);
});

test('ndc-hcpcs-units: cross-unit mass conversion (mcg/g) and family/bad-input guards', () => {
  // 700 mcg against a 0.5 mg unit: 0.7 mg / 0.5 mg = 1.4 -> 2 units up.
  const r = ndcHcpcsUnits({ dose: 700, doseUnit: 'mcg', unitSize: 0.5, unitUnit: 'mg', rounding: 'up' });
  assert.equal(r.exactUnits, 1.4);
  assert.equal(r.billingUnits, 2);
  // A unit measured in international units cannot divide a milligram dose.
  assert.throws(() => ndcHcpcsUnits({ dose: 5, doseUnit: 'units', unitSize: 10, unitUnit: 'mg' }), RangeError);
  assert.throws(() => ndcHcpcsUnits({ dose: -1, doseUnit: 'mg', unitSize: 10, unitUnit: 'mg' }), RangeError);
  assert.throws(() => ndcHcpcsUnits({ dose: 5, doseUnit: 'mg', unitSize: 0, unitUnit: 'mg' }), RangeError);
  assert.throws(() => ndcHcpcsUnits({ dose: 5, doseUnit: 'pints', unitSize: 10, unitUnit: 'mg' }), TypeError);
});

// ---- 2.2 drug-wastage -------------------------------------------------------
test('drug-wastage: single-dose partial use -> JW, full use -> JZ, multi-dose -> refusal', () => {
  // 35 mg from a 50 mg single-dose vial, 10 mg unit: 4 admin, 5 total, 1 JW.
  const jw = drugWastage({ vialSize: 50, dose: 35, doseUnit: 'mg', unitSize: 10, unitUnit: 'mg', vialType: 'single' });
  assert.equal(jw.administeredUnits, 4);
  assert.equal(jw.totalUnits, 5);
  assert.equal(jw.discardedUnits, 1);
  assert.equal(jw.modifier, 'JW');
  // Full use of the vial -> zero waste -> JZ.
  const jz = drugWastage({ vialSize: 50, dose: 50, doseUnit: 'mg', unitSize: 10, unitUnit: 'mg', vialType: 'single' });
  assert.equal(jz.discardedUnits, 0);
  assert.equal(jz.modifier, 'JZ');
  assert.ok(jz.note.includes(JZ_REQUIRED_DATE));
  // Multi-dose vial: JW does not apply, no waste billed.
  const multi = drugWastage({ vialSize: 50, dose: 35, doseUnit: 'mg', unitSize: 10, unitUnit: 'mg', vialType: 'multi' });
  assert.equal(multi.eligibleForJW, false);
  assert.equal(multi.discardedUnits, 0);
  assert.equal(multi.modifier, null);
});

test('drug-wastage: dose exceeding one vial draws whole vials; least-waste vial search', () => {
  // 120 mg, 50 mg single-dose vials, 10 mg unit: 3 vials (150 mg = 15 units),
  // 12 admin, 3 discarded.
  const r = drugWastage({ vialSize: 50, dose: 120, doseUnit: 'mg', unitSize: 10, unitUnit: 'mg', vialType: 'single' });
  assert.equal(r.vialsUsed, 3);
  assert.equal(r.totalUnits, 15);
  assert.equal(r.administeredUnits, 12);
  assert.equal(r.discardedUnits, 3);
  // Least-waste: 35 mg from {50, 20, 10} sizes -> 20+20 = 40 mg, 5 mg waste.
  const lw = drugWastage({
    vialSize: 50, dose: 35, doseUnit: 'mg', unitSize: 10, unitUnit: 'mg', vialType: 'single',
    availableVialSizes: [50, 20, 10],
  });
  assert.equal(lw.leastWaste.totalAmount, 40);
  assert.equal(lw.leastWaste.wasteAmount, 5);
});

// ---- 2.3 infusion-hierarchy -------------------------------------------------
test('infusion-hierarchy: chemo+therapeutic+hydration+push -> chemo infusion is initial by hierarchy, not chronology', () => {
  const r = infusionHierarchy({
    administrations: [
      { type: 'hydration', minutes: 60 },              // given first on the clock
      { type: 'therapeutic-infusion', minutes: 60 },
      { type: 'chemo-infusion', minutes: 90 },         // given last, but ranks first
      { type: 'therapeutic-push', minutes: 0 },
    ],
  });
  assert.equal(r.initialCode, '96413');                // chemo infusion initial
  assert.equal(r.initialKind, 'chemo-infusion');
  const byIndex = (i) => r.lines.find((l) => l.index === i);
  assert.equal(byIndex(2).role, 'initial');
  assert.equal(byIndex(1).code, '96367');              // therapeutic sequential
  assert.equal(byIndex(0).code, '96361');              // hydration sequential
  assert.equal(byIndex(3).role, 'additional-push');
  assert.equal(byIndex(3).code, '96375');
});

test('infusion-hierarchy: category dominates mode; sub-16-min infusion reclassifies to a push; additional hours', () => {
  // chemo PUSH outranks a therapeutic INFUSION (category beats mode).
  const r1 = infusionHierarchy({ administrations: [
    { type: 'therapeutic-infusion', minutes: 60 }, { type: 'chemo-push', minutes: 0 },
  ] });
  assert.equal(r1.initialCode, '96409');               // chemo push initial
  // A 10-minute therapeutic infusion is reported as a push, not an infusion.
  const r2 = infusionHierarchy({ administrations: [{ type: 'therapeutic-infusion', minutes: 10 }] });
  assert.equal(r2.lines[0].reclassified, true);
  assert.equal(r2.lines[0].mode, 'push');
  assert.equal(r2.initialCode, '96374');               // therapeutic push initial
  assert.ok(INFUSION_PUSH_FLOOR_MIN === 16);
  // A 150-minute initial chemo infusion adds one additional-hour unit (96415).
  const r3 = infusionHierarchy({ administrations: [{ type: 'chemo-infusion', minutes: 150 }] });
  assert.equal(r3.lines[0].addOnCode, '96415');
  assert.equal(r3.lines[0].addOnUnits, 1);
});

test('infusion-hierarchy: empty / non-array / bad-type guards throw', () => {
  assert.throws(() => infusionHierarchy({ administrations: [] }), RangeError);
  assert.throws(() => infusionHierarchy({ administrations: 1 }), TypeError);
  assert.throws(() => infusionHierarchy({ administrations: [{ type: 'iv-drip', minutes: 30 }] }), TypeError);
});

// spec-v1880: found by scripts/probe-blank-list-field.mjs. An absent duration read as 0 is right for an IV
// PUSH, which has no infusion time -- that is why the line said `== null ? 0`. It is wrong for an INFUSION:
// the code and its per-hour add-ons are chosen from the minutes, and this function reclassifies an infusion
// of 1 to 15 minutes as a push, so a line with NO duration was the one case with the least evidence of being
// an infusion and the only one that kept the infusion code.
test('infusion-hierarchy: an infusion with no duration is refused, a push without one is not', () => {
  const run = (administrations) => infusionHierarchy({ administrations });

  const whole = run([{ type: 'chemo-infusion', minutes: 90 }, { type: 'therapeutic-infusion', minutes: 60 }]);
  assert.equal(whole.lines[1].code, '96367');

  for (const type of ['chemo-infusion', 'therapeutic-infusion', 'hydration']) {
    assert.throws(() => run([{ type: 'chemo-infusion', minutes: 90 }, { type }]),
      /administration 2 minutes must be a number/, `${type} with no duration is refused`);
  }

  // A push has no infusion time: an absent duration is 0 there, and the code is the push code.
  for (const type of ['chemo-push', 'therapeutic-push']) {
    const pushed = run([{ type: 'chemo-infusion', minutes: 90 }, { type }]);
    assert.equal(pushed.lines[1].minutes, 0, `${type} takes 0 minutes`);
    assert.equal(pushed.lines[1].mode, 'push');
  }

  // And the reclassification this rests on is unchanged: a short infusion is reported as a push.
  const short = run([{ type: 'chemo-infusion', minutes: 90 }, { type: 'therapeutic-infusion', minutes: 10 }]);
  assert.equal(short.lines[1].reclassified, true);
  assert.equal(short.lines[1].mode, 'push');
  assert.ok(INFUSION_PUSH_FLOOR_MIN > 10);
});

// spec-v1881: the sequel docs/spec-v1880.md named. An absent duration is now refused for an infusion, but a
// duration ENTERED as 0 is the same nonsense one step along, and the `minutes > 0` guard in the
// reclassification let it through: a 0-minute infusion kept the infusion code while 1 to 15 minutes was
// reported as an IV push -- the shorter administration treated as the weaker claim. There is no infusion of
// no duration; that is what a push is.
test('infusion-hierarchy: an infusion of 0 minutes is refused, in every infusion kind', () => {
  const run = (administrations) => infusionHierarchy({ administrations });
  const first = { type: 'chemo-infusion', minutes: 90 };

  for (const type of ['chemo-infusion', 'therapeutic-infusion', 'hydration']) {
    assert.throws(() => run([first, { type, minutes: 0 }]),
      (e) => e instanceof RangeError && e.message.includes(`administration 2 (${type})`)
        && /more than 0 minutes/.test(e.message) && /IV push/.test(e.message),
      `${type} at 0 minutes is refused, by line and by the kind entered`);
  }

  // A push over no time is what a push IS, whether the duration is 0 or absent.
  for (const minutes of [0, undefined]) {
    const pushed = run([first, { type: 'therapeutic-push', minutes }]);
    assert.equal(pushed.lines[1].minutes, 0);
    assert.equal(pushed.lines[1].code, '96375');
  }

  // The shortest infusion that is still an infusion, and the longest that is reported as a push: the
  // boundary this refusal sits below, unmoved.
  assert.equal(run([first, { type: 'therapeutic-infusion', minutes: INFUSION_PUSH_FLOOR_MIN }]).lines[1].mode, 'infusion');
  assert.equal(run([first, { type: 'therapeutic-infusion', minutes: INFUSION_PUSH_FLOOR_MIN - 1 }]).lines[1].mode, 'push');
  assert.equal(run([first, { type: 'therapeutic-infusion', minutes: 1 }]).lines[1].mode, 'push');
});

// spec-v2013: Medicare NCCI Policy Manual (2027) Ch. XI B.6: "Hydration concurrent with other drug administration
// services is not separately reportable." A hydration line marked concurrent was coded 96361.
test('infusion-hierarchy: hydration run concurrently with a drug infusion gets no code', () => {
  const r = infusionHierarchy({ administrations: [
    { type: 'therapeutic-infusion', minutes: 60 },
    { type: 'hydration', minutes: 60, concurrent: true },
  ] });
  assert.equal(r.initialCode, '96365');
  assert.equal(r.lines[1].role, 'not-reportable');
  assert.equal(r.lines[1].code, null);
  // Hydration after the drug, not alongside it, is still sequential hydration.
  const seq = infusionHierarchy({ administrations: [
    { type: 'therapeutic-infusion', minutes: 60 },
    { type: 'hydration', minutes: 60 },
  ] });
  assert.equal(seq.lines[1].code, '96361');
});
