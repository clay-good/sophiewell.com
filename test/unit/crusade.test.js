// spec-v193 2.1: crusade worked examples and guards.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crusade } from '../../lib/acs-v193.js';

test('very-high band with U-shaped low SBP', () => {
  const r = crusade({hct:35,crcl:50,hr:95,sbp:85,sex:'female',chf:true,dm:true});
  assert.equal(r.valid, true);
  assert.equal(r.score, 68);
  assert.equal(r.abnormal, true);
});

test('very-low band', () => {
  const r = crusade({hct:45,crcl:100,hr:60,sbp:140,sex:'male'});
  assert.equal(r.score, 8);
  assert.equal(r.abnormal, false);
});

test('high SBP arm of the U also adds points', () => {
  const r = crusade({hct:40,crcl:130,hr:70,sbp:210,sex:'male'});
  assert.equal(r.score, 5);
});

test('guards: missing fields invalid', () => {
  const r = crusade({hct:40});
  assert.equal(r.valid, false);
});

// spec-v2008: Subherwal 2009 (PMID 19332461, abstract) gives the moderate
// quintile (31-40) as 8.6% in-hospital major bleeding; the band said 8.5%.
test('moderate band quotes the source rate, 8.6%', () => {
  const r = crusade({hct:38,crcl:70,hr:95,sbp:130,sex:'male',vasc:true}); // 2+17+6+1+6
  assert.equal(r.score, 32);
  assert.match(r.band, /moderate bleeding risk \(in-hospital major bleeding ~8\.6%\)/);
});
