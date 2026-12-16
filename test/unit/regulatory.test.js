// Tests for the HIPAA breach-notification deadline calculator.
// Spec citations: 45 CFR §§164.404, 164.406, 164.408.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { breachNotificationDeadlines, lintGenerator, GENERATOR_ELEMENTS, roaResponseTerms } from '../../lib/regulatory.js';

test('breach: small breach (<500) uses individual + HHS-annual deadlines', () => {
  const r = breachNotificationDeadlines({ discoveryDate: '2026-03-15', affectedIndividuals: 10 });
  assert.equal(r.discoveryDate, '2026-03-15');
  // 60 days after 2026-03-15 = 2026-05-14.
  assert.equal(r.individualNoticeDeadline, '2026-05-14');
  assert.equal(r.mediaNoticeDeadline, null);
  // Annual HHS log due 60 days after 2026-12-31 = 2027-03-01 (2027 is not a leap year).
  assert.equal(r.hhsNoticeDeadline, '2027-03-01');
  assert.ok(r.recipients.some((s) => /annual log/.test(s)));
});

// 45 CFR 164.408(b): HHS at 500 OR MORE individuals. 164.406(a): the media at MORE THAN 500 residents of one state
// or jurisdiction. The tile used the HHS threshold for both (re-read in the eCFR October 9, 2026).
test('breach: exactly 500 notifies HHS with the individuals, but not the media', () => {
  const r = breachNotificationDeadlines({ discoveryDate: '2026-01-01', affectedIndividuals: 500 });
  // 60 days after 2026-01-01 = 2026-03-02.
  assert.equal(r.individualNoticeDeadline, '2026-03-02');
  assert.equal(r.hhsNoticeDeadline, '2026-03-02');
  assert.equal(r.mediaNoticeDeadline, null);
  assert.equal(r.mediaNotice, 'not-required');
  assert.ok(!r.recipients.some((s) => /media outlets/.test(s)));
});

test('breach: the media notice turns on residents of one state, and above 500 in total it depends until that is known', () => {
  const base = { discoveryDate: '2026-01-01', affectedIndividuals: 900 };
  const unknown = breachNotificationDeadlines(base);
  assert.equal(unknown.mediaNotice, 'depends');
  assert.equal(unknown.mediaNoticeDeadline, null);
  assert.match(unknown.mediaNote, /required only if more than 500 of them are residents of one state/);
  const spread = breachNotificationDeadlines({ ...base, largestStateResidents: 500 });
  assert.equal(spread.mediaNotice, 'not-required', '900 people, no state above 500');
  const one = breachNotificationDeadlines({ ...base, largestStateResidents: 501 });
  assert.equal(one.mediaNoticeDeadline, '2026-03-02');
  assert.ok(one.recipients.some((s) => /^Prominent media outlets serving/.test(s)));
  assert.throws(() => breachNotificationDeadlines({ ...base, largestStateResidents: 901 }), /cannot exceed/);
});

test('breach: leap-year boundary is handled', () => {
  // 60 days after 2024-01-01 = 2024-03-01 (leap year).
  const r = breachNotificationDeadlines({ discoveryDate: '2024-01-01', affectedIndividuals: 1 });
  assert.equal(r.individualNoticeDeadline, '2024-03-01');
});

test('breach: rejects malformed inputs', () => {
  assert.throws(() => breachNotificationDeadlines({ discoveryDate: '2026/03/15', affectedIndividuals: 1 }), /YYYY-MM-DD/);
  assert.throws(() => breachNotificationDeadlines({ discoveryDate: '2026-02-30', affectedIndividuals: 1 }), /real date/);
  assert.throws(() => breachNotificationDeadlines({ discoveryDate: '2026-01-01', affectedIndividuals: -1 }), /non-negative/);
  assert.throws(() => breachNotificationDeadlines({ discoveryDate: '2026-01-01', affectedIndividuals: 1.5 }), /non-negative integer/);
});

test('breach: cites the controlling regulation', () => {
  const r = breachNotificationDeadlines({ discoveryDate: '2026-01-01', affectedIndividuals: 1 });
  assert.match(r.citation, /164\.40[468]/);
});

// --- spec-v63 OA3: generator completeness linting -------------------------

test('OA3: every generator checklist element carries a CFR anchor', () => {
  for (const [kind, spec] of Object.entries(GENERATOR_ELEMENTS)) {
    assert.ok(spec.elements.length >= 5, `${kind}: expected >=5 required elements`);
    for (const e of spec.elements) {
      assert.ok(e.key && e.label, `${kind}/${e.key}: element needs a key and label`);
      assert.match(e.anchor, /CFR/, `${kind}/${e.key}: every finding must carry a CFR anchor`);
    }
  }
});

test('OA3: covers the four spec-named generators', () => {
  for (const kind of ['hipaa-auth', 'hipaa-roa', 'appeal-letter', 'breach-notice']) {
    assert.ok(GENERATOR_ELEMENTS[kind], `${kind} must have a required-element checklist`);
  }
  // 45 CFR 164.508(c) authorization core elements.
  assert.ok(GENERATOR_ELEMENTS['hipaa-auth'].elements.some((e) => /164\.508\(c\)/.test(e.anchor)));
  // 45 CFR 164.524 access-request elements.
  assert.ok(GENERATOR_ELEMENTS['hipaa-roa'].elements.some((e) => /164\.524/.test(e.anchor)));
  // 45 CFR 164.404(c) breach-notice content.
  assert.ok(GENERATOR_ELEMENTS['breach-notice'].elements.some((e) => /164\.404\(c\)/.test(e.anchor)));
});

test('OA3: lintGenerator flags missing elements and confirms a complete document', () => {
  // Nothing supplied -> everything missing, each finding carrying its anchor.
  const empty = lintGenerator('hipaa-auth', {});
  assert.equal(empty.complete, false);
  assert.equal(empty.missing.length, empty.findings.length);
  for (const f of empty.missing) assert.match(f.anchor, /CFR/);

  // All six 164.508(c) core elements present -> complete, nothing missing.
  const full = lintGenerator('hipaa-auth', {
    phi: true, discloser: true, recipient: true, purpose: true, expiration: true, individual: true,
  });
  assert.equal(full.complete, true);
  assert.equal(full.missing.length, 0);

  // A Set of present keys is accepted; one missing element is reported.
  const partial = lintGenerator('breach-notice', new Set(['what', 'types', 'steps', 'mitigation']));
  assert.equal(partial.complete, false);
  assert.deepEqual(partial.missing.map((m) => m.key), ['contact']);
});

test('OA3: unknown generator kind returns null', () => {
  assert.equal(lintGenerator('not-a-generator', {}), null);
});

// spec-v1196: `Number('')` is 0, so a blank affected count read as a breach
// affecting NOBODY -- and zero is under 500, the side of the threshold where the
// media are not notified and HHS hears about it on next year's annual log
// instead of inside 60 days. The library has always refused a non-number; only
// the browser coerced one, and this pins the library half.
test('breach-clock: the affected count is a number or nothing', () => {
  const ok = { discoveryDate: '2026-03-15', affectedIndividuals: 600 };
  assert.match(breachNotificationDeadlines(ok).threshold, />=500/);

  for (const bad of [undefined, null, '', '600', NaN, -1, 1.5]) {
    assert.throws(
      () => breachNotificationDeadlines({ ...ok, affectedIndividuals: bad }),
      /non-negative integer/,
      String(bad),
    );
  }

  // A zero someone actually entered is a real count, and still answers.
  const zero = breachNotificationDeadlines({ ...ok, affectedIndividuals: 0 });
  assert.match(zero.threshold, /<500/);
  assert.equal(zero.mediaNoticeDeadline, null);
});

test('right of access: 30 days until the amended 164.524(b)(2) must be complied with on July 19, 2027, then 15 calendar days', () => {
  // 91 FR 74848 (November 19, 2026): effective January 19, 2027, compliance by July 19, 2027.
  for (const d of ['2026-12-08', '2027-01-19', '2027-07-18']) {
    const r = roaResponseTerms(d);
    assert.deepEqual([r.amended, r.days, r.extension], [false, 30, 30], d);
    assert.match(r.ask, /^Please respond within 30 days\./);
  }
  const r = roaResponseTerms('2027-07-19');
  assert.deepEqual([r.amended, r.days, r.extension], [true, 15, 30]);
  assert.match(r.ask, /as soon as practicable, and no later than 15 calendar days after you receive it \(45 CFR 164\.524\(b\)\(2\)\)/);
  assert.match(r.ask, /one extension of no more than 30 calendar days/);
});

// spec-v2035: 42 CFR 405.944(b)(3) needs the service and its date(s); (b)(4) is the name of the party or its
// representative, not the reason for disagreeing.
test('appeal-letter checklist is the four 405.944(b) elements, with service and date checked apart', () => {
  const spec = GENERATOR_ELEMENTS['appeal-letter'];
  for (const e of spec.elements) assert.match(e.anchor, /^42 CFR 405\.944\(b\)\([1-4]\)$/);
  assert.ok(spec.elements.some((e) => e.key === 'party' && /405\.944\(b\)\(4\)/.test(e.anchor) && /party/.test(e.label)));
  const noDate = lintGenerator('appeal-letter', { name: true, memberId: true, service: true, party: true });
  assert.equal(noDate.complete, false);
  assert.deepEqual(noDate.missing.map((m) => m.key), ['dates']);
});
