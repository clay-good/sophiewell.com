// spec-v897: preoperative fasting intervals before elective anesthesia.
//
// Source (spec-v2034: the table is the 2017 guideline's, Anesthesiology 2017;126(3):376-393; the 2023 modular
// update covers carbohydrate drinks, gum and pediatric clear-liquid timing only):
//   American Society of Anesthesiologists Task Force on Preoperative Fasting. 2023 American
//   Society of Anesthesiologists Practice Guidelines for Preoperative Fasting.
//   Anesthesiology. 2023;138(2):132-151.
//
//   Minimum fasting intervals before an elective procedure under sedation or general anesthesia:
//     clear liquids                     2 hours
//     breast milk                       4 hours
//     infant formula                    6 hours
//     nonhuman milk, or a light meal    6 hours
//     fried or fatty food, or meat      8 hours or more
//
// THESE ARE MINIMUM INTERVALS, NOT TARGETS, AND THAT IS WHY THIS TILE EXISTS. "Nothing by mouth
// after midnight" is the practice the guideline was written against: prolonged fasting is not
// safer, and it causes thirst, hypoglycemia, irritability and hypovolemia without reducing
// aspiration risk.
//
// THE CLOCK RUNS TO INDUCTION, NOT TO THE SCHEDULED TIME. A case that is delayed does not extend
// the fast that has already been served; it lengthens it, which is the harm above.
//
// "CLEAR" MEANS CLEAR. Water, pulp-free juice, carbonated drinks, black tea and black coffee are
// clear. Anything with milk in it is not, and alcohol is not.
//
// THE INTERVALS ARE FOR AN ELECTIVE PROCEDURE IN A PATIENT WITHOUT IMPAIRED GASTRIC EMPTYING, and
// they never guarantee an empty stomach. Emergency surgery, delayed emptying, and glucagon-like
// peptide-1 receptor agonists are each handled outside this table.
//
// Pure: no DOM, no clock, no network.

export const FASTING_NOTE = 'The 2017 American Society of Anesthesiologists practice guidelines, left unchanged on these points by the 2023 update, set minimum fasting intervals before an elective procedure under sedation or general anesthesia: two hours for clear liquids, four for breast milk, six for infant formula, six for nonhuman milk or a light meal, and eight or more for fried or fatty food or meat. Four things about the table are worth stating plainly. These are minimum intervals rather than targets, and nothing by mouth after midnight is the practice the guideline was written against, since prolonged fasting is not safer and causes thirst, hypoglycemia, irritability and hypovolemia without reducing aspiration risk. The clock runs to the moment of induction rather than to the scheduled time, so a delayed case does not extend a fast that has already been served but lengthens it. Clear means clear: water, pulp-free juice, carbonated drinks, black tea and black coffee qualify, while anything containing milk does not, and neither does alcohol. And the intervals are for an elective procedure in a patient without impaired gastric emptying and never guarantee an empty stomach, so emergency surgery, delayed emptying and glucagon-like peptide-1 receptor agonists are each handled outside this table. It reads a published table against an interval already elapsed. It does not clear a patient for anesthesia, and it does not overrule the anesthesia team.';

export const INTAKES = [
  { value: 'clear-liquid', hours: 2, text: 'Clear liquids: water, pulp-free juice, carbonated drinks, black tea or coffee' },
  { value: 'breast-milk', hours: 4, text: 'Breast milk' },
  { value: 'formula', hours: 6, text: 'Infant formula' },
  { value: 'light-meal', hours: 6, text: 'Nonhuman milk, or a light meal' },
  { value: 'heavy-meal', hours: 8, text: 'Fried or fatty food, or meat' },
];

function on(v) {
  return v === true || v === 'true' || v === 'yes' || v === 1 || v === '1';
}

function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

const oneOf = (list, v, fallback) => (list.some((i) => i.value === v) ? v : fallback);
const round1 = (n) => Math.round(n * 10) / 10;
const hrs = (n) => `${n} hour${n === 1 ? '' : 's'}`;

export function preopFasting(input = {}) {
  const o = input && typeof input === 'object' ? input : {};

  // spec-v1138: `oneOf(INTAKES, o.lastIntake, 'clear-liquid')` fell back to the
  // SHORTEST interval in the table -- two hours -- so a form that did not say
  // what was last taken read "3 hours since clear liquids, against a minimum of
  // 2. The interval is met." The same three hours after breast milk is short by
  // one, after formula or a light meal short by three, after a fatty meal short
  // by five. The permissive end of an aspiration-risk table is not the place to
  // put a default, and naming it in the sentence does not make it true: it is a
  // statement about what this patient ate (rule 11).
  const intakeStated = INTAKES.some((i) => i.value === o.lastIntake);
  const intake = oneOf(INTAKES, o.lastIntake, 'clear-liquid');
  const elapsed = num(o.hoursSinceIntake);
  const shortestHours = Math.min(...INTAKES.map((i) => i.hours));
  const longestHours = Math.max(...INTAKES.map((i) => i.hours));

  if (elapsed !== null && (elapsed < 0 || elapsed > 72)) {
    return { valid: false, message: 'Enter the hours since the last intake, between 0 and 72.' };
  }

  // The intake only decides between the shortest and the longest interval. Past
  // the longest every row in the table is served; short of the shortest, none is
  // (rule 25).
  if (!intakeStated && elapsed !== null && elapsed >= shortestHours && elapsed < longestHours) {
    const reachable = INTAKES.filter((i) => elapsed >= i.hours).map((i) => i.text.split(':')[0].toLowerCase());
    const outstanding = INTAKES.filter((i) => elapsed < i.hours).map((i) => i.text.split(':')[0].toLowerCase());
    return {
      valid: false,
      hoursSinceIntake: elapsed,
      message: `Say what was last taken. At ${hrs(elapsed)} the interval is met for `
        + `${reachable.join(' and ')}, and not yet for ${outstanding.join(' or ')} -- `
        + 'the minimums run from two hours to eight, and which one applies is what was eaten.',
      minimumNote: 'These are minimum intervals, not targets. Nothing by mouth after midnight is the practice this guideline was written against: prolonged fasting is not safer, and it causes thirst, hypoglycemia, irritability and hypovolemia without reducing aspiration risk.',
      abnormal: false,
    };
  }
  const row = INTAKES.find((i) => i.value === intake);
  const required = row.hours;
  const met = elapsed !== null && elapsed >= required;
  const shortBy = elapsed === null ? null : round1(Math.max(0, required - elapsed));
  const overBy = elapsed === null ? null : round1(Math.max(0, elapsed - required));

  const action = elapsed === null
    ? (intakeStated
      ? `${row.text.split(':')[0]} calls for a minimum of ${hrs(required)}. Enter the hours elapsed to compare against it.`
      : 'Say what was last taken and how many hours ago. The minimums run from two hours for clear liquids to eight for fried or fatty food.')
    : !intakeStated
      ? (elapsed >= longestHours
        ? `${hrs(elapsed)} elapsed: every interval in the table is met, whatever was last taken -- the longest is ${hrs(longestHours)}.`
        : `${hrs(elapsed)} elapsed: no interval in the table is met, whatever was last taken -- the shortest is ${hrs(shortestHours)}.`)
    : met
      ? `${hrs(elapsed)} since ${row.text.split(':')[0].toLowerCase()}, against a minimum of ${required}. The interval is met${overBy > 0 ? `, by ${hrs(overBy)}` : ''}.`
      : `${hrs(elapsed)} since ${row.text.split(':')[0].toLowerCase()}, against a minimum of ${required}. Short by ${hrs(shortBy)}.`;

  // The reason the tile exists, on every result.
  const minimumNote = 'These are minimum intervals, not targets. Nothing by mouth after midnight is the practice this guideline was written against: prolonged fasting is not safer, and it causes thirst, hypoglycemia, irritability and hypovolemia without reducing aspiration risk.';

  const overshootNote = overBy !== null && overBy >= 4
    ? `${hrs(overBy)} beyond the minimum is a long fast, not a safer one. If the case is not imminent, the guideline supports clear liquids up to two hours before induction rather than continued abstinence.`
    : null;

  const clockNote = 'The clock runs to the moment of induction, not to the scheduled time. A delayed case does not extend a fast that has already been served; it lengthens it.';

  const clearNote = intake === 'clear-liquid'
    ? 'Clear means clear. Water, pulp-free juice, carbonated drinks, black tea and black coffee qualify. Anything with milk in it does not, and neither does alcohol.'
    : null;

  const scopeOfTableNote = 'The table is for an elective procedure in a patient without impaired gastric emptying, and it never guarantees an empty stomach. Emergency surgery, delayed emptying and glucagon-like peptide-1 receptor agonists are each handled outside it.';

  const scopeNote = 'This reads a published table against an interval already elapsed. It does not clear a patient for anesthesia, and it does not overrule the anesthesia team.';

  return {
    valid: true,
    lastIntake: intakeStated ? intake : null,
    intakeStated,
    requiredHours: required,
    hoursSinceIntake: elapsed,
    met,
    shortBy,
    overBy,
    action,
    minimumNote,
    overshootNote,
    clockNote,
    clearNote,
    scopeOfTableNote,
    scopeNote,
    abnormal: elapsed !== null && !met,
    // The label must not name the clear-liquid minimum when nobody said what was
    // taken -- that is the assumption this wave removed, arriving by a side door.
    bandLabel: !intakeStated
      ? (elapsed === null ? 'What was last taken?'
        : (elapsed >= longestHours ? 'Every interval met' : 'No interval met'))
      : (elapsed === null ? `${required} hour minimum` : met ? 'Interval met' : `Short by ${hrs(shortBy)}`),
    band: action,
    detail: 'Clear liquids 2 hours; breast milk 4; infant formula 6; nonhuman milk or a light meal 6; fried or fatty food or meat 8 or more. Minimum intervals before an elective procedure, measured to induction, and never a guarantee of an empty stomach.',
    note: FASTING_NOTE,
  };
}
