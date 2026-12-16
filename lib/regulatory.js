// HIPAA / regulatory deadline math. Deterministic date arithmetic only;
// no judgment about whether a breach occurred.
//
// HIPAA Breach Notification Rule (45 CFR 164.404, 164.406, 164.408):
//   - Discovery date = first day on which the breach is known, or by
//     exercising reasonable diligence would have been known, to the
//     covered entity (45 CFR 164.404(a)(2)).
//   - Individual notice: "without unreasonable delay" and in no case later
//     than 60 calendar days after discovery (164.404(b)).
//   - Media notice: for a breach "involving more than 500 residents of a State or
//     jurisdiction" (164.406(a)), same 60-day deadline (164.406(b)). Corrected
//     October 9, 2026: the tile required it at 500 or more individuals in total,
//     which is the HHS threshold (164.408(b)), not the media one: wrong at exactly
//     500, and wrong for a breach spread over several states with no state above
//     500. `largestStateResidents` (the most affected residents in any one state or
//     jurisdiction) now decides it; without it, above 500 in total it "depends".
//   - HHS Secretary notice:
//       * >= 500 individuals: contemporaneously with individual notice
//         (no later than 60 days after discovery) (164.408(b)).
//       * < 500 individuals: annual log, due no later than 60 days after
//         the end of the calendar year in which the breach was discovered
//         (164.408(c)).
//
// Returned dates are ISO YYYY-MM-DD strings in UTC; the regulation uses
// "calendar days" without a timezone qualifier, so the calculator treats
// the discovery date as UTC midnight to avoid DST/locale drift.
//
// spec-v63 OA1: the UTC-midnight date primitives now live in lib/deadline.js
// (the shared regulatory-deadline engine); breach-clock consumes them so its
// 60-calendar-day math runs through the same audited code path as every other
// ops deadline tile. The result is byte-identical to the prior inline version
// (regression-pinned by test/unit/regulatory.test.js).

import { parseIsoStrict, fmtUtc as fmt, addCalendarDaysUtc as addDaysUtc } from './deadline.js';

export function breachNotificationDeadlines({ discoveryDate, affectedIndividuals, largestStateResidents }) {
  const start = parseIsoStrict(discoveryDate, 'discoveryDate');
  if (typeof affectedIndividuals !== 'number' || !Number.isFinite(affectedIndividuals)
      || affectedIndividuals < 0 || !Number.isInteger(affectedIndividuals)) {
    throw new TypeError('affected individuals must be a non-negative integer');
  }

  // 60 calendar days after discovery, inclusive of the discovery date as day 0.
  // 164.404(b) wording: "in no case later than 60 calendar days after the
  // discovery". We surface the deadline date itself.
  const day60 = addDaysUtc(start, 60);

  // HHS annual log (sub-500 breaches): due 60 days after the end of the
  // calendar year of discovery.
  const yearEnd = new Date(Date.UTC(start.getUTCFullYear(), 11, 31));
  const hhsAnnual = addDaysUtc(yearEnd, 60);

  const isLarge = affectedIndividuals >= 500;
  // Media: more than 500 residents of ONE state or jurisdiction.
  const stateGiven = largestStateResidents !== undefined && largestStateResidents !== null && String(largestStateResidents).trim() !== '';
  let media; // 'required' | 'not-required' | 'depends'
  if (stateGiven) {
    const n = Number(largestStateResidents);
    if (!Number.isInteger(n) || n < 0) throw new TypeError('the residents of one state must be a non-negative integer');
    if (n > affectedIndividuals) throw new RangeError('the residents of one state cannot exceed the affected individuals');
    media = n > 500 ? 'required' : 'not-required';
  } else media = affectedIndividuals > 500 ? 'depends' : 'not-required';
  const mediaNote = media === 'required' ? 'Media notice is required: more than 500 affected residents of one state or jurisdiction (45 CFR 164.406(a)).'
    : media === 'depends' ? `Media notice depends on where they live: it is required only if more than 500 of them are residents of one state or jurisdiction (45 CFR 164.406(a)). Enter the most affected residents in any one state; if it is required, the deadline is ${fmt(day60)}.`
    : 'Media notice is not required: no state or jurisdiction has more than 500 affected residents (45 CFR 164.406(a)).';
  const recipients = ['Affected individual(s) (45 CFR 164.404(b))'];
  if (media === 'required') recipients.push('Prominent media outlets serving the state/jurisdiction (45 CFR 164.406(b))');
  if (media === 'depends') recipients.push('Prominent media outlets, only if more than 500 affected residents are in one state or jurisdiction (45 CFR 164.406(a))');
  if (isLarge) recipients.push('HHS Secretary, contemporaneously with individual notice (45 CFR 164.408(b))');
  else recipients.push(`HHS Secretary, via the annual log (45 CFR 164.408(c)) due ${fmt(hhsAnnual)}`);

  return {
    discoveryDate: fmt(start),
    individualNoticeDeadline: fmt(day60),
    mediaNoticeDeadline: media === 'required' ? fmt(day60) : null,
    mediaNotice: media,
    mediaNote,
    hhsNoticeDeadline: isLarge ? fmt(day60) : fmt(hhsAnnual),
    affectedIndividuals,
    threshold: isLarge ? '>=500 individuals: HHS is notified with the individuals' : '<500 individuals: annual log to HHS',
    recipients,
    citation: '45 CFR §§164.404, 164.406, 164.408.',
    note: 'This calculator surfaces the regulatory deadline only. The Privacy Rule requires "without unreasonable delay" — covered entities should not wait until day 60 if notice can reasonably be sent sooner.',
  };
}

// --- spec-v63 OA3: generator completeness linting -------------------------
// The v52 document linter (pa-lint) is the sanctioned §3 tile shape that checks
// a document against a rule's required elements. OA3 extends that pattern at
// small scale to the other generators: each one's required elements are carried
// here as data with the governing CFR anchor, and `lintGenerator(kind, present)`
// returns one finding per element (present / missing) so the renderer can show
// "completeness check: what's missing to satisfy the rule." Pure: no I/O, no
// clock; it validates structure, it does not adjudicate or give legal advice.
// 45 CFR 164.524(b)(2): how long a covered entity has to act on a right-of-access request. The HIPAA Privacy
// Rule final rule of November 19, 2026 (91 FR 74848, FR Doc. 2026-23429; read December 8, 2026) revised it
// "as soon as practicable, but no later than 15 calendar days after receipt of the request", with "only one"
// extension "by no more than 30 calendar days", and a shorter federal or state period "deemed practicable"
// (b)(2)(iii). Effective January 19, 2027; "Persons subject to this regulation must comply ... by July 19,
// 2027." Before then the text in force was 30 days with one 30-day extension.
export const ROA_AMENDED_EFFECTIVE = '2027-01-19';
export const ROA_AMENDED_COMPLIANCE = '2027-07-19';
// roaResponseTerms('YYYY-MM-DD') -> { amended, days, extension, ask }: the window a request dated that day asks for.
export function roaResponseTerms(iso) {
  if (String(iso) >= ROA_AMENDED_COMPLIANCE) {
    return { amended: true, days: 15, extension: 30,
      ask: 'Please act on this request as soon as practicable, and no later than 15 calendar days after you receive it (45 CFR 164.524(b)(2)). If you cannot, you may take one extension of no more than 30 calendar days by telling me in writing, within those 15 days, the reasons for the delay and the date you will act.' };
  }
  return { amended: false, days: 30, extension: 30,
    ask: 'Please respond within 30 days. If you must extend, you may take one additional 30 days with written notice.' };
}

export const GENERATOR_ELEMENTS = Object.freeze({
  // 45 CFR 164.508(c)(1): the core elements of a valid HIPAA authorization.
  'hipaa-auth': {
    title: '45 CFR 164.508(c) authorization core elements',
    elements: [
      { key: 'phi', label: 'Specific, meaningful description of the PHI to be used or disclosed', anchor: '45 CFR 164.508(c)(1)(i)' },
      { key: 'discloser', label: 'The person(s) authorized to make the use or disclosure', anchor: '45 CFR 164.508(c)(1)(ii)' },
      { key: 'recipient', label: 'The person(s) to whom the disclosure may be made', anchor: '45 CFR 164.508(c)(1)(iii)' },
      { key: 'purpose', label: 'A description of each purpose of the use or disclosure', anchor: '45 CFR 164.508(c)(1)(iv)' },
      { key: 'expiration', label: 'An expiration date or expiration event', anchor: '45 CFR 164.508(c)(1)(v)' },
      { key: 'individual', label: 'Signature of the individual (or personal representative) and date', anchor: '45 CFR 164.508(c)(1)(vi)' },
    ],
  },
  // 45 CFR 164.524: the practical elements of a right-of-access request.
  'hipaa-roa': {
    title: '45 CFR 164.524 right-of-access request elements',
    elements: [
      { key: 'individual', label: 'The individual (and identifier) making the request', anchor: '45 CFR 164.524(b)(1)' },
      { key: 'entity', label: 'The covered entity / record holder addressed', anchor: '45 CFR 164.524(b)(1)' },
      { key: 'records', label: 'The designated record set / specific records requested', anchor: '45 CFR 164.524(a)(1)' },
      { key: 'format', label: 'The form and format requested', anchor: '45 CFR 164.524(c)(2)' },
      { key: 'delivery', label: 'Where and how to send the records', anchor: '45 CFR 164.524(c)(3)' },
    ],
  },
  // 42 CFR 405.944(b): the content a Medicare redetermination request must
  // contain (the appeal-letter generator's required elements).
  // spec-v2035: re-read in the eCFR on December 15, 2026. (b)(4) is "The name of the party or the
  // representative of the party", not the reason for disagreeing, and (b)(3) needs the service AND "the
  // specific date(s) of the service"; the diagnosis row cited 405.940, which lists no content. The check
  // passed a letter with a service and no date, and never asked who was filing.
  'appeal-letter': {
    title: '42 CFR 405.944(b) redetermination request elements',
    elements: [
      { key: 'name', label: 'Beneficiary / patient name', anchor: '42 CFR 405.944(b)(1)' },
      { key: 'memberId', label: 'Medicare / member number', anchor: '42 CFR 405.944(b)(2)' },
      { key: 'service', label: 'The specific service(s) or item(s) at issue', anchor: '42 CFR 405.944(b)(3)' },
      { key: 'dates', label: 'The specific date(s) of the service', anchor: '42 CFR 405.944(b)(3)' },
      { key: 'party', label: 'The name of the party filing, or the party\'s representative', anchor: '42 CFR 405.944(b)(4)' },
    ],
  },
  // 45 CFR 164.404(c)(1): the required content of an individual breach notice.
  'breach-notice': {
    title: '45 CFR 164.404(c)(1) breach-notice content elements',
    elements: [
      { key: 'what', label: 'A brief description of what happened, incl. the breach and discovery dates', anchor: '45 CFR 164.404(c)(1)(A)' },
      { key: 'types', label: 'The types of unsecured PHI involved', anchor: '45 CFR 164.404(c)(1)(B)' },
      { key: 'steps', label: 'Steps individuals should take to protect themselves', anchor: '45 CFR 164.404(c)(1)(C)' },
      { key: 'mitigation', label: 'What the covered entity is doing to investigate, mitigate, and protect', anchor: '45 CFR 164.404(c)(1)(D)' },
      { key: 'contact', label: 'Contact procedures (toll-free number, email, website, or postal address)', anchor: '45 CFR 164.404(c)(1)(E)' },
    ],
  },
});

export function lintGenerator(kind, present) {
  const spec = GENERATOR_ELEMENTS[String(kind)];
  if (!spec) return null;
  let set;
  if (present instanceof Set) set = present;
  else if (Array.isArray(present)) set = new Set(present);
  else set = new Set(Object.keys(present || {}).filter((k) => present[k]));
  const findings = spec.elements.map((e) => ({
    key: e.key, label: e.label, anchor: e.anchor, present: set.has(e.key),
  }));
  const missing = findings.filter((f) => !f.present);
  return { title: spec.title, findings, missing, complete: missing.length === 0 };
}
