// spec-v61 §3 (+ calcium-replacement, spec-v64): thirteen deterministic,
// bedside-necessary nursing computations that fill confirmed medication-safety,
// electrolyte/fluid, and OB/peds gaps.
// Pure functions only. Citations live inline in lib/meta.js; renderers in
// views/group-v11.js wire these to the home grid.
//
// Contract (spec-v59 / spec-v53): every numeric field is validated through
// num() (lib/num.js), so a missing/non-finite/out-of-range value throws a
// TypeError/RangeError (caught by the renderer safe() wrapper) rather than
// producing NaN/Infinity. Every division guards its denominator -> returns
// null -> fmt() fallback at the render site. Every band/note string routes
// interpolated numbers through fmt(), so no banned token reaches the DOM
// (spec-v59 §2.6 object-aware fuzz). Each dosing/replacement tile is an
// estimate, not an order; the renderer prints the "verify per local protocol"
// note (spec-v61 §4).

import { num, r1, r2, grouped } from './num.js';
import { BOUNDS, boundsAdvisory } from './bounds.js';

const B = (v) => v === true || v === 1 || v === '1' || v === 'true';

// --- 3.1 urine-output — KDIGO urine-output rate + oliguria flag --------------
// rate (mL/kg/hr) = total volume / (interval hours x weight). KDIGO 2012
// urine-output AKI criteria are duration-dependent (<0.5 mL/kg/hr for 6-12 h =
// Stage 1, for >= 12 h = Stage 2; <0.3 for >= 24 h, or anuria >= 12 h = Stage 3).
// spec-v2022: the band said "Stage 1/2 if sustained 6-12 h"; Stage 2 needs 12 h or more (KDIGO 2012 Table 2). This returns the hourly
// rate and names which threshold the rate crosses; it does not track duration.
import { dpSafe } from './cut-display.js';

export function urineOutput({ volumeMl, intervalHr, weightKg }) {
  num('volumeMl', volumeMl, { min: 0 });
  num('intervalHr', intervalHr, { min: 0 });
  num('weightKg', weightKg, { min: 0, max: BOUNDS.weightKg.max });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  // A weight of 0 keeps its meaning (no answer), so only a positive weight below the floor is refused.
  { const f = weightKg > 0 ? boundsAdvisory('weightKg', weightKg) : null; if (f) throw new RangeError(f); }
  if (intervalHr <= 0 || weightKg <= 0) return null;
  const rate = volumeMl / (intervalHr * weightKg);
  let band;
  if (rate >= 0.5) band = 'At or above 0.5 mL/kg/hr — above the KDIGO oliguria threshold.';
  else if (rate >= 0.3) band = 'Below 0.5 mL/kg/hr — oliguria. KDIGO Stage 1 if it lasts 6-12 h; Stage 2 if 12 h or more.';
  else band = 'Below 0.3 mL/kg/hr — oliguria. KDIGO Stage 3 if it lasts 24 h or more (or anuria 12 h or more); Stage 1 at 6-12 h, Stage 2 at 12 h.';
  return {
    rate: r2(rate),
    oliguria: rate < 0.5,
    band,
    note: 'KDIGO urine-output staging is duration-dependent; this is the hourly rate, not a stage. Read it with the trend, not a single hour.',
  };
}

// --- 3.2 gir — Glucose Infusion Rate (mg/kg/min) -----------------------------
// GIR = (rate mL/hr x dextrose g/100mL x 1000 mg/g) / (60 min/hr x weight kg)
//     = (rate x dextrose%) / (6 x weight). Typical neonatal target 4-8
// mg/kg/min; >12 prompts review (Kalhan 1999).
export function gir({ dextrosePct, rateMlHr, weightKg }) {
  num('dextrosePct', dextrosePct, { min: 0, max: 100 });
  num('rateMlHr', rateMlHr, { min: 0 });
  num('weightKg', weightKg, { min: 0, max: BOUNDS.weightKg.max });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  // A weight of 0 keeps its meaning (no answer), so only a positive weight below the floor is refused.
  { const f = weightKg > 0 ? boundsAdvisory('weightKg', weightKg) : null; if (f) throw new RangeError(f); }
  if (weightKg <= 0) return null;
  const value = (rateMlHr * dextrosePct) / (6 * weightKg);
  let band;
  if (value < 4) band = 'Below the typical 4-8 mg/kg/min neonatal target range.';
  else if (value <= 8) band = 'Within the typical 4-8 mg/kg/min neonatal target range.';
  else if (value <= 12) band = 'Above the typical target (8-12 mg/kg/min); confirm the order.';
  else band = 'Above 12 mg/kg/min — review the order and check for hyperglycemia.';
  return { gir: r2(value), band, note: 'Confirm GIR before titrating dextrose; targets are unit- and gestational-age-specific.' };
}

// --- 3.3 ebv-mabl — estimated blood volume + maximum allowable blood loss ----
// EBV = weight x EBV factor (mL/kg, age/sex-banded). MABL = EBV x
// (startHct - minHct) / startHct (Gross 1983, linear dilution).
//
// spec-v978: Gross 1983 is the MABL half only. The EBV factor is an INPUT the
// reader picks, and the conventional table here differs from the one
// `max-allowable-blood-loss` offers for the same instrument (term neonate 90
// against 85, child 75 against 70). Disclosed rather than resolved: no source
// that publishes the bands has been located. See docs/spec-v978.md.
export function ebvMabl({ weightKg, ebvFactor, startHct, minHct }) {
  num('weightKg', weightKg, { min: 0, max: BOUNDS.weightKg.max });
  num('ebvFactor', ebvFactor, { min: 1, max: 120 });
  num('startHct', startHct, { min: 0, max: 100 });
  // spec-v1801: the floor was 0, so a minimum acceptable hematocrit of 1.5% -- below BOUNDS.hematocrit,
  // and below any value a transfusion target is set at -- gave an allowable blood loss.
  num('minHct', minHct, { min: BOUNDS.hematocrit.min, max: 100 });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  // A weight of 0 keeps its meaning (the page's blank, no answer), so only a positive weight below the floor is refused.
  { const f = weightKg > 0 ? boundsAdvisory('weightKg', weightKg) : null; if (f) throw new RangeError(f); }
  // spec-v1768: the starting hematocrit is a measurement; one below the recorded floor is refused with the range
  // before the order check would refuse it for another reason. 0 keeps its meaning (the page's blank, no answer).
  { const f = startHct > 0 ? boundsAdvisory('hematocrit', startHct) : null; if (f) throw new RangeError(f); }
  if (weightKg <= 0 || startHct <= 0) return null;
  if (minHct > startHct) throw new RangeError('minimum acceptable Hct must be <= starting Hct');
  const ebv = weightKg * ebvFactor;
  const mabl = ebv * (startHct - minHct) / startHct;
  return {
    ebv: Math.round(ebv),
    mabl: Math.round(mabl),
    note: 'A planning estimate for the transfusion-threshold conversation, not a transfusion trigger; chase the patient, the labs, and local protocol. Gross 1983 gives the allowable-loss formula and takes the estimated blood volume as an INPUT; the per-kilogram factor above is a conventional reference value and tables differ between references, so use your own institution\'s.',
  };
}

// --- 3.4 corrected-phenytoin — albumin-corrected phenytoin (Sheiner-Tozer) ---
// corrected = measured / (adjust x albumin + 0.1). adjust = 0.2 normally,
// 0.1 for CrCl<10 / ESRD (Winter-Tozer). Therapeutic total range 10-20 µg/mL.
//
// spec-v1631 backfill 3. The albumin coefficient is a choice: 0.2 (Winter-Tozer) or 0.275 (Cheng 2016,
// Can J Hosp Pharm 69:269-279, PMID 27621486: 133 adults, "an albumin coefficient of 0.275"). The
// 0.25 of Anderson 1997 and the 0.29 of Kane 2013 are not offered: neither abstract prints its
// coefficient and the papers were not opened. The estimated unbound level is the equation's own
// assumption that 10% is unbound, set against the Dilantin label's 1 to 2 mcg/mL (sections 2.3 and
// 2.5, re-read October 11, 2026); it is not a measurement.
export const PHENYTOIN_COEFFICIENTS = [
  { value: '0.2', text: '0.2 (Winter-Tozer)' },
  { value: '0.275', text: '0.275 (Cheng 2016)' },
];
export const PHENYTOIN_LABEL_NOTE = 'The Dilantin label gives the effective total level as 10 to 20 mcg/mL (unbound 1 to 2 mcg/mL) and says that in renal or hepatic disease or hypoalbuminemia, monitoring should be based on the unbound fraction.';
export function correctedPhenytoin({ measured, albumin, esrd, coefficient }) {
  num('measured', measured, { min: 0 });
  const unchosen = coefficient === undefined || coefficient === null || coefficient === '';
  const chosen = unchosen ? '0.2' : String(coefficient);
  if (!PHENYTOIN_COEFFICIENTS.some((c) => c.value === chosen)) throw new RangeError('coefficient must be 0.2 (Winter-Tozer) or 0.275 (Cheng 2016)');
  // spec-v1234: the albumin is the DENOMINATOR of the correction, so an
  // impossible one does not produce an impossible level -- it produces a small
  // plausible one. An albumin of 70 g/dL divided a measured 15 µg/mL down to
  // 1.06 and the tile read "Corrected level below the 10-20 µg/mL therapeutic
  // range", which reads as an instruction to give more. Envelope from BOUNDS.
  num('albumin', albumin, { min: BOUNDS.albumin.min, max: BOUNDS.albumin.max });
  const adjust = B(esrd) ? 0.1 : Number(chosen);
  const denom = adjust * albumin + 0.1;
  if (denom <= 0) return null;
  const corrected = measured / denom;
  let band;
  if (corrected < 10) band = 'Corrected level below the 10-20 µg/mL therapeutic range.';
  else if (corrected <= 20) band = 'Corrected level within the 10-20 µg/mL therapeutic range.';
  else band = 'Corrected level above the 10-20 µg/mL therapeutic range — watch for toxicity.';
  const estimatedFree = Math.round(corrected * 0.1 * 100) / 100;
  const freeWhere = estimatedFree < 1 ? 'below' : estimatedFree > 2 ? 'above' : 'within';
  return {
    corrected: dpSafe(corrected, [10, 20], 1),
    band,
    coefficient: adjust,
    estimatedFree,
    freeBand: `Estimated unbound level ${estimatedFree} µg/mL (10% of the corrected level, the equation's own assumption, not a measurement): ${freeWhere} the label's 1 to 2 µg/mL.`,
    coefficientNote: B(esrd)
      ? 'The 0.1 renal coefficient was used; the coefficient chosen does not apply with it.'
      : chosen === '0.275'
        ? 'Albumin coefficient 0.275 (Cheng 2016, 133 adults in one hospital; the authors call for validation elsewhere). In that study the 0.2 Winter-Tozer form overpredicted the unbound level.'
        : `${unchosen ? 'The albumin coefficient was not entered, so 0.2 (Winter-Tozer) was used' : 'Albumin coefficient 0.2 (Winter-Tozer)'}. Cheng 2016 found this form overpredicted the unbound level and fitted 0.275 in its own patients.`,
    labelNote: PHENYTOIN_LABEL_NOTE,
    note: B(esrd)
      // spec-v1641 row 7: the one study that tested the ESRD form (Soriano 2017, PMID 28470115) found it inaccurate.
      ? 'Renal-adjusted variant (CrCl<10 / ESRD) applied. Treat this number with caution: in the one study that tested this ESRD form (Soriano 2017, 21 hemodialysis patients) its error was 75%, and 67% of samples were off by more than 50%. Measure a free (unbound) phenytoin level.'
      : 'A free (unbound) phenytoin level is the definitive test where available; this corrects the total level for hypoalbuminemia only.',
  };
}

// --- 3.5 potassium-deficit — total-body K deficit + replacement guidance -----
// Coarse bedside estimate: ~10 mEq total-body deficit per 0.1 mEq/L the serum
// K is below target, i.e. deficit ≈ (target - serum K) x 100. A planning aid
// only; serum K is a poor proxy for total-body stores (Kruse-Carlson 1990).
export function potassiumDeficit({ serumK, weightKg, targetK }) {
  num('serumK', serumK, { min: 0, max: BOUNDS.potassium.max }); // spec-v1766: the envelope, not a narrower copy
  num('weightKg', weightKg, { min: 0, max: BOUNDS.weightKg.max });
  num('targetK', targetK, { min: 0, max: 10 });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('potassium', serumK) || boundsAdvisory('weightKg', weightKg); if (f) throw new RangeError(f); }
  if (serumK >= targetK) {
    return { deficit: 0, band: 'Serum K is at or above target — no deficit by this estimate.', note: 'Estimate only; replace per local protocol with a monitored infusion and recheck.' };
  }
  const deficit = Math.round((targetK - serumK) * 100);
  return {
    deficit,
    band: `Approximate total-body deficit ${fmtInt(deficit)} mEq toward a target of ${r1(targetK)} mEq/L.`,
    note: `Coarse estimate for a ~${r1(weightKg)} kg adult and a planning aid only — serum K underestimates total-body stores. Peripheral KCl is typically capped at 10 mEq/hr (higher only on a monitor via a central line); replace per local protocol and recheck.`,
  };
}

// --- 3.6 magnesium-replacement — MgSO4 repletion estimate --------------------
// Banded MgSO4 dose range by severity (Tong-Rude 2005). severity: 1 mild,
// 2 moderate, 3 severe. serum Mg is context for the bounds advisory.
export function magnesiumReplacement({ serumMg, severity }) {
  num('serumMg', serumMg, { min: 0, max: BOUNDS.magnesium.max }); // spec-v1766: the envelope, not a narrower copy
  num('severity', severity, { min: 1, max: 3 });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('magnesium', serumMg); if (f) throw new RangeError(f); }
  const bands = {
    1: { low: 1, high: 2, label: 'Mild (serum Mg ~1.4-1.8 mg/dL)' },
    2: { low: 2, high: 4, label: 'Moderate (serum Mg ~1.0-1.4 mg/dL)' },
    3: { low: 4, high: 8, label: 'Severe (serum Mg <1.0 mg/dL)' },
  };
  const b = bands[Math.round(severity)];
  if (!b) return null;
  return {
    doseLow: b.low,
    doseHigh: b.high,
    band: `${b.label}: ${fmtInt(b.low)}-${fmtInt(b.high)} g magnesium sulfate IV.`,
    note: 'Estimate only; infuse no faster than ~1 g over 5-60 min per severity and local protocol. Arrhythmia and eclampsia prophylaxis are governed by their own protocols (see mgso4-preeclampsia).',
  };
}

// --- 3.6b calcium-replacement — IV calcium dose, elemental Ca, gluconate<->chloride
// Calcium gluconate 10% and calcium chloride 10% are NOT interchangeable
// gram-for-gram: per gram of salt, calcium chloride carries ~273 mg (13.6 mEq)
// of elemental calcium and calcium gluconate ~93 mg (4.65 mEq) -- chloride
// delivers about 3x the elemental calcium, a recurring and dangerous bedside
// confusion (the "1 g vs 1 g" error). Given a dose of one salt this returns the
// elemental calcium delivered, the 10%-solution volume, and the equivalent dose
// of the OTHER salt that delivers the SAME elemental calcium, plus the standard
// adult dose for the chosen indication. Elemental content per USP / product
// labeling; hyperkalemia dosing per AHA ACLS 2020. A planning aid, not an order.
const CA_SALTS = {
  gluconate: { label: 'calcium gluconate 10%', elementalMgPerG: 93, other: 'chloride' },
  chloride: { label: 'calcium chloride 10%', elementalMgPerG: 273, other: 'gluconate' },
};
// Elemental calcium: 20.04 mg per mEq (atomic mass 40.08, valence 2).
const CA_MG_PER_MEQ = 20.04;
const CA_INDICATIONS = {
  hyperkalemia: 'Hyperkalemia, myocardial membrane stabilization: 1-2 g calcium gluconate (or 0.5-1 g calcium chloride) IV; onset 1-3 min, repeat if ECG changes persist (AHA ACLS 2020).',
  hypocalcemia: 'Symptomatic acute hypocalcemia: 1-2 g calcium gluconate IV over 10-20 min, then recheck ionized calcium.',
  citrate: 'Citrate toxicity / massive transfusion: titrate calcium to the ionized calcium; gluconate or chloride per venous access and local protocol.',
};

// spec-v1641 row 16: the labels' own dose ranges and rate caps, re-read on DailyMed October 10,
// 2026. Calcium Gluconate Injection (WG Critical Care, set id 16307c00-d0d5-4e05-821f-17b0c1a29fc9,
// version 5, September 18, 2026), Table 1; Calcium Chloride Injection (Eskayef, set id
// 5b0bd762-4c87-597e-e063-6394a90a8303, version 2, September 10, 2026), sections 2.1 and 2.2.
const CA_LABEL = {
  gluconate: {
    adultMaxMg: 2000, mgPerMin: 200,
    text: 'Calcium gluconate label (Table 1): adults 1,000 to 2,000 mg; pediatric patients over 1 month to under 17 years 29 to 60 mg/kg; neonates 100 to 200 mg/kg; a bolus not faster than 200 mg/minute in adults or 100 mg/minute in pediatric patients, including neonates. 9.3 mg (0.465 mEq) of elemental calcium per mL.',
  },
  chloride: {
    adultMaxMg: 1000, mgPerMin: 100,
    text: 'Calcium chloride label: adults 200 to 1,000 mg; pediatric patients 2.7 to 5 mg/kg; by slow intravenous infusion in a central or deep vein, not faster than 1 mL/minute (100 mg/minute), and "do not administer by bolus". 27 mg (1.4 mEq) of elemental calcium per mL.',
  },
};

export function calciumReplacement({ product, doseGrams, indication }) {
  const key = String(product || '').toLowerCase();
  const salt = Object.prototype.hasOwnProperty.call(CA_SALTS, key) ? CA_SALTS[key] : null;
  if (!salt) return null;
  num('doseGrams', doseGrams, { min: 0, max: 100 });
  const label = CA_LABEL[key];
  const doseMg = doseGrams * 1000;
  const minMinutes = Math.ceil(doseMg / label.mgPerMin);
  const labelRate = `At the label's adult maximum rate of ${label.mgPerMin} mg/minute, ${fmtNum(r2(doseGrams))} g takes at least ${fmtInt(minMinutes)} minute${minMinutes === 1 ? '' : 's'}.`;
  const overLabel = doseMg > label.adultMaxMg
    ? `${fmtNum(r2(doseGrams))} g is above the label's adult range, which ends at ${label.adultMaxMg.toLocaleString('en-US')} mg.`
    : null;
  const elementalMg = doseGrams * salt.elementalMgPerG;
  const elementalMEq = elementalMg / CA_MG_PER_MEQ;
  const volumeMl = doseGrams * 10; // 10% solution = 1 g per 10 mL
  const other = CA_SALTS[salt.other];
  const equivGrams = elementalMg / other.elementalMgPerG;
  const equivVolumeMl = equivGrams * 10;
  const indicationText = CA_INDICATIONS[String(indication || '').toLowerCase()] || null;
  return {
    product: salt.label,
    doseGrams: r2(doseGrams),
    volumeMl: r1(volumeMl),
    elementalMg: Math.round(elementalMg),
    elementalMEq: r1(elementalMEq),
    equivProduct: other.label,
    equivGrams: r2(equivGrams),
    equivVolumeMl: r1(equivVolumeMl),
    band: `${fmtNum(r2(doseGrams))} g ${salt.label} (${fmtNum(r1(volumeMl))} mL) = ${fmtInt(Math.round(elementalMg))} mg (${fmtNum(r1(elementalMEq))} mEq) elemental calcium = ${fmtNum(r2(equivGrams))} g ${other.label} (${fmtNum(r1(equivVolumeMl))} mL).`,
    indicationText,
    labelText: label.text,
    labelRate,
    overLabel,
    note: 'Planning estimate, not an order. Give slowly on a cardiac monitor, within the label\'s rate; calcium chloride is sclerosing -- prefer a central line and watch for extravasation. Do NOT co-administer in the same line as sodium bicarbonate or phosphate (calcium precipitates). Give cautiously in digoxin toxicity. Confirm against local protocol and an independent double-check.',
  };
}

// --- 3.7 rhig-dose — Rh immune globulin dose from fetomaternal hemorrhage -----
// FMH (mL fetal whole blood) = maternal blood volume x fetal-cell %. One
// standard 300 µg vial covers 30 mL fetal whole blood. AABB convention: round
// the quotient (>=0.5 up, else down) then add one vial for safety.
export function rhigDose({ maternalBloodVolumeMl, fetalCellPct }) {
  num('maternalBloodVolumeMl', maternalBloodVolumeMl, { min: 0 });
  num('fetalCellPct', fetalCellPct, { min: 0, max: 100 });
  const fmh = maternalBloodVolumeMl * (fetalCellPct / 100);
  const quotient = fmh / 30;
  const whole = Math.floor(quotient);
  const rounded = (quotient - whole) >= 0.5 ? whole + 1 : whole;
  const vials = rounded + 1;
  return {
    fmhMl: r1(fmh),
    vials,
    band: `${fmtInt(vials)} standard 300 µg vial(s): FMH ${fmtNum(r1(fmh))} mL / 30 mL/vial, rounded, plus one for safety.`,
    note: 'Estimate from the Kleihauer-Betke %; confirm with the blood bank. 5,000 mL is the usual assumption for maternal blood volume when no other figure is known.',
  };
}

// --- 3.8 peds-transfusion-volume — pediatric/neonatal PRBC volume ------------
// volume (mL) = (desired Hb rise x weight x 3) / product-Hct fraction
// (New 2016 / BCSH). At product Hct ~0.6 this lands in the 10-15 mL/kg band.
export function pedsTransfusionVolume({ weightKg, hbRise, productHctPct }) {
  num('weightKg', weightKg, { min: 0, max: BOUNDS.weightKg.max });
  num('hbRise', hbRise, { min: 0 });
  num('productHctPct', productHctPct, { min: 1, max: 100 });
  if (weightKg <= 0) return null;
  const frac = productHctPct / 100;
  const volume = (hbRise * weightKg * 3) / frac;
  const mlPerKg = volume / weightKg;
  return {
    volumeMl: Math.round(volume),
    mlPerKg: r1(mlPerKg),
    band: `${fmtInt(Math.round(volume))} mL (${fmtNum(r1(mlPerKg))} mL/kg). The usual single-transfusion reference band is 10-15 mL/kg.`,
    note: 'Estimate only; verify against the ordered volume and rate and local neonatal/pediatric transfusion protocol.',
  };
}

// --- 3.9 iv-osmolarity — IV / PN osmolarity + central-line flag --------------
// Estimated osmolarity (mOsm/L) ≈ dextrose%*50 + amino-acid%*100 +
// (Na + K mEq/L)*2 (ASPEN safe-practices estimation).
//
// spec-v1641 row 15: the central-vein threshold is the FDA labels' own sentence, not an
// approximation. Intralipid 20% and 30%, SMOFlipid (re-read on DailyMed October 10, 2026):
// admixtures with osmolarity "Greater than or equal to 900 mOsm/L must be infused through a
// central vein"; Omegaven: "Solutions with osmolarity of 900 mOsm/L or greater must be infused
// through a central vein." The estimate omits lipid, calcium, magnesium and phosphate, and the
// result says so; ivOsmolarityByComponents takes each component's labeled osmolarity instead.
export const OSM_CENTRAL = 900;
export const OSM_THRESHOLD_SOURCE = 'FDA labels (Intralipid, SMOFlipid, Omegaven): an admixture of 900 mOsm/L or greater must be infused through a central vein; below 900 mOsm/L it may go through a central or peripheral vein.';
// spec-v1630 / spec-v1641 row 15: TrophAmine 10% (B. Braun, set cb6d23ff, version 10, Dosage and
// Administration, re-read October 17, 2026), under peripheral infusion: "In pediatric patients, the final
// solution should not exceed twice normal serum osmolarity (718 mOsmol/L)." Between 718 and 900 the
// central-vein line alone reads as peripheral-ready, which for a child it is not by that label.
export const OSM_PEDS_PERIPHERAL = 718;
// Whole mOsm/L, or more digits where a whole number would print it across 718 or 900 (899.5 is not "900, below 900").
const osmShown = (osm) => dpSafe(osm, [OSM_PEDS_PERIPHERAL, OSM_CENTRAL], 0);
const pedsPeripheral = (osm) => (osm >= OSM_PEDS_PERIPHERAL && osm < OSM_CENTRAL
  ? 'Above 718 mOsm/L: for a child\'s peripheral solution, TrophAmine\'s label says it should not exceed twice normal serum osmolarity (718 mOsm/L).'
  : null);
export function ivOsmolarity({ dextrosePct, aminoAcidPct, naMeqL, kMeqL }) {
  num('dextrosePct', dextrosePct, { min: 0, max: 100 });
  num('aminoAcidPct', aminoAcidPct, { min: 0, max: 100 });
  num('naMeqL', naMeqL, { min: 0 });
  num('kMeqL', kMeqL, { min: 0 });
  const osm = dextrosePct * 50 + aminoAcidPct * 100 + (naMeqL + kMeqL) * 2;
  const central = osm >= OSM_CENTRAL;
  return {
    osmolarity: osmShown(osm),
    central,
    band: central
      ? `${fmtNum(osmShown(osm))} mOsm/L — at or above 900 mOsm/L; must be infused through a central vein.`
      : `${fmtNum(osmShown(osm))} mOsm/L — below 900 mOsm/L by this estimate; may be given through a central or peripheral vein.`,
    pediatricPeripheral: pedsPeripheral(osm),
    note: `An estimate from dextrose, amino acids, sodium and potassium only; the compounding pharmacy label is the source of record. Calcium, magnesium and phosphate are not counted and each raises the osmolarity; a lipid emulsion in the bag is not counted either. ${OSM_THRESHOLD_SOURCE}`,
  };
}

// Volume-weighted osmolarity from each component's own labeled mOsm/L and its volume: the sum
// of (mOsm/L x mL) over the total mL. An identity (osmoles add; volumes are taken as additive).
// `components` is text, one per line: "mOsm/L, mL".
export function ivOsmolarityByComponents(input = {}) {
  const components = input && typeof input === 'object' ? input.components : undefined;
  const lines = String(components ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return { valid: false, message: 'Enter each component on its own line: its labeled osmolarity in mOsm/L, then its volume in mL.' };
  let osmoles = 0;
  let totalMl = 0;
  for (const [i, line] of lines.entries()) {
    const parts = line.split(/\s*,\s*/);
    const osm = Number(parts[0]);
    const ml = Number(parts[1]);
    if (parts.length !== 2 || parts[0] === '' || parts[1] === '' || !Number.isFinite(osm) || !Number.isFinite(ml) || osm < 0 || osm > 20000 || ml <= 0 || ml > 100000) {
      return { valid: false, message: `Component line ${i + 1}: enter the osmolarity in mOsm/L (0 to 20,000), a comma, then the volume in mL (above 0).` };
    }
    osmoles += osm * ml;
    totalMl += ml;
  }
  const osm = osmoles / totalMl;
  const central = osm >= OSM_CENTRAL;
  return {
    valid: true,
    osmolarity: osmShown(osm),
    totalMl: r1(totalMl),
    count: lines.length,
    central,
    band: central
      ? `${fmtNum(osmShown(osm))} mOsm/L across ${lines.length} component${lines.length === 1 ? '' : 's'} (${fmtNum(r1(totalMl))} mL) — at or above 900 mOsm/L; must be infused through a central vein.`
      : `${fmtNum(osmShown(osm))} mOsm/L across ${lines.length} component${lines.length === 1 ? '' : 's'} (${fmtNum(r1(totalMl))} mL) — below 900 mOsm/L; may be given through a central or peripheral vein.`,
    pediatricPeripheral: pedsPeripheral(osm),
    note: `Volume-weighted from the osmolarity and volume entered for each component; a component left out is not counted. Labeled osmolarities, mOsm/L: Intralipid 20% 260, Intralipid 30% 200, SMOFlipid 270, Omegaven 273, Clinolipid 260. ${OSM_THRESHOLD_SOURCE}`,
  };
}

// --- 3.10 burn-uop-target — burn-resuscitation hourly urine-output target -----
// Target urine output (mL/hr) = weight x rate. Adult 0.5 mL/kg/hr; pediatric
// ~1 mL/kg/hr; electrical/rhabdomyolysis 1-1.5 mL/kg/hr (ABA 2008).
export function burnUopTarget({ weightKg, pediatric, electrical }) {
  num('weightKg', weightKg, { min: 0, max: BOUNDS.weightKg.max });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('weightKg', weightKg); if (f) throw new RangeError(f); }
  let rateLow;
  let rateHigh;
  let label;
  if (B(electrical)) { rateLow = 1.0; rateHigh = 1.5; label = 'Electrical injury / pigmenturia'; }
  else if (B(pediatric)) { rateLow = 1.0; rateHigh = 1.0; label = 'Pediatric'; }
  else { rateLow = 0.5; rateHigh = 0.5; label = 'Adult'; }
  const targetLow = weightKg * rateLow;
  const targetHigh = weightKg * rateHigh;
  const rateText = rateLow === rateHigh ? `${fmtNum(rateLow)} mL/kg/hr` : `${fmtNum(rateLow)}-${fmtNum(rateHigh)} mL/kg/hr`;
  const targetText = targetLow === targetHigh ? `${fmtNum(r1(targetLow))} mL/hr` : `${fmtNum(r1(targetLow))}-${fmtNum(r1(targetHigh))} mL/hr`;
  return {
    rateLow,
    rateHigh,
    targetLowMlHr: r1(targetLow),
    targetHighMlHr: r1(targetHigh),
    band: `${label}: ${rateText} → ${targetText}.`,
    note: 'This is the titration target you chase by adjusting the Parkland/Brooke LR rate (see burn-fluid), not the fluid volume itself.',
  };
}

// --- 3.11 fluid-balance — shift net fluid balance (I&O) ----------------------
// net (mL) = intake - output (signed). With weight, cumulative balance as a
// percent of body weight (1 L ≈ 1 kg); >10% flags fluid overload (Malbrain 2018).
export function fluidBalance({ intakeMl, outputMl, weightKg }) {
  num('intakeMl', intakeMl, { min: 0 });
  num('outputMl', outputMl, { min: 0 });
  num('weightKg', weightKg, { min: 0, max: BOUNDS.weightKg.max });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  // A weight of 0 keeps its meaning (no percent of body weight), so only a positive weight below the floor is refused.
  { const f = weightKg > 0 ? boundsAdvisory('weightKg', weightKg) : null; if (f) throw new RangeError(f); }
  const net = intakeMl - outputMl;
  let pct = null;
  // spec-v2040: the 10% flag was graded on the percentage AFTER rounding to one decimal, so 9.96% printed and
  // flagged as 10%. The flag reads the raw figure; the print keeps the side of 10 it is on.
  const rawPct = weightKg > 0 ? (net / 1000) / weightKg * 100 : null;
  if (rawPct !== null) pct = dpSafe(rawPct, [10], 1);
  const sign = net > 0 ? '+' : '';
  let band = `Net balance ${sign}${fmtInt(net)} mL.`;
  if (pct !== null) {
    const overload = rawPct >= 10;
    band += ` ${sign}${fmtNum(pct)}% of body weight${overload ? ' — at or above the 10% fluid-overload reference flag.' : '.'}`;
  }
  return { netMl: net, pctBodyWeight: pct, band, note: 'End-of-shift I&O tally for handoff; positive = net intake, negative = net output.' };
}

// --- 3.12 carb-insulin-bolus — carb-counting mealtime insulin bolus ----------
// meal bolus = carbs / IC ratio; correction = (glucose - target) / ISF, floored
// at 0; total = meal + correction (ADA Standards of Care). Each component shown.
export function carbInsulinBolus({ carbsG, icRatio, isf, currentGlucose, targetGlucose }) {
  num('carbsG', carbsG, { min: 0 });
  num('icRatio', icRatio, { min: 0 });
  num('isf', isf, { min: 0 });
  num('currentGlucose', currentGlucose, { min: 0, max: BOUNDS.glucose.max }); // spec-v1766: the envelope, not a narrower copy
  num('targetGlucose', targetGlucose, { min: 0, max: 2000 });
  if (icRatio <= 0 || isf <= 0) return null;
  const meal = carbsG / icRatio;
  const rawCorrection = (currentGlucose - targetGlucose) / isf;
  const correction = rawCorrection > 0 ? rawCorrection : 0;
  const total = meal + correction;
  return {
    mealBolus: r1(meal),
    correctionBolus: r1(correction),
    totalBolus: r1(total),
    floored: rawCorrection < 0,
    band: `Meal ${fmtNum(r1(meal))} U + correction ${fmtNum(r1(correction))} U = ${fmtNum(r1(total))} U total.`,
    note: rawCorrection < 0
      ? 'Glucose is below target, so the correction component is floored at 0 (no negative/subtraction dose). Estimate only; verify with an independent double-check per protocol.'
      : 'Estimate only; verify with an independent double-check and the current sliding-scale/correction order per protocol.',
  };
}

// Local string helpers that keep banned tokens (NaN/Infinity) out of returned
// strings even if an upstream guard were ever bypassed (spec-v59 §2.6).
// spec-v1860: grouped, like its sibling fmtNum two lines down. A cross-driven finder read
// "= 27300 mg (1362.3 mEq) elemental calcium" -- one sentence, one formatter grouping and the other not.
function fmtInt(n) { return Number.isFinite(n) ? String(grouped(Math.round(n))) : '--'; }
// spec-v1851: five digits or more carry the thousands separator, as `adultMaxMg.toLocaleString` already
// does two lines from here. Below 10,000 nothing moves.
function fmtNum(n) { return Number.isFinite(n) ? String(grouped(n)) : '--'; }
