// spec-v2035: the CDC tetanus wound tree. CDC vaccinates at "10 or more years" (clean and minor) and
// "5 or more years" (any other wound) since the last dose, and gives TIG for a dirty wound in a person
// with HIV or a severe immunodeficiency whatever the vaccination history.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tetanusTree } from '../../lib/tetanus-prophylaxis.js';
import { traverseTree } from '../../lib/tree.js';

const d = JSON.parse(readFileSync(new URL('../../data/tetanus/tetanus.json', import.meta.url), 'utf8'));
const tree = tetanusTree(d);
const at = (path) => traverseTree(tree, path);

test('exactly 10 years since the last dose of a clean wound sits on the vaccinate branch', () => {
  const opts = tree.options[0].next.options;
  assert.match(opts[1].label, /10 or more years/);
  assert.match(opts[1].result, /^Td\/Tdap: Yes/);
  assert.match(opts[2].label, /less than 10 years/);
  assert.match(opts[2].result, /^Td\/Tdap: No/);
});

test('exactly 5 years since the last dose of a dirty wound sits on the vaccinate branch', () => {
  const opts = tree.options[1].next.options;
  assert.match(opts[1].label, /5 or more years/);
  assert.match(opts[1].result, /^Td\/Tdap: Yes/);
  assert.match(opts[2].label, /less than 5 years/);
  assert.match(opts[2].result, /^Td\/Tdap: No/);
});

test('a fully vaccinated person with a dirty wound is not told TIG "No" without the HIV and immunodeficiency exception', () => {
  for (const i of [1, 2]) {
    const r = at([1, i]);
    assert.equal(r.atResult, true);
    assert.match(r.node.result, /TIG: No, unless the person has HIV or a severe immunodeficiency: then Yes$/);
  }
  assert.match(at([1, 0]).node.result, /TIG: Yes$/);
});

test('a clean and minor wound never gets TIG', () => {
  for (const i of [0, 1, 2]) assert.match(at([0, i]).node.result, /TIG: No$/);
});
