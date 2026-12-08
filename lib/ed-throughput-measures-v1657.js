// spec-v1657 tool 11: CMS OP-18 (median time from ED arrival to ED departure for discharged ED patients, with its
// four strata) and OP-22 (left without being seen).
//
// Source: CMS, Hospital OQR Specifications Manual v20.0, encounter dates January 1 through December 31, 2027:
// the ED-Throughput measure set (1d_ED_Throughput_set_v20.0.pdf, SHA-256 f8aa363ded8049e3…, 11 pages) and the
// Alphabetical Data Element List (2b_DataElements_v20.0.pdf, SHA-256 cc164befe0a41faf…), read December 8, 2026
// from qualitynet.cms.gov after the owner accepted the AMA CPT license for the download. No CPT code or
// descriptor is reproduced here: the OP-18 population is "an E/M Code in Appendix A, OP Table 1.0", which the
// reader applies before pasting, and the psychiatric stratum is "ICD-10-CM Principal Diagnosis Code in Appendix A,
// OP Table 7.01", which the reader marks per visit.
//
// OP-18 algorithm, as the measure set's narrative states it:
//   Discharge Code missing -> rejected (X); 6 Expired, 7 Left AMA, 8 Not documented/UTD -> excluded (B).
//   Arrival Time UTD, ED Departure Date or Time UTD -> not computable (Y); departure missing -> rejected (X).
//   Measurement value = ED departure date and time minus outpatient encounter date and arrival time, in minutes;
//   below 0 -> rejected (X); otherwise the case is in D1 (OP-18a, overall).
//   Principal diagnosis on OP Table 7.01 -> also D2 (OP-18c, psychiatric/mental health).
//   Discharge Code 4a or 4d -> also D3 (OP-18d, transfer). Neither -> D (OP-18b). 4b, 4c, 1, 2, 3 and 5 are not
//   transfers for this purpose.
// The measure is reported as a median ("aggregate measure of central tendency"). The manual does not say how an
// even count is split; this tool averages the two middle values, the usual definition, and says so.
//
// OP-22 = patients who left without being evaluated by a physician/APN/PA ÷ patients who presented to the ED
// (signed in to be evaluated for emergency services), as a percentage.
//
// Pure: no DOM, no clock, no network.

import { orderFault } from './num.js';

export const EDITION = 'Hospital OQR Specifications Manual v20.0 (encounters January 1 to December 31, 2027)';
export const MEASURE_OPTIONS = [
  { value: 'op18', text: 'OP-18: median time from ED arrival to ED departure' },
  { value: 'op22', text: 'OP-22: left without being seen' },
];
const CODES = new Set(['1', '2', '3', '4a', '4b', '4c', '4d', '5', '6', '7', '8']);
const CODE_EXCLUDED = { 6: 'expired', 7: 'left against medical advice', 8: 'not documented or unable to determine' };
const MAX_LINES = 20000;

const blank = (v) => v === null || v === undefined || String(v).trim() === '';
const say = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const lineList = (xs) => (xs.length <= 8 ? xs.join(', ') : `${xs.slice(0, 8).join(', ')} and ${xs.length - 8} more`);

// "2027-01-05 14:30", "2027-01-05 1430" or "2027-01-05T14:30" -> minutes since the epoch (UTC arithmetic, so no
// time zone moves it); 'UTD' -> 'UTD'; blank -> null; anything else -> undefined.
function stamp(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  if (/^utd$/i.test(s)) return 'UTD';
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):?(\d{2})$/.exec(s);
  if (!m) return undefined;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  if (h > 23 || mi > 59 || mo < 1 || mo > 12 || d < 1) return undefined;
  const t = Date.UTC(y, mo - 1, d, h, mi);
  if (new Date(t).getUTCDate() !== d) return undefined;
  return t / 60000;
}

function median(xs) {
  const a = [...xs].sort((p, q) => p - q);
  const k = a.length >> 1;
  return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2;
}

// parseVisits(text) -> { visits: [{ line, minutes, psych, transfer }], excluded, utd, rejected } or { error }.
export function parseVisits(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const visits = [];
  const excluded = { 6: [], 7: [], 8: [] };
  const utd = [];
  const rejected = [];
  let count = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line) continue;
    count += 1;
    if (count > MAX_LINES) return { error: `Paste at most ${MAX_LINES.toLocaleString('en-US')} visits at a time.` };
    const c = line.split(/[,\t]/).map((x) => x.trim());
    if (c.length < 2 || c.length > 4) {
      return { error: `Line ${i + 1} needs the arrival, the ED departure, the discharge code and, for a psychiatric or mental health diagnosis, "yes", such as 2027-01-05 14:30, 2027-01-05 17:45, 1.` };
    }
    const arr = stamp(c[0]);
    const dep = stamp(c[1]);
    if (arr === undefined || dep === undefined) {
      return { error: `Line ${i + 1}: write each time as a date and a 24-hour time, such as 2027-01-05 14:30, or UTD.` };
    }
    const code = (c[2] ?? '').toLowerCase();
    if (code && !CODES.has(code)) {
      return { error: `Line ${i + 1}: discharge code ${c[2]} is not one of 1, 2, 3, 4a, 4b, 4c, 4d, 5, 6, 7 or 8. Check the value entered.` };
    }
    const flag = (c[3] ?? '').toLowerCase();
    if (flag && !/^(y|yes|n|no|1|0)$/.test(flag)) {
      return { error: `Line ${i + 1}: mark a psychiatric or mental health principal diagnosis as yes or no.` };
    }
    const n = i + 1;
    if (!code) { rejected.push(n); continue; }
    if (CODE_EXCLUDED[code]) { excluded[code].push(n); continue; }
    if (arr === null) { rejected.push(n); continue; }
    if (arr === 'UTD') { utd.push(n); continue; }
    if (dep === null) { rejected.push(n); continue; }
    if (dep === 'UTD') { utd.push(n); continue; }
    const minutes = dep - arr;
    if (minutes < 0) { rejected.push(n); continue; }
    visits.push({ line: n, minutes, psych: /^(y|yes|1)$/.test(flag), transfer: code === '4a' || code === '4d' });
  }
  return { visits, excluded, utd, rejected };
}

function op18(text) {
  if (blank(text)) return { valid: false, message: 'Paste the ED visits, one per line: arrival, ED departure, discharge code and, for a psychiatric or mental health diagnosis, "yes".' };
  const p = parseVisits(text);
  if (p.error) return { valid: false, message: p.error };
  const all = p.visits;
  const strata = [
    ['OP-18a', 'overall', all],
    ['OP-18b', 'excluding psychiatric/mental health and transfer patients', all.filter((v) => !v.psych && !v.transfer)],
    ['OP-18c', 'psychiatric/mental health patients', all.filter((v) => v.psych)],
    ['OP-18d', 'transfer patients (discharge code 4a or 4d)', all.filter((v) => v.transfer)],
  ];
  const notes = [];
  for (const [id, name, xs] of strata) {
    notes.push(xs.length
      ? `${id}, ${name}: median ${say(median(xs.map((v) => v.minutes)))} minutes over ${xs.length} visit${xs.length === 1 ? '' : 's'}.`
      : `${id}, ${name}: no visits.`);
  }
  for (const [code, why] of Object.entries(CODE_EXCLUDED)) {
    if (p.excluded[code].length) notes.push(`Left out, discharge code ${code} (${why}): line${p.excluded[code].length === 1 ? '' : 's'} ${lineList(p.excluded[code])}.`);
  }
  if (p.utd.length) notes.push(`Left out, arrival or departure unable to be determined: line${p.utd.length === 1 ? '' : 's'} ${lineList(p.utd)}.`);
  if (p.rejected.length) notes.push(`Rejected as CMS rejects them (a missing discharge code, arrival or departure, or a departure before the arrival): line${p.rejected.length === 1 ? '' : 's'} ${lineList(p.rejected)}. Check these.`);
  if (!all.length) return { valid: false, message: 'No visit has a time CMS would count. Check the discharge codes and times entered.', notes };
  const m = median(all.map((v) => v.minutes));
  if (all.length % 2 === 0) notes.push('With an even number of visits the median is the average of the two middle times; the manual does not say how to split an even count.');
  return {
    valid: true, measure: 'op18', medianMinutes: m, visits: all.length, abnormal: false,
    strata: Object.fromEntries(strata.map(([id, , xs]) => [id, xs.length ? { median: median(xs.map((v) => v.minutes)), visits: xs.length } : null])),
    band: `OP-18a median ${say(m)} minutes from ED arrival to ED departure over ${all.length} visit${all.length === 1 ? '' : 's'}.`,
    bandLabel: `${say(m)} minutes`,
    notes,
    note: `${EDITION}. Paste only discharged ED visits with an ED E/M code on the manual's OP Table 1.0; arrival is the earliest documented arrival time, and the psychiatric stratum is a principal diagnosis on OP Table 7.01. Lower is better; CMS samples these visits, so a full month's median can differ from the submitted one.`,
  };
}

const COUNT_FIELDS = [
  ['presented', 'number of patients who presented to the ED', 1],
  ['lwbs', 'number who left without being evaluated by a physician, APN or PA', 0],
];
// An entered OP-22 count is checked whichever measure is chosen, so a value outside its range is never passed over.
function countFault(o) {
  for (const [key, name, lo] of COUNT_FIELDS) {
    if (blank(o[key])) continue;
    const x = Number(String(o[key]).trim());
    if (!Number.isInteger(x) || x < lo || x > 10000000) {
      return `The ${name} must be a whole number from ${lo} to 10,000,000. Check the value entered.`;
    }
  }
  return null;
}

function op22(lwbsRaw, presentedRaw) {
  for (const [raw, name] of [[presentedRaw, COUNT_FIELDS[0][1]], [lwbsRaw, COUNT_FIELDS[1][1]]]) {
    if (blank(raw)) return { valid: false, message: `Enter the ${name}.` };
  }
  const lwbs = Number(lwbsRaw);
  const presented = Number(presentedRaw);
  const order = orderFault([['number who left without being seen', lwbs, 'number who presented', presented, 'those who left are counted among those who signed in.']]);
  if (order) return { valid: false, message: order };
  const pct = Math.round((lwbs / presented) * 1000) / 10;
  return {
    valid: true, measure: 'op22', percent: pct, abnormal: false,
    band: `OP-22: ${pct.toFixed(1)}% left without being seen (${lwbs.toLocaleString('en-US')} of ${presented.toLocaleString('en-US')} who presented).`,
    bandLabel: `${pct.toFixed(1)}%`,
    notes: [
      'Presented means signed in to be evaluated for emergency services.',
      'Seen by a resident or intern, or by an institutionally credentialed provider under a physician\'s direct supervision, counts as seen by a physician. APN titles include NP, CRNA, CNS and CNM.',
    ],
    note: `${EDITION}. OP-22 is entered once a year in CMS's Hospital Quality Reporting system from administrative counts, not from claims.`,
  };
}

export function edThroughput(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const measure = String(o.measure ?? '').trim();
  const fault = countFault(o);
  if (fault) return { valid: false, message: fault };
  if (measure === 'op18') return op18(o.visits);
  if (measure === 'op22') return op22(o.lwbs, o.presented);
  return { valid: false, message: 'Choose the measure: OP-18 (median time in the ED) or OP-22 (left without being seen).' };
}
