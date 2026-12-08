import { test } from 'node:test';
import assert from 'node:assert/strict';
import { edThroughput, parseVisits } from '../../lib/ed-throughput-measures-v1657.js';

const op18 = (lines) => edThroughput({ measure: 'op18', visits: lines.join('\n') });

test('OP-18a is the median of every counted visit, and an even count averages the two middle times', () => {
  const r = op18([
    '2027-01-05 14:30, 2027-01-05 17:45, 1', // 195
    '2027-01-05 22:10, 2027-01-06 01:40, 1', // 210, across midnight
    '2027-01-06 09:00, 2027-01-06 15:00, 4a', // 360, transfer
    '2027-01-06 10:00, 2027-01-06 19:20, 1, yes', // 560, psychiatric
  ]);
  assert.equal(r.valid, true);
  assert.equal(r.medianMinutes, 285);
  assert.equal(r.band, 'OP-18a median 285 minutes from ED arrival to ED departure over 4 visits.');
  assert.match(r.notes.join(' '), /average of the two middle times/);
});

test('the strata follow the manual: 7.01 diagnosis is OP-18c, 4a and 4d are OP-18d, and OP-18b is neither', () => {
  const r = op18([
    '2027-01-05 08:00, 2027-01-05 09:00, 1', // 60
    '2027-01-05 08:00, 2027-01-05 10:00, 4b', // 120: 4b is not a transfer here
    '2027-01-05 08:00, 2027-01-05 11:00, 4d', // 180: transfer
    '2027-01-05 08:00, 2027-01-05 12:00, 4a, yes', // 240: both psychiatric and transfer
    '2027-01-05 08:00, 2027-01-05 13:00, 5, y', // 300: psychiatric
  ]);
  assert.deepEqual(r.strata, {
    'OP-18a': { median: 180, visits: 5 },
    'OP-18b': { median: 90, visits: 2 },
    'OP-18c': { median: 270, visits: 2 },
    'OP-18d': { median: 210, visits: 2 },
  });
});

test('codes 6, 7 and 8 are left out, UTD times are not computable, and missing or negative cases are rejected', () => {
  const p = parseVisits([
    '2027-01-05 08:00, 2027-01-05 09:00, 6',
    '2027-01-05 08:00, 2027-01-05 09:00, 7',
    '2027-01-05 08:00, 2027-01-05 09:00, 8',
    'UTD, 2027-01-05 09:00, 1',
    '2027-01-05 08:00, UTD, 1',
    '2027-01-05 08:00, 2027-01-05 09:00',
    '2027-01-05 10:00, 2027-01-05 09:00, 1',
    '2027-01-05 08:00, 2027-01-05 08:00, 1',
  ].join('\n'));
  assert.deepEqual(p.excluded, { 6: [1], 7: [2], 8: [3] });
  assert.deepEqual(p.utd, [4, 5]);
  assert.deepEqual(p.rejected, [6, 7]);
  assert.deepEqual(p.visits.map((v) => v.minutes), [0]);
});

test('a malformed line is refused with its line number, and an all-excluded paste gives no median', () => {
  assert.match(op18(['2027-01-05 14:30, 2027-01-05 17:45, 1', '1/5/27 2:30 PM, 1/5/27 5:45 PM, 1']).message, /^Line 2: write each time/);
  assert.match(op18(['2027-01-05 25:00, 2027-01-05 17:45, 1']).message, /^Line 1: write each time/);
  assert.match(op18(['2027-02-30 10:00, 2027-02-30 11:00, 1']).message, /^Line 1: write each time/);
  assert.match(op18(['2027-01-05 10:00, 2027-01-05 11:00, 9']).message, /discharge code 9 is not one of/);
  assert.match(op18(['2027-01-05 10:00, 2027-01-05 11:00, 1, maybe']).message, /yes or no/);
  assert.equal(op18(['2027-01-05 10:00, 2027-01-05 11:00, 6']).valid, false);
  assert.match(edThroughput({ measure: 'op18', visits: '' }).message, /^Paste the ED visits/);
});

test('OP-22 is left without being seen over presented, and cannot exceed it', () => {
  const r = edThroughput({ measure: 'op22', lwbs: '42', presented: '2100' });
  assert.equal(r.percent, 2);
  assert.equal(r.band, 'OP-22: 2.0% left without being seen (42 of 2,100 who presented).');
  assert.match(edThroughput({ measure: 'op22', lwbs: '42', presented: '20' }).message, /is above the number who presented/);
  assert.match(edThroughput({ measure: 'op22', lwbs: '', presented: '20' }).message, /^Enter the number who left/);
  assert.match(edThroughput({ measure: 'op22', lwbs: '1', presented: '0' }).message, /from 1 to 10,000,000/);
  // An entered count is checked even when OP-18 is chosen.
  assert.match(edThroughput({ measure: 'op18', visits: '2027-01-05 08:00, 2027-01-05 09:00, 1', presented: '0.5' }).message, /whole number from 1/);
  assert.match(edThroughput({ measure: 'op22', lwbs: '1.5', presented: '10' }).message, /whole number/);
  assert.equal(edThroughput({ measure: 'op22', lwbs: '0', presented: '10' }).percent, 0);
});

test('a measure must be chosen', () => {
  assert.match(edThroughput({}).message, /^Choose the measure/);
});
