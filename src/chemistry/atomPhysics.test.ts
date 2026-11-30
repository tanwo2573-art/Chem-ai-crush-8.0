import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeAtom, evaluateChallenge, GUIDED_CHALLENGES } from './atomPhysics';

test('analyzes neutral Carbon-12 accurately', () => {
  const result = analyzeAtom(6, 6, 6);
  assert.equal(result.element.symbol, 'C');
  assert.equal(result.element.nameKk, 'Көміртек');
  assert.equal(result.massNumber, 12);
  assert.equal(result.netCharge, 0);
  assert.deepEqual(result.shells, [2, 4, 0, 0]);
  assert.equal(result.configurationString, '1s² 2s² 2p²');
  assert.equal(result.stabilityStatus, 'stable');
});

test('handles Aufbau exceptions for neutral Chromium (Z=24) and Copper (Z=29)', () => {
  const cr = analyzeAtom(24, 28, 24);
  assert.equal(cr.configurationString, '1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d⁵');
  assert.deepEqual(cr.shells, [2, 8, 13, 1]);

  const cu = analyzeAtom(29, 35, 29);
  assert.equal(cu.configurationString, '1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d¹⁰');
  assert.deepEqual(cu.shells, [2, 8, 18, 1]);
});

test('removes 4s electrons before 3d in Iron(II) cation Fe2+', () => {
  const fe2 = analyzeAtom(26, 30, 24);
  assert.equal(fe2.netCharge, 2);
  assert.equal(fe2.chargeFormatted, '+2');
  assert.equal(fe2.configurationString, '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶');
  assert.deepEqual(fe2.shells, [2, 8, 14, 0]);
});

test('identifies Sodium cation Na+ and Oxygen isotope O-18', () => {
  const naIon = analyzeAtom(11, 12, 10);
  assert.equal(naIon.netCharge, 1);
  assert.deepEqual(naIon.shells, [2, 8, 0, 0]);
  assert.equal(naIon.magneticBehaviorKk, 'Диамагнитті');

  const o18 = analyzeAtom(8, 10, 8);
  assert.equal(o18.massNumber, 18);
  assert.equal(o18.stabilityStatus, 'isotope_shift');
});

test('evaluates guided challenge pass and fail states deterministically', () => {
  const carbonChallenge = GUIDED_CHALLENGES[0];
  const fail = evaluateChallenge({ protons: 6, neutrons: 7, electrons: 6 }, carbonChallenge);
  assert.equal(fail.completed, false);
  assert.equal(fail.protonsOk, true);
  assert.equal(fail.neutronsOk, false);

  const pass = evaluateChallenge({ protons: 6, neutrons: 6, electrons: 6 }, carbonChallenge);
  assert.equal(pass.completed, true);
});
