// spec-v183 MCP wave 70: adapters for the flat prehospital / mass-casualty
// triage screens in lib/field.js - the Cincinnati Prehospital Stroke Scale,
// FAST / BE-FAST, and the START (adult) and JumpSTART (pediatric) MCI triage
// algorithms. dom keys mirror views/group-i.js.
//
// The remaining lib/field.js tiles are deferred to a dedicated pass: the trauma
// field-triage tile reads variable criterion keys from a shipped data/ shard
// (data-driven, not a fixed field list), and the airway / drug-dose tiles
// (burn-fluid, peds-ett, naloxone, peds-weight-dose) take array inputs or
// recipe-table lookups that need a bespoke toArgs.

import * as F from '../../lib/field.js';

import { naloxoneInfusion } from '../../lib/naloxone-infusion-v1636.js';
// spec-v1636 backfill 4: with the reversing bolus, the infusion rate is added to the dose reference.
function naloxoneWithInfusion(args) {
  const r = F.naloxoneDose(args);
  const a = args && typeof args === 'object' ? args : {};
  if (a.bolusMg === undefined || a.bolusMg === null || String(a.bolusMg).trim() === '') return r;
  const inf = naloxoneInfusion({ bolusMg: a.bolusMg, concentration: a.concentration }, new Date());
  return { ...r, infusion: inf.valid ? `${inf.band} ${inf.note}` : inf.message, infusionMgPerHour: inf.mgPerHour };
}

export default [
  {
    id: 'fast',
    summary: 'FAST / BE-FAST stroke screen: any positive finding among balance loss, eye/vision change, face droop, arm weakness, or speech change is a positive screen (the balance and eyes items are the BE-FAST extension).',
    // fast(answers, opts) takes a second options object; the browser tile always
    // scores the extended BE-FAST item set.
    compute: (a) => F.fast(a, { extended: true }),
    fields: [
      { dom: 'fast-balance', arg: 'balance', kind: 'bool', label: 'Balance loss (BE-FAST)' },
      { dom: 'fast-eyes', arg: 'eyes', kind: 'bool', label: 'Eyes: vision change (BE-FAST)' },
      { dom: 'fast-face', arg: 'face', kind: 'bool', label: 'Face droop' },
      { dom: 'fast-arms', arg: 'arms', kind: 'bool', label: 'Arm weakness' },
      { dom: 'fast-speech', arg: 'speech', kind: 'bool', label: 'Speech change' },
    ],
  },
  {
    id: 'start-triage',
    summary: 'START adult mass-casualty triage: sorts to Minor (green), Delayed (yellow), Immediate (red), or Expectant (black) from ability to walk, breathing (and whether it returns after airway repositioning), respiratory rate, perfusion (radial pulse / cap refill), and ability to follow commands.',
    compute: F.startTriage,
    fields: [
      { dom: 'st-walk', arg: 'canWalk', kind: 'bool', label: 'Patient can walk' },
      { dom: 'st-breath', arg: 'isBreathing', kind: 'bool', label: 'Patient is breathing (before any maneuver)' },
      { dom: 'st-reposition', arg: 'breathsAfterReposition', kind: 'enum', values: ['na', 'yes', 'no'], label: 'Breaths return after airway repositioning?', to: (v) => (v === 'yes' ? true : v === 'no' ? false : undefined) },
      { dom: 'st-rr', arg: 'respiratoryRate', kind: 'number', label: 'Respiratory rate', unit: 'breaths/min' },
      { dom: 'st-perf', arg: 'hasRadialPulseAndCapRefillUnder2s', kind: 'bool', label: 'Radial pulse present and cap refill < 2 s' },
      { dom: 'st-cmd', arg: 'followsCommands', kind: 'bool', label: 'Follows simple commands' },
    ],
  },
  {
    id: 'jumpstart-triage',
    summary: 'JumpSTART pediatric mass-casualty triage: sorts to Minor / Delayed / Immediate / Expectant from ability to walk, breathing (and whether it returns after 5 rescue breaths), respiratory rate (15-45 normal band), palpable pulse, and AVPU appropriateness.',
    compute: F.jumpStartTriage,
    fields: [
      { dom: 'js-walk', arg: 'canWalk', kind: 'bool', label: 'Child can walk' },
      { dom: 'js-breath', arg: 'isBreathing', kind: 'bool', label: 'Child is breathing (before any maneuver)' },
      { dom: 'js-rescue', arg: 'breathsAfterRescue', kind: 'enum', values: ['na', 'yes', 'no'], label: 'If not breathing: breathing after airway positioning (or 5 rescue breaths, if a pulse is felt)?', to: (v) => (v === 'yes' ? true : v === 'no' ? false : undefined) },
      { dom: 'js-rr', arg: 'respiratoryRate', kind: 'number', label: 'Respiratory rate', unit: 'breaths/min' },
      { dom: 'js-pulse', arg: 'palpablePulse', kind: 'bool', label: 'Palpable peripheral pulse' },
      { dom: 'js-avpu', arg: 'avpuAppropriate', kind: 'bool', label: 'AVPU appropriate (A, V, or appropriate P)' },
    ],
  },

  // --- wave 78: the flat-input burn / airway / drug-dose recipes ----------
  {
    id: 'burn-fluid',
    summary: 'Burn resuscitation fluid: the Parkland (4 mL/kg/%TBSA) and modified Brooke (2 mL/kg/%TBSA) formulas from weight and burn surface area, each split into the first-8-hour and subsequent-16-hour volumes; an optional hours-since-injury shows the remaining volume owed in the first-8-hour window.',
    compute: F.burnFluid,
    fields: [
      { dom: 'bf-w', arg: 'weightKg', kind: 'number', required: true, label: 'Patient weight', unit: 'kg', min: 0.2, max: 400 },
      { dom: 'bf-bsa', arg: 'tbsaPercent', kind: 'number', required: true, label: 'Burn surface area', unit: '% TBSA', max: 100 },
      { dom: 'bf-h', arg: 'hoursSinceInjury', kind: 'number', label: 'Hours since injury (optional, 0-8)' },
    ],
  },
  {
    id: 'peds-ett',
    summary: 'Pediatric endotracheal-tube size and insertion depth: from age 2, uncuffed internal diameter = age/4 + 4 mm (cuffed = age/4 + 3.5); under 2, the AHA PALS fixed sizes (uncuffed 3.5 mm under 1 year, 4.0 mm from 1 to 2; cuffed 3.0 and 3.5 mm). Depth at the lip = 3 x tube size.',
    compute: F.pediatricEtt,
    fields: [
      { dom: 'pet-age', arg: 'ageYears', kind: 'number', required: true, label: 'Patient age', unit: 'years', max: 18 },
      { dom: 'pet-cuffed', arg: 'cuffed', kind: 'enum', values: ['uncuffed', 'cuffed'], required: true, label: 'Tube type', to: (v) => v === 'cuffed' },
    ],
  },
  {
    id: 'naloxone',
    summary: 'Naloxone dosing reference for opioid overdose (FDA labeling / CDC guidance): the initial dose, re-dose interval, and escalation ceiling by population (adult / pediatric) and route (IV / IM / intranasal / SC); pediatric doses use the entered weight. With the bolus that produced reversal it adds an infusion rate, two-thirds of that bolus per hour (Goldfrank 1986), in mL/hour at the label dilution of 0.004 mg/mL.',
    compute: naloxoneWithInfusion,
    fields: [
      { dom: 'nx-pop', arg: 'population', kind: 'enum', values: ['adult', 'pediatric'], required: true, label: 'Population' },
      { dom: 'nx-route', arg: 'route', kind: 'enum', values: ['iv', 'im', 'in', 'sc'], required: true, label: 'Route (IV / IM / intranasal / SC)' },
      { dom: 'nx-w', arg: 'weightKg', kind: 'number', label: 'Pediatric weight (if pediatric)', unit: 'kg' },
      { dom: 'nx-bolus', arg: 'bolusMg', kind: 'number', label: 'Bolus that produced reversal, for an infusion rate', unit: 'mg' },
      { dom: 'nx-conc', arg: 'concentration', kind: 'number', label: 'Infusion bag concentration', unit: 'mg/mL' },
    ],
  },
  {
    id: 'peds-weight-dose',
    summary: 'Weight-based pediatric resuscitation dosing: the per-dose amount for a chosen medication recipe (epinephrine IV/IO or IM, atropine, amiodarone, naloxone, D10 dextrose, normal-saline bolus) from the patient weight, with the per-dose cap applied when the weight-based dose exceeds it.',
    compute: F.pedsDose,
    fields: [
      { dom: 'pwd-w', arg: 'weightKg', kind: 'number', required: true, label: 'Patient weight', unit: 'kg', min: 0.2, max: 250 },
      { dom: 'pwd-r', arg: 'recipe', kind: 'enum', values: ['epinephrine-iv-io', 'epinephrine-im-anaphyl', 'atropine', 'amiodarone', 'naloxone', 'dextrose-d10', 'fluid-bolus-ns'], required: true, label: 'Medication recipe' },
    ],
  },
  // --- wave 111: ACS 2021 field triage. The criterion ids are fixed in the
  // fieldTriage compute (the browser also renders them from a data shard, but the
  // decision logic keys off this stable set); a bespoke toArgs strips the `ft-`
  // renderer prefix into the flat `answers` object the compute reads. Booleans,
  // none individually required (check whichever criteria apply).
  ...(() => {
    const FT = [
      ['gcs-le-13', 'Step 1: GCS <= 13'],
      ['sbp-lt-110-adult-or-shock-pediatric', 'Step 1: SBP < 110 mmHg (adult) or signs of shock (pediatric)'],
      ['rr-lt-10-or-gt-29-or-respiratory-distress', 'Step 1: respiratory rate < 10 or > 29, or respiratory distress'],
      ['penetrating-head-neck-torso', 'Step 2: penetrating injury to head, neck, or torso'],
      ['amputation-proximal-wrist-ankle', 'Step 2: amputation proximal to wrist or ankle'],
      ['pelvic-fracture-suspected', 'Step 2: suspected pelvic fracture'],
      ['long-bone-fractures-multi', 'Step 2: two or more proximal long-bone fractures'],
      ['crushed-degloved', 'Step 2: crushed, degloved, mangled, or pulseless extremity'],
      ['chest-wall-instability', 'Step 2: chest-wall instability or deformity (e.g. flail chest)'],
      ['open-or-depressed-skull', 'Step 2: open or depressed skull fracture'],
      ['paralysis', 'Step 2: paralysis'],
      ['fall-adult-gt-20-or-pediatric-gt-10', 'Step 3: fall > 20 ft (adult) or > 10 ft / 2-3x height (pediatric)'],
      ['mvc-high-risk', 'Step 3: high-risk motor-vehicle crash'],
      ['auto-vs-ped-bicyclist-thrown-impact-gt-20', 'Step 3: auto vs pedestrian/bicyclist thrown, run over, or > 20 mph impact'],
      ['motorcycle-crash-gt-20mph', 'Step 3: motorcycle crash > 20 mph'],
      ['older-adult', 'Step 4: older adult'],
      ['pediatric', 'Step 4: pediatric patient'],
      ['anticoagulant-use', 'Step 4: anticoagulant or bleeding-disorder'],
      ['pregnancy-gt-20wk', 'Step 4: pregnancy > 20 weeks'],
      ['burns', 'Step 4: burns'],
    ];
    return [{
      id: 'field-triage',
      summary: 'ACS 2021 National Field Triage of Injured Patients: walks the four steps (Step 1 physiologic, Step 2 anatomic, Step 3 mechanism, Step 4 special considerations) and returns the first step whose criteria are met and the transport destination it implies (highest-level trauma center for Steps 1-2, trauma-center-consider for Step 3, clinical judgment for Step 4, closest facility if none). A triage recommendation, not a transport order.',
      compute: (a) => F.fieldTriage(a),
      toArgs: (inputs) => {
        const answers = {};
        for (const [id] of FT) {
          const v = inputs[`ft-${id}`];
          if (v === true || v === 1 || v === '1' || v === 'yes' || v === 'true') answers[id] = true;
        }
        return answers;
      },
      fields: FT.map(([id, label]) => ({ dom: `ft-${id}`, arg: id, kind: 'bool', label })),
    }];
  })(),
  // --- wave 107: the NEXUS c-spine rule, now that its compute is a pure lib fn
  {
    id: 'nexus-cspine',
    summary: 'NEXUS low-risk cervical-spine criteria (Hoffman JR et al. NEJM 2000): cervical-spine imaging is NOT required when ALL FIVE low-risk criteria are met - no posterior midline tenderness, no intoxication, normal alertness, no focal neurologic deficit, and no painful distracting injury. Reports the rule result and the met-criteria count, not an imaging order.',
    compute: F.nexusCspine,
    fields: [
      { dom: 'nx-tender', arg: 'noTenderness', kind: 'bool', label: 'No posterior midline cervical-spine tenderness' },
      { dom: 'nx-intox', arg: 'noIntoxication', kind: 'bool', label: 'No evidence of intoxication' },
      { dom: 'nx-alert', arg: 'normalAlertness', kind: 'bool', label: 'Normal level of alertness' },
      { dom: 'nx-focal', arg: 'noFocalDeficit', kind: 'bool', label: 'No focal neurologic deficit' },
      { dom: 'nx-distract', arg: 'noDistractingInjury', kind: 'bool', label: 'No painful distracting injury' },
    ],
  },
];
