// spec-v1930: the README's two source-link counts, machine-checked.
//
// The front page tells the reader "2,291 of the 2,393 link straight through to
// the source paper" and that "Twelve more say Search PubMed for this source".
// Both are true today -- the repo's own isSearchUrl() and the grandfathered set
// agree exactly -- and neither was checked by anything.
//
// check-catalog-truth guards the catalog count across eight surfaces, including
// two in this file, precisely because an unguarded visible count drifts. These
// two were left out, and they move on a different trigger: not a tile being
// added, but a tile gaining or losing a source link. spec-v1927 repointed six
// links in one commit; had any of them crossed between a document and a search
// page, this sentence would have quietly stopped being true.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { META } from '../../lib/meta.js';
import { isSearchUrl } from '../../scripts/check-citations.mjs';

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
  'nineteen', 'twenty'];

function counts() {
  const linked = Object.values(META).filter((m) => m.citationUrl || (m.citationUrls || []).length);
  const urlsOf = (m) => (m.citationUrl ? [m.citationUrl] : (m.citationUrls || []).map((e) => e.url));
  const searching = linked.filter((m) => urlsOf(m).some((u) => isSearchUrl(u)));
  return { straight: linked.length - searching.length, searching: searching.length };
}

test('spec-v1930: the README states the number that links straight to the source', () => {
  const { straight } = counts();
  const readme = readFileSync('README.md', 'utf8');
  const grouped = straight.toLocaleString('en-US');
  assert.ok(readme.includes(grouped),
    `README.md does not state ${grouped} anywhere. ${straight} tiles link straight through to a `
    + 'source document; the "Proof" row says how many, and it has drifted. A tile gaining or losing '
    + 'a source link moves this number, which is why it is checked here.');
});

test('spec-v1930: and the number that can only offer a search', () => {
  const { searching } = counts();
  const readme = readFileSync('README.md', 'utf8');
  // Read the word out of the sentence itself. Searching the whole file for the
  // bare digits was this test's first shape, and it was a FALSE GATE: "12"
  // matches width="120" in the logo tag on line 2, so it passed no matter what
  // the sentence said. A gate has to be run against the defect it describes.
  const m = /(\S+) more say "Search PubMed/.exec(readme);
  assert.ok(m, 'the "Proof" row no longer says how many tiles can only offer a search; '
    + `${searching} of them can`);
  const stated = m[1].toLowerCase().replace(/[^a-z0-9]/g, '');
  const word = WORDS[searching];
  assert.ok(stated === String(searching) || (word && stated === word),
    `the README says "${m[1]}" tiles can only offer a search, but ${searching} can. That many cite a `
    + 'source no index carries. Write the new count in words, as that sentence does.');
});

test('spec-v1930: the two counts still partition the tiles that carry a link', () => {
  // If these stop adding up, one of them is measuring something else.
  const { straight, searching } = counts();
  const linked = Object.values(META).filter((m) => m.citationUrl || (m.citationUrls || []).length);
  assert.equal(straight + searching, linked.length);
});
