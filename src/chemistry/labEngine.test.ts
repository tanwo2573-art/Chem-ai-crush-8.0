/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceKineticsStep,
  advanceThermalMinute,
  applyPhIndicatorOrMeter,
  applyQualitativeReagent,
  completeAllBondsQuick,
  connectNextBond,
  createInitialElectrochemState,
  createInitialKineticsState,
  createInitialMolecularState,
  createInitialPhState,
  createInitialQualitativeState,
  createInitialReactionBench,
  createInitialSeparationState,
  createInitialThermalState,
  evaluateEquipmentSelection,
  gradeLabRubric,
  selectMolecularTarget,
  stepSeparation,
  triggerReactionBenchSlot,
  updateElectrochemState,
} from './labEngine';
import { CHEM_LAB_CATALOG } from '../data/chemLabCatalog';

test('Grade 7 Salt Purification: enforces sequential separation steps from impure salt to clean crystals', () => {
  let s = createInitialSeparationState();
  assert.equal(s.stage, 'initial');

  // Stirring before adding water does not advance
  s = stepSeparation(s, 'stir_mixture').state;
  assert.equal(s.stage, 'initial');

  // Sequential valid execution
  s = stepSeparation(s, 'add_water').state;
  assert.equal(s.stage, 'water_added');
  assert.equal(s.waterMl, 50);

  s = stepSeparation(s, 'stir_mixture').state;
  assert.equal(s.stage, 'stirred');
  assert.equal(s.dissolvedPct, 100);

  s = stepSeparation(s, 'assemble_filter').state;
  s = stepSeparation(s, 'pour_to_filter').state;
  assert.equal(s.stage, 'filtered');
  assert.equal(s.residueSandPct, 100);

  s = stepSeparation(s, 'transfer_to_dish').state;
  s = stepSeparation(s, 'heat_evaporate').state;
  assert.equal(s.temperatureC, 100);
  assert.equal(s.recoveredSaltG, 9.6);

  s = stepSeparation(s, 'collect_crystals').state;
  assert.equal(s.stage, 'crystallized');
});

test('Grade 9 Qualitative Ion Analysis: detects Cl⁻, SO₄²⁻, CO₃²⁻, Cu²⁺, Fe³⁺ precipitates and CO₂ bubbles accurately', () => {
  let q = createInitialQualitativeState();
  q = applyQualitativeReagent(q, 'tube-cl', 'AgNO₃');
  assert.equal(q.tubes.find((t) => t.tubeId === 'tube-cl')?.identifiedIon, 'Cl⁻');

  q = applyQualitativeReagent(q, 'tube-so4', 'BaCl₂');
  assert.equal(q.tubes.find((t) => t.tubeId === 'tube-so4')?.identifiedIon, 'SO₄²⁻');

  q = applyQualitativeReagent(q, 'tube-co3', 'HCl');
  const co3Tube = q.tubes.find((t) => t.tubeId === 'tube-co3');
  assert.equal(co3Tube?.identifiedIon, 'CO₃²⁻');
  assert.equal(co3Tube?.hasGasBubbles, true);

  q = applyQualitativeReagent(q, 'tube-cu', 'NaOH');
  assert.equal(q.tubes.find((t) => t.tubeId === 'tube-cu')?.precipitateColorHex, '#2563EB');

  q = applyQualitativeReagent(q, 'tube-fe', 'NaOH');
  assert.equal(q.tubes.find((t) => t.tubeId === 'tube-fe')?.identifiedIon, 'Fe³⁺');
});

test('Grade 10 Molecular Bonding Constructor: enforces triple bond on N₂ and builds diamond sp³ lattice', () => {
  let m = createInitialMolecularState('N2');
  // Wrong bond order (1 instead of 3) must not advance bond count
  m = { ...m, selectedOrder: 1 };
  m = connectNextBond(m);
  assert.equal(m.connectedBondCount, 0);

  // Correct triple bond completes N2
  m = { ...m, selectedOrder: 3 };
  m = connectNextBond(m);
  assert.equal(m.connectedBondCount, 1);
  assert.ok(m.verifiedMolecules.includes('N2'));

  // Switch to Diamond and build full sp³ unit
  m = selectMolecularTarget(m, 'DIAMOND');
  assert.equal(m.targetTotalBonds, 6);
  m = completeAllBondsQuick(m);
  assert.equal(m.connectedBondCount, 6);
  assert.ok(m.verifiedMolecules.includes('DIAMOND'));
});

test('Thermal, pH, Conservation of Mass, Kinetics, and Galvanic Cell engines compute accurate chemistry values', () => {
  // Boiling plateau stops at 100°C
  let th = createInitialThermalState('boiling');
  th = { ...th, heaterOn: true, heatPower: 3 };
  for (let i = 0; i < 8; i++) th = advanceThermalMinute(th);
  assert.equal(th.tempC, 100);
  assert.equal(th.reachedTargetPhase, true);

  // Acid-base pH indicators
  let ph = createInitialPhState();
  ph = { ...ph, selectedIndicator: 'phenolphthalein' };
  ph = applyPhIndicatorOrMeter(ph, 'naoh', 'indicator');
  assert.equal(ph.samples.find((s) => s.id === 'naoh')?.solutionColorHex, '#EC4899');

  // Conservation of mass sealed vs unsealed
  const rb = createInitialReactionBench('conservation_mass_8');
  const sealedRes = triggerReactionBenchSlot(rb, 'sealed-flask', true);
  assert.equal(sealedRes.massAfterG, 142.5);
  const openRes = triggerReactionBenchSlot(rb, 'sealed-flask', false);
  assert.ok(openRes.massAfterG < openRes.massBeforeG);

  // Kinetics catalysis speeds up O2 generation
  const kNoCat = advanceKineticsStep(createInitialKineticsState());
  const kWithCat = advanceKineticsStep({ ...createInitialKineticsState(), hasCatalyst: true });
  assert.ok(kWithCat.gasVolumeMl > kNoCat.gasVolumeMl);

  // Galvanic cell standard voltage Zn|Cu = +1.10V
  const ec = updateElectrochemState({
    ...createInitialElectrochemState(),
    saltBridgeInserted: true,
    circuitClosed: true,
  });
  assert.equal(ec.measuredVoltageV, 1.1);
});

test('Equipment selection and 10-point rubric grader reward complete work and penalize missing steps', () => {
  const lab = CHEM_LAB_CATALOG.find((l) => l.id === 'g7-q1-salt-purification');
  assert.ok(lab);

  const reqIds = lab.equipment.filter((e) => e.required).map((e) => e.id);
  const eqCheck = evaluateEquipmentSelection(lab.equipment, reqIds);
  assert.equal(eqCheck.score, 2);
  assert.equal(eqCheck.allRequiredSelected, true);

  const perfect = gradeLabRubric({
    spec: lab,
    safetyCheckedCount: lab.safetyRulesKk.length,
    selectedEquipmentIds: reqIds,
    experimentCompletionRatio: 1,
    observationCheckpointsDone: 3,
    customObservationText: 'Сүзгі қағазда құм қалды, буландырған соң ақ тұз кристалдары түзілді.',
    selectedEquationIndex: lab.equationQuestion.correctIndex,
    conclusionText: lab.conclusionTemplateKk,
  });
  assert.equal(perfect.totalScore, 10);

  const incomplete = gradeLabRubric({
    spec: lab,
    safetyCheckedCount: 1,
    selectedEquipmentIds: [reqIds[0]],
    experimentCompletionRatio: 0,
    observationCheckpointsDone: 0,
    customObservationText: '',
    selectedEquationIndex: 2,
    conclusionText: '',
  });
  assert.equal(incomplete.totalScore, 0);
  assert.ok(incomplete.feedbackKk.length >= 4);
});
