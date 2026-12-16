// spec-v2035: the tetanus wound-prophylaxis decision tree, moved out of views/group-j.js so the
// branch labels and results can be tested.
//
// Source: CDC, Clinical Guidance for Wound Management to Prevent Tetanus
// (https://www.cdc.gov/tetanus/hcp/clinical-guidance/index.html, read 2026-12-15):
//   - a complete primary series with a clean and minor wound is vaccinated when the last dose was
//     "10 or more years" ago; with any other wound, "5 or more years" ago. Exactly 10 (or 5) years
//     is a dose, so the "no vaccine" branch is "less than" 10 (or 5) years.
//   - "TIG is never indicated for clean and minor wounds." For a dirty or major wound, TIG is
//     indicated for an unknown or incomplete history and also for "People with HIV" and
//     "People with a severe immunodeficiency", whatever the vaccination history.
//
// `d` is the tetanus.json shard (scripts/build-data.mjs). Pure: no DOM.

export const TETANUS_IMMUNOCOMPROMISED_TIG = 'No, unless the person has HIV or a severe immunodeficiency: then Yes';

export function tetanusTree(d) {
  const result = (key, hist, tig) => ({
    result: `Td/Tdap: ${key.tdap}; TIG: ${tig || key.tig}`,
    rationale: hist,
  });
  const dirtyTigNote = ' CDC gives TIG for a dirty or major wound in a person with HIV or a severe immunodeficiency whatever the vaccination history.';
  return {
    question: 'Wound type?',
    options: [
      { label: 'Clean and minor', next: {
        question: 'Tdap / Td immunization status?',
        options: [
          { label: 'Unknown or <3 doses', ...result(d.cleanMinor.unknownOrLessThan3Doses, 'Clean minor wound, low or unknown immunity.') },
          { label: '3 or more doses, last dose 10 or more years ago', ...result(d.cleanMinor.threeOrMoreDosesLastMoreThan10y, 'Clean minor wound, fully immunized but 10 or more years since the last dose.') },
          { label: '3 or more doses, last dose less than 10 years ago', ...result(d.cleanMinor.threeOrMoreDosesLastWithin10y, 'Clean minor wound, fully immunized within the last 10 years.') },
        ] } },
      { label: 'Dirty / serious wound', next: {
        question: 'Tdap / Td immunization status?',
        options: [
          { label: 'Unknown or <3 doses', ...result(d.dirtyOrSerious.unknownOrLessThan3Doses, 'Dirty wound, low or unknown immunity.') },
          { label: '3 or more doses, last dose 5 or more years ago', ...result(d.dirtyOrSerious.threeOrMoreDosesLastMoreThan5y, `Dirty wound, fully immunized but 5 or more years since the last dose.${dirtyTigNote}`, TETANUS_IMMUNOCOMPROMISED_TIG) },
          { label: '3 or more doses, last dose less than 5 years ago', ...result(d.dirtyOrSerious.threeOrMoreDosesLastWithin5y, `Dirty wound, fully immunized within the last 5 years.${dirtyTigNote}`, TETANUS_IMMUNOCOMPROMISED_TIG) },
        ] } },
    ],
  };
}
