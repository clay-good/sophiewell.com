// spec-v1983: a model's probability never prints as 0% or 100% unless the model computed exactly that,
// and an impossible gestational age is refused by both PIERS models instead of saturating them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { edgePct } from '../../lib/num.js';
import { REGISTRY } from '../../mcp/catalog.js';
import { META } from '../../lib/meta.js';

const answer = (id, change) => {
  const e = REGISTRY.get(id);
  return e.compute(e.toArgs({ ...META[id].example.fields, ...change }));
};
const said = (r) => [r.band, r.bandLabel, r.detail].filter(Boolean).join(' ');

test('edgePct() only rewrites a rounded end the model did not reach', () => {
  assert.equal(edgePct(0, 0.0003), 'under 0.1');
  assert.equal(edgePct(100, 0.9997), 'over 99.9');
  assert.equal(edgePct(0, 0), 0);
  assert.equal(edgePct(100, 1), 100);
  assert.equal(edgePct(3.3, 0.033), 3.3);
  assert.equal(edgePct(0, 0.004, 1), 'under 1');
  assert.equal(edgePct(100, 0.996, 1), 'over 99');
});

for (const [id, change, want] of [
  ['kfre', { 'kf-egfr': '90' }, /under 0\.1% 2-year and under 0\.1% 5-year/],
  ['brock-nodule', { 'bn-size': '1' }, /probability under 0\.1%/],
  ['mayo-spn', { 'ms-diam': '100' }, /probability over 99\.9%/],
  ['triss', { 'tr-mech': 'penetrating', 'tr-iss': '75' }, /survival under 0\.1%/],
  ['galad-hcc', { 'galad-age': '97.5' }, /over 99\.9% probability/],
]) {
  test(`${id} does not round a modeled probability to certainty`, () => {
    const text = said(answer(id, change));
    assert.match(text, want);
    assert.doesNotMatch(text, /(?<![\d.])(0|100)% (probability|2-year)|probability (of survival )?(0|100)%/);
  });
}

test('fullPIERS and miniPIERS refuse an impossible gestational age instead of answering from it', () => {
  for (const [id, dom] of [['fullpiers', 'fp-ga'], ['minipiers', 'mp-ga']]) {
    for (const v of ['1000000', '0.001', '46']) {
      const r = answer(id, { [dom]: v });
      assert.equal(r.valid, false, `${id} at ${v} weeks`);
      assert.match(r.message, /between 1 and 45/);
    }
    assert.notEqual(answer(id, { [dom]: '32' }).valid, false);
  }
});
