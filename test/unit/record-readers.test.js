// spec-v1624 step 2 / spec-v1613 Tests: the C-CDA, FHIR and Apple Health
// readers and the picker, on synthetic records (no real person). The C-CDA
// and FHIR fixtures carry the same values, so they must give the same picks.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readCcda, hl7Date } from '../../lib/record-ccda.js';
import { readFhir } from '../../lib/record-fhir.js';
import { readApple } from '../../lib/record-apple.js';
import { pick, ageOn } from '../../lib/record-pick.js';

const read = (p) => readFileSync(new URL(`../fixtures/${p}`, import.meta.url), 'utf8');
const CONCEPTS = JSON.parse(readFileSync(new URL('../../data/concepts/concepts.json', import.meta.url), 'utf8'));
const NOW = new Date('2026-09-29T12:00:00Z');

test('C-CDA: results and vital signs only, LOINC and PQ, header birth date and gender', () => {
  const r = readCcda(read('records/ccd-labs.xml'));
  assert.equal(r.birthDate, '1968-03-15');
  assert.equal(r.sex, 'F');
  assert.equal(r.observations.length, 15, 'the medications section and the narrative are not read');
  assert.deepEqual(r.observations[0], { system: 'LOINC', code: '2160-0', value: 97, unit: 'umol/L', at: '2026-06-14' });
  assert.equal(hl7Date('202606141015-0500'), '2026-06-14');
});

test('FHIR: observations, blood pressure components, Patient; entered-in-error skipped', () => {
  const r = readFhir(JSON.parse(read('records/fhir-labs.json')));
  assert.equal(r.birthDate, '1968-03-15');
  assert.equal(r.sex, 'F');
  assert.ok(r.observations.some((o) => o.code === '8480-6' && o.value === 138));
  assert.ok(!r.observations.some((o) => o.value === 5.0), 'an entered-in-error result is skipped');
  const nd = readFhir(read('file-kinds/fhir-clinical.ndjson'));
  assert.equal(nd.observations.length, 2);
});

function checkPicks({ values, notChosen }) {
  assert.equal(values.age.value, 58);
  assert.equal(values.sex.value, 'F');
  assert.equal(values.creatinine.value, 1.1, '97 umol/L converts to 1.1 mg/dL');
  assert.equal(values['systolic-bp'].value, 138, 'the most recent blood pressure wins');
  assert.equal(values['body-weight'].value, 79.83);
  assert.equal(values.bmi.value, 29.3);
  assert.deepEqual(values.bmi.derivedFrom, ['body-weight', 'body-height']);
  assert.equal(values.egfr.value, 58); // 142 x (1.1/0.7)^-1.2 x 0.9938^58 x 1.012 = 58.2
  assert.deepEqual(values.egfr.derivedFrom, ['creatinine', 'age', 'sex']);
  // A 14-month-old LDL fills, with its date.
  assert.equal(values['ldl-cholesterol'].value, 128);
  assert.match(values['ldl-cholesterol'].note, /^From July 20, 2025, 14 months ago\.$/);
  // A 6-year-old triglyceride does not.
  assert.equal(values.triglycerides, undefined);
  assert.ok(notChosen.some((n) => n.concept === 'triglycerides' && /more than five years old/.test(n.reason)));
  // A potassium in an unlisted unit is shown and not filled.
  assert.equal(values.potassium, undefined);
  assert.ok(notChosen.some((n) => n.concept === 'potassium' && /unit \(mg\/dL\) is not one/.test(n.reason)));
  // Two ALTs at the same time disagree: neither fills.
  assert.equal(values.alt, undefined);
  assert.equal(notChosen.filter((n) => n.concept === 'alt' && /disagree/.test(n.reason)).length, 2);
  assert.equal(values.platelets.value, 245);
}

test('picks from the C-CDA: most recent, units, recency, too old, conflicts, derived values', () => {
  checkPicks(pick(readCcda(read('records/ccd-labs.xml')), CONCEPTS, NOW));
});

test('the FHIR bundle with the same values gives the same picks', () => {
  const a = pick(readCcda(read('records/ccd-labs.xml')), CONCEPTS, NOW);
  const b = pick(readFhir(JSON.parse(read('records/fhir-labs.json'))), CONCEPTS, NOW);
  checkPicks(b);
  const strip = (v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, { ...x, code: undefined, system: undefined }]));
  assert.deepEqual(strip(b.values), strip(a.values));
});

test('Apple Health: body measurements streamed in chunks, with the Me element', async () => {
  const xml = read('file-kinds/apple-export.xml').replace('</HealthData>', '<Record type="HKQuantityTypeIdentifierHeight" unit="ft" value="5.5" startDate="2026-09-01 08:00:00 -0500"/>\n<Record type="HKQuantityTypeIdentifierHeartRate" unit="count/min" value="70" startDate="2026-09-01 08:00:00 -0500"/>\n</HealthData>');
  async function* chunks() { for (let i = 0; i < xml.length; i += 37) yield xml.slice(i, i + 37); }
  const r = await readApple(chunks());
  assert.equal(r.birthDate, '1960-01-15');
  assert.equal(r.sex, 'F');
  assert.deepEqual(r.observations.map((o) => o.code), ['HKQuantityTypeIdentifierBodyMass', 'HKQuantityTypeIdentifierHeight']);
  const p = pick(r, CONCEPTS, NOW);
  assert.equal(p.values['body-weight'].value, 72.57);
  assert.equal(p.values['body-height'].value, 167.64);
  assert.equal(p.values.bmi.value, 25.8);
});

test('age on a date, and a sex the tools cannot use is not filled', () => {
  assert.equal(ageOn('1968-09-30', NOW), 57);
  assert.equal(ageOn('1968-09-29', NOW), 58);
  assert.equal(pick({ observations: [], sex: 'UN' }, CONCEPTS, NOW).values.sex, undefined);
});

test('plan: ready tools, tools with yes/no questions, and tools one value short', async () => {
  const { plan } = await import('../../lib/record-plan.js');
  const { REGISTRY } = await import('../../mcp/tools.js');
  const { buildIndex } = await import('../../scripts/build-field-index.mjs');
  const { index } = buildIndex([...REGISTRY.values()]);
  const tools = Object.keys(index).map((id) => ({ id, name: id, rows: index[id] }));
  const { values } = pick(readCcda(read('records/ccd-labs.xml')), CONCEPTS, NOW);
  const p = plan(values, tools, CONCEPTS);
  const ready = Object.fromEntries(p.ready.map((r) => [r.id, r]));
  // The record's height and weight also fill eGFR's optional pair, so the mL/min value shows (spec-v1641 row 23).
  assert.deepEqual(ready.egfr.fills, { scr: 1.1, age: 58, sex: 'F', 'egfr-h': 165, 'egfr-w': 79.83 });
  assert.deepEqual(ready.egfr.questions, []);
  assert.equal(ready['cockcroft-gault'].fills.w, 79.83);
  // PREVENT: every number from the record; smoking, treatment, diabetes and (spec-v2036) statin use asked.
  assert.deepEqual(ready.prevent.questions.map((q) => q.d).sort(), ['pv-dm', 'pv-smk', 'pv-statin', 'pv-trt']);
  assert.equal(ready.prevent.fills['pv-egfr'], 58);
  // SCORE2 takes cholesterol in mmol/L: 212 mg/dL is 5.482.
  assert.equal(ready.score2 && ready.score2.fills['s2-tc'], 5.482);
  // FIB-4 has AST and platelets but no ALT (two disagreeing ALTs filled neither).
  const short = Object.fromEntries(p.oneShort.map((r) => [r.id, r]));
  assert.equal(short.fib4.missing.d, 'fib4-alt');
  // Nothing is filled into a yes/no field.
  for (const r of [...p.ready, ...p.oneShort]) for (const d of Object.keys(r.fills)) assert.notEqual(index[r.id].find((x) => x.d === d).k, 'bool');
});

// spec-v1864: a file whose list is not a list refuses in words, not in a stack trace. `(x.entry || []).map`
// guards against the field being ABSENT and not at all against it being present with the wrong shape, which
// is what a hand-edited export or a converter that unwraps single elements produces.
test('a FHIR bundle whose entry, coding or component is a single object is refused in words', () => {
  const panel = {
    resourceType: 'Observation', status: 'final',
    code: { coding: [{ system: 'http://loinc.org', code: '85354-9' }] },
    effectiveDateTime: '2026-01-02T10:00:00Z',
    component: [{ code: { coding: [{ system: 'http://loinc.org', code: '8480-6' }] }, valueQuantity: { value: 128 } }],
  };
  const bundle = { resourceType: 'Bundle', entry: [{ resource: panel }] };

  const broken = [
    ['entry', (b) => { b.entry = { resource: panel }; }],
    // the component's own coding, which is the one this panel's reader reaches
    ['coding', (b) => { b.entry[0].resource.component[0].code.coding = { system: 'http://loinc.org', code: '8480-6' }; }],
    ['component', (b) => { b.entry[0].resource.component = { valueQuantity: { value: 128 } }; }],
    ['entry', (b) => { b.entry = 'Observation/1'; }],
  ];
  for (const [field, mutate] of broken) {
    const b = JSON.parse(JSON.stringify(bundle));
    mutate(b);
    assert.throws(() => readFhir(JSON.stringify(b)), (err) => {
      assert.match(err.message, new RegExp(`This file's ${field} is (a single object|a string), not a list`));
      assert.doesNotMatch(err.message, /is not a function|not iterable|Cannot read propert/);
      return true;
    }, `${field} of the wrong shape`);
  }
  // and the file that is right still reads
  const ok = readFhir(JSON.stringify(bundle));
  assert.ok(ok.observations.length >= 1, 'the well-formed bundle still reads');
});

// spec-v1867: a value the record states in a shape the reader cannot read is not a value the record never
// stated. It used to leave one row fewer and no word about it; now readFhir counts it, so the panel can say.
test('a value written in a shape the reader cannot read is counted, not quietly dropped', () => {
  const obs = (v) => ({
    resourceType: 'Observation', status: 'final',
    code: { coding: [{ system: 'http://loinc.org', code: '2160-0' }] },
    effectiveDateTime: '2026-01-02T10:00:00Z', valueQuantity: { value: v, unit: 'mg/dL' },
  });
  const bundle = (...rs) => JSON.stringify({ resourceType: 'Bundle', entry: rs.map((r) => ({ resource: r })) });

  const clean = readFhir(bundle(obs(1.1), obs('1.2')));
  assert.equal(clean.observations.length, 2, 'a quoted number is still read');
  assert.equal(clean.unreadable, 0);

  for (const bad of [{ v: 1.2 }, 'N/A', true, [1.2]]) {
    const r = readFhir(bundle(obs(1.1), obs(bad)));
    assert.equal(r.observations.length, 1, `${JSON.stringify(bad)} is not read as a value`);
    assert.equal(r.unreadable, 1, `${JSON.stringify(bad)} is counted`);
  }

  // a resource that states no quantity at all states no quantity: nothing to report
  const noQuantity = readFhir(bundle(obs(1.1), {
    resourceType: 'Observation', status: 'final',
    code: { coding: [{ system: 'http://loinc.org', code: '2160-0' }] }, valueString: 'see note',
  }));
  assert.equal(noQuantity.observations.length, 1);
  assert.equal(noQuantity.unreadable, 0, 'absent is not unreadable');

  // and a panel component counts the same way
  const comp = readFhir(bundle({
    resourceType: 'Observation', status: 'final',
    code: { coding: [{ system: 'http://loinc.org', code: '85354-9' }] }, effectiveDateTime: '2026-01-02',
    component: [{ code: { coding: [{ system: 'http://loinc.org', code: '8480-6' }] }, valueQuantity: { value: {} } }],
  }));
  assert.equal(comp.observations.length, 0);
  assert.equal(comp.unreadable, 1);
});

// spec-v1868: Number(null) and Number('') are both 0, and Number.isFinite accepts 0 -- so an Apple Health
// Record with no value attribute, or a blank one, was read as a body weight of 0 lb and offered to every
// tool that takes a weight. record-ccda guarded the same trap with a comment naming it; this reader did not.
test('an Apple Health record with no value, or a blank one, states no measurement', async () => {
  const one = (valueAttr) => `<HealthData><Record type="HKQuantityTypeIdentifierBodyMass" ${valueAttr} `
    + 'unit="lb" startDate="2026-01-02 10:00:00 -0500"/></HealthData>';

  const read = await readApple(one('value="180"'));
  assert.deepEqual(read.observations.map((o) => o.value), [180], 'a stated weight is read');
  assert.equal(read.unreadable, 0);

  for (const missing of ['value=""', '', 'value=" "']) {
    const r = await readApple(one(missing));
    assert.deepEqual(r.observations, [], `${missing || 'no value attribute'} is not a measurement of zero`);
    assert.equal(r.unreadable, 0, 'a figure the file did not state is absent, not unreadable');
  }

  const padded = await readApple(one('value="  12 "'));
  assert.deepEqual(padded.observations.map((o) => o.value), [12], 'spaces around a figure are still that figure');

  const unreadable = await readApple(one('value="N/A"'));
  assert.deepEqual(unreadable.observations, [], 'a figure that is not a number is not read');
  assert.equal(unreadable.unreadable, 1, 'and it is counted, so the panel can say so');
});

// spec-v1869: a date this repo cannot read was treated as the most recent date there is. ageDays is NaN for
// one, NaN passes both `> MAX_AGE_DAYS` and `< -1`, and the sort compares strings -- so '[object Ob' and
// 'not record' sort above every date that begins with a digit, and a creatinine dated with an object beat a
// real result from eight days ago and filled the tool with 9.9 mg/dL.
test('a date the reader cannot read is not the most recent date there is', () => {
  const two = (badAt) => ({
    observations: [
      { system: 'LOINC', code: '2160-0', value: 1.1, unit: 'mg/dL', at: '2026-12-01' },
      { system: 'LOINC', code: '2160-0', value: 9.9, unit: 'mg/dL', at: badAt },
    ],
  });
  const now = new Date('2026-12-09T00:00:00Z');
  for (const bad of ['[object Ob', 'not record', '2026-13-45', '20260102', '1823-04-01']) {
    const p = pick(two(bad), CONCEPTS, now);
    const chosen = p.values.creatinine;
    assert.ok(chosen, `${bad}: a value is still chosen`);
    assert.equal(chosen.value, 1.1, `${bad} does not beat a real date`);
    assert.equal(chosen.at, '2026-12-01');
    assert.ok(p.notChosen.some((n) => n.at === bad && /date could not be read/.test(n.reason)),
      `${bad} is explained, not silently dropped`);
  }
  // a real date still wins on recency
  const recent = pick(two('2026-12-05'), CONCEPTS, now);
  assert.equal(recent.values.creatinine.value, 9.9);
});

// And the FHIR reader gives record-pick a date or nothing, instead of ten characters of whatever was there.
test('readFhir reads a date, a basic-form date, or no date at all', () => {
  const obs = (when) => JSON.stringify({
    resourceType: 'Observation', status: 'final',
    code: { coding: [{ system: 'http://loinc.org', code: '2160-0' }] },
    valueQuantity: { value: 1.1, unit: 'mg/dL' }, effectiveDateTime: when,
  });
  assert.equal(readFhir(obs('2026-01-02T10:00:00Z')).observations[0].at, '2026-01-02');
  assert.equal(readFhir(obs('20260102')).observations[0].at, '2026-01-02', 'a basic-form date is unambiguous');
  for (const bad of [{ start: '2026-01-02' }, 'not recorded', '2026-13-45', '1823-04-01']) {
    assert.equal(readFhir(obs(bad)).observations[0].at, null, `${JSON.stringify(bad)} is no date`);
  }
});

// spec-v1873: FHIR Quantity.comparator is how a lab reports a result it did not measure exactly -- a TSH
// "<0.01", a viral load "<20", a ferritin ">2000". It was dropped, so "<0.2 mg/dL" was read as a creatinine
// of exactly 0.2 and offered to every tool that takes one, with its date, as if measured.
test('a result the lab bounded is not read as a measurement', () => {
  const obs = (vq) => JSON.stringify({
    resourceType: 'Observation', status: 'final',
    code: { coding: [{ system: 'http://loinc.org', code: '2160-0' }] },
    effectiveDateTime: '2026-12-01', valueQuantity: vq,
  });
  const now = new Date('2026-12-09T00:00:00Z');

  const exact = readFhir(obs({ value: 1.1, unit: 'mg/dL' }));
  assert.equal(exact.observations[0].comparator, undefined, 'a measured result carries no comparator');
  assert.equal(pick(exact, CONCEPTS, now).values.creatinine.value, 1.1);

  for (const [cmp, said] of [['<', 'less than'], ['<=', 'at most'], ['>=', 'at least'], ['>', 'more than']]) {
    const r = readFhir(obs({ value: 0.2, comparator: cmp, unit: 'mg/dL' }));
    assert.equal(r.observations[0].comparator, cmp, `${cmp} reaches the picker`);
    assert.equal(r.unreadable, 0, 'a bounded result is readable; it is just not a value');
    const p = pick(r, CONCEPTS, now);
    assert.equal(p.values.creatinine, undefined, `${cmp} does not fill a tool`);
    assert.ok(p.notChosen.some((n) => n.reason === `The lab reported it as ${said} 0.2 mg/dL, which is a bound, not a value.`),
      `${cmp} is explained in the reader's own terms`);
  }

  // a comparator FHIR does not define is not one: the value is read as measured
  const odd = readFhir(obs({ value: 1.1, comparator: 'ad', unit: 'mg/dL' }));
  assert.equal(odd.observations[0].comparator, undefined);
  assert.equal(pick(odd, CONCEPTS, now).values.creatinine.value, 1.1);
});

// spec-v1874: HL7 writes a bounded result as an IVL_PQ with low or high elements, where FHIR writes a
// comparator (spec-v1873). This reader looked only for xsi:type="PQ", so a bounded result was not read, not
// counted and not mentioned: it left the record on the way in.
test('a C-CDA result bounded with IVL_PQ reaches the picker as a bound', () => {
  const src = read('records/ccd-labs.xml');
  const pq = '<value xsi:type="PQ" value="97" unit="umol/L"/>';
  assert.ok(src.includes(pq), 'the fixture states the creatinine as a PQ');
  const creat = (r) => r.observations.filter((o) => o.code === '2160-0');
  const withValue = (v) => readCcda(src.replace(pq, v));

  const published = readCcda(src);
  assert.equal(creat(published).length, 1);
  assert.equal(creat(published)[0].comparator, undefined);

  for (const [label, xml, value, cmp, said] of [
    ['high only', '<value xsi:type="IVL_PQ"><high value="18" unit="umol/L"/></value>', 18, '<=', 'at most 18 umol/L'],
    ['low only', '<value xsi:type="IVL_PQ"><low value="200" unit="umol/L"/></value>', 200, '>=', 'at least 200 umol/L'],
  ]) {
    const r = withValue(xml);
    assert.equal(r.unreadable, 0, `${label}: a bound is readable, it is just not a value`);
    assert.deepEqual(creat(r).map((o) => [o.value, o.unit, o.comparator]), [[value, 'umol/L', cmp]], label);
    const p = pick(r, CONCEPTS, NOW);
    assert.equal(p.values.creatinine, undefined, `${label} fills no tool`);
    assert.ok(p.notChosen.some((n) => n.reason === `The lab reported it as ${said}, which is a bound, not a value.`),
      `${label} is explained in the lab's own terms`);
  }

  // Both edges, or neither, states no single result: a value the file meant to give and did not.
  for (const [label, xml] of [
    ['low and high', '<value xsi:type="IVL_PQ"><low value="0" unit="umol/L"/><high value="18" unit="umol/L"/></value>'],
    ['no edge at all', '<value xsi:type="IVL_PQ"></value>'],
  ]) {
    const r = withValue(xml);
    assert.equal(creat(r).length, 0, `${label} is not a measurement`);
    assert.equal(r.unreadable, 1, `${label} is counted, so the panel says so`);
  }

  // A nullFlavored interval says there is no value: absent, and nothing to report.
  const nf = withValue('<value xsi:type="IVL_PQ" nullFlavor="NI"></value>');
  assert.equal(creat(nf).length, 0);
  assert.equal(nf.unreadable, 0, 'the file said there was no value, and that is not a value it could not read');
});

// spec-v1885: every observation a reader took out of a file is either chosen or listed with a reason it was
// not. The arithmetic of that is the only thing standing between a reader and the defect this week kept
// finding elsewhere -- a row that goes in and is never heard of again (docs/spec-v1884.md). It has been
// broken here before: docs/spec-v1867.md and docs/spec-v1868.md found six shapes of a file reaching the
// reader as TypeError text, and docs/spec-v1872.md found cancelled claims counted in a total.
//
// The denominator is the part worth getting right, and the first version of this test got it wrong twice.
// `values` holds more than the file put there: `age` and `sex` come from the patient's birth date and
// gender, and `bmi` and `egfr` are COMPUTED from other values. Counting those made 15 observations balance
// to 17. So the concepts an observation could have filled are derived here from the concept map's own codes,
// and nothing is hardcoded: a concept is counted only if some observation in the file carries a code for it.
//
// Measured across both readers and all three fixtures: 15 observations, 10 chosen, 5 listed, every time.
test('every observation a reader read is either chosen or listed as not chosen', () => {
  const key = (system, code) => `${String(system).toUpperCase()}|${code}`;
  const conceptOfCode = new Map();
  for (const c of CONCEPTS) for (const cc of (c.codes || [])) conceptOfCode.set(key(cc.system, cc.code), c.id);

  const cases = [
    ['fhir-labs.json', readFhir(JSON.parse(read('records/fhir-labs.json')))],
    ['fhir-unreadable-value.json', readFhir(JSON.parse(read('records/fhir-unreadable-value.json')))],
    ['ccd-labs.xml', readCcda(read('records/ccd-labs.xml'))],
  ];
  for (const [name, record] of cases) {
    const got = pick(record, CONCEPTS, NOW);
    const codes = record.observations.map((o) => conceptOfCode.get(key(o.system, o.code)));
    const backed = new Set(codes.filter(Boolean));
    const chosen = Object.keys(got.values).filter((k) => backed.has(k)).length;
    const unmapped = codes.filter((c) => !c).length;

    assert.equal(chosen + got.notChosen.length + unmapped, record.observations.length,
      `${name}: ${record.observations.length} observation(s) read, ${chosen} chosen, `
      + `${got.notChosen.length} listed, ${unmapped} matching no concept`);
    assert.equal(unmapped, 0, `${name}: every observation in a fixture matches a concept`);

    // A reason that is there but empty accounts for nothing.
    for (const n of got.notChosen) {
      assert.ok(typeof n.reason === 'string' && n.reason.trim().length > 10, `${name}: ${n.concept} has no reason`);
      assert.match(n.reason, /\.$/, `${name}: ${n.concept}'s reason is not a sentence`);
    }
    // An unreadable value is its own count, never folded into the observations (docs/spec-v1868.md).
    assert.equal(typeof record.unreadable, 'number');
  }
});
