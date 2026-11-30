import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAmountOfSubstance,
  calculateDilution,
  calculateGasVolume,
  calculateMassFraction,
  calculateMassFromMoles,
  calculateMolarConcentration,
  calculateMolarMass,
  calculateParticlesFromMoles,
  calculateStoichiometry,
  STOICHIOMETRY_REACTIONS,
} from './calculators';

test('parses complex chemical formulas and calculates molar mass accurately', () => {
  const h2so4 = calculateMolarMass('H2SO4');
  assert.equal(h2so4.ok, true);
  if (h2so4.ok) {
    assert.ok(Math.abs(h2so4.molarMass - 98.078) < 0.05);
  }

  const caoh2 = calculateMolarMass('Ca(OH)2');
  assert.equal(caoh2.ok, true);
  if (caoh2.ok) {
    assert.ok(Math.abs(caoh2.molarMass - 74.092) < 0.05);
  }

  const invalid = calculateMolarMass('Xx2O3');
  assert.equal(invalid.ok, false);
});

test('computes amount of substance, mass, and Avogadro particle counts', () => {
  const n = calculateAmountOfSubstance(36, 18.015);
  assert.equal(n.ok, true);
  if (n.ok) assert.ok(Math.abs(n.numericValue - 1.99833) < 0.001);

  const m = calculateMassFromMoles(2, 44.01);
  assert.equal(m.ok, true);
  if (m.ok) assert.equal(m.numericValue, 88.02);

  const particles = calculateParticlesFromMoles(0.5);
  assert.equal(particles.ok, true);
  if (particles.ok) assert.ok(Math.abs(particles.numericValue - 3.01107e23) < 1e20);
});

test('calculates gas molar volume under STP, SATP, and ideal gas law', () => {
  const stp = calculateGasVolume(2, 'stp');
  assert.equal(stp.ok, true);
  if (stp.ok) assert.equal(stp.numericValue, 44.8);

  const satp = calculateGasVolume(1, 'satp');
  assert.equal(satp.ok, true);
  if (satp.ok) assert.equal(satp.numericValue, 24.79);

  const invalidCustom = calculateGasVolume(1, 'custom', -300, 100);
  assert.equal(invalidCustom.ok, false);
});

test('calculates mass fraction, molar concentration, and solution dilution', () => {
  const omega = calculateMassFraction(20, 80);
  assert.equal(omega.ok, true);
  if (omega.ok) assert.equal(omega.numericValue, 20);

  const cm = calculateMolarConcentration(0.5, 2);
  assert.equal(cm.ok, true);
  if (cm.ok) assert.equal(cm.numericValue, 0.25);

  const dil = calculateDilution(2, 0.5, 1);
  assert.equal(dil.ok, true);
  if (dil.ok) assert.equal(dil.numericValue, 0.25);
});

test('identifies limiting reagent in reaction stoichiometry', () => {
  const h2oReaction = STOICHIOMETRY_REACTIONS[0]; // 2H2 + O2 -> 2H2O
  // 4 g H2 (~1.984 mol) + 16 g O2 (~0.5 mol): O2 is limiting -> 1 mol H2O (~18.015 g)
  const res = calculateStoichiometry(h2oReaction, 4, 16);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.ok(Math.abs(res.numericValue - 18.015) < 0.1);
    assert.ok(res.stepsKk.some((s) => s.includes('O2')));
  }
});
