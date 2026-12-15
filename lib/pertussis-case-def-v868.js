// spec-v868: the CDC/CSTE pertussis surveillance case definition.
//
// Source:
//   Council of State and Territorial Epidemiologists / CDC. Pertussis (Whooping Cough)
//   (Bordetella pertussis) 2020 Case Definition. CDC National Notifiable Diseases
//   Surveillance System. https://ndc.services.cdc.gov/case-definitions/pertussis-2020/
//
//   Clinical criteria: in the absence of a more likely diagnosis, a cough illness lasting at
//   least two weeks with at least one of paroxysms of coughing, inspiratory whoop, post-tussive
//   vomiting, or apnea (with or without cyanosis).
//
//   Probable: the clinical criteria; or a cough of any duration with at least one of those four
//     signs and contact with a laboratory-confirmed case (epidemiologic linkage).
//   Confirmed: an acute cough illness of any duration with isolation of B. pertussis, or with a
//     positive PCR.
//
// spec-v2033: this file implemented the 2014 definition under the 2020 name. In 2014 a positive
// PCR confirmed only with the full clinical criteria, an epidemiologic link CONFIRMED a clinical
// case, and apnea counted only under one year. The 2020 definition (page read 2026-12-15) confirms
// on PCR with a cough of any duration, makes an epidemiologic link PROBABLE, and puts no age on
// apnea, so the age-group field went with it.
//
// IT IS A SURVEILLANCE DEFINITION, NOT A TREATMENT THRESHOLD, AND THAT IS WHY THIS TILE EXISTS.
// Treatment and post-exposure prophylaxis are decided on clinical suspicion and do not wait for
// a case to be classified.
//
// A NEGATIVE TEST DOES NOT MOVE A CASE OUT OF PROBABLE. Culture and PCR yield falls once the
// cough has run three to four weeks or antibiotics have started; the definition is built to
// classify those cases on clinical grounds instead.
//
// SEROLOGY IS NOT IN THE DEFINITION. It appears in no branch of it.
//
// Pure: no DOM, no clock, no network.

export const PERTUSSIS_NOTE = 'The CDC and CSTE pertussis case definition (2020, National Notifiable Diseases Surveillance System) classifies a case as confirmed, probable, or not meeting the definition. Its clinical criteria are, in the absence of a more likely diagnosis, a cough illness lasting at least two weeks together with at least one of paroxysms of coughing, inspiratory whoop, post-tussive vomiting, or apnea. A case is confirmed by an acute cough illness of any duration with a positive culture or a positive PCR. It is probable when the clinical criteria are met, or when a cough of any duration with one of those four signs follows contact with a laboratory-confirmed case. Three things about it are worth stating plainly. It is a surveillance definition and not a treatment threshold, so treatment and post-exposure prophylaxis are decided on clinical suspicion and do not wait for a classification. A negative test does not move a case out of probable, because culture and PCR yield falls once the cough has run three to four weeks or antibiotics have started, and the definition is built to classify those cases on clinical grounds instead. And serology appears in no branch of the definition. It applies a published surveillance definition to findings already recorded. It does not diagnose pertussis, and it does not decide whether to treat.';

export const SYMPTOMS = [
  { key: 'paroxysms', text: 'Paroxysms of coughing' },
  { key: 'whoop', text: 'Inspiratory whoop' },
  { key: 'postTussiveVomiting', text: 'Post-tussive vomiting' },
  { key: 'apnea', text: 'Apnea, with or without cyanosis' },
];

export const LAB_RESULTS = [
  { value: 'none', text: 'No positive test' },
  { value: 'culture', text: 'Culture positive for Bordetella pertussis' },
  { value: 'pcr', text: 'PCR positive for Bordetella pertussis' },
];

export const CLINICAL_COUGH_WEEKS = 2;

function on(v) {
  return v === true || v === 'true' || v === 'yes' || v === 1 || v === '1';
}

function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function pertussisCaseDefinition(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const weeks = num(o.coughWeeks);
  if (weeks !== null && (weeks < 0 || weeks > 104)) {
    return { valid: false, message: 'Enter the duration of the cough illness in weeks, between 0 and 104.' };
  }
  const lab = o.lab === 'culture' || o.lab === 'pcr' ? o.lab : 'none';
  const epiLink = on(o.epiLink);
  const moreLikely = on(o.moreLikelyDiagnosis);

  const counted = SYMPTOMS.filter((s) => on(o[s.key]));
  const coughIllness = weeks !== null && weeks > 0;
  const twoWeekCough = weeks !== null && weeks >= CLINICAL_COUGH_WEEKS;
  const clinical = !moreLikely && twoWeekCough && counted.length > 0;
  const labRoute = coughIllness && lab !== 'none';
  const linkRoute = coughIllness && counted.length > 0 && epiLink;

  const classification = labRoute
    ? 'confirmed'
    : clinical || linkRoute
      ? 'probable'
      : 'not-met';

  const probableRoutes = [];
  if (classification === 'probable') {
    if (clinical) probableRoutes.push('the clinical criteria are met');
    if (linkRoute) probableRoutes.push('a cough with an accepted sign follows contact with a laboratory-confirmed case');
  }

  const action = classification === 'confirmed'
    ? `Confirmed pertussis by an acute cough illness of any duration with a positive ${lab === 'culture' ? 'culture' : 'PCR'}.`
    : classification === 'probable'
      ? `Probable pertussis: ${probableRoutes.join(', and ')}, with no positive culture or PCR.`
      : 'The case definition is not met by what was entered.';

  // Why it fell short, said in the terms the definition uses.
  const shortfall = [];
  if (classification === 'not-met') {
    if (lab !== 'none' && !coughIllness) shortfall.push(`a positive ${lab === 'culture' ? 'culture' : 'PCR'} confirms only with a cough illness, and none is entered`);
    if (moreLikely) shortfall.push('a more likely diagnosis has been recorded, and the clinical criteria begin by excluding one');
    if (!twoWeekCough) shortfall.push(`the cough illness is ${weeks === null ? 'not entered' : `${weeks} week${weeks === 1 ? '' : 's'}`} and the clinical criteria ask for at least ${CLINICAL_COUGH_WEEKS}`);
    if (!counted.length) shortfall.push('none of the four accepted signs is recorded');
  }
  const shortfallNote = shortfall.length ? `Why: ${shortfall.join('; ')}.` : null;

  // The reason the tile exists, on every result.
  const notATreatmentNote = 'This is a surveillance definition, not a treatment threshold. Treatment and post-exposure prophylaxis are decided on clinical suspicion and do not wait for a case to be classified.';

  // The misread that costs a real case, and it is worst on the results that are not confirmed.
  const negativeTestNote = classification === 'confirmed'
    ? null
    : 'A negative test does not move a case out of probable. Culture and PCR yield falls once the cough has run three to four weeks or antibiotics have started, and the definition is built to classify those cases on clinical grounds instead.';

  const serologyNote = 'Serology is not in this definition. It appears in no branch of it.';

  const countedNote = counted.length
    ? `Accepted signs recorded: ${counted.map((s) => s.text.toLowerCase()).join('; ')}.`
    : 'No accepted sign was recorded.';

  // What the classification was read from, echoed back so the reader can see which duration it used.
  const readNote = `Read from a cough illness of ${weeks === null ? 'no stated duration' : `${weeks} week${weeks === 1 ? '' : 's'}`}, with ${lab === 'culture' ? 'a positive culture' : lab === 'pcr' ? 'a positive PCR' : 'no positive test'}${epiLink ? ' and an epidemiologic link' : ''}.`;

  const scopeNote = 'This applies a published surveillance definition to findings already recorded. It does not diagnose pertussis, and it does not decide whether to treat.';

  return {
    valid: true,
    classification,
    clinical,
    coughWeeks: weeks,
    lab,
    epiLink,
    counted: counted.map((s) => s.text),
    action,
    countedNote,
    readNote,
    shortfallNote,
    notATreatmentNote,
    negativeTestNote,
    serologyNote,
    scopeNote,
    abnormal: classification !== 'not-met',
    bandLabel: classification === 'confirmed' ? 'Confirmed' : classification === 'probable' ? 'Probable' : 'Definition not met',
    band: action,
    detail: 'Clinical criteria: in the absence of a more likely diagnosis, a cough illness of at least two weeks with paroxysms, an inspiratory whoop, post-tussive vomiting, or apnea. Confirmed by a positive culture or PCR with a cough illness of any duration. Probable on the clinical criteria, or on a cough of any duration with one of those signs and contact with a laboratory-confirmed case.',
    note: PERTUSSIS_NOTE,
  };
}
