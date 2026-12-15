// spec-v63 §3 Part B: five deterministic, cited operations calculators. Each
// computes its deadline through lib/deadline.js (OA1) or sets a code-set level
// from the published grid, inherits the spec-v59 safety contract (bad/empty/
// impossible input -> TypeError/RangeError, caught by the renderer's safe()
// wrapper, never an Invalid Date or NaN leak), states the rule and cites it, and
// makes no legal-advice or eligibility judgment (the lib/regulatory.js posture).
//
// Dated constants (appeal day-counts, amount-in-controversy thresholds, the
// timely-filing one-year basis, the CMS-0057-F PA windows, the E/M edition) are
// carried as named, ledger-tracked values; their pa-staleness-ledger.json rows
// keep the check-pa-staleness CI gate guarding them (spec-v63 OA4).

import { num, plural } from './num.js';
import { deadline, parseIsoStrict, addCalendarDaysUtc, addMonthsUtc, fmtUtc } from './deadline.js';
import { diffDays, todayUtc } from './pa/date.js';
import { DATED_AIC } from './partd-appeals-v1503.js';
import { addHours, parseDateTime, formatDeadline } from './state-calendar.js';

// --- 3.1 appeal-deadline — Medicare appeal-level deadline (42 CFR Part 405 I) -
// Each step's filing window (calendar days) and the next level it leads to. The
// amount-in-controversy gate (aicUsd) is the dollar minimum required to reach
// the NEXT level (ALJ and federal court only); annually indexed (CY2026 values).
export const APPEAL_AIC_CY2026 = Object.freeze({ alj: 200, court: 1960 });

export const APPEAL_LEVELS = Object.freeze({
  initial: { label: 'Initial determination', nextLabel: 'Redetermination (MAC)', days: 120, cfr: '42 CFR 405.942', aicUsd: 0 },
  redetermination: { label: 'Redetermination (MAC)', nextLabel: 'Reconsideration (QIC)', days: 180, cfr: '42 CFR 405.962', aicUsd: 0 },
  reconsideration: { label: 'Reconsideration (QIC)', nextLabel: 'ALJ / OMHA hearing', days: 60, cfr: '42 CFR 405.1014', aicUsd: APPEAL_AIC_CY2026.alj },
  alj: { label: 'ALJ / OMHA hearing', nextLabel: 'Medicare Appeals Council review', days: 60, cfr: '42 CFR 405.1102', aicUsd: 0 },
  council: { label: 'Medicare Appeals Council review', nextLabel: 'Federal district court', days: 60, cfr: '42 CFR 405.1136', aicUsd: APPEAL_AIC_CY2026.court },
});

// spec-v1503 backfill: every level counts from RECEIPT of the notice, and 42 CFR 405.942(a)(1),
// 405.962(a)(1), 405.1002(a)(3), 405.1102(a)(2) and 405.1136(c)(2) presume receipt "5 calendar days after
// the date of the notice, unless there is evidence to the contrary". This counted from the notice date
// itself, so every deadline it printed was 5 days early. A later receipt date can be entered with proof.
// The amounts in controversy are set per calendar year of FILING (Federal Register 2026-19016 applies the
// CY2027 amounts to requests filed on or after January 1, 2027), so the year of the deadline picks them.
export function appealDeadline({ level, decisionDate, receivedDate, now }) {
  const step = APPEAL_LEVELS[String(level)];
  if (!step) return null;
  const notice = parseIsoStrict(String(decisionDate ?? '').trim(), 'decision date');
  let receipt = addCalendarDaysUtc(notice, 5);
  let receiptPresumed = true;
  if (receivedDate !== undefined && receivedDate !== null && String(receivedDate).trim() !== '') {
    const r = parseIsoStrict(String(receivedDate).trim(), 'receipt date');
    if (r < notice) throw new RangeError('receipt date cannot come before the notice date');
    receipt = r;
    receiptPresumed = false;
  }
  const d = deadline({ anchor: fmtUtc(receipt), days: step.days, basis: 'calendar', now });
  let aicUsd = null;
  let aicEdition = null;
  if (step.aicUsd) {
    const year = Number(d.deadline.slice(0, 4));
    const row = DATED_AIC[`medicare-aic-${year}`];
    const key = String(level) === 'council' ? 'court' : 'alj';
    if (row) { aicUsd = row.values[key]; aicEdition = row.edition; }
    else aicEdition = `not yet published for ${year}`;
  }
  return {
    completedLevel: step.label,
    nextLevel: step.nextLabel,
    windowDays: step.days,
    receiptDate: fmtUtc(receipt),
    receiptPresumed,
    deadline: d.deadline,
    daysRemaining: d.daysRemaining,
    pastDue: d.pastDue,
    aicUsd,
    aicEdition,
    cfr: step.cfr,
  };
}

// --- 3.2 timely-filing — claim timely-filing deadline (42 CFR 424.44) --------
// Medicare: one calendar year after the date of service -- the same date a year later, and a February 29
// service is due February 28 (Pub. 100-04 Ch. 1 70.1). Any other payer's limit is user-supplied (no payer
// directory is shipped or browsable).
// spec-v2013: this was 365 days, one day short for every service date whose year ahead holds a February 29
// (2027-06-15 was due 2028-06-14, not 2028-06-15). denial-next-step already counted it as 12 months.
export function timelyFiling({ serviceDate, payer, customLimitDays, basis = 'calendar', now }) {
  const p = String(payer);
  let days;
  // spec-v1220: Medicare's one calendar year is statutory, so a custom limit
  // rightly cannot override it -- but a caller who supplied one got 365 back with
  // no word, and the agent-surface label said "overrides the payer default". A
  // value that was given and not used has to be said out loud (rule 21).
  const suppliedLimit = typeof customLimitDays === 'number' && Number.isFinite(customLimitDays)
    ? customLimitDays : null;
  let unusedLimitNote = null;
  if (p === 'medicare') {
    const dos = parseIsoStrict(String(serviceDate ?? '').trim(), 'date of service');
    days = diffDays(addMonthsUtc(dos, 12), dos);
    if (suppliedLimit !== null) {
      unusedLimitNote = `The filing limit of ${suppliedLimit} ${plural(suppliedLimit, 'day')} entered was not used:`
        + ' the Medicare limit is one calendar year after the date of service and is set by'
        + ' 42 CFR 424.44, not by the plan.';
    }
  } else {
    if (typeof customLimitDays !== 'number' || !Number.isFinite(customLimitDays)
        || !Number.isInteger(customLimitDays) || customLimitDays <= 0) {
      throw new TypeError('custom limit days must be a positive integer for a non-Medicare payer');
    }
    days = customLimitDays;
  }
  const d = deadline({ anchor: serviceDate, days, basis: basis === 'business' ? 'business' : 'calendar', now });
  return {
    windowDays: days,
    medicare: p === 'medicare',
    deadline: d.deadline,
    daysRemaining: d.daysRemaining,
    pastDue: d.pastDue,
    basis: d.basis,
    unusedLimitNote,
  };
}

// --- 3.3 em-mdm — 2021 E/M level by Medical Decision Making (AMA CPT) ---------
// Level set by 2 of 3 of: problems addressed, data reviewed/analyzed, risk. Each
// element is graded 2..5 (straightforward/low/moderate/high). The MDM level is
// the highest level met or exceeded by at least two of the three elements
// (minimum 2 = straightforward). em-mdm covers the MDM path; em-time the time
// path -- the two ways a 2021 office/outpatient visit level is set.
const EM_CODES = Object.freeze({
  2: { newCode: '99202', estCode: '99212', mdm: 'Straightforward' },
  3: { newCode: '99203', estCode: '99213', mdm: 'Low' },
  4: { newCode: '99204', estCode: '99214', mdm: 'Moderate' },
  5: { newCode: '99205', estCode: '99215', mdm: 'High' },
});

export function emMdm({ problems, data, risk }) {
  num('problems', problems, { min: 2, max: 5 });
  num('data', data, { min: 2, max: 5 });
  num('risk', risk, { min: 2, max: 5 });
  const p = Math.round(problems);
  const dt = Math.round(data);
  const rk = Math.round(risk);
  const vals = [p, dt, rk];
  let level = 2;
  for (let L = 5; L >= 2; L -= 1) {
    if (vals.filter((v) => v >= L).length >= 2) { level = L; break; }
  }
  // The two elements at or above the level are the qualifying pair; any element
  // below the level is the limiting element (the "2 of 3" driver).
  const names = ['problems', 'data', 'risk'];
  const limiting = names.filter((_, i) => vals[i] < level);
  const code = EM_CODES[level];
  return {
    level,
    mdm: code.mdm,
    newCode: code.newCode,
    estCode: code.estCode,
    limitingElements: limiting,
  };
}

// --- 3.4 pa-turnaround — prior-authorization decision-deadline (CMS-0057-F) ---
// Impacted-payer standard PA decisions within 7 calendar days; expedited within
// 72 hours (effective 2026). Commercial/ERISA windows are user-supplied.
export const PA_TURNAROUND_CMS0057 = Object.freeze({ standardDays: 7, expeditedHours: 72 });

// spec-v1503 backfill: the CMS-0057-F windows cover medical items and services only -- they "do not
// apply to prior authorization decisions for drugs" -- and QHP issuers on the federal Marketplace are not
// subject to them (CMS-0057-F fact sheet). An expedited request is 72 HOURS from when it arrived, so with a
// request time the deadline is given as a date and time.
export const PA_TURNAROUND_SCOPE = 'These windows cover medical items and services, not drugs (Part D and Part B drugs have their own clocks), and do not apply to Marketplace (QHP) plans on the federal exchange. Medicare Advantage extensions and Part B drug windows: see the Medicare Advantage coverage decision clock.';
export function paTurnaround({ requestDate, type, customDays, requestTime, now }) {
  const t = String(type);
  let days;
  let windowLabel;
  // spec-v1220: `customDays` is read only on the 'custom' branch, so a window
  // supplied alongside 'standard' or 'expedited' was discarded in silence.
  const suppliedDays = typeof customDays === 'number' && Number.isFinite(customDays)
    ? customDays : null;
  const unusedWindowNote = (suppliedDays !== null && t !== 'custom')
    ? `The plan-specified window of ${suppliedDays} ${plural(suppliedDays, 'day')} entered was not used:`
      + ` the ${t} window is the one CMS-0057-F sets. Choose the plan-specified request type to use it.`
    : null;
  if (t === 'standard') {
    days = PA_TURNAROUND_CMS0057.standardDays;
    windowLabel = '7 calendar days (CMS-0057-F standard)';
  } else if (t === 'expedited') {
    days = PA_TURNAROUND_CMS0057.expeditedHours / 24; // 72 h = 3 calendar days
    windowLabel = '72 hours (CMS-0057-F expedited)';
  } else if (t === 'custom') {
    if (typeof customDays !== 'number' || !Number.isFinite(customDays)
        || !Number.isInteger(customDays) || customDays <= 0) {
      throw new TypeError('custom days must be a positive integer for a plan-specified window');
    }
    days = customDays;
    windowLabel = `${customDays} ${plural(customDays, 'day')} (plan-specified)`;
  } else {
    return null;
  }
  const d = deadline({ anchor: requestDate, days, basis: 'calendar', now });
  let deadlineTime = null;
  let deadlineText = null;
  const tm = String(requestTime ?? '').trim();
  if (t === 'expedited' && tm) {
    const w = parseDateTime(`${String(requestDate).trim()}T${tm}`);
    if (w === null) throw new RangeError('request time must be HH:MM');
    const end = addHours(w, PA_TURNAROUND_CMS0057.expeditedHours).endWall;
    deadlineTime = new Date(end).toISOString().slice(0, 16);
    deadlineText = formatDeadline(w, end, 'receipt');
  }
  return {
    windowLabel,
    windowDays: days,
    deadline: d.deadline,
    deadlineTime,
    deadlineText,
    daysRemaining: d.daysRemaining,
    pastDue: d.pastDue,
    unusedWindowNote,
    scopeNote: PA_TURNAROUND_SCOPE,
  };
}

// --- 3.5 overpayment-60day — 60-day report-and-return clock (ACA 6402) --------
// 42 CFR 401.305 / 42 U.S.C. 1320a-7k(d), as amended by the CY 2025 PFS final rule (89 FR 97710, effective
// January 1, 2025; re-read in the eCFR October 7, 2026): an overpayment is identified when the person knowingly
// receives or retains it (the False Claims Act standard, 401.305(a)(2)), and must be reported and returned
// within 60 days of identification (b)(1)(i). A timely, good-faith investigation of related overpayments
// suspends the deadline from the day it begins until the earlier of its conclusion (the aggregate amount
// calculated) or 180 days after identification (b)(3); then only the rest of the 60 days remains (the rule's
// preamble: an investigation begun on day 20 leaves 40 days after the suspension ends). States the rule's
// deadline only; makes no judgment that an overpayment occurred or that an investigation was timely.
export function overpayment60Day({ identificationDate, investigationStart, investigationEnd, now }) {
  const d = deadline({ anchor: identificationDate, days: 60, basis: 'calendar', now });
  const base = {
    identificationDate: d.anchor,
    deadline: d.deadline,
    daysRemaining: d.daysRemaining,
    pastDue: d.pastDue,
    suspended: false,
  };
  const startStr = String(investigationStart ?? '').trim();
  const endStr = String(investigationEnd ?? '').trim();
  if (!startStr) {
    if (endStr) throw new RangeError('Enter the date the investigation began: the suspension runs from that day.');
    return base;
  }
  const id = parseIsoStrict(d.anchor, 'identification date');
  const start = parseIsoStrict(startStr, 'investigation start');
  const used = diffDays(start, id);
  if (used < 0) throw new RangeError('The investigation began before the overpayment was identified: enter the date it began after identification, or leave it blank.');
  if (used >= 60) {
    return { ...base, suspensionNote: `The investigation began on ${fmtUtc(start)}, day ${used} after identification, on or after the 60-day deadline (${d.deadline}): it does not suspend that deadline.` };
  }
  const cap = addCalendarDaysUtc(id, 180);
  let end = cap;
  let concluded = false;
  if (endStr) {
    const e = parseIsoStrict(endStr, 'investigation conclusion');
    if (diffDays(e, start) < 0) throw new RangeError('The investigation concluded before it began: check the two dates.');
    if (diffDays(e, cap) < 0) { end = e; concluded = true; }
  }
  const left = 60 - used;
  const due = addCalendarDaysUtc(end, left);
  const today = todayUtc(now);
  return {
    ...base,
    suspended: true,
    investigationStart: fmtUtc(start),
    daysUsedBeforeSuspension: used,
    suspensionEnds: fmtUtc(end),
    suspensionEndsBy: concluded ? 'conclusion' : (endStr ? 'day 180 (the investigation ran past it)' : 'day 180 (no conclusion date entered)'),
    daysLeftAfterSuspension: left,
    deadline: fmtUtc(due),
    daysRemaining: diffDays(due, today),
    pastDue: diffDays(due, today) < 0,
  };
}
