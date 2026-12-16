// spec-v2041: two PubMed links pointed at the wrong paper. Europe PMC (EXT_ID lookup, 2026-12-15):
//   908721 is Stark HH 1977 (tendon adhesion barriers); Lichtman 1977 JBJS Am 59:899-908 is 908720.
//   7090126 is Sagalovich BM 1982 (central hearing disorders); Tscherne & Oestern 1982 Unfallheilkunde
//   85:111-115 is 7090085.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { META } from '../../lib/meta.js';

test('spec-v2041: lichtman-kienbock and tscherne-closed link to the papers they cite', () => {
  assert.equal(META['lichtman-kienbock'].citationUrl, 'https://pubmed.ncbi.nlm.nih.gov/908720/');
  assert.equal(META['tscherne-closed'].citationUrl, 'https://pubmed.ncbi.nlm.nih.gov/7090085/');
});
