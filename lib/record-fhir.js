// spec-v1624 step 2 / spec-v1613 §1: coded values from FHIR -- a Bundle,
// NDJSON, or single resources. Observations with a LOINC coding and a
// valueQuantity (and the systolic/diastolic components of a blood pressure
// panel, LOINC 85354-9), with their time; Patient.birthDate and gender.

import { asList, asNumber, ymdFault } from './num.js';
import { hl7Date } from './record-ccda.js';

const LOINC = 'http://loinc.org';
const SKIP = new Set(['entered-in-error', 'cancelled']);

const loincCodes = (cc) => asList(cc && cc.coding, 'coding').filter((c) => c.system === LOINC && c.code).map((c) => c.code);
// spec-v1869: a date, or nothing. This read `.slice(0, 10)` of whatever was there, so an effectiveDateTime
// of an object became the date '[object Ob' and 'not recorded' became 'not record' -- and record-pick sorted
// both above every real date. A basic-form date (20260102) is non-conformant in FHIR and is read anyway, for
// the reason a quoted number is (spec-v1866): it is unambiguous, and the export that writes it is the kind of
// export a reader actually has. hl7Date is record-ccda's, so the two readers share the one conversion.
const when = (o) => {
  const raw = String(o.effectiveDateTime || (o.effectivePeriod && o.effectivePeriod.start) || o.effectiveInstant || o.issued || '').trim();
  if (!raw) return null;
  const iso = /^\d{8}(\D|$)/.test(raw) ? hl7Date(raw) : raw.slice(0, 10);
  return iso && !ymdFault(iso) ? iso : null;
};
// spec-v1867: a value a record states in a shape this reader cannot read is not the same as a value the
// record never stated. Absent is null; present and unreadable is UNREADABLE, which readFhir counts so the
// panel can say so instead of quietly showing one row fewer.
const UNREADABLE = Symbol('unreadable');
// The rule for what a figure in a reader's file may be is asNumber's (spec-v1866); here an unreadable one is
// counted rather than refused, because a record of thousands of rows is still worth reading. Writing the test
// for this found what `Number(q.value)` had been doing on its own: Number(true) is 1 and Number([1.2]) is
// 1.2, so a boolean and a one-element array were read as measurements.
// spec-v1873: FHIR Quantity.comparator is how a lab reports a result it did not measure exactly -- a TSH
// "<0.01", a viral load "<20", a ferritin ">2000". It was dropped, so "<0.2 mg/dL" was read as a creatinine
// of exactly 0.2 and offered to every tool that takes one. It is carried here and set aside in record-pick,
// where the reader is told why, because a bound is not a measurement.
const COMPARATORS = new Set(['<', '<=', '>=', '>']);
const quantity = (q) => {
  if (!q) return null;
  try {
    const n = asNumber(q.value, 'value');
    if (n == null) return null;
    const cmp = String(q.comparator ?? '').trim();
    return { value: n, unit: q.code || q.unit || '', ...(COMPARATORS.has(cmp) ? { comparator: cmp } : {}) };
  } catch {
    return UNREADABLE;
  }
};

// resources(input) -> the FHIR resources in a parsed Bundle, a single
// resource, an array, or NDJSON text.
export function resources(input) {
  if (typeof input === 'string') {
    const t = input.trim();
    if (t.startsWith('{') && !t.includes('\n{')) return resources(JSON.parse(t));
    return t.split(/\r?\n/).filter((l) => l.trim()).map((l) => JSON.parse(l));
  }
  if (Array.isArray(input)) return input.flatMap(resources);
  if (input && input.resourceType === 'Bundle') return asList(input.entry, 'entry').map((e) => e.resource).filter(Boolean).flatMap(resources);
  return input && input.resourceType ? [input] : [];
}

export function readFhir(input) {
  const observations = [];
  let birthDate = null;
  let sex = null;
  let unreadable = 0;
  for (const r of resources(input)) {
    if (r.resourceType === 'Patient') {
      if (r.birthDate) birthDate = String(r.birthDate).slice(0, 10);
      sex = r.gender === 'female' ? 'F' : r.gender === 'male' ? 'M' : sex;
      continue;
    }
    if (r.resourceType !== 'Observation' || SKIP.has(r.status)) continue;
    const at = when(r);
    const q = quantity(r.valueQuantity);
    if (q === UNREADABLE) unreadable += 1;
    else if (q) for (const code of loincCodes(r.code)) observations.push({ system: 'LOINC', code, ...q, at });
    for (const comp of asList(r.component, 'component')) {
      const cq = quantity(comp.valueQuantity);
      if (cq === UNREADABLE) unreadable += 1;
      else if (cq) for (const code of loincCodes(comp.code)) observations.push({ system: 'LOINC', code, ...cq, at });
    }
  }
  return { observations, birthDate, sex, unreadable };
}
