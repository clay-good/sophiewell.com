// spec-v2012: neurology / psychiatry audit fixes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installDom, makeDiv } from '../fixtures/dom-stub.js';

installDom();

const { renderScreener, itemFlagFor } = await import('../../lib/screener.js');
const { PHQ9_CONFIG, EPDS_CONFIG, GAD7_CONFIG } = await import('../../lib/scoring-v4.js');
const { vasograde } = await import('../../lib/stroke-risk-v217.js');
const { computeCalculator, describeCalculator } = await import('../../mcp/tools.js');

const phq = (item9) => Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`phq9-${i}`, i === 8 ? String(item9) : '0']));
const epds = (item10) => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`epds-${i}`, i === 9 ? String(item10) : '0']));

// PHQ and GAD-7 Instructions manual (Pfizer), p. 2: a positive answer to the 9th question needs a clinical interview.
test('PHQ-9: item 9 above zero is flagged whatever the total (agent surface)', () => {
  const r = computeCalculator({ id: 'phq9', inputs: phq(3) });
  assert.equal(r.result.score, 3);
  assert.equal(r.result.severity, 'Minimal depression');
  assert.match(r.result.itemFlag, /Item 9/);
  assert.match(r.result.itemFlag, /suicide risk/);
  assert.equal(computeCalculator({ id: 'phq9', inputs: phq(0) }).result.itemFlag, undefined);
});

// EPDS form (Cox, Holden and Sagovsky 1987; Murray and Cox 1990): 1, 2 or 3 on item 10 needs further evaluation.
test('EPDS: item 10 at 1, 2 or 3 is flagged whatever the total (agent surface)', () => {
  for (const v of [1, 2, 3]) {
    const r = computeCalculator({ id: 'epds', inputs: epds(v) });
    assert.match(r.result.severity, /Low likelihood/);
    assert.match(r.result.itemFlag, /Item 10/);
  }
  assert.equal(computeCalculator({ id: 'epds', inputs: epds(0) }).result.itemFlag, undefined);
});

test('itemFlagFor: only the flagged item, only above zero, and no flag on GAD-7', () => {
  const a = [3, 3, 3, 3, 3, 3, 3, 3, 0];
  assert.equal(itemFlagFor(PHQ9_CONFIG, a), null);
  assert.equal(itemFlagFor(PHQ9_CONFIG, [null, null, null, null, null, null, null, null, 1]), PHQ9_CONFIG.itemFlag.text);
  assert.equal(itemFlagFor(EPDS_CONFIG, [0, 0, 0, 0, 0, 0, 0, 0, 0, null]), null);
  assert.equal(itemFlagFor(GAD7_CONFIG, [3, 3, 3, 3, 3, 3, 3]), null);
});

test('PHQ-9 page: the item 9 flag shows beside a minimal total, and before the form is complete', () => {
  globalThis.window.location.hash = '';
  const root = makeDiv();
  const api = renderScreener(root, { ...PHQ9_CONFIG, exampleAnswers: undefined });
  api.setAnswers([null, null, null, null, null, null, null, null, 2]);
  assert.ok(root.textContent.includes(PHQ9_CONFIG.itemFlag.text));
  api.setAnswers([0, 0, 0, 0, 0, 0, 0, 0, 2]);
  assert.ok(root.textContent.includes('Minimal depression'));
  assert.ok(root.textContent.includes(PHQ9_CONFIG.itemFlag.text));
  api.setAnswers([0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.ok(!root.textContent.includes(PHQ9_CONFIG.itemFlag.text));
});

// de Oliveira Manoel AL, et al. Stroke 2015;46(7):1826-1831, abstract (Methods): Green = mFisher 1-2 and WFNS 1-2;
// Yellow = mFisher 3-4 and WFNS 1-3; Red = WFNS 4-5. Modified Fisher 1-2 with WFNS 3 is none of them.
test('VASOGRADE: modified Fisher 1-2 with WFNS 3 is not graded', () => {
  for (const mf of [1, 2]) {
    const r = vasograde({ modifiedFisher: mf, wfns: 3 });
    assert.equal(r.valid, false);
    assert.match(r.message, /not one of the three VASOGRADE categories/);
  }
  assert.equal(vasograde({ modifiedFisher: 3, wfns: 3 }).grade, 'Yellow');
  assert.equal(vasograde({ modifiedFisher: 2, wfns: 2 }).grade, 'Green');
  assert.equal(vasograde({ modifiedFisher: 2, wfns: 4 }).grade, 'Red');
});

test('NIHSS agent summary matches the tool: 5-15 moderate, and an unscored item is not a zero', () => {
  const s = describeCalculator({ id: 'nihss' }).summary;
  assert.doesNotMatch(s, /5-20 moderate/);
  assert.doesNotMatch(s, /treated as 0/);
  assert.match(s, /16-20 moderate-to-severe/);
  const r = computeCalculator({ id: 'nihss', inputs: {} });
  assert.equal(r.valid, false);
});

// 4AT user guide (the4at.com/userguide), item 3: 0 = "Achieves 7 months or more correctly"; a patient who
// "is not able to correctly recite to June" scores 1, as does one who refuses to start. "Reaches July" is six.
test('4AT attention labels: seven months from December reach June, and a refusal scores 1', async () => {
  const d = describeCalculator({ id: '4at' }).inputSchema.properties['fa-att'].description;
  assert.doesNotMatch(d, /July/);
  assert.match(d, /June/);
  assert.match(d, /refuses/);
  const fs = await import('node:fs');
  const view = fs.readFileSync(new URL('../../views/group-g.js', import.meta.url), 'utf8');
  assert.doesNotMatch(view, /reaches July/);
});
