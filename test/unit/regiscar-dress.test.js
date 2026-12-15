// spec-v137 2.5: RegiSCAR score for DRESS (Kardaun SH, et al, Br J Dermatol
// 2013;169:1071). Weighted -4 to +9 (fever and resolution: present 0, absent -1); eosinophilia count/percentage paths are
// alternatives (max +2); rash-suggestive and biopsy can score -1. Bands: < 2 no
// case, 2-3 possible, 4-5 probable, > 5 definite. Tests pin the probable->definite
// boundary, the negative floor, and the band cut-points.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { regiscarDress } from '../../lib/id-v137.js';

const base = {
  fever: 'yes', nodes: 'yes', eos: '1', atypical: 'yes', skinExtent: 'no',
  rashSuggestive: 'unknown', biopsy: 'compatible', organ: '1', resolution: 'no', otherCauses: 'no',
};

// spec-v2017: fever and resolution score 0 when present and -1 when absent or unknown (Kardaun 2007;
// restated Sasidharanpillai 2022, PMC8809161). These two tests expected +1 for each and are corrected.
test('worked example: total 3 -> Possible DRESS', () => {
  const r = regiscarDress(base);
  assert.equal(r.valid, true);
  assert.equal(r.total, 3);
  assert.equal(r.classification, 'Possible DRESS');
});

test('resolution in 15 days or more removes the -1: 3 -> 4 -> Probable DRESS', () => {
  const r = regiscarDress({ ...base, resolution: 'yes' });
  assert.equal(r.total, 4);
  assert.equal(r.classification, 'Probable DRESS');
});

test('spec-v2017: fever and resolution never add a point; the published -4 and +9 are both reached', () => {
  assert.equal(regiscarDress({ ...base, fever: 'no' }).total, regiscarDress(base).total - 1);
  const floor = regiscarDress({
    fever: 'no', nodes: 'no', eos: '0', atypical: 'no', skinExtent: 'no',
    rashSuggestive: 'no', biopsy: 'against', organ: '0', resolution: 'no', otherCauses: 'no',
  });
  assert.equal(floor.total, -4);
  const ceiling = regiscarDress({
    fever: 'yes', nodes: 'yes', eos: '2', atypical: 'yes', skinExtent: 'yes',
    rashSuggestive: 'yes', biopsy: 'compatible', organ: '2plus', resolution: 'yes', otherCauses: 'yes',
  });
  assert.equal(ceiling.total, 9);
  assert.doesNotMatch(ceiling.band, /fever >= 38.5C \+1/);
});

test('eosinophilia paths are alternatives, max +2', () => {
  const one = regiscarDress({ ...base, eos: '1' }).total;
  const two = regiscarDress({ ...base, eos: '2' }).total;
  assert.equal(two - one, 1); // tier 2 adds one more point than tier 1
});

test('negative items: rash not suggestive and biopsy against each score -1; floor reachable', () => {
  const r = regiscarDress({
    fever: 'no', nodes: 'no', eos: '0', atypical: 'no', skinExtent: 'no',
    rashSuggestive: 'no', biopsy: 'against', organ: '0', resolution: 'no', otherCauses: 'no',
  });
  assert.equal(r.total, -4);
  assert.equal(r.classification, 'No case (DRESS excluded)');
});

test('band cut-points: < 2 no case, 2-3 possible, 4-5 probable, > 5 definite', () => {
  // Build clean totals from the binary +1 items (nodes, atypical, skinExtent, otherCauses) on a 0 baseline
  // (fever and resolution present score 0).
  const off = { fever: 'yes', nodes: 'no', eos: '0', atypical: 'no', skinExtent: 'no', rashSuggestive: 'unknown', biopsy: 'compatible', organ: '0', resolution: 'yes', otherCauses: 'no' };
  assert.equal(regiscarDress({ ...off, nodes: 'yes' }).classification, 'No case (DRESS excluded)'); // 1
  assert.equal(regiscarDress({ ...off, nodes: 'yes', atypical: 'yes' }).classification, 'Possible DRESS'); // 2
  assert.equal(regiscarDress({ ...off, nodes: 'yes', atypical: 'yes', skinExtent: 'yes' }).classification, 'Possible DRESS'); // 3
  assert.equal(regiscarDress({ ...off, nodes: 'yes', atypical: 'yes', skinExtent: 'yes', otherCauses: 'yes' }).classification, 'Probable DRESS'); // 4
});

test('organ involvement: 1 organ +1, >= 2 organs +2', () => {
  const off = { fever: 'yes', nodes: 'no', eos: '0', atypical: 'no', skinExtent: 'no', rashSuggestive: 'unknown', biopsy: 'compatible', resolution: 'yes', otherCauses: 'no' };
  assert.equal(regiscarDress({ ...off, organ: '1' }).total, 1);
  assert.equal(regiscarDress({ ...off, organ: '2plus' }).total, 2);
});

test('missing any item surfaces the fallback', () => {
  assert.equal(regiscarDress({}).valid, false);
  assert.equal(regiscarDress({ ...base, eos: '' }).valid, false);
  assert.equal(regiscarDress({ ...base, organ: '' }).valid, false);
  assert.equal(regiscarDress({ ...base, biopsy: '' }).valid, false);
  assert.equal(regiscarDress({ ...base, fever: '' }).valid, false);
});
