/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

export type LabGradeKey =
  | '7'
  | '8'
  | '9'
  | '10-jmb'
  | '10-qgb'
  | '11-jmb'
  | '11-qgb';

export type LabQuarter = 'I' | 'II' | 'III' | 'IV';

export type LabActivityType = 'lab' | 'practical' | 'demo';

export type LabImplementationStatus =
  | 'working'
  | 'in_development'
  | 'ktzh_pending';

export type LabEngineKind =
  | 'separation'
  | 'atom_builder'
  | 'qualitative_ions'
  | 'molecular_builder'
  | 'thermal'
  | 'ph_indicators'
  | 'reaction_bench'
  | 'kinetics'
  | 'electrochem';

export interface LabEquipmentItem {
  id: string;
  nameKk: string;
  categoryKk: 'Ыдыс' | 'Құрал' | 'Реактив' | 'Қосымша';
  required: boolean;
  hintKk: string;
}

export interface LabEquationQuestion {
  promptKk: string;
  optionsKk: string[];
  correctIndex: number;
  explanationKk: string;
}

export interface LabExperimentSpec {
  id: string;
  gradeKey: LabGradeKey;
  gradeLabelKk: string;
  trackLabelKk?: string;
  quarter: LabQuarter;
  unitKk: string;
  activityType: LabActivityType;
  activityTypeLabelKk: string;
  titleKk: string;
  status: LabImplementationStatus;
  statusLabelKk: string;
  ktzhVerificationNoteKk: string;
  engineKind?: LabEngineKind;
  presetVariant?: string;
  objectiveKk: string;
  hypothesisOptionsKk: string[];
  recommendedHypothesisIndex: number;
  safetyRulesKk: string[];
  equipment: LabEquipmentItem[];
  expectedObservationsKk: string[];
  equationQuestion: LabEquationQuestion;
  keyEquationsKk: string[];
  conclusionTemplateKk: string;
  presetAtomZ?: number;
}

export type LabStepIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface SeparationState {
  stage:
    | 'initial'
    | 'water_added'
    | 'stirred'
    | 'filter_assembled'
    | 'filtered'
    | 'transferred_to_dish'
    | 'heating'
    | 'crystallized';
  temperatureC: number;
  waterMl: number;
  dissolvedPct: number;
  filtrateMl: number;
  residueSandPct: number;
  waterEvaporatedPct: number;
  recoveredSaltG: number;
  impureSaltInitialG: number;
}

export interface QualitativeTubeState {
  tubeId: string;
  sampleFormula: string;
  sampleLabelKk: string;
  reagentsAdded: string[];
  lastReagent: string | null;
  precipitateColorHex: string | null;
  precipitateOpacity: number;
  liquidColorHex: string;
  hasGasBubbles: boolean;
  observationKk: string;
  equationKk: string;
  identifiedIon: string | null;
}

export interface QualitativeLabState {
  selectedTubeId: string;
  selectedReagent: string;
  tubes: QualitativeTubeState[];
  testsPerformedCount: number;
  identifiedMap: Record<string, string>;
}

export interface MolecularTargetSpec {
  id: string;
  formula: string;
  nameKk: string;
  bondTypeKk: string;
  hybridization: string;
  bondAngleDeg: string;
  geometryKk: string;
  descriptionKk: string;
  atoms: Array<{ id: string; symbol: 'C' | 'N' | 'O' | 'H' | 'Cl'; x: number; y: number; z: number }>;
  bonds: Array<{ from: number; to: number; order: 1 | 2 | 3 }>;
}

export interface MolecularBuilderState {
  targetId: string;
  placedAtomCount: number;
  connectedBondCount: number;
  targetTotalAtoms: number;
  targetTotalBonds: number;
  selectedOrder: 1 | 2 | 3;
  verifiedMolecules: string[];
  inspectionNoteKk: string;
}

export interface ThermalPoint {
  timeMin: number;
  tempC: number;
}

export interface ThermalLabState {
  mode: 'boiling' | 'cooling';
  heaterOn: boolean;
  heatPower: number; // 0..3
  timeMin: number;
  tempC: number;
  phaseKk: string;
  bubblesIntensity: number;
  history: ThermalPoint[];
  reachedTargetPhase: boolean;
}

export interface PhSampleState {
  id: string;
  nameKk: string;
  formula: string;
  truePh: number;
  trueMediumKk: 'Қышқылдық' | 'Бейтарап' | 'Сілтілік';
  testedIndicator: string | null;
  solutionColorHex: string;
  measuredWithMeter: boolean;
  observationKk: string;
}

export interface PhLabState {
  selectedSampleId: string;
  selectedIndicator: 'litmus' | 'methyl_orange' | 'phenolphthalein';
  samples: PhSampleState[];
  completedSamplesCount: number;
}

export interface ReactionVesselItem {
  id: string;
  labelKk: string;
  subLabelKk: string;
  reacted: boolean;
  bubblesIntensity: number;
  liquidColorHex: string;
  precipitateColorHex: string | null;
  solidCoatingColorHex: string | null;
  massG: number;
  observationKk: string;
  equationKk: string;
}

export interface ReactionBenchState {
  variant:
    | 'phenomena_7'
    | 'gas_co2_7'
    | 'conservation_mass_8'
    | 'reactivity_series_8'
    | 'acetic_acid_11'
    | 'protein_denaturation_11';
  selectedSlotId: string;
  sealedSystem: boolean;
  limewaterTested: boolean;
  massBeforeG: number;
  massAfterG: number;
  vessels: ReactionVesselItem[];
  reactionsTriggeredCount: number;
}

export interface KineticsPoint {
  timeSec: number;
  gasVolumeMl: number;
}

export interface KineticsLabState {
  temperatureC: number; // 20..70
  concentrationM: number; // 0.5..2.0
  hasCatalyst: boolean;
  running: boolean;
  elapsedSec: number;
  gasVolumeMl: number;
  rateRelative: number;
  history: KineticsPoint[];
  trialsRecorded: number;
}

export interface ElectrochemPair {
  id: string;
  anodeMetal: string;
  cathodeMetal: string;
  anodeColorHex: string;
  cathodeColorHex: string;
  eCellStandardV: number;
  halfCellEquationKk: string;
}

export interface ElectrochemLabState {
  pairId: string;
  saltBridgeInserted: boolean;
  circuitClosed: boolean;
  molarityAnode: number;
  molarityCathode: number;
  measuredVoltageV: number;
  anodeMassDeltaMg: number;
  cathodeMassDeltaMg: number;
  measurementsCount: number;
}

export interface AtomLabTrackerState {
  protons: number;
  neutrons: number;
  electrons: number;
  builtTargets: string[];
}

export interface LabRubricBreakdown {
  safetyScore: number; // max 1
  equipmentScore: number; // max 2
  experimentExecutionScore: number; // max 3
  observationScore: number; // max 2
  equationAndConclusionScore: number; // max 2
  totalScore: number; // max 10
  gradeLabelKk: string;
  feedbackKk: string[];
}

export interface SavedLabCompletion {
  labId: string;
  titleKk: string;
  gradeKey: LabGradeKey;
  score: number;
  maxScore: number;
  completedAt: string;
}
