// spec-v1512 tool 3: infusion rate escalation schedule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rateEscalation as r } from '../../lib/rate-escalation-v1512.js';

test('Rituxan first-infusion protocol, 700 mg: 3 h 30 min, never reaching 400 mg/hr', () => {
  const x = r({ unit: 'mg', total: '700', startRate: '50', increment: '50', interval: '30', maxRate: '400', startTime: '2026-10-05T09:00' });
  assert.equal(x.minutes, 210);
  assert.match(x.band, /finishing at 12:30 pm/);
});

test('subsequent-infusion protocol, 1000 mg: holds at the maximum after three steps', () => {
  const x = r({ unit: 'mg', total: '1000', startRate: '100', increment: '100', interval: '30', maxRate: '400' });
  assert.equal(x.minutes, 195);
  assert.match(x.band, /reaching the maximum 400 mg\/hr/);
});

test('a zero increment is a constant rate', () => {
  assert.equal(r({ unit: 'mL', total: '250', startRate: '125', increment: '0', interval: '30', maxRate: '125' }).minutes, 120);
});

test('blank or inconsistent inputs ask', () => {
  assert.equal(r({}).valid, false);
  assert.equal(r({ unit: 'mg', total: '700', startRate: '500', increment: '50', interval: '30', maxRate: '400' }).valid, false);
  assert.equal(r({ unit: 'mg', total: '', startRate: '50', increment: '50', interval: '30', maxRate: '400' }).valid, false);
});

// spec-v2006: a 10 pm start that ran 3 h 30 min read "finishing at 1:30 am", the words a 1:30 am finish on
// the start day would get. A time on a later day carries its date; one on the start day does not.
test('a finish after midnight carries its date', () => {
  const x = r({ unit: 'mg', total: '700', startRate: '50', increment: '50', interval: '30', maxRate: '400', startTime: '2026-10-05T22:00' });
  assert.match(x.band, /finishing at 1:30 am on October 6,/);
  assert.match(x.notes[0], /^10:00 pm \(0 h 00 min\) to 10:30 pm \(0 h 30 min\)/);
  assert.match(x.notes[6], /^1:00 am on October 6 \(3 h 00 min\)/);
  const day = r({ unit: 'mg', total: '2400', startRate: '100', increment: '0', interval: '30', maxRate: '100', startTime: '2026-10-05T09:00' });
  assert.match(day.band, /finishing at 9:00 am on October 6,/);
});
