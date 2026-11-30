// spec-v1517 route A: the CMS negotiated-prices builder. The file is a dated history -- rows are added,
// inflation-updated or deselected, never replaced -- so every row is kept, and the per-drug table the
// price check reads is derived from it.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeZip } from '../lib/zip-fixture.js';
import builder, { drugId, drugTable, discover } from '../../scripts/data/builders/mfp-negotiated-prices.mjs';
import { MFP_FILE } from '../../data/mfp-negotiated-prices/drugs.js';
import { DATED_MFP, DRUGS } from '../../lib/mfp-prices-v1506.js';

const HEAD = 'IPAY,Selected Drug Name,Active Ingredient Name or Active Moiety Name,NDC-9,NDC-11,XREF NDC-11,HCPCS Code,MFP Effective Date,MFP End Date,Single MFP per 30 DES,NDC-9 MFP per Unit Price,HCPCS Code Dosage Price,As of Date,Type of Update,Remarks';
// Rows shaped like the file of 2026-09-21: an inflation update, an NDC split into two same-price periods,
// an NDC dropped before its price took effect, and a drug selected before its price is published.
const ROWS = [
  '2026,ELIQUIS; ELIQUIS SPRINKLE,APIXABAN,00003-0893,00003-0893-21,,,01/01/2026,12/31/2026,231,4.145072,,08/15/2024,End Date,"Added for IPAY 2026, end dated"',
  '2026,ELIQUIS; ELIQUIS SPRINKLE,APIXABAN,00003-0893,00003-0893-21,,,01/01/2027,,237.25,4.257193,,11/25/2025,Inflation,Inflation adjustment',
  '2026,ENTRESTO; ENTRESTO SPRINKLE,SACUBITRIL; VALSARTAN,00078-0659,00078-0659-20,,,01/01/2026,05/31/2026,295,4.9,,08/15/2024,Recalc,',
  '2026,ENTRESTO; ENTRESTO SPRINKLE,SACUBITRIL; VALSARTAN,00078-0659,00078-0659-20,,,06/01/2026,12/31/2026,295,4.9,,05/01/2026,Deselect,',
  '2026,ENTRESTO; ENTRESTO SPRINKLE,SACUBITRIL; VALSARTAN,00078-0777,00078-0777-20,,,01/01/2026,12/31/2025,295,4.9,,08/15/2024,Deselect,dropped before it took effect',
  '2028,BIKTARVY,BICTEGRAVIR; EMTRICITABINE; TENOFOVIR ALAFENAMIDE,61958-2501,61958-2501-01,,,01/01/2028,,,,,01/30/2026,New IPAY,',
];
const csv = (rows = ROWS, head = HEAD) => Buffer.from([head, ...rows].join('\r\n') + '\r\n');
const zip = (data, name = 'CMS_Negotiation_Program_Selected_Drug_List_and_Maximum_Fair_Price_Data_File_20260921.csv') => makeZip([{ name, data }]);
const run = async (z = zip(csv())) => { const found = {}; const out = await builder.parse(z, found, { bounds: false }); return { found, ...out }; };

test('every row is kept, the edition is the CSV name\'s date, and a quoted remark with a comma stays one cell', async () => {
  const { found, records } = await run();
  assert.equal(found.edition, '2026-09-21');
  assert.equal(records.length, ROWS.length);
  const first = records[0];
  assert.deepEqual([first.ndc11, first.effective, first.end, first.per30, first.perUnit, first.type], ['00003-0893-21', '2026-01-01', '2026-12-31', 231, 4.145072, 'End Date']);
  assert.equal(records.find((r) => r.ndc11 === '00078-0777-20').end, '2025-12-31', 'the row dropped before its price took effect is still in the shard');
});

test('the per-drug table merges same-price periods, skips a row that ends before it starts, and keeps an unpublished price as null', async () => {
  const { records } = await run();
  assert.deepEqual(drugTable(records), [
    ['eliquis', 'ELIQUIS; ELIQUIS SPRINKLE', 2026, [['2026-01-01', '2026-12-31', 231], ['2027-01-01', null, 237.25]]],
    ['entresto', 'ENTRESTO; ENTRESTO SPRINKLE', 2026, [['2026-01-01', '2026-12-31', 295]]],
    ['biktarvy', 'BIKTARVY', 2028, [['2028-01-01', null, null]]],
  ]);
  assert.equal(drugId('OZEMPIC; RYBELSUS; WEGOVY'), 'ozempic');
  assert.equal(drugId('BREO ELLIPTA'), 'breo-ellipta');
});

test('the module is good through December 31 of the newest priced year', async () => {
  const { ancillary } = await run();
  assert.match(ancillary['drugs.js'], /"validThrough":"2027-12-31"/);
  const later = await run(zip(csv([...ROWS, '2026,ELIQUIS; ELIQUIS SPRINKLE,APIXABAN,00003-0893,00003-0893-21,,,01/01/2028,,243.1,4.36,,11/30/2026,Inflation,'])));
  assert.match(later.ancillary['drugs.js'], /"validThrough":"2028-12-31"/);
});

test('a changed header, an undated CSV name, or a malformed NDC stops the run', async () => {
  await assert.rejects(run(zip(csv(ROWS, HEAD.replace('Single MFP per 30 DES', 'MFP')))), /header lost Single MFP per 30 DES/);
  await assert.rejects(run(zip(csv(), 'prices.csv')), /carries no yyyymmdd date/);
  await assert.rejects(run(zip(csv([ROWS[0].replace('00003-0893-21', '0003-893-21')]))), /is not 5-4-2/);
});

test('the shipped table is the one the price check reads', () => {
  const [id] = Object.keys(DATED_MFP);
  assert.equal(id, `mfp-file-${MFP_FILE.edition.replaceAll('-', '')}`);
  assert.deepEqual(DATED_MFP[id].values.drugs.map(([d, , y, p]) => [d, y, p]), MFP_FILE.drugs.map(([d, , y, p]) => [d, y, p]));
  assert.equal(DRUGS.find((d) => d.value === 'novolog').text, 'NovoLog / Fiasp (all pens and vials)');
  assert.equal(DRUGS.find((d) => d.value === 'austedo').text, 'Austedo / Austedo XR');
});

test('discover finds the ZIP under the old name and the name CMS used from November 2, 2026', async () => {
  const page = (href) => ({ getText: async () => `<a href="/files/zip/mfp-explanation-ofev.zip">x</a><a href="${href}">Selected Drug List</a>` });
  const renamed = await discover(page('/files/zip/cms-negotiation-program-selected-drug-list-maximum-fair-price-data-file-20261102.zip'));
  assert.equal(renamed.url, 'https://www.cms.gov/files/zip/cms-negotiation-program-selected-drug-list-maximum-fair-price-data-file-20261102.zip');
  const old = await discover(page('/files/zip/selected-drug-list-negotiated-prices-20260921.zip'));
  assert.match(old.url, /selected-drug-list-negotiated-prices-20260921\.zip$/);
  assert.equal(await discover(page('/files/zip/unrelated.zip')), null);
});

// spec-v1838: the file of 2026-11-25 was renamed again, writes 1/1/2028 for 01/01/2028, and lists drugs
// whose price was never set, with no effective date.
const NEVER_PRICED = '2028,XOLAIR,OMALIZUMAB,50242-0040,50242-0040-62,,J2357,,,,,,11/23/2026,Deselection Determination,MFP not established';

test('discover finds the name CMS used from November 25, 2026, which carries no date', async () => {
  const r = await discover({ getText: async () => '<a href="/files/zip/mfp-explanation-ofev.zip">x</a><a href="/files/zip/selected-drug-list-mfp-data-file.zip">y</a>' });
  assert.equal(r.url, 'https://www.cms.gov/files/zip/selected-drug-list-mfp-data-file.zip');
});

test('dates without leading zeros are read, and a date that is not m/d/yyyy still stops the run', async () => {
  const row = '2026,ELIQUIS; ELIQUIS SPRINKLE,APIXABAN,00003-0893,00003-0893-21,,,1/1/2026,12/31/2026,$231.00,$4.145072,,8/5/2024,End Date,';
  const { records } = await run(zip(csv([row])));
  assert.deepEqual([records[0].effective, records[0].end, records[0].asOf, records[0].per30], ['2026-01-01', '2026-12-31', '2024-08-05', 231]);
  await assert.rejects(run(zip(csv([row.replace('1/1/2026', '2026-01-01')]))), /is not m\/d\/yyyy/);
});

test('a drug deselected before its price was set keeps its rows and has no period', async () => {
  const { records } = await run(zip(csv([...ROWS, NEVER_PRICED])));
  const x = records.find((r) => r.drug === 'XOLAIR');
  assert.deepEqual([x.effective, x.end, x.per30, x.type], [null, null, null, 'Deselection Determination']);
  assert.equal(builder.shape(x), null);
  assert.deepEqual(drugTable(records).find(([id]) => id === 'xolair'), ['xolair', 'XOLAIR', 2028, []]);
});

test('a missing effective date stops the run on any other row, or beside a price', async () => {
  await assert.rejects(run(zip(csv([NEVER_PRICED.replace('Deselection Determination', 'New IPAY')]))), /has no effective date/);
  await assert.rejects(run(zip(csv([NEVER_PRICED.replace('J2357,,,,', 'J2357,,,100,')]))), /has no effective date/);
});
