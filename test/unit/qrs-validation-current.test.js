// spec-v1928: the detector that ships is the detector that was validated.
//
// qrs-detect-trace tells the reader it is "validated on the MIT-BIH Arrhythmia
// Database". That claim is about a run, and the run needs a 100 MB database that
// is not in this repository, so it cannot happen in CI -- which is exactly how
// the library came to be edited five times after spec-v1706 with nobody checking
// whether the sentence still held. (It did: all five changed input validation
// only. Reading the diffs was the cheap way to find that out.)
//
// So the claim is pinned to the code. If the detector changes, this fails, and
// there are two honest ways out -- re-run scripts/validate-qrs-mitdb.mjs against
// a local copy of the database, or read the diff, satisfy yourself it cannot move
// a detection, and re-stamp the hash saying so.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { LAST_VALIDATION, MITDB_SAMPLING_RATE } from '../../scripts/validate-qrs-mitdb.mjs';
import { qrsDetectTrace } from '../../lib/qrs-detect-trace-v1706.js';

const LIB = 'lib/qrs-detect-trace-v1706.js';

test('spec-v1928: the detector is unchanged since it was validated', () => {
  const sha = createHash('sha256').update(readFileSync(LIB)).digest('hex');
  assert.equal(sha, LAST_VALIDATION.lib,
    `${LIB} has changed since the MIT-BIH validation of ${LAST_VALIDATION.date}, which the tile tells `
    + 'readers about. Either re-run scripts/validate-qrs-mitdb.mjs against a local copy of the '
    + 'database and record the new figures, or read the diff, satisfy yourself it cannot move a '
    + 'detection, and re-stamp LAST_VALIDATION.lib saying so.');
});

test('spec-v1928: the figures are the ones the gate requires', () => {
  const { sensitivity, positivePredictivity, truePositives, falseNegatives, falsePositives } = LAST_VALIDATION;
  assert.ok(sensitivity >= 99 && positivePredictivity >= 99,
    `the recorded run must meet the ship gate: ${sensitivity}% / ${positivePredictivity}%`);
  // The percentages must be the ones those counts produce, or the record is prose.
  assert.equal(Number((100 * truePositives / (truePositives + falseNegatives)).toFixed(2)), sensitivity);
  assert.equal(Number((100 * truePositives / (truePositives + falsePositives)).toFixed(2)), positivePredictivity);
});

test('spec-v1928: the detector still accepts the rate the database is sampled at', () => {
  // A narrower sampling-rate guard would reject every MIT-BIH record and quietly
  // make the validation unrunnable -- a way for this claim to rot that touches
  // nothing anybody would think of as the validation.
  // Ten seconds at 60 bpm, because the detector learns its levels over the first
  // two and wants at least five. A sine wave is not an ECG and is refused for
  // that reason, which would prove nothing about the rate, so the trace carries
  // narrow spikes a beat detector can actually find.
  const fs = MITDB_SAMPLING_RATE;
  const samples = [];
  for (let i = 0; i < fs * 10; i += 1) {
    const phase = i % fs; // one beat a second
    samples.push(phase < 3 ? 1 - phase / 3 : 0);
  }
  const out = qrsDetectTrace({ samples, samplingRate: fs });
  assert.notEqual(out.valid, false,
    `the detector refuses ${fs} Hz, the MIT-BIH rate: ${out.message || ''}`);
  assert.ok((out.beats || out.count || 0) > 1 || Array.isArray(out.times),
    `nothing was detected at ${fs} Hz: ${JSON.stringify(out).slice(0, 180)}`);
});
