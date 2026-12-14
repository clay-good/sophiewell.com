// spec-v330 MCP wave: adapter for the Nottingham Prognostic Index in
// lib/nottingham-npi-v330.js. The dom keys mirror the browser renderer (views/group-v330.js)
// and META['nottingham-prognostic-index'].example. `size` is a number (cm); `nodeStage` and
// `grade` are enums (1/2/3). The compute returns NPI = 0.2*size + node + grade and the
// prognostic group. The example sets size 2.5 + node 2 + grade 2 (NPI 4.5, moderate); its band
// carries the "4.5" example number, so it round-trips through the default makeToArgs with no
// custom toArgs.

import * as N from '../../lib/nottingham-npi-v330.js';

export default [
  {
    id: 'nottingham-prognostic-index',
    summary: 'Nottingham Prognostic Index (NPI) for early invasive breast cancer (Haybittle 1982 / Galea 1992). NPI = (0.2 x tumor size in cm) + lymph-node stage + histologic grade. Node stage 1 (0 nodes) / 2 (1-3 positive) / 3 (>= 4 positive); grade 1/2/3. Prognostic groups: excellent <= 2.4 (~93% 5-year survival), good > 2.4 to <= 3.4 (~85%), moderate > 3.4 to <= 5.4 (~70%), poor > 5.4 (~50%). Reports the cited prognostic score and group, not a diagnosis or a treatment order.',
    compute: N.nottinghamNpi,
    fields: [
      { dom: 'npi-size', arg: 'size', kind: 'number', label: 'Tumor size (cm)' },
      { dom: 'npi-node', arg: 'nodeStage', kind: 'enum', values: ['1', '2', '3'], label: 'Lymph-node stage (1=0 nodes, 2=1-3, 3=>=4)' },
      { dom: 'npi-grade', arg: 'grade', kind: 'enum', values: ['1', '2', '3'], label: 'Histologic grade (1-3)' },
    ],
  },
  {
    id: 'gail-bcrat',
    summary: 'NCI Breast Cancer Risk Assessment Tool (Gail model; CARE for Black women, SFBCS for Hispanic women, AABCS for Asian American women): 5-year and lifetime (to age 90) risk of invasive breast cancer, with the average for her age and race/ethnicity. For women aged 35 to 85; refuses a history of breast cancer, DCIS, LCIS or chest radiation, and a BRCA1/BRCA2 mutation or hereditary syndrome. Biopsy count and atypical hyperplasia are read only when a biopsy is answered yes. Unknown answers are read as NCI reads them and named.',
    compute: N.gailBcrat,
    fields: [
      { dom: 'gail-history', arg: 'priorBreastCancer', kind: 'enum', values: ['no', 'yes'], required: true, label: 'Prior breast cancer, DCIS, LCIS or chest radiation' },
      { dom: 'gail-genetic', arg: 'geneticRisk', kind: 'enum', values: N.GAIL_YNU_VALUES, required: true, label: 'BRCA mutation or hereditary syndrome' },
      { dom: 'gail-age', arg: 'age', kind: 'number', required: true, min: 35, max: 85, label: 'Current age', unit: 'years' },
      { dom: 'gail-race', arg: 'race', kind: 'enum', values: N.GAIL_RACE_VALUES, required: true, label: 'Race or ethnicity' },
      { dom: 'gail-biopsy', arg: 'biopsy', kind: 'enum', values: N.GAIL_BIOPSY_VALUES, required: true, label: 'Ever had a breast biopsy' },
      { dom: 'gail-biopsy-count', arg: 'biopsyCount', kind: 'enum', values: N.GAIL_BIOPSY_COUNT_VALUES, label: 'Number of biopsies (if biopsy yes)' },
      { dom: 'gail-atypia', arg: 'atypia', kind: 'enum', values: N.GAIL_YNU_VALUES, label: 'Atypical hyperplasia (if biopsy yes)' },
      { dom: 'gail-menarche', arg: 'menarche', kind: 'enum', values: N.GAIL_MENARCHE_VALUES, required: true, label: 'Age at first menstrual period' },
      { dom: 'gail-first-birth', arg: 'firstBirth', kind: 'enum', values: N.GAIL_FIRST_BIRTH_VALUES, required: true, label: 'Age at first live birth' },
      { dom: 'gail-relatives', arg: 'relatives', kind: 'enum', values: N.GAIL_RELATIVES_VALUES, required: true, label: 'First-degree relatives with breast cancer' },
    ],
  },
];
