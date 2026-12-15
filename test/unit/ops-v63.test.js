// spec-v63 Part B unit tests. Each tile gets >=3 boundary worked examples
// including the invalid-input fallback (throws TypeError/RangeError, caught by
// the renderer safe() wrapper) and, for the deadline tiles, a pinned `now` so
// the days-remaining/past-due assertions are deterministic.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  appealDeadline, timelyFiling, emMdm, paTurnaround, overpayment60Day, APPEAL_AIC_CY2026,
} from '../../lib/ops-v63.js';
import { parseDate } from '../../lib/pa/date.js';

const NOW = parseDate('2026-06-09');

// --- appeal-deadline --------------------------------------------------------
test('appealDeadline: initial determination -> redetermination, 120-day window', () => {
  const r = appealDeadline({ level: 'initial', decisionDate: '2026-01-15', now: NOW });
  assert.equal(r.nextLevel, 'Redetermination (MAC)');
  assert.equal(r.windowDays, 120);
  // spec-v1503: 120 days from RECEIPT, presumed 5 days after the notice (42 CFR 405.942(a)(1)).
  assert.equal(r.receiptDate, '2026-01-20');
  assert.equal(r.deadline, '2026-05-20');
  assert.equal(r.aicUsd, null);
});
test('appealDeadline: reconsideration -> ALJ carries the CY2026 AIC gate ($200)', () => {
  const r = appealDeadline({ level: 'reconsideration', decisionDate: '2026-05-01', now: NOW });
  assert.equal(r.windowDays, 60);
  assert.equal(r.deadline, '2026-07-05');
  assert.equal(r.aicUsd, APPEAL_AIC_CY2026.alj);
  assert.equal(r.aicUsd, 200);
  assert.equal(r.pastDue, false);
});
test('appealDeadline: council -> federal court AIC is $1,960; unknown level -> null; bad date throws', () => {
  assert.equal(appealDeadline({ level: 'council', decisionDate: '2026-05-01', now: NOW }).aicUsd, 1960);
  assert.equal(appealDeadline({ level: 'bogus', decisionDate: '2026-05-01', now: NOW }), null);
  assert.throws(() => appealDeadline({ level: 'initial', decisionDate: 'nope', now: NOW }), RangeError);
});
test('appealDeadline: a proven later receipt replaces the presumption; the AIC follows the filing year', () => {
  assert.equal(appealDeadline({ level: 'reconsideration', decisionDate: '2026-05-01', receivedDate: '2026-05-20', now: NOW }).deadline, '2026-07-19');
  assert.throws(() => appealDeadline({ level: 'initial', decisionDate: '2026-05-01', receivedDate: '2026-04-20', now: NOW }), RangeError);
  const late = appealDeadline({ level: 'council', decisionDate: '2026-11-20', now: NOW });
  assert.equal(late.deadline, '2027-01-24');
  assert.equal(late.aicUsd, 2000);
  assert.equal(late.aicEdition, 'CY2027');
});

// --- timely-filing ----------------------------------------------------------
test('timelyFiling: Medicare = 365 days from DOS', () => {
  const r = timelyFiling({ serviceDate: '2026-03-01', payer: 'medicare', now: NOW });
  assert.equal(r.windowDays, 365);
  assert.equal(r.deadline, '2027-03-01');
  assert.equal(r.medicare, true);
});
// spec-v2013: Pub. 100-04 Ch. 1 70.1 and 42 CFR 424.44(a)(1): one calendar year, the same date a year later;
// a February 29 service is due February 28. 365 days was a day short across a leap day.
test('timelyFiling: Medicare is one calendar year, not 365 days, across a leap day', () => {
  assert.equal(timelyFiling({ serviceDate: '2027-06-15', payer: 'medicare', now: NOW }).deadline, '2028-06-15');
  assert.equal(timelyFiling({ serviceDate: '2023-03-01', payer: 'medicare', now: NOW }).deadline, '2024-03-01');
  assert.equal(timelyFiling({ serviceDate: '2024-02-29', payer: 'medicare', now: NOW }).deadline, '2025-02-28');
});

test('timelyFiling: other payer uses the supplied limit', () => {
  const r = timelyFiling({ serviceDate: '2026-03-01', payer: 'cigna', customLimitDays: 90, now: NOW });
  assert.equal(r.windowDays, 90);
  assert.equal(r.deadline, '2026-05-30');
  assert.equal(r.pastDue, true);
});
test('timelyFiling: non-Medicare without a positive integer limit throws', () => {
  assert.throws(() => timelyFiling({ serviceDate: '2026-03-01', payer: 'other', now: NOW }), TypeError);
  assert.throws(() => timelyFiling({ serviceDate: '2026-03-01', payer: 'other', customLimitDays: 0, now: NOW }), TypeError);
});

// --- em-mdm -----------------------------------------------------------------
test('emMdm: 2-of-3 at moderate -> level 4 (99204/99214), data is the limiting element', () => {
  const r = emMdm({ problems: 4, data: 3, risk: 4 });
  assert.equal(r.level, 4);
  assert.equal(r.mdm, 'Moderate');
  assert.equal(r.newCode, '99204');
  assert.equal(r.estCode, '99214');
  assert.deepEqual(r.limitingElements, ['data']);
});
test('emMdm: high needs two elements at 5; one high + two low -> level 3', () => {
  assert.equal(emMdm({ problems: 5, data: 5, risk: 3 }).level, 5);
  assert.equal(emMdm({ problems: 5, data: 3, risk: 3 }).level, 3);
  assert.equal(emMdm({ problems: 2, data: 2, risk: 2 }).level, 2);
});
test('emMdm: out-of-range element throws (no silent miscode)', () => {
  assert.throws(() => emMdm({ problems: 1, data: 3, risk: 4 }), RangeError);
  assert.throws(() => emMdm({ problems: NaN, data: 3, risk: 4 }), TypeError);
});

// --- pa-turnaround ----------------------------------------------------------
test('paTurnaround: CMS-0057-F standard = 7 calendar days', () => {
  const r = paTurnaround({ requestDate: '2026-06-01', type: 'standard', now: NOW });
  assert.equal(r.windowDays, 7);
  assert.equal(r.deadline, '2026-06-08');
});
test('paTurnaround: expedited = 72 hours (3 days); custom window honored; unknown type -> null', () => {
  assert.equal(paTurnaround({ requestDate: '2026-06-01', type: 'expedited', now: NOW }).deadline, '2026-06-04');
  assert.equal(paTurnaround({ requestDate: '2026-06-01', type: 'custom', customDays: 14, now: NOW }).deadline, '2026-06-15');
  assert.equal(paTurnaround({ requestDate: '2026-06-01', type: 'bogus', now: NOW }), null);
});
test('paTurnaround: custom without a positive integer throws; bad date throws', () => {
  assert.throws(() => paTurnaround({ requestDate: '2026-06-01', type: 'custom', customDays: -1, now: NOW }), TypeError);
  assert.throws(() => paTurnaround({ requestDate: 'nope', type: 'standard', now: NOW }), RangeError);
});

// --- overpayment-60day ------------------------------------------------------
test('overpayment60Day: 60 days from identification', () => {
  const r = overpayment60Day({ identificationDate: '2026-05-01', now: NOW });
  assert.equal(r.deadline, '2026-06-30');
  assert.equal(r.identificationDate, '2026-05-01');
  assert.equal(r.pastDue, false);
});
test('overpayment60Day: past-due once the window has elapsed', () => {
  const r = overpayment60Day({ identificationDate: '2026-01-01', now: NOW });
  assert.equal(r.deadline, '2026-03-02');
  assert.equal(r.pastDue, true);
});
test('overpayment60Day: invalid date throws', () => {
  assert.throws(() => overpayment60Day({ identificationDate: '2026-13-40', now: NOW }), RangeError);
});

// spec-v1220: a value that was given and not used has to be said out loud. Both
// fields were labelled on the agent surface as overriding a default they cannot
// override, and both discarded the entry in silence.
test('timelyFiling: a plan limit given alongside Medicare is reported back as unused', () => {
  const r = timelyFiling({ serviceDate: '2026-03-01', payer: 'medicare', customLimitDays: 90, now: NOW });
  assert.equal(r.windowDays, 365, 'the statutory year still governs');
  assert.match(r.unusedLimitNote, /90 days entered was not used/);
  assert.match(r.unusedLimitNote, /42 CFR 424\.44/);
  // Nothing to disclose when nothing was given, or when the limit is honoured.
  assert.equal(timelyFiling({ serviceDate: '2026-03-01', payer: 'medicare', now: NOW }).unusedLimitNote, null);
  const other = timelyFiling({ serviceDate: '2026-03-01', payer: 'other', customLimitDays: 90, now: NOW });
  assert.equal(other.windowDays, 90);
  assert.equal(other.unusedLimitNote, null);
});

test('paTurnaround: a window given alongside a CMS-set type is reported back as unused', () => {
  const r = paTurnaround({ requestDate: '2026-06-01', type: 'standard', customDays: 14, now: NOW });
  assert.equal(r.windowDays, 7, 'the CMS-0057-F standard window still governs');
  assert.match(r.unusedWindowNote, /14 days entered was not used/);
  // Honoured on the custom branch, and silent when nothing was given.
  const custom = paTurnaround({ requestDate: '2026-06-01', type: 'custom', customDays: 14, now: NOW });
  assert.equal(custom.windowDays, 14);
  assert.equal(custom.unusedWindowNote, null);
  assert.equal(paTurnaround({ requestDate: '2026-06-01', type: 'standard', now: NOW }).unusedWindowNote, null);
});

test('paTurnaround: an expedited request with a time is 72 hours, and the scope excludes drugs and Marketplace plans', () => {
  const r = paTurnaround({ requestDate: '2026-10-31', type: 'expedited', requestTime: '09:30', now: NOW });
  assert.equal(r.deadlineTime, '2026-11-03T08:30');
  assert.match(r.scopeNote, /not drugs/);
  assert.match(r.scopeNote, /Marketplace/);
  assert.equal(paTurnaround({ requestDate: '2026-10-31', type: 'standard', requestTime: '09:30', now: NOW }).deadlineTime, null);
});
test('overpayment60Day: a good-faith investigation suspends the deadline from its start; the rest of the 60 days runs after (89 FR 97710)', () => {
  // The rule's own example: begun on day 20, 40 days remain after the suspension ends.
  const r = overpayment60Day({ identificationDate: '2026-05-01', investigationStart: '2026-05-21', investigationEnd: '2026-07-01', now: NOW });
  assert.equal(r.suspended, true);
  assert.equal(r.daysUsedBeforeSuspension, 20);
  assert.equal(r.daysLeftAfterSuspension, 40);
  assert.equal(r.suspensionEnds, '2026-07-01');
  assert.equal(r.deadline, '2026-08-10');
});
test('overpayment60Day: an open or overlong investigation suspends only to day 180 after identification', () => {
  for (const end of ['', '2027-03-01']) {
    const r = overpayment60Day({ identificationDate: '2026-05-01', investigationStart: '2026-05-21', investigationEnd: end, now: NOW });
    assert.equal(r.suspensionEnds, '2026-10-28');
    assert.equal(r.deadline, '2026-12-07');
    assert.match(r.suspensionEndsBy, /^day 180/);
  }
});
test('overpayment60Day: an investigation begun on or after day 60 does not suspend; impossible orders are refused', () => {
  const r = overpayment60Day({ identificationDate: '2026-05-01', investigationStart: '2026-06-30', now: NOW });
  assert.equal(r.suspended, false);
  assert.equal(r.deadline, '2026-06-30');
  assert.match(r.suspensionNote, /day 60 after identification, on or after the 60-day deadline \(2026-06-30\)/);
  assert.throws(() => overpayment60Day({ identificationDate: '2026-05-01', investigationStart: '2026-04-01', now: NOW }), /before the overpayment was identified/);
  assert.throws(() => overpayment60Day({ identificationDate: '2026-05-01', investigationStart: '2026-05-21', investigationEnd: '2026-05-10', now: NOW }), /concluded before it began/);
  assert.throws(() => overpayment60Day({ identificationDate: '2026-05-01', investigationEnd: '2026-06-01', now: NOW }), /Enter the date the investigation began/);
});
