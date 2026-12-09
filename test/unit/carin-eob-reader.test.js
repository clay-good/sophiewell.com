// spec-v1602 tool 1: carin-eob-reader. The CARIN Blue Button 2.2.0 examples (test/fixtures/carin-bb-2.2.0,
// CC0, from the hl7.fhir.us.carin-bb 2.2.0 package) round-trip their totals to the cent; a preventive code
// with coinsurance raises the preventive flag and nothing else; a missing allowed amount is missing, not zero.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readEob, resources, coinsuranceRate } from '../../lib/carin-eob-reader.js';
import { run } from '../../lib/carin-run.js';

const DIR = join(process.cwd(), 'test', 'fixtures', 'carin-bb-2.2.0');
const all = readdirSync(DIR).map((f) => JSON.parse(readFileSync(join(DIR, f))));
const bundle = JSON.stringify({ resourceType: 'Bundle', type: 'searchset', entry: all.map((resource) => ({ resource })) });

const ADJ = 'http://terminology.hl7.org/CodeSystem/adjudication';
const C4 = 'http://hl7.org/fhir/us/carin-bb/CodeSystem/C4BBAdjudication';
const DISC = 'http://hl7.org/fhir/us/carin-bb/CodeSystem/C4BBAdjudicationDiscriminator';
const STATUS = 'http://hl7.org/fhir/us/carin-bb/CodeSystem/C4BBPayerAdjudicationStatus';
const amt = (system, code, value) => ({ category: { coding: [{ system, code }] }, amount: { value, currency: 'USD' } });
const status = (which, code) => ({ category: { coding: [{ system: DISC, code: which }] }, reason: { coding: [{ system: STATUS, code }] } });
const eob = (id, items, extra = {}) => ({ resourceType: 'ExplanationOfBenefit', id, type: { coding: [{ code: 'professional' }] }, billablePeriod: { start: '2026-03-02' }, provider: { display: 'Example Clinic' }, item: items, ...extra });
const line = (code, adjudication, extra = {}) => ({ productOrService: { coding: [{ code }] }, servicedDate: '2026-03-02', adjudication, ...extra });
const ndjson = (...r) => r.map((x) => JSON.stringify(x)).join('\n');

test('every CARIN example claim is read, and its totals round-trip to the cent', () => {
  const r = readEob(bundle);
  assert.equal(r.valid, true);
  const eobs = all.filter((x) => x.resourceType === 'ExplanationOfBenefit');
  assert.equal(r.claims.length, eobs.length);
  for (const [i, e] of eobs.entries()) {
    const submitted = (e.total || []).find((t) => t.category.coding.some((c) => c.system === ADJ && c.code === 'submitted'));
    if (submitted) assert.equal(r.claims[i].amounts.billed, Math.round(submitted.amount.value * 100), e.id);
    const eligible = (e.total || []).find((t) => t.category.coding.some((c) => c.system === ADJ && c.code === 'eligible'));
    assert.equal(r.claims[i].amounts.allowed, eligible ? Math.round(eligible.amount.value * 100) : null, e.id);
  }
  const prof = r.claims.find((c) => c.id === 'ProfessionalEOBExample1');
  assert.deepEqual([prof.amounts.billed, prof.amounts.allowed, prof.amounts.planPaid, prof.provider, prof.network], [82000, 25891, 25891, 'Orange Medical Group', 'innetwork']);
  assert.equal(r.flags.length, 0);
});

test('a missing allowed amount is missing in the claim and counted as not stated in its year', () => {
  const r = readEob(bundle);
  const y2021 = r.years.find((y) => y.year === '2021');
  assert.equal(y2021.missing.allowed, 2);
  assert.ok(r.claims.filter((c) => c.date.startsWith('2021')).every((c) => c.amounts.allowed === null));
});

test('a preventive visit with coinsurance raises the preventive flag and nothing else', () => {
  const r = readEob(ndjson(eob('a', [line('99396', [amt(ADJ, 'submitted', 300), amt(ADJ, 'eligible', 200), amt(C4, 'coinsurance', 40), amt(C4, 'memberliability', 40)])])));
  assert.deepEqual(r.flags.map((f) => [f.flag, f.tool]), [['Preventive visit with cost sharing', 'preventive-cost-share-check']]);
  assert.match(r.flags[0].fact, /^Code 99396 on 2026-03-02 is a preventive medicine visit, and the file shows \$40\.00 for you to pay\./);
});

test('a screening code from the preventive code map with a cost share raises the preventive flag; a dual-use lab code does not', () => {
  const r = readEob(ndjson(
    eob('a', [line('77067', [amt(ADJ, 'eligible', 150), amt(C4, 'coinsurance', 30), amt(C4, 'memberliability', 30)])]),
    eob('b', [line('83036', [amt(ADJ, 'eligible', 20), amt(C4, 'coinsurance', 4), amt(C4, 'memberliability', 4)])]),
    eob('c', [line('G0121', [amt(ADJ, 'eligible', 900), amt(C4, 'memberliability', 0)])]),
  ), { now: new Date('2026-10-07T12:00:00Z') });
  assert.deepEqual(r.flags.map((f) => [f.claim, f.flag, f.tool]), [['a', 'Preventive service with cost sharing', 'preventive-cost-share-check']]);
  assert.match(r.flags[0].fact, /^Code 77067 on 2026-03-02 is screening mammography on the CMS preventive services chart \(July 2026\), and the file shows \$30\.00 for you to pay\. In network, most plans \(not grandfathered ones\) must cover a USPSTF A or B recommendation without cost sharing/);
});

test('past its review date the code map still flags, and says the list is due for review', () => {
  const r = readEob(ndjson(eob('a', [line('G0444', [amt(ADJ, 'eligible', 20), amt(C4, 'memberliability', 20)])])), { now: new Date('2027-10-01T12:00:00Z') });
  assert.match(r.flags[0].fact, /\(July 2026, a list now due for review\)/);
});

test('out-of-network emergency care, a possible duplicate, a denial and a coinsurance mismatch are each named with their fact', () => {
  const r = readEob(ndjson(
    eob('b', [line('99284', [amt(ADJ, 'eligible', 500), amt(C4, 'memberliability', 300), status('benefitpaymentstatus', 'outofnetwork')], { locationCodeableConcept: { coding: [{ code: '23' }] } })]),
    eob('c', [line('99213', [amt(ADJ, 'eligible', 100), amt(C4, 'coinsurance', 25), amt(C4, 'memberliability', 25)])]),
    eob('d', [line('99213', [amt(ADJ, 'eligible', 100), amt(C4, 'coinsurance', 20), amt(C4, 'memberliability', 20)])]),
    eob('e', [line('97110', [{ category: { coding: [{ system: DISC, code: 'rejectreason' }] }, reason: { coding: [{ code: 'CO-50' }] } }])], { payment: { type: { coding: [{ system: STATUS, code: 'denied' }] } } }),
  ), { coinsurancePct: 20 });
  assert.deepEqual(r.flags.map((f) => [f.claim, f.flag]), [
    ['b', 'Out-of-network emergency care'],
    ['c', 'Coinsurance differs from your plan\'s rate'],
    ['d', 'Possible duplicate'],
    ['e', 'Denied'],
  ]);
  assert.match(r.flags[1].fact, /20% of \$100\.00 .* is \$20\.00; the file shows \$25\.00\.$/);
  assert.match(r.flags[3].fact, /reason code CO-50\.$/);
  assert.equal(r.band, '4 claims in 2026; 4 worth asking about.');
});

test('a Bundle, NDJSON and one resource all read; other JSON is refused by name', () => {
  const one = eob('x', [line('99213', [amt(ADJ, 'eligible', 80)])]);
  assert.equal(resources(JSON.stringify(one)).length, 1);
  assert.equal(resources(ndjson(one, one)).length, 2);
  assert.equal(readEob('{"resourceType":"Patient","id":"p"}').message, 'The file holds no ExplanationOfBenefit (claim) resources.');
  assert.equal(readEob('hello').valid, false);
});

test('a run over two files is one set of claims, with a receipt and a CSV provenance row', () => {
  const enc = (t) => new TextEncoder().encode(t).buffer;
  const out = run([{ name: 'claims-2025.json', buffer: enc(bundle) }, { name: 'more.ndjson', buffer: enc(ndjson(eob('z', [line('99213', [amt(ADJ, 'eligible', 80)])]))) }], { coinsurancePct: '' });
  assert.equal(out.result.claims.length, 11);
  assert.equal(out.receipts.receipt.files.length, 2);
  assert.deepEqual(out.receipts.receipt.options, { coinsurancePct: null });
  assert.match(out.csv.trimEnd().split(/\r?\n/).at(-1), /^# Made by sophiewell\.com carin-eob-reader, build [^,]+, result [0-9a-f]{64}\./);
});

// spec-v1864: the same question of a CARIN EOB file. Each shape below is what a hand-edited export or a
// converter that unwraps single elements produces, and each one used to reach the reader as its own
// TypeError message: "(eob.item || []).map is not a function".
test('an EOB whose list is a single object, a string or a number is refused in words', () => {
  const good = {
    resourceType: 'Bundle',
    entry: [{
      resource: {
        resourceType: 'ExplanationOfBenefit', id: 'e1', status: 'active',
        type: { coding: [{ code: 'professional' }] }, billablePeriod: { start: '2026-01-01' },
        item: [{
          productOrService: { coding: [{ code: '99213' }] }, servicedDate: '2026-01-02',
          adjudication: [{ category: { coding: [{ code: 'benefit' }] }, amount: { value: 100 } }],
        }],
        contained: [{ resourceType: 'Coverage', id: 'c1' }],
      },
    }],
  };
  const broken = [
    ['entry', 'a single object', (b) => { b.entry = { resource: {} }; }],
    ['item', 'a single object', (b) => { b.entry[0].resource.item = { productOrService: {} }; }],
    ['adjudication', 'a number', (b) => { b.entry[0].resource.item[0].adjudication = 3; }],
    ['contained', 'a string', (b) => { b.entry[0].resource.contained = 'Coverage/c1'; }],
    ['coding', 'a single object', (b) => { b.entry[0].resource.type.coding = { code: 'professional' }; }],
  ];
  for (const [field, kind, mutate] of broken) {
    const b = JSON.parse(JSON.stringify(good));
    mutate(b);
    const r = readEob(JSON.stringify(b));
    assert.equal(r.valid, false, `${field} of the wrong shape is refused`);
    assert.match(r.message, new RegExp(`This file's ${field} is ${kind}, not a list`));
    assert.doesNotMatch(r.message, /is not a function|not iterable|Cannot read propert/);
  }
  assert.notEqual(readEob(JSON.stringify(good)).valid, false, 'the well-formed bundle still reads');
});

// spec-v1866: a figure the file DID state, in a shape the reader could not read. `typeof v === 'number'` read
// it as an absent figure and printed the rest of the claim with a hole where $620.00 belonged.
test('an amount the file states in a shape this reader cannot read is refused, not left out', () => {
  const base = all.find((j) => j.resourceType === 'ExplanationOfBenefit' && Array.isArray(j.item));
  assert.ok(base, 'a fixture that states amounts');
  const run = (mutate) => {
    const j = JSON.parse(JSON.stringify(base));
    mutate((j.total && j.total[0] && j.total[0].amount) || j.item[0].adjudication[0].amount);
    return readEob(JSON.stringify(j));
  };

  const before = run(() => {});
  assert.equal(before.valid, true);
  const stated = before.claims[0].amounts.planPaid;
  assert.ok(stated != null, 'the fixture states a plan-paid amount');

  // a clean numeric string is the number, which is how record-fhir has always read one
  assert.equal(run((a) => { a.value = String(stated / 100).replace(/^(\d+)$/, '$1.00'); }).claims[0].amounts.planPaid,
    stated, 'the figure survives a non-conformant export that quotes it');

  for (const [kind, value] of [['an object', { amount: 620 }], ['"N/A"', 'N/A'], ['the value true', true]]) {
    const r = run((a) => { a.value = value; });
    assert.equal(r.valid, false, `${kind} is refused`);
    assert.match(r.message, new RegExp(`This file's planPaid amount is ${kind.replace(/[."]/g, (c) => `\\${c}`)}, not a number`));
    assert.doesNotMatch(r.message, /NaN|undefined|is not a function/);
  }

  // and a figure the file never states is still simply absent
  const absent = run((a) => { delete a.value; });
  assert.equal(absent.valid, true);
  assert.equal(absent.claims[0].amounts.planPaid, null);
});

// spec-v1872: a claim the payer marked cancelled, entered in error, or still a draft is not a claim. All
// three were counted in the total and their dollars summed with the rest, so a voided claim's billed amount
// sat in the year's total and in the CSV. record-fhir has skipped 'entered-in-error' and 'cancelled'
// observations since it was written; this reader, reading the same kind of file for the same person, did not.
test('a claim the payer voided is left out of the totals, and the reader is told', () => {
  const eobs = all.filter((j) => j.resourceType === 'ExplanationOfBenefit');
  assert.ok(eobs.length >= 3, 'enough fixture claims to void one');
  assert.ok(eobs.every((e) => e.status === 'active'), 'the fixtures are all active as published');
  const nd = (rs) => rs.map((r) => JSON.stringify(r)).join('\n');
  const billedIn = (r, year) => (r.years.find((y) => y.year === year) || {}).billed;

  const asPublished = readEob(nd(eobs));
  assert.equal(asPublished.claims.length, eobs.length);
  assert.deepEqual(asPublished.voided, []);
  assert.doesNotMatch(asPublished.band, /Left out/);
  const year = asPublished.years.find((y) => y.claims > 1).year;
  const before = billedIn(asPublished, year);

  for (const [status, said] of [['cancelled', 'the payer marked cancelled'],
    ['entered-in-error', 'the payer marked entered in error'],
    ['draft', 'the payer left as a draft']]) {
    const voidedClaim = eobs.find((e) => String(e.billablePeriod?.start || '').startsWith(year));
    const r = readEob(nd(eobs.map((e) => (e === voidedClaim ? { ...e, status } : e))));
    assert.equal(r.valid, true);
    assert.equal(r.claims.length, eobs.length - 1, `${status} is not a claim`);
    assert.deepEqual(r.voided, [{ why: said, count: 1 }]);
    assert.match(r.band, new RegExp(`Left out: 1 claim ${said}\\.$`));
    assert.ok(billedIn(r, year) < before, `${status} dollars leave the year's total`);
    // Three fixture claims share one identifier, so count the rows carrying it rather than look for its absence.
    const marker = voidedClaim.identifier?.[0]?.value || voidedClaim.id;
    const rowsWith = (x) => x.claims.filter((c) => c.id === marker).length;
    assert.equal(rowsWith(r), rowsWith(asPublished) - 1, 'and one fewer row is in what the CSV is built from');
  }

  // a file of nothing but voided claims holds claims, so it must not say it holds none
  const none = readEob(nd(eobs.map((e) => ({ ...e, status: 'cancelled' }))));
  assert.equal(none.valid, false);
  assert.match(none.message, /^Every claim in the file was left out: \d+ claims the payer marked cancelled\./);

  // a claim with no status at all is read: FHIR requires one, so the file is non-conformant and the claim is
  // presumably real and one the reader expects to see
  const noStatus = readEob(nd(eobs.map((e, i) => { if (i) return e; const c = { ...e }; delete c.status; return c; })));
  assert.equal(noStatus.claims.length, eobs.length);
  assert.deepEqual(noStatus.voided, []);
});

// spec-v1877: the plan's coinsurance rate was parsed with one rule for the read and another for the receipt.
// lib/carin-run.js dropped anything outside 0-100 before calling readEob, and then recorded in the receipt
// anything merely finite -- so a reader who typed 150 got a receipt stating a coinsurance of 150% over a read
// that had checked no line against anything, and was told nothing. The rule now lives in the reader, which
// reports the figure it used.
test('a coinsurance rate outside 0-100 is said, not silently dropped', () => {
  for (const raw of ['', null, undefined]) {
    assert.deepEqual(coinsuranceRate(raw), { pct: null, fault: null }, `${JSON.stringify(raw)} is simply not entered`);
  }
  for (const [raw, pct] of [['20', 20], ['0', 0], ['100', 100], ['20.5', 20.5], [20, 20]]) {
    assert.deepEqual(coinsuranceRate(raw), { pct, fault: null }, `${raw} is a percentage`);
  }
  for (const raw of ['150', '-5', 'abc', '1e9', {}, true]) {
    const { pct, fault } = coinsuranceRate(raw);
    assert.equal(pct, null, `${JSON.stringify(raw)} is not used`);
    assert.match(fault || '', /is not a percentage from 0 to 100, so no line was checked against it\.$/,
      `${JSON.stringify(raw)} is explained`);
  }

  // Through the whole read: the band says it, and the receipt records only what was applied.
  const files = [{ name: 'claims.json', buffer: new TextEncoder().encode(bundle).buffer }];
  const used = run(files, { coinsurancePct: '20' });
  assert.equal(used.result.coinsurancePct, 20);
  assert.equal(used.receipts.receipt.options.coinsurancePct, 20, 'the receipt states the rate that was used');
  assert.ok(!/coinsurance was entered/.test(used.result.band), 'and says nothing about a rate it applied');

  const unusable = run(files, { coinsurancePct: '150' });
  assert.equal(unusable.result.valid, true, 'the file is still read: the rate is an extra, not the file');
  assert.equal(unusable.result.coinsurancePct, null);
  assert.equal(unusable.receipts.receipt.options.coinsurancePct, null,
    'the receipt no longer states a percentage the read did not apply');
  assert.match(unusable.result.band, /Your plan's coinsurance was entered as 150, which is not a percentage from 0 to 100, so no line was checked against it\./);
  assert.equal(unusable.result.claims.length, run(files, {}).result.claims.length,
    'and every claim is read either way');
});
