// spec-v53 §4.1: the single source of truth for Sophie's numeric helpers.
//
// Before v53, `r1`/`r2`/`r3` and `num()` were declared identically in both
// `lib/clinical.js` and `lib/clinical-v5.js`. They agreed, but nothing kept
// them agreeing -- a future rounding fix applied to one copy would silently
// diverge the other, so two tiles could round the same intermediate
// differently (spec-v53 §2.4, a latent correctness bug). They now live here and
// are imported everywhere; no other module re-declares them.
//
// The signatures of `r1`/`r2`/`r3`/`num` are byte-identical to the old copies,
// so no clinical result moves (spec-v53 §4.1 / §5 acceptance: valid-input
// outputs are unchanged). `fmt()` is new -- the display guard that keeps
// `NaN` / `undefined` / `Infinity` out of rendered output (spec-v53 §3.2).

// Overflow guard (spec-v183 §4.5, MCP fuzz battery): for any clinical-range `n`
// the scaled rounding is finite and the result is byte-identical to the pre-v53
// copies, so no valid result moves. Only a float64-saturating magnitude (|n| >=
// ~1e305, never a real measurement) would overflow `n * scale` to +/-Infinity;
// there the rounding is already a no-op, so we return `n` unchanged rather than
// leak an `Infinity` token into an interpolated band string.
const safeRound = (n, scale) => {
  const x = Math.round(n * scale) / scale;
  return Number.isFinite(x) ? x : n;
};
export const r1 = (n) => safeRound(n, 10);
export const r2 = (n) => safeRound(n, 100);
export const r3 = (n) => safeRound(n, 1000);

// spec-v1170: is (y, mo, d) a real day on the calendar?
//
// This is the one rule this file exists to hold once, because it had been
// written four times and only one copy was right. `new Date(2026, 12, 45)` and
// `Date.UTC(2026, 12, 45)` do not fail on a month of 13 or a day of 45 -- they
// ROLL OVER, silently, to 2027-02-14. So a shape test (`\d{4}-\d{2}-\d{2}`)
// followed by a Date constructor accepts every impossible date there is and
// answers from a different one:
//
//   rosendaal-ttr  one line typed 2026-02-30 in a 20-day INR record
//                  -> "TTR 88.3% -- 53 of 60 days in range"   (was 80% of 20)
//   preg-dating    LMP 2026-13-45 -> EDD 2027-11-21, redate by the ultrasound
//
// `lib/deadline.js`'s parseIsoStrict was the copy that got it right, by
// round-tripping the components back out of the Date. Counting the days in the
// month says the same thing without constructing anything, and says it for the
// two parsers that accept shapes parseIsoStrict does not (`2026-3-4`,
// `3/14/2026`).
// And spec-v1171: the YEAR is the third way the same constructor lies. `new
// Date(1, 0, 1)` and `Date.UTC(1, 0, 1)` are both 1901 -- the legacy two-digit
// -year rule applies to every year 0-99, including one written `0001`. So a
// calendar check that stops at the month length hands back a date nine hundred
// years from the one it was given, which is the rollover again with a bigger
// stride. spec-v1170's first version did exactly that, because the round-trip
// it replaced had been catching it.
//
// The floor is not 100 but 1900, and the ceiling 2100, because these are
// clinical and billing dates: a Medicare filing clock, a restraint order, an
// LMP. A date outside that window is a typo, and rule 5 says name it rather than
// compute a notice deadline in 1823.
export const DATE_MIN_YEAR = 1900;
export const DATE_MAX_YEAR = 2100;

// Two questions, kept apart so a refusal can say which one failed: 30 February
// is not a date, and 1 April 1823 is a date that is not one of these.
export function inDateWindow(y) {
  return Number.isInteger(y) && y >= DATE_MIN_YEAR && y <= DATE_MAX_YEAR;
}

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function isRealYmd(y, mo, d) {
  if (!Number.isInteger(y) || !Number.isInteger(mo) || !Number.isInteger(d)) return false;
  if (!inDateWindow(y)) return false;
  if (mo < 1 || mo > 12 || d < 1) return false;
  const leap = mo === 2 && ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0);
  return d <= (leap ? 29 : DAYS_IN_MONTH[mo - 1]);
}

// Which of the three tests a date string fails: null when it passes.
// 'shape' -> not YYYY-MM-DD. 'window' -> a real date, outside 1900-2100.
// 'calendar' -> the right shape and not a day that exists.
// spec-v1751: 'YYYY-MM-DDTHH:MM' (a datetime-local value, or with a space) -> a wall-clock instant in UTC ms,
// or null for anything else: a bad shape, a date off the calendar, an hour past 23 or a minute past 59, or a year
// outside the house window. Twelve libraries carried their own copy of this (spec-v1750 found none had the window);
// one rule now.
export function wallClockUtc(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})$/.exec(String(v ?? '').trim());
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const t = Date.UTC(y, mo - 1, d, h, mi);
  const back = new Date(t);
  if (!inDateWindow(y) || back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d || h > 23 || mi > 59) return null;
  return t;
}

export function ymdFault(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!m) return 'shape';
  if (!inDateWindow(Number(m[1]))) return 'window';
  return isRealYmd(Number(m[1]), Number(m[2]), Number(m[3])) ? null : 'calendar';
}

// The strict `YYYY-MM-DD` form of the same rule: the shape AND the calendar.
// Returns { y, mo, d } or null. Callers that need a different shape (a
// single-digit month, a US-format date) call isRealYmd on their own parts.
export function ymd(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  return isRealYmd(y, mo, d) ? { y, mo, d } : null;
}

// spec-v1170: the same question for a moment in time rather than a day.
//
// `new Date(x)` will parse almost anything the engine feels like -- `3/14/2026`,
// `March 14 2026`, `2026` -- and hand back a timestamp. The browser can only
// ever send the `datetime-local` shape, so the tiles that take a timestamp had
// never met the others; an agent could, and `restraint-timer` answered
// `3/14/2026` with a face-to-face deadline of 06:00 UTC -- a time of day nobody
// entered, on a clock that 42 CFR 482.13(e) counts in hours.
//
// So: the shape the control produces, the calendar checked, and the clock in
// range. Returns a Date or null. A bare offset-less string stays LOCAL, which is
// what `datetime-local` means and what the bedside reader typed.
// spec-v1172: `zoned` says whether the caller gave an offset, and it is the
// half that matters on the way OUT. A `datetime-local` control emits no offset,
// so `2026-05-19T12:00` is a wall clock -- and a tile that answers it with
// `toISOString()` prints a time in a frame the reader never used. The bedside
// clocks did: a restraint ordered at noon showed a 4-hour CMS renewal due at
// "2026-05-19T21:00:00.000Z", which is 16:00 on the reader's own clock.
// Carry the frame through: an instant in, an instant out; a wall clock in, the
// same wall clock out.
export function parseStamp(s) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?$/
    .exec(String(s).trim());
  if (!m) return null;
  const [y, mo, d, hh, mi] = [1, 2, 3, 4, 5].map((i) => Number(m[i]));
  const ss = m[6] === undefined ? 0 : Number(m[6]);
  if (!isRealYmd(y, mo, d) || hh > 23 || mi > 59 || ss > 59) return null;
  const zoned = Boolean(m[7]);
  const dt = zoned
    ? new Date(`${m[1]}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}T${m[4]}:${m[5]}:${String(ss).padStart(2, '0')}${m[7]}`)
    : new Date(y, mo - 1, d, hh, mi, ss);
  return Number.isNaN(dt.getTime()) ? null : { date: dt, zoned };
}

export function localTimestamp(s) {
  const p = parseStamp(s);
  return p ? p.date : null;
}

const pad = (n) => String(n).padStart(2, '0');

// The wall-clock form of a Date, in the same shape a `datetime-local` control
// emits and this file's own parser accepts, so a tile's answer round-trips back
// into its own input.
export function wallClock(dt) {
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`
    + `T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

// How a computed moment is written back out, in the frame it was given in.
// `zoned` is parseStamp's flag for the timestamp the calculation started from.
export function stampOut(dt, zoned) {
  return zoned ? dt.toISOString() : wallClock(dt);
}

// spec-v184 §4.5: US-format an ISO `yyyy-mm-dd` date for display. The string is
// parsed directly (no `Date` round-trip, so no timezone shift) and a non-ISO
// input is returned unchanged. The canonical/ISO value the compute returns is
// never altered -- only its rendered presentation. `usDate` -> MM/DD/YYYY (the
// numeric US convention); `usDateLong` -> "Mon D, YYYY" (US business-letter).
const US_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function usDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
  return m ? `${m[2]}/${m[3]}/${m[1]}` : String(iso);
}
export function usDateLong(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
  if (!m) return String(iso);
  return `${US_MONTHS[Number(m[2]) - 1] || m[2]} ${Number(m[3])}, ${m[1]}`;
}

// Validate a numeric input. Throws TypeError on a non-finite value and
// RangeError when out of [min, max].
//
// spec-v1015: these two messages are READER-FACING. Every view wraps its
// renderer in a `safe()` that prints `err.message` into the answer region, so
// "weightKg out of range [0.3, 500]" and "gcs must be a finite number" were what
// a nurse saw when a value was implausible -- a refusal in the words of a stack
// trace, from the tool that is supposed to be the plain-language one. The
// refusals themselves were right; only the language was wrong.
//
// The name is the caller's argument name and there are 695 distinct ones, so it
// is spaced at camelCase boundaries rather than translated: `weightKg` becomes
// "weight kg", `deductibleRemainingCents` becomes "deductible remaining cents".
// Imperfect for an acronym (`scr` stays `scr`), never misleading, and the
// sentence around it now carries the meaning. The thrown TYPES are unchanged --
// the suites assert RangeError and TypeError, not the wording.
function readable(name) {
  return String(name)
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    // A camel segment that is an ordinary word ("Kg", "Remaining") reads better
    // lowercased mid-sentence; a run of capitals is an acronym (ULN, BMI) and is
    // left exactly as the caller wrote it.
    .replace(/\b([A-Z])([a-z]+)\b/g, (m, a, rest) => a.toLowerCase() + rest)
    .replace(/\s+/g, ' ')
    .trim();
}
// spec-v1785: `computed: true` says the value being guarded is one this library worked out, not one the
// reader typed. 252 call sites guard a computed quantity with this helper, and the sentence they produced
// ended "Check the value entered" -- about a number nobody entered. A reader who typed a hemoglobin was
// told "cardiac output must be between 0 and 30. Check the value entered"; one who typed an arterial pH was
// told "kcorr must be between 0 and 20". The quantity is not on their screen and the instruction points at
// nothing. With `computed`, the sentence says where the number came from and sends them to the values they
// can actually change.
export function num(name, v, { min = -Infinity, max = Infinity, computed = false } = {}) {
  // `readable()` exists to make an argument NAME presentable, spacing it at camelCase boundaries (see the
  // note above it). A `computed` label is not an argument name -- it is the reader's name for the quantity,
  // written out -- so it is passed through as given. Run through `readable()` it came out as "the p H
  // corrected potassium", "the a MAP score" and "the salazar corcoran creatinine clearance": proper nouns
  // lowercased and acronyms split. A label here is prose, and the caller writes it the way it should read.
  const label = computed ? String(name).trim() : readable(name);
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new TypeError(`${label} must be a number.`);
  if (v < min || v > max) {
    const bounds = (min > -Infinity && max < Infinity) ? `between ${min} and ${max}`
      : (max < Infinity ? `no more than ${max}` : `at least ${min}`);
    if (computed) {
      const span = (min > -Infinity && max < Infinity) ? `${min} to ${max}`
        : (max < Infinity ? `up to ${max}` : `${min} or more`);
      throw new RangeError(`${label} works out to ${r1(v)}, which is outside the range this tool reports `
        + `(${span}). Check the values entered.`);
    }
    throw new RangeError(`${label} must be ${bounds}. Check the value entered.`);
  }
  return v;
}

// spec-v53 §3.2 / §4.1: the display guard. Every numeric result a renderer
// interpolates into a string must pass through here, so a `null` / `undefined`
// / non-finite value becomes the caller-supplied `fallback` string instead of
// leaking the literal token `NaN` / `undefined` / `Infinity` to the user.
//
//   fmt(2.345, { digits: 2, unit: 'mL/hr' })    -> "2.35 mL/hr"
//   fmt(null,  { fallback: '(enter SBP)' })      -> "(enter SBP)"
//   fmt(Infinity, { fallback: '(check inputs)' })-> "(check inputs)"
//   fmt(7,     { unit: 'mmHg' })                 -> "7 mmHg"
//
// `digits` (default null) applies a fixed number of decimals via toFixed;
// null leaves the number as-is. `unit` is appended with a leading space only
// when a value is actually shown.
// spec-v1851: a quantity of five or more digits, with the thousands separator
// the rest of the catalog prints.
//
// At four digits the eye reads an ungrouped figure correctly: 1050 mg is 1050
// mg. At five it cannot count the digits, and a dose of "15000 mg" sits one
// glance away from 1500 and 150000. Thirty-one quantities that wide are already
// printed grouped here, which is what the house style is; these are the ones
// that escaped it. Three tools wrote the figure grouped in their own source and
// printed it bare to the reader, in cdi-severity's case in the same sentence as
// "the 15,000 threshold".
//
// Leaves a figure of four digits or fewer alone, and leaves anything that is not
// a finite number alone, so a caller can pass a reading straight through.
export function grouped(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return value;
  if (Math.abs(value) < 10000) return value;
  return value.toLocaleString('en-US', { maximumFractionDigits: 20 });
}

// spec-v1982: a figure written the way a reader writes it, never in JavaScript's exponent form.
//
// A number interpolated into a sentence is stringified by the engine, and the engine writes anything under
// one millionth as "9.537e-7". That is a programming notation, not a clinical one: "Carrier probability
// 9.537e-7" (x-linked-bayes-risk after 20 unaffected sons), "theta 6.071e-9" (eeg-band-power, at its own
// worked example), "1e-11% ionized". Those now read "9.537 × 10⁻⁷". Every other value is returned exactly
// as String() returns it, so a figure the engine already writes plainly, a null, or a string is unchanged.
const SUPERSCRIPT = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export function plainNum(value) {
  const s = String(value);
  if (typeof value !== 'number' || !/e[-+]\d/.test(s)) return s;
  const [mantissa, exponent] = s.split('e');
  return `${mantissa} × 10${[...exponent.replace('+', '')].map((c) => SUPERSCRIPT[c]).join('')}`;
}

// spec-v1983: a model's probability, rounded for print, never claims certainty it did not compute.
//
// A logistic or survival model never returns exactly 0 or 1, but rounded to a tenth of a percent its
// answer can print as either: "KFRE (4-variable): 0% 2-year and 0% 5-year probability" at an eGFR of 90,
// "Brock malignancy probability 0%" for a 1 mm nodule, "Mayo malignancy probability 100%". A reader takes
// 0% as "cannot happen". `shown` is the rounded percentage the sentence would print and `fraction` the
// unrounded probability (0 to 1); `step` is the rounding unit. Returns the text to put before the "%":
// "under 0.1" or "over 99.9" when rounding reached an end the model did not, otherwise `shown` unchanged.
export function edgePct(shown, fraction, step = 0.1) {
  if (Number(shown) === 0 && fraction > 0) return `under ${step}`;
  if (Number(shown) === 100 && fraction < 1) return `over ${r1(100 - step)}`;
  return shown;
}

// spec-v1853: the noun that agrees with the count printed beside it.
//
// "Fever 1 days + 4/5 principal features", "At 1 months this is outside the 16
// to 30 month range", "aPTT 1 seconds", "Mean 1 minutes". A generated sentence
// reads the plural because the plural is the common case, and the catalog says
// so 87 times on a count of exactly one.
//
// 309 libraries already write this agreement by hand, inline, as
// `${n} day${n === 1 ? '' : 's'}` -- the house style is not in question, only
// the files that forgot it. This is the same rule in one place, for the reason
// at the top of this file.
//
// Reads the count as a number, so a field still held as the string a form gave
// is read the same way the sentence around it reads it. Anything that is not a
// count of one takes the plural, a blank and a non-number included: "-- days"
// is what those print, and "-- day" would be worse.
export function plural(count, word, many = `${word}s`) {
  return Number(count) === 1 ? word : many;
}

// spec-v1853: the ordinal of a count, for the same reason as `plural` above.
//
// `turnaround-time-percentile` appended "th" to the rank it computed and said
// "the 1th of 1 time in order" on a single result, and would have said "2th" and
// "3th" on two and three. `ca-apot-calculator` had already written this rule
// correctly for its own sentences; this is that body, in one place.
// spec-v1860: a unit LABEL that agrees with the figure printed beside it.
//
// The dose units a reader picks from a list are plural in the list, because a
// list reads better that way: "units", "units/m2", "units/mL". Printed after a
// figure of one they read "1 units/m2", which is the same disagreement
// spec-v1853 fixed in the catalog's count nouns, in the one vocabulary that
// spec-v1853 could not reach: these words come from the picklist, not from the
// sentence. Only the word "units" inflects; mg, mL, mcg and mEq do not, so a
// label without it comes back untouched.
//
// Takes the figure AS PRINTED, so the word agrees with what the reader sees:
// a dose shown as "1.0" keeps the plural, and only a bare "1" turns the corner.
export function unitLabel(shown, label) {
  const text = String(label);
  return plural(shown, text.replace(/\bunits\b/, 'unit'), text);
}

export function ordinal(n) {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th'}`;
}

// spec-v1854: a money figure, grouped, with the cents it is quoted to.
//
// 46 libraries declare a local `money` of their own, and all of them group:
// `$37,037.01`, `$476,390.00`. Four did not, so `drg-payment` said "wage-adjusted
// base $6500.00 = $21664.50" and `medicaid-ura` "$19999988.000000" -- the figure
// a hospital or a manufacturer checks against a remittance, with the separators
// taken out of it.
//
// Takes the figure in dollars and returns it without the sign, because that is how
// the call sites are written. `decimals` is 2 for an ordinary amount and 6 for a
// unit rebate amount or a 340B ceiling price, which CMS and HRSA publish to six
// places. Anything that is not a finite number is returned untouched, as `grouped`
// does.
export function money(value, decimals = 2) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return value;
  return value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function fmt(value, { digits = null, unit = '', fallback = '--' } = {}) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const shown = digits == null ? plainNum(value) : value.toFixed(digits);
  return unit ? `${shown} ${unit}` : shown;
}

// spec-v1201: which of the two things is wrong with an input, in one copy.
//
// The commonest parse helper in this repo -- `pos(v, max)`, `inRange(v, lo, hi)`
// and their cousins -- returns `null` for a blank field, for a non-number AND for
// a value outside the range, and every caller reads `null` as absent. So a reader
// who entered a bilirubin of 600 mg/dL was told to ENTER the bilirubin, retyped
// the same number, and got the same sentence.
//
// `scripts/probe-envelope-unbounded.mjs` keeps that dead end in a section of its
// own, apart from the tiles that answer FROM an impossible value, because it is a
// different defect: not a wrong answer, a loop with no way out.
//
// This lives here for the reason at the top of this file: the first three tiles
// fixed this way each grew their own copy, which is how `r1` and `num` came to be
// declared twice before spec-v53.
//
// Each row is `[label, rawValue, lo, hi, unit]`, in the order the caller checks
// them. `lo === null` means the caller's guard is "strictly greater than zero".
// The bounds are the caller's own; nothing clinical is decided here.
export function inputFault(spec) {
  for (const [label, raw, lo, hi, unit] of spec) {
    const where = unit ? `${label} in ${unit}` : label;
    // spec-v1415: trim BEFORE the blank test. `Number('   ')` is 0, so a whitespace-only field that
    // passed `raw === ''` was read as a measured zero.
    if (raw === null || raw === undefined || String(raw).trim() === '') return `Enter ${where}.`;
    const n = typeof raw === 'number' ? raw : Number(String(raw).trim());
    if (!Number.isFinite(n)) return `Enter ${where}.`;
    const fault = rangeFault(label, n, lo, hi, unit);
    if (fault) return fault;
  }
  return null;
}

// The sentence, once. spec-v1209 needed the range half of `inputFault` on its
// own and this is the join that keeps the two from drifting -- which is the
// mistake this whole file exists to stop making (see the note above `inputFault`,
// and spec-v1201, where `rangeFault` was recommended and `inputFault` written
// instead).
function rangeFault(label, n, lo, hi, unit) {
  const outside = lo === null ? (n <= 0 || n > hi) : (n < lo || n > hi);
  if (!outside) return null;
  const range = hi === Infinity
    ? (lo === null ? 'greater than 0' : `at least ${lo}`)
    : (lo === null ? `greater than 0 and at most ${hi}` : `between ${lo} and ${hi}`);
  return `${label.charAt(0).toUpperCase()}${label.slice(1)} must be ${range}`
    + `${unit ? ` ${unit}` : ''}. Check the value entered.`;
}

// spec-v1209: the range half alone, for a function that ALREADY has its own
// missing-value message and must keep it.
//
// `inputFault` answers "enter it" and "check it" in one pass, in field order.
// That is right for a function whose only fallback is a field list, and wrong for
// one whose fallback is a sentence worth keeping -- `mrcSumScore` says "Grade all
// 12 muscle groups (six movements, left and right) 0-5", which no per-field
// "Enter shoulderL." improves on.
//
// So this SKIPS a blank rather than reporting it, which keeps spec-v1207's rule
// intact from the other side: the caller's own missing-value branch still runs
// first, and a reader who left a field blank is asked for it rather than told the
// value they did enter is out of range.
//
// The defect it exists for is the silent clamp. `clampInt(v, 0, 5)` turns an
// impossible grade into a legitimate extreme -- twelve MRC grades of 500 scored
// 60 of 60 and read "ICU-acquired weakness is not met" -- so the impossible input
// does not merely score, it scores as NORMAL.
//
// Each row is `[label, rawValue, lo, hi]`, bounds the caller's own. A fifth
// element `true` (spec-v1722) also refuses a fraction: see `wholeFault`.
export function gradeFault(spec) {
  for (const [label, raw, lo, hi, whole] of spec) {
    if (raw === null || raw === undefined || String(raw).trim() === '') continue;  // spec-v1415
    const n = typeof raw === 'number' ? raw : Number(String(raw).trim());
    if (!Number.isFinite(n)) continue;
    const fault = rangeFault(label, n, lo, hi, '') || (whole ? wholeFault([[label, n]]) : null);
    if (fault) return fault;
  }
  return null;
}

// spec-v1722: a fraction in a field the instrument counts in whole steps.
//
// The house number input is `step="any"`, so the page accepts 1.49 for an
// Aldrete item and the library's `Math.round` scored it as 1 without a word. An
// ordinal item or a count has no value between its steps; the reader mistyped,
// and the answer should say so rather than pick a neighbor for them.
//
// Like `gradeFault`, it SKIPS a blank or non-numeric value (the caller's own
// missing-value branch handles those). Each row is `[label, rawValue]`.
export function wholeFault(spec) {
  for (const [label, raw] of spec) {
    if (raw === null || raw === undefined || typeof raw === 'boolean' || String(raw).trim() === '') continue;
    const n = typeof raw === 'number' ? raw : Number(String(raw).trim());
    if (!Number.isFinite(n) || Number.isInteger(n)) continue;
    return `${label.charAt(0).toUpperCase()}${label.slice(1)} must be a whole number. Check the value entered.`;
  }
  return null;
}

// spec-v1775: a points item whose scale has GAPS. `gradeFault` refuses a value outside the range and, with
// its whole flag, a fraction -- which is the whole answer for an item scored 0 to 4, where every integer
// between is a real answer. It is not the answer for a weighted scale: Burch-Wartofsky's thermoregulatory
// item is 0, 5, 10, 15, 20, 25 or 30, the Helsinki mass lesion is 0, +2 or -3, and 7 points is as
// impossible as 7.5. `mcp/fields.js` has refused these on the agent path since spec-v637 (a `values` list
// on a number field); this is the same rule on the library path, which is the one the page calls
// (spec-v1744), and the sentence is deliberately the same sentence.
//
// Each row is `[label, rawValue, allowedNumbers]`. Like `gradeFault`, a blank or non-numeric value is
// SKIPPED: the caller's own missing-value branch asks for it.
// spec-v1866: a figure a reader's file was supposed to state, read as a number or refused in words.
//
// `typeof v === 'number' ? ... : null` reads an unreadable figure as an ABSENT one, and the EOB reader then
// printed the rest of the claim with the figure missing: a real inpatient claim stating a plan-paid amount of
// $620.00 as the string "620.00" -- which is what a non-conformant export writes -- answered with planPaid
// null, which the surface reads as a figure the file never stated. The file did state it.
//
// A clean numeric string IS read as the number, because this repo had already decided that: record-fhir's
// `quantity` reads `Number(q.value)` and has always accepted "1.1" from a record. Two readers of one shape
// disagreeing is what made this worth one rule. Anything else present -- an object, a boolean, "N/A" -- is a
// figure this tool cannot read, and it says so instead of leaving a hole.
export function asNumber(value, what) {
  if (value === undefined || value === null) return null;
  // spec-v1868: a figure written as nothing but spaces is a figure the file did not state, not one it
  // stated unreadably -- an XML attribute of an empty string is how an export omits a measurement.
  if (typeof value === 'string' && value.trim() === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && Number.isFinite(Number(value))) return Number(value);
  const kind = typeof value === 'object' ? 'an object'
    : typeof value === 'boolean' ? `the value ${value}`
      : `"${String(value).slice(0, 24)}"`;
  throw new TypeError(`This file's ${what} is ${kind}, not a number, so it was not read. A figure stated in a `
    + 'shape this tool cannot read is not a figure it will leave out of the answer.');
}

// spec-v1864: a list a reader's file was supposed to hold, read as a list or refused in words.
//
// The file readers wrote `(eob.item || []).map(...)`, which is a guard against the field being ABSENT and no
// guard at all against it being present with the wrong shape. A FHIR bundle whose `item` is one object
// instead of a list of one -- which is what a hand-edited export, or a converter that unwraps single
// elements, produces -- threw a TypeError, and the view printed its message:
//
//   "(eob.item || []).map is not a function"
//   "object is not iterable (cannot read property Symbol(Symbol.iterator))"
//
// That is spec-v1015's defect in the intake family: the refusal was right, the language was a stack trace.
// An absent list is still absent (undefined and null read as empty, because a file that omits a section has
// omitted it); anything else present and not a list is a file this tool cannot read, and says so.
export function asList(value, what) {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) return value;
  const kind = typeof value === 'object' ? 'a single object' : `a ${typeof value}`;
  throw new TypeError(`This file's ${what} is ${kind}, not a list, so it was not read. An export writes a list `
    + 'there even when there is one entry; check the file was exported whole and not edited by hand.');
}

export function setFault(spec) {
  for (const [label, raw, allowed] of spec) {
    if (raw === null || raw === undefined || typeof raw === 'boolean' || String(raw).trim() === '') continue;
    const n = typeof raw === 'number' ? raw : Number(String(raw).trim());
    if (!Number.isFinite(n)) continue;
    if (allowed.some((a) => Number(a) === n)) continue;
    return `${label.charAt(0).toUpperCase()}${label.slice(1)} must be one of: ${allowed.join(', ')}. Check the value entered.`;
  }
  return null;
}

// spec-v1737: two measurements whose order is fixed by definition -- a diastolic
// pressure cannot exceed the systolic, an HDL cannot exceed the total cholesterol
// it is part of. Out of order, a tool computed a mean arterial pressure above the
// systolic or a 0.6% Framingham risk from an HDL four times the total.
//
// Each row is `[lowLabel, lowRaw, highLabel, highRaw, why]`: the first value must
// not exceed the second, and `why` (one sentence) says why. Like `gradeFault`, a
// blank or non-numeric value on either side is SKIPPED -- the caller's own
// missing-value branch asks for it.
export function orderFault(spec) {
  const read = (raw) => {
    if (raw === null || raw === undefined || typeof raw === 'boolean' || String(raw).trim() === '') return null;
    const n = typeof raw === 'number' ? raw : Number(String(raw).trim());
    return Number.isFinite(n) ? n : null;
  };
  for (const [lowLabel, lowRaw, highLabel, highRaw, why] of spec) {
    const lo = read(lowRaw);
    const hi = read(highRaw);
    if (lo === null || hi === null || lo <= hi) continue;
    return `The ${lowLabel} (${lo}) is above the ${highLabel} (${hi}); ${why} Check the values entered.`;
  }
  return null;
}

// spec-v1213: an optional input that was never entered is not a measurement of
// zero.
//
// `Number(null)`, `Number(undefined)` and `Number('')` are all `0`, and `0` is
// finite -- so the guard a library writes for an optional field,
//
//   const g = Number(girthT0Cm);
//   if (Number.isFinite(g) && ...) { /* both measurements present */ }
//
// passes for a measurement nobody took. `bristolGirth` was written exactly that
// way: an abdominal girth of 95 cm at T1 with T0 left blank read as a 95 cm rise,
// and at four hours apart that is 23.75 cm/h -- both SCCM 2013
// abdominal-compartment-syndrome banners, "escalate and consider bladder
// pressure", off one empty field.
//
// This is the read that keeps "not said" distinguishable from zero. A typed `0`
// still returns 0; blank, whitespace, null and undefined all return null. Bounds
// are deliberately not checked here -- that is `inputFault` and `gradeFault`
// above, and conflating the two is how `fin` came to mean three different things
// in `lib/` (docs/spec-v1213.md ledgers the 60 copies).
export function measured(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'string' && v.trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

// spec-v1542 §3: a number written by hand, in either decimal convention. 37.5 and 37,5 are both 37.5. A
// comma followed by exactly three digits after a short whole part (1,500; 3,200) could be a decimal comma or a
// thousands separator, so it is refused, never guessed: a birth weight of 3,200 is 3200 g in Texas and 3.2 in
// Portugal. A dot is always the decimal point: refusing 75.492 or 1.000 would refuse real payment limits and
// GPCIs, and every value this site copies out uses a dot. Mixed separators (1,234.5; 1.234,5) are grouping and
// are refused. Never truncates. Whitespace alone is blank, not zero.
// AMBIGUOUS_GROUPING is also what the page applies to a number field after a typed comma became a point.
export const AMBIGUOUS_GROUPING = /^[+-]?[1-9]\d{0,2}[.,]\d{3}$/;
const COMMA_GROUPING = /^[+-]?[1-9]\d{0,2},\d{3}$/;
export const GROUPING_MESSAGE = 'Enter this without a thousands separator.';
export function parseDecimal(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? { value: raw } : { error: 'Enter a number.' };
  const s = String(raw ?? '').trim();
  if (!s) return { blank: true };
  if (COMMA_GROUPING.test(s) || (s.includes(',') && s.includes('.')) || (s.match(/,/g) || []).length > 1) return { error: GROUPING_MESSAGE };
  const t = s.replace(',', '.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return { error: 'Enter a number.' };
  const value = Number(t);
  return Number.isFinite(value) ? { value } : { error: 'Enter a number.' };
}
