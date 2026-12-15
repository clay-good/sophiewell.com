// spec-v98 2.4: CATCH rule for CT in childhood minor head injury (Osmond 2010).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catchHead, CATCH_MEDIUM_RISK } from '../../lib/peds-v98.js';

test('a high-risk factor -> CT indicated', () => {
  const r = catchHead({ high: ['gcs'] });
  assert.equal(r.indicated, true);
  assert.equal(r.highCount, 1);
  assert.match(r.band, /CT head indicated -- high-risk/);
});

test('a medium-risk factor alone -> CT indicated', () => {
  const r = catchHead({ medium: ['hematoma'] });
  assert.equal(r.indicated, true);
  assert.equal(r.mediumCount, 1);
  assert.match(r.band, /medium-risk/);
});

test('no factors -> CT may be deferred', () => {
  const r = catchHead({});
  assert.equal(r.indicated, false);
  assert.match(r.band, /may be deferred/);
});

test('high-risk wins the band wording when both fire', () => {
  const r = catchHead({ high: ['headache'], medium: ['mechanism'] });
  assert.equal(r.indicated, true);
  assert.match(r.band, /high-risk factor present/);
});

// spec-v2023: the rule enrolled only minor head injury (Osmond 2010, CMAJ, abstract "Methods"); its definitions
// of dangerous mechanism and basal-skull signs are the rule's footnotes (reprinted in PMC8517464, Fig. 3).
test('catch-head: the no-factor answer states who the rule covers', () => {
  const r = catchHead({});
  assert.equal(r.indicated, false);
  assert.match(r.band, /only to minor head injury: GCS 13 to 15 within 24 hours/);
});
test('catch-head: dangerous mechanism and basal-skull signs carry their definitions', () => {
  const mech = CATCH_MEDIUM_RISK.find((f) => f.key === 'mechanism');
  assert.match(mech.label, /motor vehicle crash, fall from 3 ft \(91 cm\) or 5 stairs/);
  assert.match(CATCH_MEDIUM_RISK.find((f) => f.key === 'basal').label, /Battle sign/);
});
