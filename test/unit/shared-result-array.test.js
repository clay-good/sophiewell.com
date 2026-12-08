// spec-v1849: a tool that returns its module-level reference data, rather than a copy of it, hands the caller
// the data every later answer is built from. blood-compat is the one where that was already visible: its
// sentence is built from the same array it returns, so pushing one entry onto the answer changed what the
// NEXT answer said.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bloodCompat } from '../../lib/scoring-v4.js';
import { avpuToGcs } from '../../lib/clinical-v5.js';
import { hbvSerology } from '../../lib/hbv-serology-v1400.js';
import { lithiumLevelCheck } from '../../lib/lithium-level-check-v1631.js';

test('a list a tool returns cannot reach the next answer', () => {
  const first = bloodCompat({ recipient: 'O-', product: 'prbc' });
  first.compatibleDonors.push('AB+');
  const second = bloodCompat({ recipient: 'O-', product: 'prbc' });
  assert.deepEqual(second.compatibleDonors, ['O-']);
  assert.match(second.text, /O- per AABB 33rd ed: O-\./);
});

test('the plasma branch keeps its own copy too', () => {
  // The branch the worked example does not reach. One of two in the same function, which is why the finder
  // drives every enum value rather than the example alone.
  const first = bloodCompat({ recipient: 'O-', product: 'ffp' });
  const donors = [...first.compatibleDonors];
  first.compatibleDonors.push('nonsense');
  assert.deepEqual(bloodCompat({ recipient: 'O-', product: 'ffp' }).compatibleDonors, donors);
});

test('a range and a list of readings are copies as well', () => {
  const avpu = avpuToGcs('P');
  assert.deepEqual(avpu.range, [7, 9]);
  avpu.range.push(99);
  assert.deepEqual(avpuToGcs('P').range, [7, 9]);

  const iso = hbvSerology({ hbsag: 'negative', antiHbs: 'negative', antiHbc: 'positive', igmAntiHbc: 'not-done' });
  const howMany = iso.possibilities.length;
  iso.possibilities.push('nonsense');
  assert.equal(hbvSerology({ hbsag: 'negative', antiHbs: 'negative', antiHbc: 'positive', igmAntiHbc: 'not-done' }).possibilities.length, howMany);

  const li = lithiumLevelCheck({ phase: 'acute', level: 0.6, hoursSinceDose: 12 });
  const range = [...li.labelRange];
  li.labelRange.push(9);
  assert.deepEqual(lithiumLevelCheck({ phase: 'acute', level: 0.6, hoursSinceDose: 12 }).labelRange, range);
});
