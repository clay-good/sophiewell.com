// spec-v371: C-RADS (CT Colonography Reporting and Data System) COLONIC categories (C0-C4, 2023
// update) — the standardized reporting category for the colonic findings on a CT colonography (virtual
// colonoscopy). It completes the RADS family already in the catalog (BI-RADS, LI-RADS, PI-RADS, O-RADS,
// TI-RADS, Lung-RADS). "c-rads" / "ct colonography category" / "virtual colonoscopy reporting" routed to
// nothing.
//
// HIGH-STAKES: this reports the C-RADS colonic CATEGORY the radiologist has assigned, NOT a diagnosis, a
// management order, or a prognosis (spec-v11 §5.3). The category-linked follow-up (routine screening,
// surveillance, or colonoscopy) is the classically taught association, not an order; the management
// decision stays with the radiologist and referring team. The extracolonic (E0-E4) axis is out of scope.
//
// CATEGORIES RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified across agreeing sources:
//   - Zalis ME, Barish MA, Choi JR, et al. CT colonography reporting and data system: a consensus
//     proposal. Radiology. 2005;236(1):3-9; and the C-RADS Version 2023 Update (Radiology 2024).
//   - Radiopaedia and radiology references reproducing the same C0-C4 colonic categories (C2 split into
//     C2a / C2b in the 2023 update).
//
// Colonic categories:
//   C0  : inadequate / incomplete study; repeat CT colonography recommended.
//   C1  : normal colon or unequivocally benign finding; routine interval screening.
//   C2a : intermediate 6-9 mm polyp(s), fewer than three; repeat CTC in 3 years or colonoscopy.
//   C2b : likely benign diverticular finding (severe myochosis coli, muscular hypertrophy or stricture);
//         repeat exam in 5 years if likely benign, CTC within 3 years if uncertain. (2023 update)
//   C3  : polyp(s) >= 10 mm, three or more 6-9 mm polyps, a subepithelial lesion >= 10 mm, or a C2a
//         polyp that enlarged on follow-up; colonoscopy referral. Flagged.
//   C4  : colonic mass, likely malignant (compromises the lumen, extracolonic invasion); colonoscopy,
//         surgical and/or oncologic consultation. Flagged.
//
// spec-v2033: checked against the ACR's "C-RADS v2023 Assessment Categories for Colonic Findings"
// (release January 2024), read 2026-12-15. It replaced three claims the table does not make: C2a
// "short-term" follow-up (the table says 3 years), a C4 size of 30 mm (the table gives none), and an
// "urgent" C4 colonoscopy; and it added the two C3 entries the 2023 update introduced.

const CATS = {
  C0: { cat: 'C0', actionable: false, text: 'C-RADS C0 - inadequate or incomplete study; a repeat CT colonography is recommended.' },
  C1: { cat: 'C1', actionable: false, text: 'C-RADS C1 - normal colon or an unequivocally benign finding; routine interval screening applies.' },
  C2A: { cat: 'C2a', actionable: false, text: 'C-RADS C2a - intermediate 6-9 mm polyp(s), fewer than three, or an indeterminate finding; repeat CT colonography in 3 years or colonoscopy referral.' },
  C2B: { cat: 'C2b', actionable: false, text: 'C-RADS C2b - a likely benign diverticular finding: a mass-like area such as severe diverticular myochosis coli, muscular hypertrophy, or a stricture; repeat exam in 5 years if likely benign, CT colonography within 3 years if uncertain.' },
  C3: { cat: 'C3', actionable: true, text: 'C-RADS C3 - one or more polyps 10 mm or larger, three or more 6-9 mm polyps, a subepithelial lesion 10 mm or larger, or a C2a polyp that has enlarged on follow-up; colonoscopy is recommended.' },
  C4: { cat: 'C4', actionable: true, text: 'C-RADS C4 - a colonic mass, likely malignant: it compromises the bowel lumen or shows extracolonic invasion; colonoscopy and surgical or oncologic consultation are recommended.' },
};

const NOTE = 'C-RADS (CT Colonography Reporting and Data System; Zalis 2005, 2023 update) standardizes the colonic reporting category on a CT colonography. C0: inadequate study. C1: normal / benign. C2a: 6-9 mm polyps, fewer than 3 (repeat CT colonography in 3 years, or colonoscopy). C2b: likely benign diverticular finding (myochosis, muscular hypertrophy or stricture). C3: polyp(s) >= 10 mm, >= 3 polyps 6-9 mm, a subepithelial lesion >= 10 mm, or an enlarged C2a polyp (colonoscopy). C4: colonic mass, likely malignant (colonoscopy, surgical or oncologic consultation). The category-linked follow-up is the classically taught association, not an order. The extracolonic (E0-E4) axis is out of scope. This reports the category the radiologist has assigned, not a diagnosis, a management order, or a prognosis.';

const ALIAS = {
  C0: 'C0', C1: 'C1', C2A: 'C2A', C2B: 'C2B', C3: 'C3', C4: 'C4',
  0: 'C0', 1: 'C1', 3: 'C3', 4: 'C4',
};

// input:
//   category: 'C0' / 'C1' / 'C2a' / 'C2b' / 'C3' / 'C4' (case-insensitive; also accepts bare 0/1/3/4)
export function cRads(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const raw = String(o.category == null ? '' : o.category).trim().toUpperCase();
  const key = Object.prototype.hasOwnProperty.call(ALIAS, raw) ? ALIAS[raw] : raw;
  const c = CATS[key];
  if (!c) {
    return { valid: false, message: 'Select the C-RADS colonic category (C0, C1, C2a, C2b, C3, or C4).' };
  }
  return {
    valid: true,
    category: c.cat,
    actionable: c.actionable,
    abnormal: c.actionable,
    bandLabel: `C-RADS ${c.cat}`,
    band: c.text,
    note: NOTE,
  };
}
