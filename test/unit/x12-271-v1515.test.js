import test from 'node:test';
import assert from 'node:assert/strict';
import { read271 } from '../../lib/x12-271-v1515.js';
import { HEADERS, run } from '../../lib/x12-271-run.js';

function envelope(body, { separator = '*', terminator = '~', version = '005010X279A1', seCount = null } = {}) {
  const isa = ['ISA', '00', '          ', '00', '          ', 'ZZ', 'SENDER         ', 'ZZ', 'RECEIVER       ', '260928', '1200', '^', '00501', '000000001', '0', 'P', ':'].join(separator);
  const set = [`ST${separator}271${separator}0001${separator}${version}`, ...body.map((segment) => segment.replaceAll('*', separator))];
  set.push(`SE${separator}${seCount ?? set.length + 1}${separator}0001`);
  return [isa, `GS${separator}HB${separator}SENDER${separator}RECEIVER${separator}20260928${separator}1200${separator}1${separator}X${separator}${version}`, ...set, `GE${separator}1${separator}1`, `IEA${separator}1${separator}000000001`].join(terminator) + terminator;
}

test('271 reads coverage, identifiers and benefit details with raw codes', () => {
  const result = read271(envelope([
    'BHT*0022*11*TRACK*20260928*1200',
    'HL*1**20*1', 'NM1*PR*2*PLAN*****PI*842610001',
    'HL*2*1*21*1', 'NM1*1P*2*CLINIC*****XX*1234567893',
    'HL*3*2*22*0', 'NM1*IL*1*DOE*JANE****MI*MEMBER-1', 'REF*6P*GROUP-7', 'REF*18*PLAN-4',
    'EB*1*IND*30***23*****Y', 'DTP*356*D8*20260101', 'DTP*357*D8*20261231',
    'EB*C*IND*30***23*1500*****Y', 'EB*C*IND*30***29*1112.40*****Y',
    'EB*A*IND*30***23**.2****N',
  ]));
  assert.deepEqual(result.summary, { transactionCount: 1, personCount: 1, benefitCount: 4, activePeople: 1, inactivePeople: 0, errorCount: 0 });
  const person = result.people[0];
  assert.equal(person.name, 'JANE DOE');
  assert.equal(person.memberId, 'MEMBER-1');
  assert.deepEqual(person.planIdentifiers.map(({ label, value }) => [label, value]), [['Group number', 'GROUP-7'], ['Plan number', 'PLAN-4']]);
  assert.equal(person.coverage[0].status, 'active');
  assert.equal(person.coverage[0].dates[0].value, '2026-01-01');
  assert.equal(person.benefits[1].informationLabel, 'Deductible');
  assert.equal(person.benefits[1].coverageLabel, 'Individual');
  assert.equal(person.benefits[1].networkLabel, 'In network');
  assert.equal(person.benefits[3].percent, 0.2);
  assert.equal(person.summary[1], 'Individual Deductible in network: $1,500.00 for the calendar year; $1,112.40 remaining.');
});

test('271 separates subscribers and dependents and preserves unknown codes', () => {
  const result = read271(envelope([
    'BHT*0022*11*TRACK*20260928*1200',
    'HL*1**20*1', 'HL*2*1*21*1',
    'HL*3*2*22*0', 'NM1*IL*1*DOE*JANE****MI*MEMBER-1', 'EB*6*IND*30', 'DTP*307*RD8*20250101-20251231',
    'HL*4*3*23*0', 'NM1*03*1*DOE*JOHN****MI*DEPENDENT-2', 'EB*Z*ZZ*30^98***27*25*****U', 'AAA*N**72*C',
  ]));
  assert.equal(result.people.length, 2);
  assert.equal(result.people[0].coverage[0].status, 'inactive');
  assert.equal(result.people[1].relationship, 'dependent');
  assert.equal(result.people[1].benefits[0].informationLabel, 'Benefit code Z');
  assert.deepEqual(result.people[1].benefits[0].serviceTypeCodes, ['30', '98']);
  assert.equal(result.people[1].errors[0].rejectReasonCode, '72');
  assert.equal(result.summary.errorCount, 1);
});

test('271 accepts declared separators and rejects bad envelopes or versions', () => {
  const body = ['BHT*0022*11*TRACK*20260928*1200', 'HL*1**20*1', 'HL*2*1*21*1', 'HL*3*2*22*0', 'NM1*IL*1*DOE*JANE****MI*MEMBER-1', 'EB*1*IND*30'];
  const newline = envelope(body, { separator: '|', terminator: '\n' });
  assert.equal(read271(newline).summary.personCount, 1);
  assert.throws(() => read271(newline.replace(/IEA[^\n]+\n$/, '')), /IEA trailer/);
  assert.throws(() => read271(envelope(body, { version: '004010X092A1' })), /Unsupported 271 version/);
  assert.throws(() => read271(envelope(body, { seCount: 99 })), /SE01/);
});


// spec-v1876: a coverage date that arrives with no EB benefit before it. Branch coverage said this `else`
// had never been taken. It is correct, and the distinction is the whole point: a date the payer sent without
// a benefit to attach it to becomes a coverage row marked `reported`, NOT `active`. A reader is never told
// the coverage is in force on the strength of a bare date.
test('271: a coverage date with no benefit before it is reported, not active', () => {
  const people = ['HL*1**20*1', 'NM1*PR*2*PLAN*****PI*842610001', 'HL*2*1*21*1',
    'NM1*1P*2*CLINIC*****XX*1234567893', 'HL*3*2*22*0', 'NM1*IL*1*DOE*JANE****MI*MEMBER-1'];
  const coverageOf = (body) => read271(envelope(body)).transactions[0].people[0].coverage;

  const orphan = coverageOf([...people, 'DTP*291*D8*20260901']);
  assert.equal(orphan.length, 1);
  assert.equal(orphan[0].status, 'reported', 'a bare date does not make coverage active');
  assert.equal(orphan[0].dates[0].value, '2026-09-01', 'and the date itself is read');

  const withBenefit = coverageOf([...people, 'EB*1*IND*30', 'DTP*291*D8*20260901']);
  assert.equal(withBenefit[0].status, 'active', 'an active benefit says so, and the date attaches to it');
  assert.equal(withBenefit[0].dates[0].value, '2026-09-01');

  // The summary counts people by their benefits, so a reported row does not raise the active count.
  const summary = read271(envelope([...people, 'DTP*291*D8*20260901'])).summary;
  assert.equal(summary.activePeople, 0, 'nobody is counted active from a date alone');
});

// spec-v1876: an MSG segment, the free text a payer attaches to a benefit -- often the only sentence in the
// file that explains the codes above it. Branch coverage said no fixture had ever sent one. It is read and it
// does reach the reader: lib/x12-271-run.js puts it in the `benefit_messages` column, which the preview table
// and the CSV both draw from. An MSG with no benefit open is dropped, which is the condition in the source.
test('271: the free text a payer attaches to a benefit', () => {
  const people = ['HL*1**20*1', 'NM1*PR*2*PLAN*****PI*842610001', 'HL*2*1*21*1',
    'NM1*1P*2*CLINIC*****XX*1234567893', 'HL*3*2*22*0', 'NM1*IL*1*DOE*JANE****MI*MEMBER-1'];

  const benefits = read271(envelope([...people, 'EB*1*IND*30', 'MSG*PRIOR AUTHORIZATION REQUIRED',
    'MSG*CALL 800-555-0100'])).transactions[0].people[0].benefits;
  assert.deepEqual(benefits[0].messages, ['PRIOR AUTHORIZATION REQUIRED', 'CALL 800-555-0100'],
    'every message is kept, in the order the payer wrote them');

  const column = HEADERS.indexOf('messages');
  assert.ok(column >= 0, 'the export has a column for them');
  const text = envelope([...people, 'EB*1*IND*30', 'MSG*PRIOR AUTHORIZATION REQUIRED', 'MSG*CALL 800-555-0100']);
  const bytes = new TextEncoder().encode(text);
  const out = run([{ name: 'eligibility.271', buffer: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }]);
  assert.equal(out.rows[0][column], 'PRIOR AUTHORIZATION REQUIRED | CALL 800-555-0100',
    'and the reader sees both, in the preview table and the CSV it draws from');

  // No benefit open: the condition in the source is `segment.id === 'MSG' && benefit`.
  const none = read271(envelope([...people, 'MSG*ORPHANED TEXT'])).transactions[0].people[0];
  assert.deepEqual(none.benefits, [], 'a message with no benefit to attach to has nowhere to go');
});

// spec-v2035: EB06 time periods are X12 element 615: 29 Remaining, 30 Exceeded, 32 Lifetime, 33 Lifetime Remaining.
// The labels were shifted, so a lifetime maximum read "for the benefit period".
test('271 reads EB06 32 as lifetime and 33 as lifetime remaining', () => {
  const result = read271(envelope([
    'BHT*0022*11*TRACK*20260928*1200',
    'HL*1**20*1', 'NM1*PR*2*PAYER*****PI*PAYER1', 'HL*2*1*21*1', 'NM1*1P*2*CLINIC*****XX*1234567893',
    'HL*3*2*22*0', 'NM1*IL*1*DOE*JANE****MI*MEMBER-1',
    'EB*1**30', 'EB*F*IND*30***32*1000000', 'EB*F*IND*30***33*950000', 'EB*C*IND*30***29*200*****Y',
  ]));
  const [, life, lifeLeft, left] = result.people[0].benefits;
  assert.equal(life.timePeriodLabel, 'lifetime');
  assert.equal(lifeLeft.timePeriodLabel, 'lifetime remaining');
  assert.equal(left.timePeriodLabel, 'remaining');
  const s = result.people[0].summary;
  assert.ok(s.some((l) => /\$1,000,000\.00 for the lifetime\.$/.test(l)), s.join(' | '));
  assert.ok(s.some((l) => /\$950,000\.00 remaining for the lifetime\.$/.test(l)), s.join(' | '));
  assert.ok(s.some((l) => /\$200\.00 remaining\.$/.test(l)), s.join(' | '));
});
