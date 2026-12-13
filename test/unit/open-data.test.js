// spec-v1605 open exports: the /open-data/ page, the preventive code export and the dataset changelog.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { openDatasets, preventiveCodesExport, pageHtml } from '../../scripts/build-open-data.mjs';
import { changelogEntry } from '../../scripts/data/run.mjs';
import { DATED_PREVENTIVE_CODES } from '../../lib/preventive-codes.js';

test('a fetched dataset is offered as its bundled files, which exist and match the manifest', () => {
  const [uspstf] = openDatasets();
  for (const f of uspstf.files) assert.ok(existsSync(join('.', f)), f);
  const m = JSON.parse(readFileSync('data/uspstf/manifest.json', 'utf8'));
  assert.equal(uspstf.sha256, m.recordsSha256);
  const rows = uspstf.files.filter((f) => f.includes('/shards/')).flatMap((f) => JSON.parse(readFileSync(join('.', f), 'utf8')));
  assert.equal(rows.length, m.recordCount);
  for (const r of rows) assert.match(r.url, /^https:\/\/www\.uspreventiveservicestaskforce\.org\//);
});

test('the preventive code export is the bundled constant, one row per code, each with its source and read date', () => {
  const x = preventiveCodesExport();
  const row = Object.values(DATED_PREVENTIVE_CODES).at(-1);
  assert.deepEqual(x.rows.map((r) => r.code), row.values.services.flatMap((s) => s.codes));
  for (const r of x.rows) { assert.equal(r.sourceUrl, row.source.url); assert.match(r.readOn, /^\d{4}-\d{2}-\d{2}$/); }
  assert.ok(!JSON.stringify(x).match(/descriptor":/));
});

test('the page lists every dataset with its terms and download links, escaped', () => {
  const html = pageHtml(openDatasets());
  for (const d of openDatasets()) { assert.ok(html.includes(`id="${d.id}"`)); for (const f of d.files) assert.ok(html.includes(`href="${f}"`)); }
  assert.match(html, /None of it is about a person\./);
  assert.match(html, /<title>Open data - Sophie Well<\/title>/);
});

test('the changelog names what a refresh added, removed and changed, and nothing when nothing moved', () => {
  const key = (r) => r.key;
  const before = [{ key: 'a', g: 'A' }, { key: 'b', g: 'B' }, { key: 'c', g: 'B' }];
  const after = [{ key: 'a', g: 'A' }, { key: 'c', g: 'A' }, { key: 'd', g: 'B' }];
  assert.deepEqual(changelogEntry(before, after, key, { date: '2026-11-03', edition: 'e2' }), { date: '2026-11-03', edition: 'e2', records: 3, added: ['d'], removed: ['b'], changed: ['c'] });
  assert.equal(changelogEntry(before, before, key, { date: '2026-11-03', edition: 'e2' }), null);
  assert.deepEqual(changelogEntry([], after, key, { date: '2026-10-04', edition: 'e1' }), { date: '2026-10-04', edition: 'e1', records: 3, first: true });
});

// A refresh that moves no record restamps the manifest's edition (it carries the reading date) and
// writes no changelog entry, so the newest entry is not always the manifest's edition: the weekly job
// failed on exactly that on October 11, 2026. What does hold is that the newest entry is no later
// than the manifest and counts the records the manifest counts.
test('the uspstf changelog starts at the first edition and its newest entry matches the bundled records', () => {
  const log = JSON.parse(readFileSync('data/uspstf/changelog.json', 'utf8'));
  const m = JSON.parse(readFileSync('data/uspstf/manifest.json', 'utf8'));
  assert.equal(log.at(-1).first, true);
  assert.ok(log[0].date <= m.fetchedAt, `newest changelog entry ${log[0].date} is after the manifest's ${m.fetchedAt}`);
  assert.equal(log[0].records, m.recordCount);
});

// spec-v1970: the page tells search engines what each dataset is. It carried no JSON-LD; now a DataCatalog of
// Datasets with the fields Google Dataset Search reads, one download per bundled file.
test('the page carries a Dataset for each dataset, with a download for each of its files', () => {
  const ds = openDatasets();
  const blocks = [...pageHtml(ds).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const catalog = blocks.find((b) => b['@type'] === 'DataCatalog');
  assert.ok(catalog, 'a DataCatalog block');
  assert.ok(blocks.some((b) => b['@type'] === 'BreadcrumbList'), 'a BreadcrumbList block');
  assert.equal(catalog.dataset.length, ds.length);
  for (const [i, d] of ds.entries()) {
    const ld = catalog.dataset[i];
    assert.equal(ld['@type'], 'Dataset');
    assert.equal(ld.name, d.name);
    assert.ok(ld.description.length >= 50, `${d.id}: Google wants a description of 50 characters or more`);
    assert.ok(ld.license && ld.license.name, `${d.id}: license`);
    assert.match(ld.dateModified, /^\d{4}-\d{2}-\d{2}$/);
    assert.deepEqual(ld.distribution.map((x) => x.contentUrl), d.files.map((f) => `https://sophiewell.com${f}`));
  }
});
