// spec-v1624 step 2 / spec-v1613 §1: coded values from a C-CDA document.
//
// Reads only the results (2.16.840.1.113883.10.20.22.2.3.1) and vital signs
// (2.16.840.1.113883.10.20.22.2.4.1) sections: each observation with a LOINC
// code, a physical-quantity value with a unit, and a time. And the patient's
// birth date and administrative gender from the header. Narrative text is
// never read. A small scanner, not a DOM: it runs in a worker (which has no
// DOMParser) and in Node, and resolves nothing external.

import { asNumber } from './num.js';

const LOINC_OID = '2.16.840.1.113883.6.1';
const SECTIONS = ['2.16.840.1.113883.10.20.22.2.3.1', '2.16.840.1.113883.10.20.22.2.4.1'];

const attr = (tag, name) => {
  const m = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`).exec(tag);
  return m ? (m[2] ?? m[3]) : null;
};
const firstTag = (text, name) => {
  const m = new RegExp(`<(?:\\w+:)?${name}\\b[^>]*>`).exec(text);
  return m ? m[0] : null;
};

// hl7Date('20260614101500-0500') -> '2026-06-14'
export function hl7Date(ts) {
  const m = /^(\d{4})(\d{2})?(\d{2})?/.exec(String(ts || ''));
  if (!m) return null;
  return `${m[1]}-${m[2] || '01'}-${m[3] || '01'}`;
}

function blocks(text, name) {
  const out = [];
  const open = new RegExp(`<(?:\\w+:)?${name}\\b`, 'g');
  const close = new RegExp(`</(?:\\w+:)?${name}>`, 'g');
  let m;
  while ((m = open.exec(text)) !== null) {
    close.lastIndex = m.index;
    const c = close.exec(text);
    if (!c) break;
    out.push(text.slice(m.index, c.index + c[0].length));
    open.lastIndex = m.index + 1;
  }
  return out;
}

export function readCcda(text) {
  const doc = String(text || '');
  const header = doc.slice(0, doc.search(/<component\b/) === -1 ? doc.length : doc.search(/<component\b/));
  const birth = firstTag(header, 'birthTime');
  const gender = firstTag(header, 'administrativeGenderCode');
  const g = gender ? attr(gender, 'code') : null;
  const observations = [];
  let unreadable = 0;
  for (const section of blocks(doc, 'section')) {
    const ids = [...section.matchAll(/<(?:\w+:)?templateId\b[^>]*\broot\s*=\s*["']([\d.]+)["']/g)].map((x) => x[1]);
    if (!ids.some((id) => SECTIONS.includes(id))) continue;
    for (const obs of blocks(section, 'observation')) {
      const code = firstTag(obs, 'code');
      if (!code || attr(code, 'codeSystem') !== LOINC_OID) continue;
      const valueTag = [...obs.matchAll(/<(?:\w+:)?value\b[^>]*>/g)].map((x) => x[0]).find((t) => /\bxsi:type\s*=\s*["']PQ["']/.test(t));
      // spec-v1874: the FHIR half of this family carries a bounded result to the picker, which sets it aside
      // in the laboratory's own words (docs/spec-v1873.md). HL7 writes a bound as an IVL_PQ with low or high
      // elements instead of a comparator, and this reader looked only for xsi:type="PQ" -- so a bounded
      // result was not read, not counted, and not mentioned: it simply left the record on the way in.
      if (!valueTag) {
        const ivl = /<(?:\w+:)?value\b[^>]*\bxsi:type\s*=\s*["']IVL_PQ["'][^>]*>([\s\S]*?)<\/(?:\w+:)?value>/.exec(obs);
        if (!ivl || /\bnullFlavor\s*=/.test(ivl[0].slice(0, ivl[0].indexOf('>')))) continue;
        const edge = (name) => new RegExp(`<(?:\\w+:)?${name}\\b[^>]*>`).exec(ivl[1]);
        const low = edge('low');
        const high = edge('high');
        // One edge is a bound this repo can say out loud. Both edges, or neither, states no single result:
        // that is a value the file meant to give and did not, which is what `unreadable` counts.
        const one = (low && high) || (!low && !high) ? null : (high || low);
        if (!one) { unreadable += 1; continue; }
        let bound;
        try { bound = asNumber(attr(one[0], 'value'), 'value'); } catch { unreadable += 1; continue; }
        if (bound === null) { unreadable += 1; continue; }
        const time = firstTag(obs, 'effectiveTime');
        let when = time ? attr(time, 'value') : null;
        if (!when) { const lo = /<(?:\w+:)?effectiveTime\b[^>]*>\s*<(?:\w+:)?low\b[^>]*\bvalue\s*=\s*["'](\d+)/.exec(obs); when = lo ? lo[1] : null; }
        observations.push({
          system: 'LOINC', code: attr(code, 'code'), value: bound, unit: attr(one[0], 'unit') || '',
          at: hl7Date(when), comparator: high ? '<=' : '>=',
        });
        continue;
      }
      if (attr(valueTag, 'nullFlavor')) continue;
      // A PQ with no value attribute has no value (Number(null) would read it as 0). spec-v1868: the rule is
      // asNumber's now, and a PQ whose value is present and unreadable is counted rather than dropped.
      let value;
      try { value = asNumber(attr(valueTag, 'value'), 'value'); } catch { unreadable += 1; continue; }
      if (value === null) continue;
      const time = firstTag(obs, 'effectiveTime');
      let at = time ? attr(time, 'value') : null;
      if (!at) { const low = /<(?:\w+:)?effectiveTime\b[^>]*>\s*<(?:\w+:)?low\b[^>]*\bvalue\s*=\s*["'](\d+)/.exec(obs); at = low ? low[1] : null; }
      observations.push({ system: 'LOINC', code: attr(code, 'code'), value, unit: attr(valueTag, 'unit') || '', at: hl7Date(at) });
    }
  }
  return { observations, birthDate: birth ? hl7Date(attr(birth, 'value')) : null, sex: g === 'F' || g === 'M' ? g : null, unreadable };
}
