#!/usr/bin/env node
// Words the reader should never meet. This gate keeps two kinds of in-house
// vocabulary out of the prose a calculator puts on screen: a tile's id, and
// the words "tile" and "catalog".
//
// 549 tiles ended their on-screen explanation with a line written for whoever
// maintains the catalog: "Near-neighbors: curb-65, psi, smart-cop." Raw ids, in
// the middle of a sentence aimed at someone holding a patient chart. 95% of
// them named a tile the page already listed under "Related tools:", by its real
// name and as a link; 34 named nothing at all -- `qsofa`, `crb-65`,
// `egfr-ckd-epi` and 31 more are not ids, so a reader who went looking for one
// found nothing.
//
// `META[id].related` is where a sibling tile belongs: the app renders it as the
// tile's name and links it. So a bare id in prose is always either a duplicate
// of that or a dead pointer, and this check says so.
//
// What counts as a violation: a hyphenated lowercase token that IS a catalog
// id, inside a string a view renders. Hyphenated words that merely look like
// ids ("age-adjusted", "well-being") are not ids and never match. A tile whose
// id is also an ordinary word would be a false positive, so single-word ids are
// exempt -- the pattern this exists to catch is the multi-word slug.
//
// The second rule is plainer: "tile" and "catalog" are what this repository
// calls a calculator and the set of them. A nurse reading "the tile squares
// the result" or "the Hunter criteria in this catalog" has met a word from the
// wrong vocabulary; 50 lines did. On screen they are "this tool" and "on this
// site". `Tile` capitalised is left alone -- it is a surname, and the AO/Tile
// pelvic-ring classification is named after him.
//
// spec-v2024 widened the second rule past `views/` and past the renderer
// lines. The words had moved: 141 reader-facing strings still said them, in a
// view's `el('p', { text })`, a lib's `note:`, an adapter's `summary:` (the
// lede of every /tools/<id>/ page), a PA rule's `citation:`, and an
// `aria-label`. "The tile takes your read" was the shared posture line of
// twelve views; "(spec-v52 §4.3)" was in an upload error. `findHouseVocab`
// reads every string literal in views/, lib/, mcp/adapters/ and app.js
// (comments are not strings, so they stay free to say "tile") and flags the
// house words: tile/tiles/catalog, a spec number, "the spec", "a later wave",
// "this repository". A string with no whitespace is an identifier or a key,
// not prose, and is skipped; so is a ledger's `_comment`.
//
// Exit 0 clean, 1 on any violation. `findTileIdCopy`, `findHouseWords` and
// `findHouseVocab` are exported so test/unit can prove the gate bites on a
// reintroduced line.

import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stringLiterals } from './lib/js-strings.mjs';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');

// The helpers that put a string on screen. A string handed to one of these is
// read by a person; a string anywhere else in a view (a dom id, a data key, a
// route) is not.
const RENDERERS = /\b(?:note|postureNote|introNote)\s*\(/;

// A hyphenated lowercase slug: two or more segments, which is what a tile id
// looks like and what an English word does not. Single-segment ids are left
// alone -- several are ordinary words ("forrest", "bethesda") and matching them
// would fire on prose.
const SLUG = /\b[a-z][a-z0-9]*(?:-[a-z0-9]+)+\b/g;

// Slugs that are real words or standard terms in this domain and happen to be
// hyphenated the same way. Checked before the catalog lookup, so a term stays
// usable in prose even if a tile is later given that id.
const PROSE = new Set([
  'age-adjusted', 'follow-up', 'well-being', 'x-ray', 'left-to-right',
  'right-to-left', 'point-of-care', 'end-of-life', 'time-to-event',
  // A tile id that is also the ordinary name of the thing: RIFLE and AKIN
  // both stage on "the creatinine and urine-output criteria", which is the
  // measurement, not a link to the tile that computes it.
  'urine-output',
]);

// findTileIdCopy(text, isId) -> [{ line, id, snippet }]. Pure; line-numbered.
// `isId` answers "is this string a catalog tile id?" so the detector can be
// unit-tested without loading the catalog.
export function findTileIdCopy(text, isId) {
  const out = [];
  const lines = String(text || '').split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!RENDERERS.test(line)) continue;
    if (/^\s*(?:\/\/|\*|\/\*)/.test(line)) continue;
    const seen = new Set();
    for (const m of line.matchAll(SLUG)) {
      const id = m[0];
      if (seen.has(id) || PROSE.has(id) || !isId(id)) continue;
      seen.add(id);
      out.push({ line: i + 1, id, snippet: line.trim().slice(0, 140) });
    }
  }
  return out;
}

// The in-house words, lowercase only. `Tile` with a capital is the surname in
// the AO/Tile classification and is not this.
const HOUSE = /\b(?:tiles?|catalog)\b/g;

// findHouseWords(text) -> [{ line, word, snippet }]. Pure; line-numbered.
export function findHouseWords(text) {
  const out = [];
  const lines = String(text || '').split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!RENDERERS.test(line)) continue;
    if (/^\s*(?:\/\/|\*|\/\*)/.test(line)) continue;
    const seen = new Set();
    for (const m of line.matchAll(HOUSE)) {
      if (seen.has(m[0])) continue;
      seen.add(m[0]);
      out.push({ line: i + 1, word: m[0], snippet: line.trim().slice(0, 140) });
    }
  }
  return out;
}

// The house vocabulary, as whole words. The guards on either side keep it off
// identifiers and paths: `tool-tile`, `.tile`, `tiles/`, `catalog.js`,
// `percentile`, `catalogue`. `Tile` capitalised is the surname (AO/Tile).
const VOCAB = /(?<![\w/#.-])(?:tiles?|catalog(?:'s|\\'s|’s)?|spec-v\d+|spec v\d+|(?:a|the|this|future|later|next) spec|(?:future|later|next|payer-overlay) waves?|at wave \d|at build|this repository|the repo(?:'s|\\'s)?|maintainer refresh)(?![\w-]|\.\w|\/)/g;

// findHouseVocab(src) -> [{ line, word, snippet }]. Pure; one entry per word
// per string literal.
export function findHouseVocab(src) {
  const text = String(src || '');
  const out = [];
  for (const lit of stringLiterals(text)) {
    if (!/\s/.test(lit.text)) continue;
    if (/["']_comment["']\s*:\s*$/.test(text.slice(Math.max(0, lit.start - 40), lit.start - 1))) continue;
    const seen = new Set();
    for (const m of lit.text.matchAll(VOCAB)) {
      if (seen.has(m[0])) continue;
      seen.add(m[0]);
      const from = Math.max(0, m.index - 50);
      out.push({ line: lit.line, word: m[0], snippet: lit.text.slice(from, m.index + m[0].length + 50) });
    }
  }
  return out;
}

async function walk(dir) {
  const out = [];
  for (const e of await readdir(join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...await walk(rel));
    else if (e.name.endsWith('.js')) out.push(rel);
  }
  return out;
}

async function main() {
  const { META } = await import(join(ROOT, 'lib', 'meta.js'));
  const ids = new Set(Object.keys(META));
  const isId = (s) => ids.has(s);
  const names = (await readdir(join(ROOT, 'views'))).filter((n) => n.endsWith('.js'));
  const violations = [];
  for (const name of names) {
    const rel = `views/${name}`;
    const text = await readFile(join(ROOT, rel), 'utf8');
    for (const v of findTileIdCopy(text, isId)) {
      violations.push(`${rel}:${v.line}  names "${v.id}"  ${v.snippet}`);
    }
  }
  // Every string a reader can meet: views, lib (META, notes, bands, refusals),
  // adapter summaries, and the app shell.
  const copyFiles = [...await walk('views'), ...await walk('lib'), ...await walk('mcp/adapters'), 'app.js'];
  for (const rel of copyFiles) {
    const text = await readFile(join(ROOT, rel), 'utf8');
    for (const v of findHouseVocab(text)) {
      violations.push(`${rel}:${v.line}  says "${v.word}"  ...${v.snippet}...`);
    }
  }
  if (violations.length) {
    console.error(`check-tile-copy: FAIL -- ${violations.length} on-screen string(s) name a tile by its id or use in-house words.`);
    console.error('  For an id: use the tile\'s name in the sentence, and put the id in');
    console.error('  META[<id>].related so the app renders it as a named link under "Related tools:".');
    console.error('  For "tile" / "catalog": on screen those are "this tool" and "on this site".');
    console.error('  For a spec number, "the spec", "a later wave": drop it; the reader has no spec.');
    for (const v of violations.slice(0, 30)) console.error('  ' + v);
    if (violations.length > 30) console.error(`  ... and ${violations.length - 30} more`);
    process.exit(1);
  }
  console.log(`check-tile-copy: clean (${names.length} view files scanned for tile ids; ${copyFiles.length} files' strings scanned for in-house words).`);
}

if (process.argv[1] && process.argv[1].endsWith('check-tile-copy.mjs')) {
  main().catch((err) => { console.error(err); process.exit(1); });
}
