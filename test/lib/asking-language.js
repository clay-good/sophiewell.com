// spec-v1056: the words a calculator uses when it is asking rather than answering.
//
// Two whole-catalog sweeps need this vocabulary: the empty-form sweep
// (no-answer-from-nothing-sweep.spec.js), which clears every field, and the
// required-field sweep (required-field-agreement.spec.js), which clears one. A
// reading that ASKS is not a tile that answered, and both must skip it.
//
// They had a copy each, and the copies had drifted -- the second was written by
// copying the first and then extended as tiles were fixed. The consequence is
// not symmetrical noise: a phrase missing from one sweep makes that sweep flag a
// tile that is refusing correctly, and the way a flagged tile gets quiet is a
// LEDGER LINE. So the drift had been paid for in exemptions -- `ascvd` and
// `prevent` refuse with "PCE valid for ages 40-79 only", which one sweep
// recognised and the other did not.
//
// A tile exempted for nothing is a tile the gate is not protecting.
//
// Two rules about editing this list, both learned the hard way (spec-v1039,
// spec-v1046):
//
//   1. Before adding a phrase, check which tiles it stops flagging. "not
//      reached" was nearly added on the strength of one tile's refusal, and
//      would have exempted every tile that phrases a RULE-OUT that way.
//   2. A phrase here is matched against the whole reading, so a tile that says
//      the words and then answers anyway is skipped. Do not soften the list to
//      accommodate such a tile; make the tile refuse.
export const ASKING = new RegExp([
  'enter ', 'choose ', 'select ', 'complete ', 'provide ',
  'missing', 'still needed', 'is required', 'required',
  // spec-v1097: the house refuses two ways. "is required" was on the list and
  // "is needed" was not, though it appears 26 times across 20 library files --
  // the same drift as `can only add` in spec-v1094, where the list knew one of
  // two synonymous house phrasings.
  //
  // Measured before adding, as the rule above requires: exactly ONE tile moves
  // from flagged to exempt, `hf-ef-classification`, which answers "Not
  // classified: an ejection fraction is needed" and gives no reading at all.
  // The other nineteen files were already exempt on other phrases.
  'is needed',
  'not scored', 'unscored', 'score all', 'rate all', 'rate the remaining',
  // How the rating tiles ask for one item: "Rate vascularity on the 1-10 scale",
  // "Score memory from 0 to 8". Written as a pattern rather than the bare verb
  // so it cannot swallow "heart rate 80".
  //
  // spec-v1155: the character class had no parentheses, so an item that names
  // itself and then explains itself in a bracket did not match --
  // `posas-patient-scar` asks "Rate pliability (stiffness) from 1 to 10" and was
  // counted as a tile that answered. A generalisation of the pattern already
  // here rather than a new phrase, like spec-v1102's article and spec-v1114's
  // adjective before it.
  //
  // Measured before adding, as the rule above requires: across every tile and
  // every required field it moves exactly TWO rows from flagged to exempt, both
  // `posas-patient-scar`, and it changes nothing in either empty-form sweep.
  '(?:rate|score) [a-z0-9 ()]{1,30}\\b(?:from|on the) \\d',
  'measure ', 'awaiting', 'fill ', 'add at least',
  'must be ', 'out of range', 'cannot be', 'check the value',
  'no criteria', 'blank', 'outstanding',
  // A tile refusing because the instrument does not apply to the value given.
  'valid for ages',
  // spec-v1805: two house phrasings for "there is more to answer" that this list did not know, found by
  // walking probe-half-guarded's rows and asking which of them actually disclose. Both are unambiguous --
  // neither can be a criterion restated or an option label read back.
  //
  // Measured before adding, as the rule above requires: across every tile and every dropped field,
  // "still to confirm" moves exactly THREE rows from flagged to exempt, all `ca-np-103-104-tracker`, whose
  // reading says "Transition to practice complete; still to confirm: passed the national NP board
  // certification examination"; and "answer the remaining" moves exactly FOUR, all `mcpherson-pji`, which
  // says "answer the remaining factors to fix the grades" and gives a range for each grade until they are.
  'still to confirm', 'answer the remaining',
].join('|'), 'i');

// spec-v1067: the OTHER half of owning up, and deliberately a separate export.
//
// ASKING above is "this tile is refusing to answer". DISCLOSING is "this tile
// answered, and said what it was missing" -- the monotone-score response the
// one-blank-field programme settled on ("scored from 3 of the 6 measurements;
// the ones still blank can only raise it").
//
// They are kept apart because the two whole-catalog sweeps that use ASKING are
// asking a different question: a tile that ANSWERS an empty form has not been
// excused by disclosing, because with nothing entered there is nothing to
// disclose about. Merging the two would exempt every tile that says "scored
// from 0 of 6" and then prints a total. Only the one-blank-field gate, which
// starts from a complete example, accepts a disclosure as sufficient.
export const DISCLOSING = new RegExp([
  // spec-v1094: the house says this rule two ways and the list knew one of them.
  // `can only raise` appears 28 times across 17 library files; `can only add
  // points` appears 19 times across 10 -- the same sentence about the same
  // monotone property, written by different hands, and only the first was
  // recognised. That is the drift in [[project_duplicated_rule_drift]], not a
  // tile-specific carve-out, so the fix belongs here rather than in one tile's
  // wording.
  //
  // Measured before adding, as the rule above requires: across every tile and
  // every numeric field, dropping one field changes exactly ONE tile from
  // flagged to exempt -- `isth-bat`, which says "each domain still unrated can
  // only add points, so a partial score cannot yet read as within the normal
  // range" and then refuses to give the reassuring reading. It is disclosing,
  // not answering anyway.
  'can only add',
  'scored from', 'can only raise', 'not entered', 'was not entered',
  'were not entered', 'has not been entered', 'have not been entered',
  'not assessed', 'among those entered', 'not enough entered',
  // spec-v1164: the house says this a fourth way. `not entered` appears 63 times
  // across 46 library files and was on the list; `not stated` appears 15 times
  // across 10 and was not -- and it is the phrasing the aneurysm scores use for
  // exactly the disclosure this list exists to recognise ("the location is not
  // stated, and it is worth 5 points"). The same drift as `can only add` in
  // spec-v1094 and `is needed` in spec-v1097: one rule, two hands, one phrasing
  // known.
  //
  // Measured before adding, as the rule at the top requires: across every tile and
  // every field, it moves FOUR rows from flagged to exempt -- three on
  // `impede-vte` ("IMPEDE VTE between 5 and 9 on what was entered: the
  // thromboprophylaxis ... not stated") and one on `glim-malnutrition` ("Not yet
  // assessable by GLIM: the weight loss and the body mass index ... not stated").
  // All four are tiles disclosing correctly, and none of them answers anyway.
  'not stated',
  // spec-v1238: a sixth hand, and the narrowest one yet. Three tiles say the
  // unstated field CANNOT change the verdict rather than that it is missing --
  // `duke-treadmill` ("moderate risk (DTS -10 to +4) whatever the angina index
  // turns out to be"), `mascc` and the two aneurysm scores in neuro-v118 ("which
  // holds whatever the location and the population turn out to be"). That is a
  // disclosure, and a stronger one than "not entered": it names the gap AND says
  // it does not matter here.
  //
  // THE PATTERN HAS TO BE NARROW. The bare word `whatever` appears in 30 library
  // files, and nearly all of them are STATIC PROSE about the instrument -- "a
  // disoriented patient scores it whatever the cause", "a lung score of 2 or 3 is
  // severe whatever the other organs show". Matching that would exempt tiles for
  // a sentence that was in the note before any field was dropped, which is the
  // trap spec-v1196 named. Only the two forms these three tiles use are here.
  'holds whatever', 'turns out to be',
  'not \\w+(?:able|ed) without', 'cannot be \\w+ without',
  //
  // spec-v1239: a seventh hand, and the same family as the sixth -- the tile
  // says it cannot REACH a classification without the field, rather than that
  // the field is missing. `not classifiable without` (ph-hemodynamics-2022),
  // `not defined without` (rope-score), `not staged without`
  // (aortic-stenosis-stage), and `cannot be assigned / applied / excluded
  // without` across seven more files.
  //
  // Measured before adding, as the rule at the top requires:
  //   probe-half-guarded            18 calculators -> 17
  //   probe-omitted-field-decides   51 fields / 35 calculators -> 49 / 34 (section 3)
  //
  // `cannot be given without` is in that family by grammar and is about a DOSE
  // rather than a gap, so it is worth knowing it is matched -- it appears only in
  // static notes, where nothing was dropped, and a static sentence cannot exempt
  // a row this probe raises because the row requires the verdict to have moved.
  //
  // Measured before adding, as the rule at the top requires. `holds whatever`
  // appears in code in TWO library files and `turns out to be` in two, all four
  // genuine disclosures -- and every other use of the bare word `whatever`, in 30
  // files, is static prose and is deliberately not matched.
  //
  //   probe-half-guarded          21 calculators -> 18
  //   probe-omitted-field-decides 33 fields / 14 calculators -> 31 / 12  (section 2)
  //                               55 fields / 37 calculators -> 51 / 35  (section 3)
  //
  // The five rows are `duke-treadmill`, `mascc`, `elapss` and `phases`, all of
  // which name the unstated field AND say it cannot change the verdict -- a
  // stronger disclosure than "not entered", and the reason this list exists.
  // spec-v1195: a fifth hand on the same sentence. `not entered` (63 uses across
  // 46 files) and `not assessed` were on the list; the house also writes the
  // observation was not RECORDED, not GRADED, not RATED and not MEASURED, and
  // none of those four was recognised. Written as one participle family rather
  // than four phrases, because that is what it is -- the same drift as `can only
  // add` in spec-v1094, `is needed` in spec-v1097 and `not stated` in spec-v1164.
  //
  // Measured before adding, as the rule at the top requires: across every tile
  // and every number or graded select, dropping one field moves exactly ONE row
  // from flagged to exempt -- `aims-tardive`, which reads "AIMS movement total
  // 4/28 (global severity not rated)" and is disclosing, not answering anyway.
  // It changes nothing in either empty-form sweep, which read ASKING only.
  // spec-v1814: `staged`, the fifth participle of the same sentence, 15 uses across lib/. `gvhd-grade`
  // reads "Acute GVHD grade III (modified Glucksberg) from skin not staged, liver not staged, GI stage 2"
  // -- a grade that names, organ by organ, what it stood on -- and was read as answering in silence.
  // Measured before adding, as the rule at the top requires: it moves exactly that one row, in
  // probe-note-lost-in-a-branch, and nothing anywhere else. `classified` was measured with it (30 uses)
  // and moves NOTHING, so it is not added: the list stays what the catalog needs.
  '(?:not|never) (?:yet )?(?:been )?(?:recorded|graded|rated|measured|staged)\\b',
  // spec-v1196: the negative-existential form of the same sentence, and the
  // phrase the house uses when it answers on a partial record. `no <thing>
  // is/was entered|recorded` has 13 uses across lib/ and `what was entered` has
  // 19 -- "No first-tier result is entered", "no qualifying urine culture is
  // recorded", "No LCBI is met by what was entered".
  //
  // Measured before adding, as the rule at the top requires: across every tile
  // and every number or graded select they move THREE rows from flagged to
  // exempt. Four of the six rows `probe-static-exemption` still printed are
  // closed by them, and the other two of the three are `sea-guideline`, exempted
  // by "No fever was entered" while the field the sweep dropped was the ESR and
  // then the white cell count.
  //
  // Those two are the reason these phrases arrive WITH `ownsTheGap` below and not
  // before it: "No fever was entered" is in that reading whether or not the ESR
  // is dropped, so it is static prose about this row and the movement rule
  // ignores it. Added alone they would have bought two false exemptions to fix
  // four true ones.
  // spec-v1812: and the PLURAL of it, which the pattern above could not match because its verb
  // alternation was singular. The house writes the sentence both ways -- 33 singular uses across lib/
  // and 10 plural ones in 8 files ("No deaths were entered", "No predicted antimicrobial days were
  // entered", "No coagulation results were entered") -- and knowing one of the two is the drift this
  // file exists to stop, the same shape as `can only add` in spec-v1094 and `is needed` in spec-v1097.
  // Found by walking probe-half-guarded's rows and asking which of them actually disclose: `daly` and
  // `au-rate-saar` both name the gap in their first note and were read as answering in silence.
  //
  // Measured before adding, as the rule at the top requires:
  //   probe-half-guarded            14 calculators -> 12  (`daly`, `au-rate-saar`)
  //   probe-omitted-field-decides   128 fields / 63 calculators -> 124 / 60  (section 3)
  // Its four rows are `daly` on the deaths and on the cases, `au-rate-saar` on the predicted days, and
  // `compound-anticipatory-limit` on the units on hand -- each of which names the gap in its first note
  // and gives the side of the answer the entered figures support ("No units on hand were entered, so
  // only the ceiling is given"). Sections 1, 2 and 4 do not move, and neither empty-form sweep reads
  // DISCLOSING at all.
  // spec-v1813: and the participles beside `entered` and `recorded`. The negative-existential sentence is
  // about a TICK BOX or a SELECT as often as about a typed number, and the house writes it with the verb
  // that fits the control -- "No strictly lobar hemorrhagic lesion and no white-matter feature were
  // marked", "No absolute contraindication was ticked", "no locality was chosen", "no medication list is
  // supplied". 28 such uses across lib/.
  //
  // `given` is deliberately NOT in the list, though it is the commonest of them at 181 uses: "No dose is
  // given" is the tool declining to state an OUTPUT, not a reader leaving an input blank, and matching it
  // would exempt a tile for withholding a number it was never going to print.
  //
  // Measured before adding, as the rule at the top requires: across every tile and every dropped field it
  // moves exactly ONE row, `boston-caa` on the strictly lobar lesion, which answers "No strictly lobar
  // hemorrhagic lesion and no white-matter feature were marked, so neither the probable nor the possible
  // criteria are met" -- a tile naming both gaps and declining both tiers.
  //   probe-omitted-field-decides   17 fields / 16 calculators -> 16 / 15  (section 1)
  //   probe-omitted-item            144 -> 143
  // probe-static-exemption still reports 0 rows, which is the check that this bought no exemption on text
  // that was already there before a field was dropped.
  'no [a-z][a-z -]{0,40} (?:is|was|were|are) (?:entered|recorded|marked|ticked|answered|supplied|chosen|selected|checked)',
  'what was entered',
  'does not rule', 'cannot yet rule', 'items assessed',
  // "3 of 6 components", "7 of 8 items", "0 of 1 criteria assessed"
  //
  // spec-v1102: the article was not optional, so "N of THE 20 items" did not
  // match while "N of 20 items" did -- the house writes both, in 7 files. This
  // is a generalisation of the pattern already here rather than a new phrase,
  // and it moves exactly one tile from flagged to exempt: `mchat-rf`, which
  // says "8 of the 20 items are unanswered ... and an unanswered item scores
  // nothing. That total is over the 12 items that were answered."
  //
  // spec-v1114: one optional ADJECTIVE between the number and the noun, because
  // the house writes "8 of the 20 items" and also "7 of the 13 symptom items",
  // and only the first matched. A generalisation of the pattern already here
  // rather than a new phrase.
  //
  // Measured before adding, as the rule above requires: across every tile and
  // every number or graded select, dropping one field moves exactly ONE field
  // from flagged to exempt -- `masld-criteria`, whose refusal says "5 of them
  // have not been assessed" after naming the five, and which was already
  // refusing rather than answering.
  'of (?:the )?\\d+ (?:[a-z-]+ )?(?:items|components|measurements|criteria)',
  // spec-v1805: THE TOTAL STATED AS A FLOOR, which is how `hear`, `scorad` and `fabq` disclose a partial
  // set -- "HEAR score at least 3", "SCORAD at least 35/103", "FABQ -- physical activity at least 12 of 24
  // over 3 of its 4 items". The list knew "can only add" and "can only raise" for the same idea and not
  // this one.
  //
  // ANCHORED, and that is the whole care in it. A bare `at least \\d` moves 30 rows, and five of them are a
  // CRITERION restated rather than a floor disclosed: `migraine-ichd3` says "for 1.1: at least 2 of the 4
  // headache characteristics", `blood-4h-window` "It needs at least", and `arpraziquantel-dose` "Disperse
  // in at least 10 mL of water" -- standing dosing prose. A floor is stated with the total it is a floor
  // for, at the start of the reading; a criterion is quoted further in. Measured at several widths: forty
  // characters moves exactly the 22 floor disclosures (hear 3, scorad 8, fabq 11) and none of the five.
  '^[^.]{0,40}\\bat least \\d',
  // And the plainest one, which only `arpraziquantel-dose` uses: its contraindication list says
  // "Contraindications not all entered" before giving the dose. Moves exactly THREE rows, all that tool.
  'not all entered',
  // spec-v1813: the count stated with the word ANSWERED, which is how a variable-denominator instrument
  // discloses what it stood on. The pattern above it knows "N of 20 items" and the four nouns the house
  // writes there; `oswestry-odi` says "Raw 30 of 45 across 9 answered sections", and `sections` is not one
  // of those nouns -- nor should it be, because "4 of 5 regions is absent" and "3 of 10 regions with early
  // ischemic change" are CRITERIA restated, and matching the bare noun would exempt the tiles that quote
  // them. The participle is the discriminator: a count of what was ANSWERED is a statement about this
  // reading, and no instrument's definition is written that way.
  //
  // Measured before adding, as the rule at the top requires: across every tile and every dropped field it
  // moves exactly the TEN Oswestry sections and nothing else.
  //   probe-omitted-field-decides   29 fields / 14 calculators -> 19 / 13  (section 2)
  //   probe-omitted-item            143 -> 133
  // probe-static-exemption grants 10 more exemptions and still reports 0 rows, which is the check that
  // none of them rests on text that was there before a field was dropped.
  //
  // The Oswestry index is the case the phrase exists for: its denominator IS the sections answered, which
  // is the instrument's own published rule, and the tool prints the count it divided by. Fairbank's
  // adjustment covers one missed section; from two, the tool already labels the reading partial.
  '\\d+ answered [a-z]+',
  // spec-v1805: a tool that says the clinical criterion was not fully assessed, and decides nothing.
  // Moves exactly SIX rows -- `brazil-scorpion-antivenom`, `brazil-spider-antivenom`,
  // `chikungunya-case-def` and `zika-case-def`, each of which answers "Not decided" and says why.
  'not fully assessed',
].join('|'), 'i');

// spec-v1812: ask the question of EACH string a reading is made of, not of all of them joined.
//
// Two phrases in the lists above are ANCHORED to the start of a reading on purpose. DISCLOSING's floor
// pattern (`^[^.]{0,40}\bat least \d`) is anchored because spec-v1805 measured a bare `at least \d` at 30
// rows and found five of them a CRITERION quoted mid-sentence rather than a total stated as a floor.
//
// A reading assembled from an object's string fields has no reliable order -- whatever `Object.entries`
// reaches first lands in front of the band -- so joining the fields and then testing the join puts an
// anchor somewhere it can never match. `hear`, the tile spec-v1805 measured that very pattern on, was
// still reported as answering in silence by two finders while it said "HEAR score at least 3".
//
// Testing the strings one at a time is what the anchor was written for. A phrase matched anywhere still
// matches, because every string is still read; only the anchored ones change, and they change to the
// behaviour their comment claims.
//
// `ownsTheGap` below is the same shape and is deliberately NOT changed here: its callers are the browser
// sweeps, where the reading is one live-region string and splitting it would GRANT exemptions rather than
// find them. That is the unsafe direction, and it needs its own measurement in those sweeps.
export function saysGap(parts) {
  const list = Array.isArray(parts) ? parts : [String(parts || '')];
  return list.some((x) => ASKING.test(x) || DISCLOSING.test(x));
}

// spec-v1821: the gap a tile owns in its STRUCTURE rather than in a sentence.
//
// `tx-prescriptive-authority-agreement` checks the nine elements Texas Occupations Code 157.0512 requires
// of a prescriptive authority agreement. Drop one and it puts that element's name into an `unanswered`
// array -- "In writing, signed and dated by the parties" -- which is the tile owning the gap exactly. The
// vocabulary could not see it, because the SENTENCE is the element's name and the meaning is in the KEY.
//
// 140 (tile, field) pairs across the catalog do this, under eleven key names: `missing` (47), `unrated`
// (22), `unanswered` (19), `notEntered` (15), `unscored` (13), `unassessed` (11), `intensityMissing` (6),
// `unadministered` (3), `missingAtCeiling` (2), `missingCriteria` and `unassessedSupporting`.
//
// THE MOVEMENT RULE STILL GOVERNS (spec-v1196). A tile whose `missing` array is non-empty whatever you
// drop is describing something else, and exempting it would be the static-prose trap in another shape. So
// this asks for an entry the FULL reading did not have: the field that was dropped has to be what the list
// gained.
//
// Measured before adding, as the rule at the top requires: across every tile and every dropped field it
// moves THIRTEEN rows across three calculators, and nothing else.
//   probe-omitted-item            131 fields / 80 calculators -> 118 / 77
//   probe-omitted-field-decides   121 fields / 59 calculators -> 108 / 56  (section 3)
// Sections 1, 2 and 4 do not move, probe-half-guarded stays at zero with no judgement going stale, and
// probe-static-exemption still reports zero -- which is the check that none of the thirteen rests on a
// list that was already populated before a field was dropped.
//
// The three are `tx-prescriptive-authority-agreement` on nine of the elements Texas Occupations Code
// 157.0512 requires ("In writing, signed and dated by the parties" into `unanswered`), `hpa-glaucoma` on
// its three visual-field measures (`unassessed`: "the mean deviation"), and `igg4-rd-2020` on the serum
// IgG4 (`missing`: "item 2, a serum IgG4 of 135 mg/dL or more").
//
// Matched on the key's camelCase SEGMENTS rather than as a substring, which is the rule
// `scripts/lib/quantity-name.mjs` had to learn in spec-v1796: a substring is not a word. `intensityMissing`
// and `missingAtCeiling` both carry the segment `missing`; a key like `dismissing` would not.
//
// spec-v1935: a ninth synonym, and the narrowest kind of addition this list takes -- a word that means
// exactly what four words already here mean. `unmeasured` sits beside `unassessed`, `unrated`, `unscored`
// and `unadministered`, and it is the segment that names the gap in `unmeasuredSystemic`
// (`truelove-witts`) and `unmeasuredCriteria` (the SBT readiness check in lib/scoring-v4.js). Both lists
// are built the same way the eleven keys above are: an item whose value is not finite has its NAME pushed.
//
// Measured before adding, as the rule at the top requires: it moves FOUR rows, all four of
// `truelove-witts` (the temperature, heart rate, hemoglobin and ESR, each of which the tile puts into
// `unmeasuredSystemic` as "a temperature"), and nothing else.
//   probe-omitted-item            103 fields / 73 calculators -> 99 / 72
//   probe-omitted-field-decides   unchanged in all four sections (0, 0, 108, 5)
//   probe-half-guarded            0 -> 0
//   probe-static-exemption        0 rows, and its 930 vocabulary exemptions unchanged -- which is the
//                                 check that these four move on a KEY and not on text that was already
//                                 there before a field was dropped.
//
// `outstanding` was measured at the same time and deliberately NOT added, which is worth recording
// because the obvious reading is the opposite. It looks like the better candidate: `outstanding:` is a
// list of what a tile is still owed, in 12 library files against this word's 2. But driven on its own it
// moves exactly the same FOUR rows -- `truelove-witts` carries both keys, so either word alone exempts
// it, and neither reaches anything the other does not. Adding both would mean one of them exempting
// nothing measurable while widening the list over twelve files nobody has driven, which is rule 1 in
// reverse. If a row ever turns up that only `outstanding` owns, it can be added then, with its own count.
// spec-v1936: `unstated`, and this one is not a synonym argument at all -- GAP_PHRASES below has
// matched `not stated` since spec-v1821, so the gap it names was already recognised. What was missing is
// its ONE-WORD form: `notStated` is two segments and matches the phrase, while `unstated` is a single
// segment and matched nothing. It is the widest of these words in the libraries, 115 occurrences across
// 20-odd files, and every one of them means the same thing -- most read `X is not stated` in the very
// next line of prose.
//
// Which is why it moves only TWO rows, both `cpis-vap` (the chest radiograph and the
// tracheal-aspirate culture), and that is worth saying plainly: the other 113 already disclose in a
// sentence, so this word is not holding them up. `cpis-vap` is the one that needs the KEY, because
// lib/critcare-v112.js puts the sentence on the `floored` branch only -- an unstated component can
// only ADD to a non-negative sum, so once the total is past 6 the verdict cannot move and the tile
// drops the "at least" framing. The structured `unstated` array is there on BOTH branches. The
// vocabulary was reading only the prose, and the prose is conditional on the verdict.
//   probe-omitted-item            95 fields / 71 calculators -> 93 / 70
//   probe-omitted-field-decides   unchanged in all four sections (0, 0, 108, 5)
//   probe-half-guarded            0 -> 0
//   probe-static-exemption        0 rows, and its 930 text exemptions unchanged -- a key exemption is
//                                 not a text exemption, which is the whole point of counting it there
//   finder-ledgers.test.js        51 pass, 0 stale: no other finder's judgement rested on these two
//
// AND THIS CLOSES THE VEIN. A sweep over every open row asked which ARRAY keys gain a string when a
// field is dropped -- the exact shape `ownsAGapKey` reads -- and no remaining key is a gap name:
// `notes` (230 rows), `banners` (4), `steps` (3), `next` (2), `subItems` (2), `dates` (2). None of
// those says anything about a gap; a `notes` array that gained a line is a tile narrating, and
// exempting on it would be the static-prose trap with a key in front of it. The two that look closest
// are `minorsMet` (`systemic-mastocytosis`) and `unmet` (`step-therapy-history`), and both are
// CRITERIA-NOT-MET lists -- the `tls-cairo-bishop` trap of spec-v1935 in list form rather than object
// form. So the remaining rows are not waiting on another word. The next one needs a tile read.
const GAP_WORDS = new Set(['missing', 'unanswered', 'unassessed', 'unrated', 'unscored', 'unadministered',
  'absent', 'omitted', 'unmeasured', 'unstated']);
// `notEntered` and `notStated` are two segments, not one, so the joined form is tested as well.
const GAP_PHRASES = /\bnot (?:entered|stated|answered|assessed|rated|scored|administered|recorded|graded)\b/;
const segments = (k) => String(k).replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/);
const isGapKey = (k) => {
  const words = segments(k);
  return words.some((w) => GAP_WORDS.has(w)) || GAP_PHRASES.test(words.join(' '));
};
export function ownsAGapKey(after, before) {
  if (!after || typeof after !== 'object') return false;
  const listOf = (o, k) => (Array.isArray(o?.[k]) ? o[k].filter((x) => typeof x === 'string') : []);
  for (const k of Object.keys(after)) {
    if (!isGapKey(k)) continue;
    const had = new Set(listOf(before, k));
    if (listOf(after, k).some((x) => !had.has(x))) return true;
  }
  return false;
}

// spec-v1196: WHERE the words come from, which the two rules at the top do not say.
//
// Rule 2 above says a phrase here is matched against the whole reading. A tile
// carries standing explanatory notes, an option label read back, a formula
// written out -- text that is the same whatever was entered -- and any of it can
// contain a phrase from this vocabulary. spec-v1192 walked into one:
// `hiv-pep-occupational` was read as GUARDED for a missing source status on the
// strength of its own option label, "the source cannot be identified".
//
// The discriminator is not the phrase, it is MOVEMENT. Where a sweep starts from
// a complete worked example and clears ONE field, it has a before-reading, and:
//
//   a sentence identical in both cannot be a statement about the field that was
//   dropped, because it was written before anyone left anything out.
//
// So the vocabulary is matched against what the reading ADDED, not against all of
// it. `scripts/probe-static-exemption.mjs` is the finder that measures the gap
// this closes; spec-v1193 through spec-v1195 emptied it from seventeen rows to
// six by fixing tiles and teaching the vocabulary words it did not know.
//
// Nothing added means nothing to check. A reading that only LOSES a sentence has
// fabricated nothing -- every sentence still on screen was true with the field
// present -- so it is not the defect these sweeps hunt. `constrictive-
// pericarditis-echo` is the case: clearing the lateral annular velocity drops one
// educational note about annulus reversus and moves no criterion, because that
// velocity is not one of them.
//
// A string, because the browser sweeps ship this into page.evaluate.
export function addedText(before, after) {
  if (!before) return String(after || '');
  // spec-v1222: a reading assembled from DOM nodes has no sentence punctuation
  // between them. `#q-results` textContent runs the rows together --
  // "Anion gap: 26Albumin-corrected AG: 26delta-AG = 14" -- so a tile that merely
  // DROPPED the albumin row had no boundary to split on, the whole run read as
  // one chunk, and a reading that added nothing was reported as adding ninety-two
  // characters. Splitting where a digit meets a letter recovers the row edge.
  //
  // Finer splitting is the safe direction. Both sides are split the same way, so
  // a chunk unchanged in both is still filtered out, and a chunk the reading
  // genuinely gained is still absent from `before` and still reported. It removes
  // false "added" text; it cannot hide real added text.
  const split = (t) => String(t || '')
    .split(/(?<=[.!?])\s+|(?<=\.)(?=[A-Z])|(?<=[^A-Za-z0-9]\d{1,9})(?=[A-Za-z])/)
    .map((x) => x.trim()).filter(Boolean);
  const seen = new Set(split(before));
  return split(after).filter((x) => !seen.has(x)).join(' ');
}

// Did the reading own up to THIS gap? `before` is the same tile read with nothing
// dropped; without it this falls back to the whole reading, which is the older,
// looser question.
export function ownsTheGap(after, before) {
  const moved = addedText(before, after);
  if (!moved) return true;   // nothing added: no new claim was made
  return ASKING.test(moved) || DISCLOSING.test(moved);
}

// spec-v1718: the THIRD question, and the narrowest -- "did this reading decline outright?"
//
// `partial-answer-safety.spec.js` asks it of a tile reached with its required enum unanswered, and it
// cannot use ASKING above. ASKING matches a phrase anywhere in the reading, which is right for a sweep
// that cleared the form and expects nothing but a refusal; this sweep starts from a tile that may
// legitimately print a long answer, and a keyword-anywhere match would read "Helsinki CT score 5 --
// higher predicted mortality" as a request for input and wave a real failure through. So it anchors.
//
// It had its own copy inline, and that copy knew ONE of the two ways the house declines. A tile that
// opens on an imperative was recognised; the envelope refusal written once in `inputFault` and
// `rangeFault` (lib/num.js) and reaching seventeen library files was not -- "The systolic pressure must
// be between 60 and 300 mmHg. Check the value entered." opens on an article and carries its bounds as
// digits. That is the drift this file exists to stop, so the copy lives here now.
//
// THE END ANCHOR ON THE THIRD CLAUSE IS THE WHOLE CARE. `outOfRange` in lib/critcare-severity-v200.js
// prints the same sentence ABOVE an answer (spec-v1203, declared-ranges.spec.js); that tile does answer
// and must stay flaggable. A reading that ENDS on it declined and rendered nothing else.
//
// A string, because the browser sweeps ship this into page.evaluate.
// spec-v1718: `say` and `grade` joined the imperatives, and they are the same drift as the envelope
// refusal below -- the house writes "Say whether the patient is on dialysis" 59 times across lib/ and
// "Grade the ..." 8 times, and neither word was here. Measured over a 400-tile sample before adding:
// `say` moves exactly one tile from flagged to exempt, `dofetilide-dose-algorithm`, which refuses with
// "Say whether there is a ventricular conduction abnormality" and shows no result. `grade` moves none
// in that sample and is added with it because it is the same sentence in another hand.
//
// `stage` and `check` were looked at and deliberately left out: a real answer opens "Stage 3 ..." and
// the house's "Check the value entered." is handled by the END anchor below, where it is safe.
const OPENS_ON_AN_IMPERATIVE = /^(enter|supply|provide|select|choose|score|answer|rate|specify|pick|set|add|give|complete|fill|need|say|grade)\b/i;
// spec-v1718: and the gap words are matched anywhere, which is how the inline copy was written and is
// the loosest clause here. It had a hole the end anchor above made visible: `outOfRange` in
// lib/critcare-severity-v200.js warns "... is outside 80 to 180. Check the value entered -- this is not
// a missing measurement." and then answers, and the bare word `missing` inside that DENIAL excused the
// whole reading. A sentence saying a thing is NOT missing is not a tile saying it is.
const NAMES_A_GAP = /\b(required|missing)\b/i;
const DENIES_A_GAP = /\b(?:not|never|no)\s+(?:an?\s+|any\s+)?(?:required|missing)\b/i;
const ENDS_ON_THE_HOUSE_ENVELOPE_REFUSAL = /check the values? entered\.?$/i;

export function saysIncomplete(text) {
  const t = String(text || '').trim();
  if (OPENS_ON_AN_IMPERATIVE.test(t)) return true;
  if (NAMES_A_GAP.test(t) && !DENIES_A_GAP.test(t)) return true;
  return ENDS_ON_THE_HOUSE_ENVELOPE_REFUSAL.test(t);
}
