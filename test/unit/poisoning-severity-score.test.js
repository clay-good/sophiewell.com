// spec-v1996: the Poisoning Severity Score, from the IPCS/EAPCCT chart.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { poisoningSeverity, PSS_SYSTEMS } from '../../lib/peradeniya-op-v575.js';

const all = (v) => Object.fromEntries(PSS_SYSTEMS.map(([k]) => [k, v]));

test('the chart has 12 systems, each with a minor, moderate and severe example', () => {
  assert.equal(PSS_SYSTEMS.length, 12);
  for (const [, , ex] of PSS_SYSTEMS) assert.equal(ex.length, 3);
});

test('the case takes the most severe grade, and names what set it', () => {
  const r = poisoningSeverity({ died: 'no', ...all('0'), nervous: '2', cardiovascular: '1' });
  assert.equal(r.grade, 2);
  assert.equal(r.bandText, 'PSS 2 (Moderate): set by nervous system.');
  const tie = poisoningSeverity({ died: 'no', ...all('1'), gi: '3', blood: '3' });
  assert.equal(tie.bandText, 'PSS 3 (Severe): set by GI tract, blood.');
  assert.equal(poisoningSeverity({ died: 'no', ...all('0') }).bandText,
    'PSS 0 (None): no symptoms or signs related to poisoning in the systems graded.');
});

test('death is graded 4 whatever the organ grades', () => {
  assert.equal(poisoningSeverity({ died: 'yes', ...all('1') }).grade, 4);
  assert.equal(poisoningSeverity({ died: 'yes' }).grade, 4);
});

test('systems not assessed are named, and below 3 the grade is a floor', () => {
  const r = poisoningSeverity({ died: 'no', respiratory: '2' });
  assert.match(r.bandText, /^PSS at least 2 \(Moderate\): set by respiratory system\. Not assessed: GI tract, nervous system/);
  assert.match(r.bandText, /any of which could raise it\.$/);
  assert.equal(r.unassessed.length, 11);
  const top = poisoningSeverity({ died: 'no', respiratory: '3' });
  assert.match(top.bandText, /^PSS 3 \(Severe\)/);
  assert.doesNotMatch(top.bandText, /could raise/);
});

test('refuses without the outcome or a single graded system', () => {
  assert.equal(poisoningSeverity({ ...all('2') }).valid, false);
  assert.match(poisoningSeverity({ died: 'no' }).message, /at least one organ system/);
  assert.match(poisoningSeverity({ died: 'no', ...all('na') }).message, /at least one organ system/);
});

test('one system not assessed reads in the singular', () => {
  const { liver, ...rest } = { died: 'no', ...all('1') };
  assert.equal(liver, '1');
  assert.match(poisoningSeverity(rest).bandText, /Not assessed: liver, which could raise it\.$/);
});
