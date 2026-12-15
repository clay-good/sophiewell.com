// The check-tile-copy gate must bite on a reintroduced line, and must not fire
// on the prose that legitimately looks like one.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findTileIdCopy } from '../../scripts/check-tile-copy.mjs';

// Only hyphenated ids are in range: the gate deliberately ignores
// single-segment ids like `psi`, which collide with ordinary words.
const CATALOG = new Set(['curb-65', 'psi', 'smart-cop', 'urine-output', 'a-drop']);
const isId = (s) => CATALOG.has(s);

test('catches the line this gate exists for', () => {
  const src = "    note(root, 'A-DROP severity. Near-neighbors: curb-65, psi, smart-cop.');";
  const found = findTileIdCopy(src, isId);
  assert.deepEqual(found.map((f) => f.id), ['curb-65', 'smart-cop']);
  assert.equal(found[0].line, 1);
});

test('catches an id embedded in an ordinary sentence', () => {
  const found = findTileIdCopy("  note(root, 'Companion tile: smart-cop.');", isId);
  assert.deepEqual(found.map((f) => f.id), ['smart-cop']);
});

test('does not fire on a hyphenated word that is not a tile id', () => {
  const src = "  note(root, 'An age-adjusted, point-of-care follow-up estimate.');";
  assert.deepEqual(findTileIdCopy(src, isId), []);
});

test('does not fire on an id that is also the name of the measurement', () => {
  const src = "  note(root, 'The stage is the worse of the creatinine and urine-output criteria.');";
  assert.deepEqual(findTileIdCopy(src, isId), []);
});

test('ignores lines that render nothing to the reader', () => {
  assert.deepEqual(findTileIdCopy("  const target = 'curb-65';", isId), []);
  assert.deepEqual(findTileIdCopy("  // Near-neighbors: curb-65, psi.", isId), []);
});

test('reports each id once per line', () => {
  const src = "  note(root, 'smart-cop and smart-cop again, plus curb-65.');";
  assert.deepEqual(findTileIdCopy(src, isId).map((f) => f.id), ['smart-cop', 'curb-65']);
});

test('a single-segment id is out of range, by design', () => {
  assert.deepEqual(findTileIdCopy("  note(root, 'Companion tile: psi.');", isId), []);
});

// --- the in-house words the same gate keeps off the screen.

test('catches "tile" and "catalog" in copy the reader sees', async () => {
  const { findHouseWords } = await import('../../scripts/check-tile-copy.mjs');
  const src = "  note(root, 'Enter mg/dL; the tile converts internally. Light\\u2019s criteria in this catalog need a serum sample.');";
  assert.deepEqual(findHouseWords(src).map((f) => f.word), ['tile', 'catalog']);
});

test('leaves Tile the surname alone', async () => {
  const { findHouseWords } = await import('../../scripts/check-tile-copy.mjs');
  const src = "  note(root, 'The AO/Tile classification of a pelvic ring injury.');";
  assert.deepEqual(findHouseWords(src), []);
});

test('accepts the wording these should be rewritten to', async () => {
  const { findHouseWords } = await import('../../scripts/check-tile-copy.mjs');
  const src = "  note(root, 'Enter mg/dL; this tool converts internally. Light\\u2019s criteria on this site need a serum sample.');";
  assert.deepEqual(findHouseWords(src), []);
});

// --- spec-v2024: every string literal, not only renderer lines in views/.

test('findHouseVocab catches the strings the line-based check missed', async () => {
  const { findHouseVocab } = await import('../../scripts/check-tile-copy.mjs');
  const planted = [
    "    root.appendChild(el('p', { class: 'muted', text: 'Decision support. The tile takes your read of the imaging.' }));",
    "  note: 'SLIC, also in this catalog, sorts the fracture differently.',",
    '  summary: `The two tiles WILL disagree for ${who}.`,',
    "    statusNode.textContent = 'Packet exceeds 200 MB ceiling (spec-v52 §4.3). Drop a smaller set.';",
    "  citation: 'ships an empty table; populated by a later wave.',",
    "  notes.push('(42 CFR 423.505(b)(20), as the spec read it; not re-read at build).');",
    "  citation: 'Informational; this repository does not bundle a lookup service.',",
  ].join('\n');
  const found = findHouseVocab(planted);
  assert.deepEqual(found.map((f) => [f.line, f.word]), [
    [1, 'tile'], [2, 'catalog'], [3, 'tiles'], [4, 'spec-v52'], [5, 'later wave'],
    [6, 'the spec'], [6, 'at build'], [7, 'this repository'],
  ]);
});

test('findHouseVocab leaves identifiers, comments, paths and the surname alone', async () => {
  const { findHouseVocab } = await import('../../scripts/check-tile-copy.mjs');
  const known = [
    '// this tile reads the catalog (a comment, not copy)',
    '/* spec-v52 §4.3: the tile ceiling */',
    "const cls = 'tool-tile card';",
    "import { x } from './catalog.js';",
    "const url = '/tiles/ index';",
    "const rx = /this tile/;",
    "note(root, 'The AO/Tile classification; the 95th percentile; a catalogue entry.');",
    "note(root, 'LR+ = sens/(1-spec); sens ~80%, spec ~78%.');",
    "const key = 'tile';",
    '{ "_comment": "spec-v52 §8.3 dataset-staleness ledger." }',
    "note(root, 'Enter mg/dL; this tool converts internally, as on this site.');",
  ].join('\n');
  assert.deepEqual(findHouseVocab(known), []);
});
