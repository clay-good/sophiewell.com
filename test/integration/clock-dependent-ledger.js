// spec-v1024: the tiles whose answer changes with the wall clock, and why each
// one is allowed to.
//
// A calculator that reads differently on Tuesday than it did on Monday, from the
// same inputs, is either doing its job or rotting. Both exist here, and the
// difference is whether the passage of time is the thing being measured:
//
//   appeal-deadline     a filing window counts down; that IS the tool
//   timely-filing       "file by 2027-03-01; 179 days remaining"
//   pa-turnaround       a decision-due clock against the CMS-0057-F standard
//   overpayment-60day   the 60-day report-and-return clock
//   device-day-counter  device-days since insertion, which is the measurement
//
// and three that are here because spec-v1018 made them SAY they depend on the
// clock rather than quietly answering from it:
//
//   due-date            "the LMP entered is 87 weeks ago, past the ~42 weeks a
//                       pregnancy is dated to" -- the number in that sentence
//                       moves, and the estimated due date beside it does not
//   preg-dating         the same, plus a discordance now measured at the scan
//   code-blue-clock     "the code start entered is 107 days ago"
//
// A new tile on this list is a question, not a defect: is the clock what it
// measures, or has an example been left to rot?
//
// spec-v1173: THOSE ARE TWO QUESTIONS, AND A TILE CAN ANSWER YES TO BOTH.
// `device-day-counter` was exempted above on the first one -- device-days since
// insertion IS the measurement, which is true -- and nobody asked the second.
// Its example reads "Device-days: 117 d 0 h" beside "remove Foley today". It
// carries the spec-v1018 staleness note now, like `code-blue-clock` beside it.
//
// Read at the same time and left, with the reasoning, so the next reader starts
// here: `appeal-deadline`, `overpayment-60day` and `pa-turnaround` all open on
// "Past due by N day(s) as of today", because a static example date and a window
// of 120, 60 and 7 days cannot do anything else -- pa-turnaround's rots within a
// week of any date anyone picks. Each is arithmetically right and says which day
// it is speaking from, which is the disclosure this programme asks for. Moving
// the dates buys 7 to 120 days and changes nothing else. `timely-filing` reads
// "173 day(s) remaining" only because its window is 365 days; it is the same
// tile with more runway, not a better-behaved one.
//
// spec-v1604: `pharmacy-spread-check` is the first tile whose example reads bundled FETCHED data (the
// NADAC week). That data carries an expiresOn two weeks out, and past it every claim's reason becomes
// "NADAC data has passed its review date" (spec-v1622's fail-closed rule) while the totals stay "none
// priced". The weekly refresh workflow keeps it current; a year with no refresh is exactly the case that
// should read differently. Its example uses 2020 fill dates so that nothing else in it moves.
// spec-v1505: `lcd-diagnosis-check` reads the weekly Medicare Coverage Database articles, which expire two
// weeks after their edition; a year on, the page says the data has passed its review date. The weekly
// refresh keeps it current.
// spec-v1604: `claims-pct-medicare` prices its example from the bundled physician fee schedule (RVU26D), which
// expires April 1, 2027; past it the page says the fee schedule has passed its review date and prices nothing.
// spec-v1512: `substitution-check` finds its example's products in the fetched Orange Book, which expires
// about ten weeks after its edition; past that the search says the lists have passed their review date.
// spec-v1601: `preventive-owed` reads the fetched USPSTF list, which expires 60 days after it is read; past that
// the page says the list has passed its review date.
// spec-v1635: `ind-annual-report-due` answers "which annual report is next": the anniversary of the date the
// IND went into effect that follows today, and the 60 days after it. A year on, the next anniversary is a year
// later. The clock is what it measures; the result names the day it is counted from.
// spec-v1635: `ind-safety-report-clock` and `fda-adverse-event-report-clock` are filing clocks, like
// `appeal-deadline`: the due date comes from the dates entered and does not move, and the sentence beside
// it ("That is 43 days from today", later "That was 322 days ago") is the countdown the tool is for.
// spec-v1637: the DEA date tools are filing clocks: the dates come from the dates entered and do not move, and
// the line beside them ("That is 19 days from today") is the countdown.
//
// spec-v1718: three more tiles joined on the fail-closed rule, and they are the same answer as
// `cpic-gene-drug` above, not a new one. A tile that holds a read-on-a-date source -- a fetched table with a
// check date, a transcribed guide with a re-read date -- stops computing once that date passes and says which
// source went stale (spec-v1622, spec-v1628). A year with no refresh and no re-reading is exactly the case
// that rule exists for, so the sweep is right that the reading changed; what it changed TO is the refusal,
// never a different number. Each refusal below names its source and what to use instead.
export const CLOCK_DEPENDENT = new Set([
  'appeal-deadline',
  'claims-pct-medicare',
  'code-blue-clock',
  // spec-v1640: these read the CPIC tables, which carry a check date (the fetch plus 14 days). Past it
  // they stop computing and say so, which is the fail-closed rule of spec-v1628, so the same inputs do
  // read differently a year later -- on purpose. The reading they change TO is the refusal, never a
  // different number, and never a blank: a long refusal used to be lifted out of the live region by the
  // intro-note hoist, which is why `cpic-gene-drug` keeps its refusal to one sentence.
  'cpic-gene-drug',
  'cs-biennial-inventory',
  'cs-disposal-clock',
  'cs-theft-loss-clock',
  // spec-v1718: reads the FDA drug-interaction examples table, fetched with a check date two weeks out; past
  // it the page says the table has passed its check date instead of classifying a pair.
  'cyp-list-check',
  'cyp2d6-activity-score',
  'dea-222-validity',
  'dea-registration-renewal',
  'device-day-counter',
  'dpyd-fluoropyrimidine-dose',
  'lcd-diagnosis-check',
  'due-date',
  'fda-adverse-event-report-clock',
  'ind-annual-report-due',
  'ind-safety-report-clock',
  // spec-v1718: holds the OPTN KDRI-to-KDPI mapping table, which OPTN republishes each spring; past the
  // re-read date on the copy it holds it says so and points at the OPTN calculator rather than mapping a
  // KDRI to a percentile from a table that is a reference year out of date.
  'kdri-kdpi',
  // spec-v1843: the same for the OPTN EPTS mapping table (lib/optn-epts.js, re-read by 2027-06-30); past
  // that date epts-score says the table is due for a re-read and points at the OPTN calculator.
  'epts-score',
  'mat-injection-admin-deadline',
  'overpayment-60day',
  'pa-turnaround',
  'pgx-diplotype-phenotype',
  'pgx-panel-review',
  'pharmacy-spread-check',
  // spec-v1638: a 14-day order clock; the last day comes from the start date and the line beside it counts down.
  'psychotropic-prn-clock',
  'preg-dating',
  'preventive-owed',
  // spec-v1718: holds the typical accuracy figures transcribed from FDA's pulse oximeter guidance, under a
  // re-read date; past it the page says the guidance is due to be read again rather than judging an Arms
  // against a number nobody has re-checked.
  'spo2-arms-accuracy',
  'substitution-check',
  'timely-filing',
  'tpmt-nudt15-thiopurine-dose',
]);
