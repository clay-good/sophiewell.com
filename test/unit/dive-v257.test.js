// spec-v257: worked examples for the diving / hyperbaric-medicine formulas.
// Formulas spec-v97 verified (nitrox MOD/EAD; pulmonary OTU).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maximumOperatingDepth, equivalentAirDepth, oxygenToxicityUnits } from '../../lib/dive-v257.js';

test('mod: EAN32 at 1.4 bar', () => {
  const r = maximumOperatingDepth({ fo2: 0.32, po2max: 1.4 });
  assert.equal(r.score, 33.8);
});
test('mod: richer mix shallower MOD', () => {
  const r = maximumOperatingDepth({ fo2: 0.36, po2max: 1.4 });
  assert.ok(r.score < 33.8);
});

test('ead: EAN32 at 30 m', () => {
  const r = equivalentAirDepth({ depth: 30, fo2: 0.32 });
  assert.equal(r.score, 24.4);
});
test('ead: shallower than actual depth on nitrox', () => {
  const r = equivalentAirDepth({ depth: 30, fo2: 0.32 });
  assert.ok(r.score < 30);
});

test('otu: within limit', () => {
  const r = oxygenToxicityUnits({ po2: 1.4, time: 30 });
  assert.equal(r.score, 48.9);
  assert.equal(r.abnormal, false);
});
test('otu: zero below 0.5 ATA', () => {
  const r = oxygenToxicityUnits({ po2: 0.4, time: 100 });
  assert.equal(r.score, 0);
});

// spec-v2033: the OTU tile linked PMC6881196, which prints neither its equation (that paper proposes
// a power equation to REPLACE the unit pulmonary toxic dose) nor its 615 limit. Hamilton RW, SPUMS J
// 1997;27(1):43-47 prints both: Equation 1, and "A single exposure of 615 units was found to cause a
// 4% decrement in vital capacity", with the Repex table (850 OTU on day 1).
test('otu: cites the paper that prints its equation and its 615 limit', async () => {
  const { META } = await import('../../lib/meta.js');
  const m = META['oxygen-toxicity-units'];
  assert.doesNotMatch(m.citationUrl, /PMC6881196/);
  assert.match(m.citationUrl, /Hamilton_SPUMSJ\.27\.1\.43-47/);
  assert.match(m.citation, /Hamilton RW/);
  assert.match(oxygenToxicityUnits({ po2: 1.4, time: 30 }).note, /850 OTU on the first day/);
});
