/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Atom,
  Award,
  Beaker,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  FlaskConical,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { analyzeAtom } from '../../chemistry/atomPhysics';
import { ELEMENTS_1_TO_36, getElementByZ } from '../../chemistry/elementsData';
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
  ELECTROCHEM_PAIRS,
  evaluateEquipmentSelection,
  getSeparationProgressPct,
  gradeLabRubric,
  MOLECULAR_TARGETS,
  QUALITATIVE_REAGENTS,
  selectMolecularTarget,
  stepSeparation,
  triggerReactionBenchSlot,
  updateElectrochemState,
  type SeparationAction,
} from '../../chemistry/labEngine';
import type {
  AtomLabTrackerState,
  ElectrochemLabState,
  KineticsLabState,
  LabActivityType,
  LabExperimentSpec,
  LabGradeKey,
  LabQuarter,
  LabStepIndex,
  MolecularBuilderState,
  PhLabState,
  QualitativeLabState,
  ReactionBenchState,
  SavedLabCompletion,
  SeparationState,
  ThermalLabState,
} from '../../chemistry/labTypes';
import { CHEM_LAB_CATALOG, LAB_GRADE_OPTIONS } from '../../data/chemLabCatalog';
import { AtomCanvas3D } from '../atom3d/AtomCanvas3D';
import { LabLiveChart } from './LabLiveChart';
import { LabWorkbench3D } from './LabWorkbench3D';

interface ChemLab360WorkspaceProps {
  authToken?: string | null;
  onBackToOverview: () => void;
  onOpenFullAtomConstructor?: (presetZ?: number) => void;
}

const STORAGE_KEY_LABS = 'chem_ai_crush_lab360_results_v1';

const STEP_LABELS: Array<{ step: LabStepIndex; titleKk: string }> = [
  { step: 1, titleKk: 'Мақсаты' },
  { step: 2, titleKk: 'Қауіпсіздік' },
  { step: 3, titleKk: 'Құралдар' },
  { step: 4, titleKk: '3D Тәжірибе' },
  { step: 5, titleKk: 'Бақылау' },
  { step: 6, titleKk: 'Теңдеулер' },
  { step: 7, titleKk: 'Қорытынды' },
  { step: 8, titleKk: 'Бағалау' },
];

export function ChemLab360Workspace({
  authToken,
  onBackToOverview,
  onOpenFullAtomConstructor,
}: ChemLab360WorkspaceProps) {
  // Catalog filtering state
  const [gradeFilter, setGradeFilter] = useState<LabGradeKey | 'all'>('all');
  const [quarterFilter, setQuarterFilter] = useState<LabQuarter | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<LabActivityType | 'all'>('all');
  const [activeLabId, setActiveLabId] = useState<string | null>(null);
  const [pendingNoticeLab, setPendingNoticeLab] = useState<LabExperimentSpec | null>(null);

  // Saved scores
  const [savedResults, setSavedResults] = useState<Record<string, SavedLabCompletion>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LABS);
      return raw ? (JSON.parse(raw) as Record<string, SavedLabCompletion>) : {};
    } catch {
      return {};
    }
  });
  const [saveFeedbackKk, setSaveFeedbackKk] = useState<string | null>(null);

  // Active 8-step experiment state
  const [currentStep, setCurrentStep] = useState<LabStepIndex>(1);
  const [selectedHypothesis, setSelectedHypothesis] = useState<number>(0);
  const [checkedSafety, setCheckedSafety] = useState<Record<number, boolean>>({});
  const [selectedEquipIds, setSelectedEquipIds] = useState<string[]>([]);
  const [equipmentChecked, setEquipmentChecked] = useState<boolean>(false);
  const [checkedObs, setCheckedObs] = useState<Record<number, boolean>>({});
  const [customObservation, setCustomObservation] = useState<string>('');
  const [selectedEquationIdx, setSelectedEquationIdx] = useState<number | null>(null);
  const [conclusionText, setConclusionText] = useState<string>('');

  // Engine states for all 3D laboratories
  const [sepState, setSepState] = useState<SeparationState>(createInitialSeparationState);
  const [sepMessageKk, setSepMessageKk] = useState<string>(
    'Тәжірибені бастау үшін алдымен 1-стақанға дистилденген су құйыңыз.',
  );
  const [qualState, setQualState] = useState<QualitativeLabState>(createInitialQualitativeState);
  const [molState, setMolState] = useState<MolecularBuilderState>(() =>
    createInitialMolecularState('N2'),
  );
  const [thermalState, setThermalState] = useState<ThermalLabState>(() =>
    createInitialThermalState('boiling'),
  );
  const [phState, setPhState] = useState<PhLabState>(createInitialPhState);
  const [reactionState, setReactionState] = useState<ReactionBenchState>(() =>
    createInitialReactionBench('phenomena_7'),
  );
  const [kineticsState, setKineticsState] = useState<KineticsLabState>(createInitialKineticsState);
  const [electroState, setElectroState] = useState<ElectrochemLabState>(
    createInitialElectrochemState,
  );
  const [atomTracker, setAtomTracker] = useState<AtomLabTrackerState>({
    protons: 6,
    neutrons: 6,
    electrons: 6,
    builtTargets: ['C-12'],
  });

  const activeLab = useMemo(
    () => CHEM_LAB_CATALOG.find((l) => l.id === activeLabId) ?? null,
    [activeLabId],
  );

  const filteredLabs = useMemo(() => {
    return CHEM_LAB_CATALOG.filter((item) => {
      if (gradeFilter !== 'all' && item.gradeKey !== gradeFilter) return false;
      if (quarterFilter !== 'all' && item.quarter !== quarterFilter) return false;
      if (typeFilter !== 'all' && item.activityType !== typeFilter) return false;
      return true;
    });
  }, [gradeFilter, quarterFilter, typeFilter]);

  const workingCount = useMemo(
    () => CHEM_LAB_CATALOG.filter((l) => l.status === 'working').length,
    [],
  );

  const openExperiment = (spec: LabExperimentSpec) => {
    if (spec.status !== 'working' || !spec.engineKind) {
      setPendingNoticeLab(spec);
      return;
    }
    setPendingNoticeLab(null);
    setActiveLabId(spec.id);
    setCurrentStep(1);
    setSelectedHypothesis(0);
    setCheckedSafety({});
    setSelectedEquipIds([]);
    setEquipmentChecked(false);
    setCheckedObs({});
    setCustomObservation('');
    setSelectedEquationIdx(null);
    setConclusionText('');
    setSaveFeedbackKk(null);

    // Initialize relevant 3D simulation engine
    if (spec.engineKind === 'separation') {
      setSepState(createInitialSeparationState());
      setSepMessageKk('Тәжірибені бастау үшін алдымен 1-стақанға дистилденген су құйыңыз.');
    } else if (spec.engineKind === 'qualitative_ions') {
      setQualState(createInitialQualitativeState());
    } else if (spec.engineKind === 'molecular_builder') {
      setMolState(createInitialMolecularState(spec.presetVariant ?? 'N2'));
    } else if (spec.engineKind === 'thermal') {
      setThermalState(
        createInitialThermalState(spec.presetVariant === 'cooling' ? 'cooling' : 'boiling'),
      );
    } else if (spec.engineKind === 'ph_indicators') {
      setPhState(createInitialPhState());
    } else if (spec.engineKind === 'reaction_bench') {
      const variant = (spec.presetVariant ?? 'phenomena_7') as ReactionBenchState['variant'];
      setReactionState(createInitialReactionBench(variant));
    } else if (spec.engineKind === 'kinetics') {
      setKineticsState(createInitialKineticsState());
    } else if (spec.engineKind === 'electrochem') {
      setElectroState(createInitialElectrochemState());
    } else if (spec.engineKind === 'atom_builder') {
      const presetEl = getElementByZ(spec.presetAtomZ ?? 6) ?? ELEMENTS_1_TO_36[5];
      setAtomTracker({
        protons: presetEl.z,
        neutrons: presetEl.defaultNeutrons,
        electrons: presetEl.z,
        builtTargets: [`${presetEl.symbol}-${presetEl.z + presetEl.defaultNeutrons}`],
      });
    }
  };

  // Compute completion ratio for current active 3D lab (used for Step 8 Rubric)
  const experimentCompletionRatio = useMemo(() => {
    if (!activeLab?.engineKind) return 0;
    switch (activeLab.engineKind) {
      case 'separation':
        return getSeparationProgressPct(sepState.stage) / 100;
      case 'atom_builder':
        return Math.min(1, atomTracker.builtTargets.length / 2);
      case 'qualitative_ions':
        return Math.min(1, Object.keys(qualState.identifiedMap).length / 4);
      case 'molecular_builder':
        return Math.min(
          1,
          (molState.verifiedMolecules.length +
            (molState.connectedBondCount === molState.targetTotalBonds ? 0.5 : 0)) /
            2,
        );
      case 'thermal':
        return thermalState.reachedTargetPhase
          ? 1
          : Math.min(0.75, thermalState.history.length / 6);
      case 'ph_indicators':
        return Math.min(1, phState.completedSamplesCount / 3);
      case 'reaction_bench':
        return Math.min(
          1,
          reactionState.reactionsTriggeredCount / Math.max(1, reactionState.vessels.length),
        );
      case 'kinetics':
        return Math.min(1, kineticsState.trialsRecorded / 3);
      case 'electrochem':
        return electroState.measurementsCount >= 2
          ? 1
          : electroState.measuredVoltageV > 0
            ? 0.65
            : 0.1;
    }
  }, [
    activeLab,
    sepState.stage,
    atomTracker.builtTargets.length,
    qualState.identifiedMap,
    molState.verifiedMolecules.length,
    molState.connectedBondCount,
    molState.targetTotalBonds,
    thermalState.reachedTargetPhase,
    thermalState.history.length,
    phState.completedSamplesCount,
    reactionState.reactionsTriggeredCount,
    reactionState.vessels.length,
    kineticsState.trialsRecorded,
    electroState.measurementsCount,
    electroState.measuredVoltageV,
  ]);

  const safetyCheckedCount = useMemo(
    () => Object.values(checkedSafety).filter(Boolean).length,
    [checkedSafety],
  );

  const equipmentEval = useMemo(
    () => evaluateEquipmentSelection(activeLab?.equipment ?? [], selectedEquipIds),
    [activeLab, selectedEquipIds],
  );

  const obsCheckpointsDone = useMemo(
    () => Object.values(checkedObs).filter(Boolean).length,
    [checkedObs],
  );

  const rubric = useMemo(() => {
    if (!activeLab) return null;
    return gradeLabRubric({
      spec: activeLab,
      safetyCheckedCount,
      selectedEquipmentIds: selectedEquipIds,
      experimentCompletionRatio,
      observationCheckpointsDone: obsCheckpointsDone,
      customObservationText: customObservation,
      selectedEquationIndex: selectedEquationIdx,
      conclusionText,
    });
  }, [
    activeLab,
    safetyCheckedCount,
    selectedEquipIds,
    experimentCompletionRatio,
    obsCheckpointsDone,
    customObservation,
    selectedEquationIdx,
    conclusionText,
  ]);

  const atomAnalysis = useMemo(
    () => analyzeAtom(atomTracker.protons, atomTracker.neutrons, atomTracker.electrons),
    [atomTracker.protons, atomTracker.neutrons, atomTracker.electrons],
  );

  // Auto-advance kinetics timer if running
  useEffect(() => {
    if (activeLab?.engineKind !== 'kinetics' || !kineticsState.running) return;
    const id = window.setInterval(() => {
      setKineticsState((prev) => {
        if (prev.elapsedSec >= 45) {
          return { ...prev, running: false };
        }
        return advanceKineticsStep(prev);
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [activeLab?.engineKind, kineticsState.running]);

  const handleSaveLabScore = async () => {
    if (!activeLab || !rubric) return;
    const record: SavedLabCompletion = {
      labId: activeLab.id,
      titleKk: activeLab.titleKk,
      gradeKey: activeLab.gradeKey,
      score: rubric.totalScore,
      maxScore: 10,
      completedAt: new Date().toISOString(),
    };
    const next = { ...savedResults, [activeLab.id]: record };
    setSavedResults(next);
    try {
      localStorage.setItem(STORAGE_KEY_LABS, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }

    if (authToken) {
      try {
        const res = await fetch('/api/progress/lab', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            labId: activeLab.id,
            titleKk: activeLab.titleKk,
            gradeKey: activeLab.gradeKey,
            score: rubric.totalScore,
            maxScore: 10,
          }),
        });
        if (res.ok) {
          setSaveFeedbackKk(
            `Нәтиже (${rubric.totalScore}/10 балл) профильге және серверге сәтті сақталды!`,
          );
          return;
        }
      } catch {
        // Fallback confirmation below
      }
    }
    setSaveFeedbackKk(`Нәтиже (${rubric.totalScore}/10 балл) құрылғы жадына сәтті сақталды.`);
  };

  // ============================================================================
  // RENDER: ACTIVE 8-STEP VIRTUAL LABORATORY EXPERIMENT WORKSPACE
  // ============================================================================
  if (activeLab) {
    const activeTube =
      qualState.tubes.find((t) => t.tubeId === qualState.selectedTubeId) ?? qualState.tubes[0];
    const activeMolSpec = MOLECULAR_TARGETS[molState.targetId] ?? MOLECULAR_TARGETS.N2;
    const activePhSample =
      phState.samples.find((s) => s.id === phState.selectedSampleId) ?? phState.samples[0];
    const activeReactionVessel =
      reactionState.vessels.find((v) => v.id === reactionState.selectedSlotId) ??
      reactionState.vessels[0];
    const activeElectroPair = ELECTROCHEM_PAIRS[electroState.pairId] ?? ELECTROCHEM_PAIRS['Zn-Cu'];

    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Top Lab Context Header */}
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveLabId(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DDD6FE] text-xs font-semibold text-[#2E1065] hover:bg-[#F4F1FC] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Зертханалар каталогы</span>
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#0891B2] font-semibold">
                <span>CHEM LAB 360°</span>
                <span>·</span>
                <span>{activeLab.gradeLabelKk}</span>
                {activeLab.trackLabelKk && (
                  <>
                    <span>·</span>
                    <span>{activeLab.trackLabelKk}</span>
                  </>
                )}
                <span>·</span>
                <span>{activeLab.quarter} тоқсан</span>
              </div>
              <h1 className="font-display text-lg sm:text-2xl font-extrabold text-[#170F2B] mt-0.5">
                {activeLab.titleKk}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[11px] font-mono text-[#6B5B8D]">ТӘЖІРИБЕ БАРЫСЫ</div>
              <div className="font-mono text-sm font-bold text-[#4C1D95] tabular-nums">
                {Math.round(experimentCompletionRatio * 100)}% орындалды
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-[#ECFEFF] border border-[#A5F3FC] text-xs font-bold text-[#0E7490] font-mono">
              {rubric ? `${rubric.totalScore}/10 балл` : '0/10'}
            </div>
          </div>
        </div>

        {/* 8-Step Student Workflow Stepper */}
        <nav
          aria-label="Зертханалық жұмыс кезеңдері"
          className="bg-white border border-[#E5DDF7] rounded-xl p-2 flex items-center gap-1.5 overflow-x-auto"
        >
          {STEP_LABELS.map((item) => {
            const isActive = currentStep === item.step;
            const isDone =
              (item.step === 2 && safetyCheckedCount >= activeLab.safetyRulesKk.length) ||
              (item.step === 3 && equipmentEval.allRequiredSelected) ||
              (item.step === 4 && experimentCompletionRatio >= 0.9) ||
              (item.step === 5 && obsCheckpointsDone >= 1 && customObservation.trim().length >= 8) ||
              (item.step === 6 && selectedEquationIdx === activeLab.equationQuestion.correctIndex) ||
              (item.step === 7 && conclusionText.trim().length >= 12);

            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setCurrentStep(item.step)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#4C1D95] text-white'
                    : isDone
                      ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                      : 'bg-[#FAF9FE] text-[#4C3D70] hover:bg-[#F4F1FC]'
                }`}
              >
                <span className="font-mono">{item.step}.</span>
                <span>{item.titleKk}</span>
              </button>
            );
          })}
        </nav>

        {/* STEP 1: МАҚСАТЫ */}
        {currentStep === 1 && (
          <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-mono font-semibold text-[#0891B2]">
                1-ҚАДАМ · ЗЕРТХАНАЛЫҚ МАҚСАТ ЖӘНЕ БОЛЖАМ
              </span>
              <h2 className="font-display text-xl font-bold text-[#170F2B]">
                Тәжірибе мақсаты
              </h2>
              <p className="text-sm sm:text-base text-[#3C2D5E] leading-relaxed bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-4">
                {activeLab.objectiveKk}
              </p>
            </div>

            <div className="space-y-3">
              <div className="text-sm font-bold text-[#170F2B]">
                Ғылыми болжамды (гипотезаны) таңдаңыз:
              </div>
              <div className="space-y-2">
                {activeLab.hypothesisOptionsKk.map((hyp, idx) => (
                  <button
                    key={hyp}
                    type="button"
                    onClick={() => setSelectedHypothesis(idx)}
                    className={`w-full text-left p-4 rounded-xl border text-sm transition-colors cursor-pointer ${
                      selectedHypothesis === idx
                        ? 'bg-[#F4F1FC] border-[#4C1D95] text-[#170F2B] font-semibold'
                        : 'bg-white border-[#E5DDF7] text-[#4C3D70] hover:border-[#C4B5FD]'
                    }`}
                  >
                    <span className="font-mono text-[#0891B2] mr-2">0{idx + 1}.</span>
                    {hyp}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-[#6B5B8D] border-t border-[#F1ECF9] pt-3">
              КТЖ мәртебесі: {activeLab.ktzhVerificationNoteKk}
            </p>
          </section>
        )}

        {/* STEP 2: ҚАУІПСІЗДІК ЕРЕЖЕЛЕРІ */}
        {currentStep === 2 && (
          <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#D97706]" />
              <div>
                <div className="text-xs font-mono font-semibold text-[#B45309]">
                  2-ҚАДАМ · ЗЕРТХАНАЛЫҚ ҚАУІПСІЗДІК ТЕХНИКАСЫ
                </div>
                <h2 className="font-display text-xl font-bold text-[#170F2B]">
                  Тәжірибе алдындағы қауіпсіздік ережелерін растаңыз
                </h2>
              </div>
            </div>

            <div className="space-y-2.5">
              {activeLab.safetyRulesKk.map((rule, idx) => {
                const checked = Boolean(checkedSafety[idx]);
                return (
                  <label
                    key={rule}
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#ECFDF5] border-[#6EE7B7]'
                        : 'bg-[#FAF9FE] border-[#E5DDF7] hover:border-[#C4B5FD]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedSafety((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="mt-1 w-4 h-4 accent-[#4C1D95]"
                    />
                    <span className="text-sm text-[#170F2B] leading-relaxed">{rule}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const all: Record<number, boolean> = {};
                  activeLab.safetyRulesKk.forEach((_, idx) => {
                    all[idx] = true;
                  });
                  setCheckedSafety(all);
                }}
                className="px-4 py-2 rounded-lg border border-[#DDD6FE] text-xs font-semibold text-[#4C1D95] hover:bg-[#F4F1FC] cursor-pointer"
              >
                Барлық ережелермен таныстым
              </button>
              <span className="text-xs font-mono font-semibold text-[#047857]">
                Расталды: {safetyCheckedCount} / {activeLab.safetyRulesKk.length}
              </span>
            </div>
          </section>
        )}

        {/* STEP 3: ҚҰРАЛ-ЖАБДЫҚТАР */}
        {currentStep === 3 && (
          <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono font-semibold text-[#0891B2]">
                  3-ҚАДАМ · ЗЕРТХАНАЛЫҚ ЖАБДЫҚТАР МЕН РЕАКТИВТЕРДІ ТАҢДАУ
                </div>
                <h2 className="font-display text-xl font-bold text-[#170F2B]">
                  Осы тәжірибеге қажетті құралдарды жинаңыз
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  const req = activeLab.equipment.filter((e) => e.required).map((e) => e.id);
                  setSelectedEquipIds(req);
                  setEquipmentChecked(true);
                }}
                className="px-3.5 py-2 rounded-lg border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#4C1D95] hover:border-[#4C1D95] cursor-pointer"
              >
                Қажетті жинақты автотаңдау
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeLab.equipment.map((eq) => {
                const selected = selectedEquipIds.includes(eq.id);
                return (
                  <button
                    key={eq.id}
                    type="button"
                    onClick={() => {
                      setEquipmentChecked(false);
                      setSelectedEquipIds((prev) =>
                        prev.includes(eq.id) ? prev.filter((x) => x !== eq.id) : [...prev, eq.id],
                      );
                    }}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      selected
                        ? 'bg-[#F4F1FC] border-[#4C1D95]'
                        : 'bg-white border-[#E5DDF7] hover:border-[#C4B5FD]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono font-semibold text-[#0891B2]">
                        {eq.categoryKk}
                      </div>
                      <div className="text-sm font-bold text-[#170F2B]">{eq.nameKk}</div>
                      <div className="text-xs text-[#5B4D7A]">{eq.hintKk}</div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 ${
                        selected
                          ? 'bg-[#4C1D95] text-white'
                          : 'bg-[#FAF9FE] border border-[#E5DDF7] text-[#5B4D7A]'
                      }`}
                    >
                      {selected ? 'Таңдалды' : 'Таңдау'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F1ECF9]">
              <button
                type="button"
                onClick={() => setEquipmentChecked(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] cursor-pointer"
              >
                <Wrench className="w-4 h-4" />
                <span>Жабдық жинағын тексеру</span>
              </button>

              {equipmentChecked && (
                <div
                  className={`text-xs font-semibold ${
                    equipmentEval.allRequiredSelected ? 'text-[#047857]' : 'text-[#B45309]'
                  }`}
                >
                  {equipmentEval.allRequiredSelected
                    ? '● Барлық қажетті құралдар мен реактивтер дұрыс таңдалды (2/2 балл)!'
                    : equipmentEval.missingKk.length > 0
                      ? `Жетіспейді: ${equipmentEval.missingKk.join(', ')}`
                      : `Қажетсіз құрал алынды: ${equipmentEval.extraWrongKk.join(', ')}`}
                </div>
              )}
            </div>
          </section>
        )}

        {/* STEP 4: 3D ТӘЖІРИБЕ БАРЫСЫ (REAL THREE.JS WORKBENCH) */}
        {currentStep === 4 && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left/Top Control Deck for Specific Chemistry Engine */}
            <aside className="order-2 lg:order-1 lg:col-span-4 bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-4">
              <div className="text-xs font-mono font-semibold text-[#0891B2]">
                4-ҚАДАМ · ИНТЕРАКТИВТІ 3D БАСҚАРУ
              </div>

              {/* A. SEPARATION ENGINE («Лас ас тұзын тазарту») */}
              {activeLab.engineKind === 'separation' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#5B4D7A]">Температура:</span>
                      <span className="font-mono font-bold text-[#170F2B]">
                        {sepState.temperatureC} °C
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5B4D7A]">Еру деңгейі:</span>
                      <span className="font-mono font-bold text-[#0891B2]">
                        {sepState.dissolvedPct}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5B4D7A]">Сүзілген фильтрат:</span>
                      <span className="font-mono font-bold text-[#4C1D95]">
                        {sepState.filtrateMl} мл
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5B4D7A]">Алынған таза NaCl:</span>
                      <span className="font-mono font-bold text-[#059669]">
                        {sepState.recoveredSaltG.toFixed(1)} г
                      </span>
                    </div>
                  </div>

                  <p
                    data-testid="sep-status-msg"
                    className="text-xs text-[#2E1065] font-medium bg-[#ECFEFF] border border-[#A5F3FC] rounded-lg p-3 leading-relaxed"
                  >
                    {sepMessageKk}
                  </p>

                  <div className="space-y-2">
                    {(
                      [
                        ['add_water', '1. 50 мл дистилденген су құю', 'initial'],
                        ['stir_mixture', '2. Шыны таяқшамен араластыру', 'water_added'],
                        ['assemble_filter', '3. Құйғы мен сүзгі қағазды орнату', 'stirred'],
                        ['pour_to_filter', '4. Қоспаны сүзгіге құйып сүзу', 'filter_assembled'],
                        ['transfer_to_dish', '5. Фильтратты фарфор табақшаға ауыстыру', 'filtered'],
                        ['heat_evaporate', '6. Спиртшаммен 100 °C-та буландыру', 'transferred_to_dish'],
                        ['collect_crystals', '7. Таза NaCl кристалдарын жинау', 'heating'],
                      ] as Array<[SeparationAction, string, SeparationState['stage']]>
                    ).map(([act, label, readyStage]) => {
                      const isNext = sepState.stage === readyStage;
                      return (
                        <button
                          key={act}
                          type="button"
                          onClick={() => {
                            const res = stepSeparation(sepState, act);
                            setSepState(res.state);
                            setSepMessageKk(res.messageKk);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                            isNext
                              ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                              : 'bg-[#FAF9FE] text-[#3C2D5E] border-[#E5DDF7] hover:border-[#4C1D95]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        const res = stepSeparation(sepState, 'reset');
                        setSepState(res.state);
                        setSepMessageKk(res.messageKk);
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#DDD6FE] text-xs font-medium text-[#5B4D7A] hover:text-[#2E1065] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Тәжірибені қайта бастау</span>
                    </button>
                  </div>
                </div>
              )}

              {/* B. ATOM BUILDER ENGINE (Grade 8 «Атомдар модельдерін жасау») */}
              {activeLab.engineKind === 'atom_builder' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-2">
                    <div className="font-display font-bold text-[#170F2B]">
                      {atomAnalysis.element.nameKk} ({atomAnalysis.element.symbol}) ·{' '}
                      {atomAnalysis.ionTypeKk}
                    </div>
                    <div className="text-xs font-mono text-[#4C1D95]">
                      {atomAnalysis.configurationString}
                    </div>
                    <div className="text-xs font-mono text-[#5B4D7A]">
                      Қабаттар: K:{atomAnalysis.shells[0]} · L:{atomAnalysis.shells[1]} · M:
                      {atomAnalysis.shells[2]}
                    </div>
                  </div>

                  {/* Quick Subatomic Steppers */}
                  <div className="space-y-2 text-xs">
                    {[
                      {
                        label: 'Протон (p⁺)',
                        val: atomTracker.protons,
                        onDec: () =>
                          setAtomTracker((s) => ({ ...s, protons: Math.max(1, s.protons - 1) })),
                        onInc: () =>
                          setAtomTracker((s) => ({ ...s, protons: Math.min(36, s.protons + 1) })),
                      },
                      {
                        label: 'Нейтрон (n⁰)',
                        val: atomTracker.neutrons,
                        onDec: () =>
                          setAtomTracker((s) => ({ ...s, neutrons: Math.max(0, s.neutrons - 1) })),
                        onInc: () =>
                          setAtomTracker((s) => ({ ...s, neutrons: Math.min(54, s.neutrons + 1) })),
                      },
                      {
                        label: 'Электрон (e⁻)',
                        val: atomTracker.electrons,
                        onDec: () =>
                          setAtomTracker((s) => ({
                            ...s,
                            electrons: Math.max(0, s.electrons - 1),
                          })),
                        onInc: () =>
                          setAtomTracker((s) => ({
                            ...s,
                            electrons: Math.min(36, s.electrons + 1),
                          })),
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between p-2 rounded-lg border border-[#E5DDF7]"
                      >
                        <span className="font-semibold text-[#170F2B]">{row.label}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={row.onDec}
                            className="w-7 h-7 rounded-md border border-[#DDD6FE] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono font-bold">{row.val}</span>
                          <button
                            type="button"
                            onClick={row.onInc}
                            className="w-7 h-7 rounded-md border border-[#DDD6FE] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Lab Preset Targets to Build */}
                  <div className="space-y-1.5 pt-2 border-t border-[#F1ECF9]">
                    <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                      ЗЕРТХАНАЛЫҚ МАҚСАТТАР:
                    </div>
                    {[
                      { id: 'C-12', label: 'Көміртек-12 (6p⁺, 6n⁰, 6e⁻)', p: 6, n: 6, e: 6 },
                      { id: 'Na+', label: 'Натрий ионы Na⁺ (11p⁺, 12n⁰, 10e⁻)', p: 11, n: 12, e: 10 },
                      { id: 'O-18', label: 'Оттек-18 изотопы (8p⁺, 10n⁰, 8e⁻)', p: 8, n: 10, e: 8 },
                    ].map((tgt) => (
                      <button
                        key={tgt.id}
                        type="button"
                        onClick={() =>
                          setAtomTracker((prev) => ({
                            protons: tgt.p,
                            neutrons: tgt.n,
                            electrons: tgt.e,
                            builtTargets: Array.from(new Set([...prev.builtTargets, tgt.id])),
                          }))
                        }
                        className="w-full text-left px-3 py-2 rounded-lg border border-[#DDD6FE] bg-[#FAF9FE] hover:border-[#4C1D95] text-xs font-semibold text-[#2E1065] cursor-pointer"
                      >
                        {tgt.label}
                      </button>
                    ))}
                    {onOpenFullAtomConstructor && (
                      <button
                        type="button"
                        onClick={() => onOpenFullAtomConstructor(atomTracker.protons)}
                        className="w-full mt-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#0891B2] text-white text-xs font-semibold hover:bg-[#0E7490] cursor-pointer"
                      >
                        <Atom className="w-3.5 h-3.5" />
                        <span>Толық 3D Конструкторда ашу</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* C. QUALITATIVE ION ANALYSIS (Grade 9) */}
              {activeLab.engineKind === 'qualitative_ions' && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                      1. СЫНАУЫҚТЫ ТАҢДАҢЫЗ (немесе 3D-да басыңыз):
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {qualState.tubes.map((t) => (
                        <button
                          key={t.tubeId}
                          type="button"
                          onClick={() =>
                            setQualState((prev) => ({ ...prev, selectedTubeId: t.tubeId }))
                          }
                          className={`px-3 py-2 rounded-lg border text-left text-xs flex items-center justify-between cursor-pointer ${
                            qualState.selectedTubeId === t.tubeId
                              ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                              : 'bg-[#FAF9FE] text-[#170F2B] border-[#E5DDF7]'
                          }`}
                        >
                          <span className="font-semibold">{t.sampleLabelKk}</span>
                          {t.identifiedIon && (
                            <span className="font-mono px-1.5 py-0.5 rounded bg-[#06B6D4] text-[#0F172A] font-bold">
                              {t.identifiedIon}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-[#F1ECF9]">
                    <div className="text-xs font-mono font-semibold text-[#0891B2]">
                      2. САПАЛЫҚ РЕАКТИВТІ ТАМЫЗУ:
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {QUALITATIVE_REAGENTS.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() =>
                            setQualState((prev) =>
                              applyQualitativeReagent(prev, prev.selectedTubeId, r.id),
                            )
                          }
                          className="px-2.5 py-2 rounded-lg border border-[#DDD6FE] bg-white hover:bg-[#F4F1FC] hover:border-[#4C1D95] text-xs font-semibold text-[#2E1065] cursor-pointer"
                        >
                          + {r.labelKk}
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeTube && (
                    <div className="p-3 rounded-xl bg-[#ECFEFF] border border-[#A5F3FC] text-xs space-y-1">
                      <div className="font-bold text-[#0E7490]">{activeTube.sampleLabelKk}</div>
                      <p className="text-[#170F2B] leading-relaxed">{activeTube.observationKk}</p>
                      <div className="font-mono text-[11px] text-[#4C1D95] pt-1">
                        {activeTube.equationKk}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* D. MOLECULAR BONDING & DIAMOND CONSTRUCTOR (Grade 10 & 11) */}
              {activeLab.engineKind === 'molecular_builder' && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                      МОЛЕКУЛА / КРИСТАЛЛ ТОРЫН ТАҢДАУ:
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.values(MOLECULAR_TARGETS).map((tgt) => (
                        <button
                          key={tgt.id}
                          type="button"
                          onClick={() => setMolState((prev) => selectMolecularTarget(prev, tgt.id))}
                          className={`px-2.5 py-2 rounded-lg border text-xs font-semibold text-left cursor-pointer ${
                            molState.targetId === tgt.id
                              ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                              : 'bg-[#FAF9FE] text-[#170F2B] border-[#E5DDF7]'
                          }`}
                        >
                          <div>{tgt.formula}</div>
                          <div className="text-[10px] opacity-80 truncate">{tgt.hybridization}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-[#F1ECF9]">
                    <div className="text-xs font-mono font-semibold text-[#0891B2]">
                      БАЙЛАНЫС ЕСЕЛІГІН ТАҢДАУ:
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([1, 2, 3] as const).map((ord) => (
                        <button
                          key={ord}
                          type="button"
                          onClick={() => setMolState((prev) => ({ ...prev, selectedOrder: ord }))}
                          className={`py-2 rounded-lg border text-xs font-bold cursor-pointer ${
                            molState.selectedOrder === ord
                              ? 'bg-[#0891B2] text-white border-[#0891B2]'
                              : 'bg-white text-[#2E1065] border-[#DDD6FE]'
                          }`}
                        >
                          {ord === 1 ? 'Дара (—)' : ord === 2 ? 'Қос (=)' : 'Үш еселі (≡)'}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setMolState((prev) => connectNextBond(prev))}
                        className="flex-1 py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] cursor-pointer"
                      >
                        Байланыс орнату ({molState.connectedBondCount}/{molState.targetTotalBonds})
                      </button>
                      <button
                        type="button"
                        onClick={() => setMolState((prev) => completeAllBondsQuick(prev))}
                        className="px-3 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#4C1D95] cursor-pointer"
                      >
                        Толық жинау
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] text-xs space-y-1">
                    <div className="font-bold text-[#170F2B]">{activeMolSpec.nameKk}</div>
                    <div className="text-[#4C1D95] font-medium">{activeMolSpec.bondTypeKk}</div>
                    <div className="font-mono text-[11px] text-[#0891B2]">
                      Гибридтену: {activeMolSpec.hybridization} · Бұрыш: {activeMolSpec.bondAngleDeg}
                    </div>
                    <p className="text-[#3C2D5E] pt-1 leading-relaxed">{molState.inspectionNoteKk}</p>
                  </div>
                </div>
              )}

              {/* E. THERMAL ENGINE (Boiling / Cooling Curve) */}
              {activeLab.engineKind === 'thermal' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[#5B4D7A]">Температура:</span>
                      <span className="font-mono font-bold text-[#DC2626] text-base">
                        {thermalState.tempC} °C
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5B4D7A]">Уақыт:</span>
                      <span className="font-mono font-bold text-[#170F2B]">
                        {thermalState.timeMin} мин
                      </span>
                    </div>
                    <div className="text-[#4C1D95] font-semibold pt-1">{thermalState.phaseKk}</div>
                  </div>

                  {thermalState.mode === 'boiling' && (
                    <button
                      type="button"
                      onClick={() =>
                        setThermalState((prev) => ({ ...prev, heaterOn: !prev.heaterOn }))
                      }
                      className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                        thermalState.heaterOn
                          ? 'bg-[#D97706] text-white'
                          : 'bg-[#4C1D95] text-white'
                      }`}
                    >
                      <Flame className="w-4 h-4" />
                      <span>
                        {thermalState.heaterOn ? 'Спиртшам жануда (Өшіру)' : 'Спиртшамды жағу'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setThermalState((prev) => advanceThermalMinute(prev))}
                    className="w-full py-2.5 rounded-xl bg-[#0891B2] text-white text-xs font-semibold hover:bg-[#0E7490] cursor-pointer"
                  >
                    +1 минут өлшемін тіркеу
                  </button>

                  <LabLiveChart
                    titleKk={
                      thermalState.mode === 'boiling'
                        ? 'Судың қайнау қисығы'
                        : 'Салқындау және кристалдану қисығы'
                    }
                    xLabelKk="Уақыт (мин)"
                    yLabelKk="T (°C)"
                    yMin={20}
                    yMax={105}
                    points={thermalState.history.map((p) => ({ x: p.timeMin, y: p.tempC }))}
                  />
                </div>
              )}

              {/* F. ACID-BASE pH & INDICATORS ENGINE */}
              {activeLab.engineKind === 'ph_indicators' && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                      1. ЕРІТІНДІ ҮЛГІСІН ТАҢДАУ:
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {phState.samples.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setPhState((prev) => ({ ...prev, selectedSampleId: s.id }))}
                          className={`p-2 rounded-lg border text-left text-xs cursor-pointer ${
                            phState.selectedSampleId === s.id
                              ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                              : 'bg-[#FAF9FE] text-[#170F2B] border-[#E5DDF7]'
                          }`}
                        >
                          <div className="font-mono font-bold">{s.formula}</div>
                          <div className="text-[10px] truncate">{s.nameKk}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-[#F1ECF9]">
                    <div className="text-xs font-mono font-semibold text-[#0891B2]">
                      2. ИНДИКАТОР НЕМЕСЕ pH-МЕТР:
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          ['litmus', 'Лакмус'],
                          ['methyl_orange', 'Метилоранж'],
                          ['phenolphthalein', 'Фенолфт.'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            setPhState((prev) => ({ ...prev, selectedIndicator: id }))
                          }
                          className={`py-1.5 px-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
                            phState.selectedIndicator === id
                              ? 'bg-[#0891B2] text-white border-[#0891B2]'
                              : 'bg-white text-[#2E1065] border-[#DDD6FE]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setPhState((prev) =>
                            applyPhIndicatorOrMeter(prev, prev.selectedSampleId, 'indicator'),
                          )
                        }
                        className="py-2 rounded-lg bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer"
                      >
                        Индикатор тамызу
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPhState((prev) =>
                            applyPhIndicatorOrMeter(prev, prev.selectedSampleId, 'meter'),
                          )
                        }
                        className="py-2 rounded-lg border border-[#0891B2] text-[#0E7490] bg-[#ECFEFF] text-xs font-semibold cursor-pointer"
                      >
                        pH-метрмен өлшеу
                      </button>
                    </div>
                  </div>

                  {activePhSample && (
                    <div className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] text-xs space-y-1">
                      <div className="font-bold text-[#170F2B]">
                        {activePhSample.nameKk} ({activePhSample.formula})
                      </div>
                      <p className="text-[#3C2D5E]">{activePhSample.observationKk}</p>
                    </div>
                  )}
                </div>
              )}

              {/* G. REACTION BENCH (Phenomena, CO2 Gas, Conservation of Mass, Metals, Acetic Acid, Proteins) */}
              {activeLab.engineKind === 'reaction_bench' && (
                <div className="space-y-3">
                  {reactionState.variant === 'conservation_mass_8' && (
                    <div className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-2 text-xs">
                      <div className="flex items-center justify-between font-mono">
                        <span>Бастапқы масса:</span>
                        <span className="font-bold text-[#170F2B]">
                          {reactionState.massBeforeG.toFixed(2)} г
                        </span>
                      </div>
                      <div className="flex items-center justify-between font-mono">
                        <span>Реакциядан кейін:</span>
                        <span className="font-bold text-[#0891B2]">
                          {reactionState.massAfterG.toFixed(2)} г
                        </span>
                      </div>
                      <div className="flex gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setReactionState((prev) =>
                              triggerReactionBenchSlot(prev, prev.vessels[0].id, true),
                            )
                          }
                          className="flex-1 py-2 rounded-lg bg-[#4C1D95] text-white font-semibold cursor-pointer"
                        >
                          Жабық тығынмен араластыру
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setReactionState((prev) =>
                              triggerReactionBenchSlot(prev, prev.vessels[0].id, false),
                            )
                          }
                          className="flex-1 py-2 rounded-lg border border-[#DDD6FE] bg-white text-[#2E1065] font-semibold cursor-pointer"
                        >
                          Ашық колбада тексеру
                        </button>
                      </div>
                    </div>
                  )}

                  {reactionState.variant !== 'conservation_mass_8' && (
                    <div className="space-y-2">
                      {reactionState.vessels.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            setReactionState((prev) => triggerReactionBenchSlot(prev, v.id))
                          }
                          className={`w-full text-left p-3 rounded-xl border text-xs transition-colors cursor-pointer ${
                            v.id === reactionState.selectedSlotId
                              ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                              : v.reacted
                                ? 'bg-[#ECFDF5] text-[#047857] border-[#6EE7B7]'
                                : 'bg-[#FAF9FE] text-[#170F2B] border-[#E5DDF7]'
                          }`}
                        >
                          <div className="font-bold">{v.labelKk}</div>
                          <div className="text-[11px] opacity-85 mt-0.5">{v.subLabelKk}</div>
                        </button>
                      ))}
                    </div>
                  )}

                  {activeReactionVessel && (
                    <div className="p-3 rounded-xl bg-[#ECFEFF] border border-[#A5F3FC] text-xs space-y-1">
                      <div className="font-bold text-[#0E7490]">{activeReactionVessel.labelKk}</div>
                      <p className="text-[#170F2B]">{activeReactionVessel.observationKk}</p>
                      <div className="font-mono text-[11px] text-[#4C1D95] pt-1">
                        {activeReactionVessel.equationKk}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* H. KINETICS & CATALYSIS ENGINE */}
              {activeLab.engineKind === 'kinetics' && (
                <div className="space-y-3">
                  <div className="space-y-2 text-xs">
                    <label className="block space-y-1">
                      <div className="flex justify-between font-semibold">
                        <span>Температура:</span>
                        <span className="font-mono text-[#4C1D95]">
                          {kineticsState.temperatureC} °C
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={65}
                        step={5}
                        value={kineticsState.temperatureC}
                        onChange={(e) =>
                          setKineticsState((prev) => ({
                            ...prev,
                            temperatureC: Number(e.target.value),
                          }))
                        }
                        className="chem-slider w-full"
                      />
                    </label>
                    <label className="block space-y-1">
                      <div className="flex justify-between font-semibold">
                        <span>Концентрация [H₂O₂]:</span>
                        <span className="font-mono text-[#0891B2]">
                          {kineticsState.concentrationM.toFixed(1)} М
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={2.0}
                        step={0.5}
                        value={kineticsState.concentrationM}
                        onChange={(e) =>
                          setKineticsState((prev) => ({
                            ...prev,
                            concentrationM: Number(e.target.value),
                          }))
                        }
                        className="chem-slider w-full"
                      />
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-lg border border-[#E5DDF7] bg-[#FAF9FE] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={kineticsState.hasCatalyst}
                        onChange={(e) =>
                          setKineticsState((prev) => ({
                            ...prev,
                            hasCatalyst: e.target.checked,
                          }))
                        }
                        className="accent-[#4C1D95]"
                      />
                      <span className="font-semibold text-[#170F2B]">
                        MnO₂ катализаторын қосу
                      </span>
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setKineticsState((prev) => ({ ...prev, running: !prev.running }))
                      }
                      className="flex-1 py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer"
                    >
                      {kineticsState.running ? 'Тоқтату' : 'Өлшеуді іске қосу'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setKineticsState((prev) => advanceKineticsStep(prev))}
                      className="px-3 py-2.5 rounded-xl bg-[#0891B2] text-white text-xs font-semibold cursor-pointer"
                    >
                      +5 с
                    </button>
                  </div>

                  <LabLiveChart
                    titleKk="Бөлінген оттек көлемі V(O₂) — уақыт графигі"
                    xLabelKk="t (сек)"
                    yLabelKk="V (мл)"
                    yMin={0}
                    yMax={160}
                    points={kineticsState.history.map((p) => ({ x: p.timeSec, y: p.gasVolumeMl }))}
                  />
                </div>
              )}

              {/* I. ELECTROCHEMISTRY GALVANIC CELL ENGINE */}
              {activeLab.engineKind === 'electrochem' && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                      ЭЛЕКТРОД ЖҰБЫН ТАҢДАУ:
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {Object.values(ELECTROCHEM_PAIRS).map((pair) => (
                        <button
                          key={pair.id}
                          type="button"
                          onClick={() =>
                            setElectroState((prev) =>
                              updateElectrochemState({ ...prev, pairId: pair.id }),
                            )
                          }
                          className={`py-2 rounded-lg border text-xs font-bold cursor-pointer ${
                            electroState.pairId === pair.id
                              ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                              : 'bg-[#FAF9FE] text-[#170F2B] border-[#E5DDF7]'
                          }`}
                        >
                          {pair.id}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setElectroState((prev) =>
                          updateElectrochemState({
                            ...prev,
                            saltBridgeInserted: !prev.saltBridgeInserted,
                          }),
                        )
                      }
                      className={`py-2 px-2 rounded-lg border font-semibold cursor-pointer ${
                        electroState.saltBridgeInserted
                          ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#047857]'
                          : 'bg-white border-[#DDD6FE] text-[#2E1065]'
                      }`}
                    >
                      {electroState.saltBridgeInserted
                        ? '✓ Тұз көпіршесі салынды'
                        : 'Тұз көпіршесін салу'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setElectroState((prev) =>
                          updateElectrochemState({
                            ...prev,
                            circuitClosed: !prev.circuitClosed,
                          }),
                        )
                      }
                      className={`py-2 px-2 rounded-lg border font-semibold cursor-pointer ${
                        electroState.circuitClosed
                          ? 'bg-[#0891B2] border-[#0891B2] text-white'
                          : 'bg-white border-[#DDD6FE] text-[#2E1065]'
                      }`}
                    >
                      {electroState.circuitClosed
                        ? '✓ Тізбек тұйықталды'
                        : 'Сымдарды қосу'}
                    </button>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] text-xs space-y-1">
                    <div className="flex justify-between font-mono">
                      <span>Вольтметр ЭҚК (E):</span>
                      <span className="font-bold text-[#0891B2] text-base">
                        +{electroState.measuredVoltageV.toFixed(3)} В
                      </span>
                    </div>
                    <div className="text-[#4C1D95] font-medium pt-1">
                      {activeElectroPair.halfCellEquationKk}
                    </div>
                  </div>
                </div>
              )}
            </aside>

            {/* Right 3D Stage (First on mobile, right on desktop) */}
            <div className="order-1 lg:order-2 lg:col-span-8">
              {activeLab.engineKind === 'atom_builder' ? (
                <div className="h-[480px] sm:h-[520px]">
                  <AtomCanvas3D analysis={atomAnalysis} />
                </div>
              ) : (
                <LabWorkbench3D
                  snapshot={{
                    engineKind: activeLab.engineKind!,
                    separation: sepState,
                    qualitative: qualState,
                    molecular: molState,
                    thermal: thermalState,
                    ph: phState,
                    reactionBench: reactionState,
                    kinetics: kineticsState,
                    electrochem: electroState,
                  }}
                  onSelect3DTarget={(targetId) => {
                    if (activeLab.engineKind === 'qualitative_ions') {
                      setQualState((prev) => ({ ...prev, selectedTubeId: targetId }));
                    } else if (activeLab.engineKind === 'ph_indicators') {
                      setPhState((prev) => ({ ...prev, selectedSampleId: targetId }));
                    } else if (activeLab.engineKind === 'reaction_bench') {
                      setReactionState((prev) => triggerReactionBenchSlot(prev, targetId));
                    } else if (activeLab.engineKind === 'separation') {
                      if (targetId === 'add_water' || targetId === 'pour_to_filter' || targetId === 'heat_evaporate') {
                        const res = stepSeparation(sepState, targetId);
                        setSepState(res.state);
                        setSepMessageKk(res.messageKk);
                      }
                    }
                  }}
                />
              )}
            </div>
          </section>
        )}

        {/* STEP 5: БАҚЫЛАУ */}
        {currentStep === 5 && (
          <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-5">
            <div>
              <div className="text-xs font-mono font-semibold text-[#0891B2]">
                5-ҚАДАМ · ЗЕРТХАНАЛЫҚ БАҚЫЛАУЛАРДЫ ТІРКЕУ
              </div>
              <h2 className="font-display text-xl font-bold text-[#170F2B]">
                Тәжірибе барысында байқалған құбылыстарды белгілеңіз
              </h2>
            </div>

            <div className="space-y-2.5">
              {activeLab.expectedObservationsKk.map((obs, idx) => (
                <label
                  key={obs}
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                    checkedObs[idx]
                      ? 'bg-[#ECFDF5] border-[#6EE7B7]'
                      : 'bg-[#FAF9FE] border-[#E5DDF7]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checkedObs[idx])}
                    onChange={() => setCheckedObs((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    className="mt-1 w-4 h-4 accent-[#4C1D95]"
                  />
                  <span className="text-sm text-[#170F2B]">{obs}</span>
                </label>
              ))}
            </div>

            <div className="space-y-2">
              <label htmlFor="obs-note" className="block text-sm font-bold text-[#170F2B]">
                Зертханалық журнал жазбасы (өз бақылауыңызды жазыңыз):
              </label>
              <textarea
                id="obs-note"
                rows={3}
                value={customObservation}
                onChange={(e) => setCustomObservation(e.target.value)}
                placeholder="Мысалы: Тұз толық еріп, құм сүзгіде қалды; буландырған соң ақ кристалдар түзілді..."
                className="w-full p-3.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm text-[#170F2B] focus:outline-none focus:border-[#4C1D95]"
              />
            </div>
          </section>
        )}

        {/* STEP 6: ХИМИЯЛЫҚ ТЕҢДЕУЛЕР */}
        {currentStep === 6 && (
          <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                6-ҚАДАМ · ХИМИЯЛЫҚ ТЕҢДЕУЛЕР МЕН ЗАҢДЫЛЫҚТАР
              </div>
              <h2 className="font-display text-xl font-bold text-[#170F2B]">
                Зертханалық реакция теңдеулерін талдаңыз
              </h2>
              <div className="p-4 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-1.5 font-mono text-xs sm:text-sm text-[#2E1065]">
                {activeLab.keyEquationsKk.map((eq) => (
                  <div key={eq}>• {eq}</div>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#F1ECF9]">
              <div className="text-sm font-bold text-[#170F2B]">
                {activeLab.equationQuestion.promptKk}
              </div>
              <div className="grid grid-cols-1 gap-2">
                {activeLab.equationQuestion.optionsKk.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedEquationIdx(idx)}
                    className={`p-3.5 rounded-xl border text-left text-sm transition-colors cursor-pointer ${
                      selectedEquationIdx === idx
                        ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                        : 'bg-white text-[#170F2B] border-[#DDD6FE] hover:border-[#4C1D95]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {selectedEquationIdx !== null && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold ${
                    selectedEquationIdx === activeLab.equationQuestion.correctIndex
                      ? 'bg-[#ECFDF5] text-[#047857] border border-[#6EE7B7]'
                      : 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
                  }`}
                >
                  {selectedEquationIdx === activeLab.equationQuestion.correctIndex
                    ? `Дұрыс! ${activeLab.equationQuestion.explanationKk}`
                    : `Қате нұсқа. Кеңес: ${activeLab.equationQuestion.explanationKk}`}
                </div>
              )}
            </div>
          </section>
        )}

        {/* STEP 7: ҚОРЫТЫНДЫ */}
        {currentStep === 7 && (
          <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono font-semibold text-[#0891B2]">
                  7-ҚАДАМ · ҒЫЛЫМИ ҚОРЫТЫНДЫ ТҰЖЫРЫМДАУ
                </div>
                <h2 className="font-display text-xl font-bold text-[#170F2B]">
                  Зертханалық жұмыс қорытындысын жазыңыз
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setConclusionText(activeLab.conclusionTemplateKk)}
                className="px-3.5 py-2 rounded-lg border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#4C1D95] cursor-pointer"
              >
                Үлгі қорытындыны негізге алу
              </button>
            </div>

            <textarea
              rows={4}
              value={conclusionText}
              onChange={(e) => setConclusionText(e.target.value)}
              placeholder="Тәжірибе нәтижесі бойынша қандай қорытындыға келдіңіз?..."
              className="w-full p-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm text-[#170F2B] focus:outline-none focus:border-[#4C1D95]"
            />
          </section>
        )}

        {/* STEP 8: БАҒАЛАУ (10-POINT RUBRIC & SUBMISSION) */}
        {currentStep === 8 && rubric && (
          <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F1ECF9] pb-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#0891B2]">
                  <Award className="w-4 h-4" />
                  <span>8-ҚАДАМ · 10 БАЛДЫҚ ҚОРЫТЫНДЫ БАҒАЛАУ (РУБРИКА)</span>
                </div>
                <h2 className="font-display text-2xl font-extrabold text-[#170F2B]">
                  {rubric.totalScore} / 10 балл — {rubric.gradeLabelKk}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => void handleSaveLabScore()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#4C1D95] text-white text-sm font-semibold hover:bg-[#3B1578] cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4 text-[#22D3EE]" />
                <span>Нәтижені сақтау</span>
              </button>
            </div>

            {saveFeedbackKk && (
              <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#6EE7B7] text-xs font-semibold text-[#047857]">
                {saveFeedbackKk}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                { label: 'Қауіпсіздік', score: rubric.safetyScore, max: 1 },
                { label: 'Құрал-жабдық', score: rubric.equipmentScore, max: 2 },
                { label: '3D Тәжірибе барысы', score: rubric.experimentExecutionScore, max: 3 },
                { label: 'Бақылау журналы', score: rubric.observationScore, max: 2 },
                { label: 'Теңдеу & Қорытынды', score: rubric.equationAndConclusionScore, max: 2 },
              ].map((row) => (
                <div
                  key={row.label}
                  className="p-4 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-1"
                >
                  <div className="text-xs text-[#5B4D7A]">{row.label}</div>
                  <div className="font-mono text-xl font-bold text-[#2E1065]">
                    {row.score} / {row.max}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-4">
              <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                АВТОМАТТЫ КЕРІ БАЙЛАНЫС:
              </div>
              <ul className="space-y-1 text-sm text-[#3C2D5E]">
                {rubric.feedbackKk.map((fb) => (
                  <li key={fb}>• {fb}</li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Bottom Prev/Next Stepper Navigation */}
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            disabled={currentStep === 1}
            onClick={() => setCurrentStep((s) => Math.max(1, s - 1) as LabStepIndex)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DDD6FE] bg-white text-xs font-semibold text-[#2E1065] disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Алдыңғы қадам</span>
          </button>

          <button
            type="button"
            disabled={currentStep === 8}
            onClick={() => setCurrentStep((s) => Math.min(8, s + 1) as LabStepIndex)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0891B2] text-white text-xs font-semibold hover:bg-[#0E7490] disabled:opacity-40 cursor-pointer"
          >
            <span>Келесі қадам</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER: CHEM LAB 360° CURRICULUM CATALOG (GRADES 7–11, ЖМБ/ҚГБ)
  // ============================================================================
  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <button
            type="button"
            onClick={onBackToOverview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDD6FE] text-xs font-semibold text-[#2E1065] hover:bg-[#F4F1FC] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Экожүйеге оралу</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#0891B2]">
            <FlaskConical className="w-4 h-4" />
            <span>CHEM LAB 360° · ҚАЗАҚСТАН ХИМИЯ 3D ВИРТУАЛДЫ ЗЕРТХАНАСЫ</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#170F2B]">
            CHEM LAB 360° — Виртуалды химиялық зертханалар
          </h1>
          <p className="text-sm sm:text-base text-[#4C3D70] leading-relaxed">
            7–11 сыныптарға (10–11 сыныпта ЖМБ және ҚГБ бағыттары бөлек) арналған 360°
            интерактивті Three.js зертханалары. Әр зертхана мақсаттан 10 балдық бағалауға
            дейінгі 8 кезеңді қамтиды. Идея авторы: Нұрахмет Таңшолпан Серікқызы.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-4">
            <div className="text-xs text-[#6B5B8D]">Толық 3D тәжірибелер</div>
            <div className="font-mono text-2xl font-extrabold text-[#0891B2] mt-1">
              {workingCount} зертхана
            </div>
          </div>
          <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-4">
            <div className="text-xs text-[#6B5B8D]">Орындалған (сақталған)</div>
            <div className="font-mono text-2xl font-extrabold text-[#4C1D95] mt-1">
              {Object.keys(savedResults).length} жұмыс
            </div>
          </div>
        </div>
      </div>

      {/* Honest Curriculum Verification Notice */}
      <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl px-4 py-3 flex items-start gap-3 text-xs text-[#92400E]">
        <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-bold">КТЖ сәйкестігі туралы ашық ақпарат:</span> Қазіргі нұсқада
          7–11 сыныптың негізгі зертханалық және практикалық жұмыстары шынайы 3D қозғалтқышпен
          толық іске қосылды. Ресми КТЖ құжаты жүктелгенге дейін оқу мақсаты кодтары қолдан
          құрастырылмайды, ал әлі қосылмаған тақырыптар «Әзірленуде» немесе «КТЖ бойынша тексерілуде»
          деп көрсетілген.
        </p>
      </div>

      {/* Quick Launch Strip for Primary Mandatory 3D Laboratories */}
      <div className="space-y-3">
        <div className="text-xs font-mono font-semibold text-[#4C1D95]">
          НЕГІЗГІ 4 ТІРЕК 3D ЗЕРТХАНАНЫ ЖЫЛДАМ АШУ:
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {[
            'g7-q1-salt-purification',
            'g8-q1-atom-models',
            'g9-q1-ion-qualitative',
            'g10-jmb-q1-covalent-models',
          ].map((id) => {
            const spec = CHEM_LAB_CATALOG.find((l) => l.id === id);
            if (!spec) return null;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => openExperiment(spec)}
                className="p-4 rounded-xl bg-white border border-[#0891B2]/50 hover:border-[#4C1D95] text-left transition-colors shadow-xs cursor-pointer flex flex-col justify-between gap-2"
              >
                <div className="text-[11px] font-mono font-bold text-[#0891B2]">
                  {spec.gradeLabelKk} · {spec.quarter} ТОҚСАН
                </div>
                <div className="font-display text-sm font-bold text-[#170F2B] leading-snug">
                  {spec.titleKk}
                </div>
                <div className="text-xs font-semibold text-[#4C1D95] inline-flex items-center gap-1 pt-1">
                  <span>3D Зертхананы бастау</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Axis Filters (Grade/Track, Quarter, Activity Type) */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setGradeFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              gradeFilter === 'all'
                ? 'bg-[#4C1D95] text-white'
                : 'bg-[#FAF9FE] text-[#4C3D70] border border-[#E5DDF7]'
            }`}
          >
            Барлық сыныптар
          </button>
          {LAB_GRADE_OPTIONS.map((g) => (
            <button
              key={g.key}
              type="button"
              onClick={() => setGradeFilter(g.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                gradeFilter === g.key
                  ? 'bg-[#4C1D95] text-white'
                  : 'bg-[#FAF9FE] text-[#4C3D70] border border-[#E5DDF7]'
              }`}
            >
              {g.labelKk}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F1ECF9]">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-mono text-[#6B5B8D] mr-1">Тоқсан:</span>
            {(['all', 'I', 'II', 'III', 'IV'] as const).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuarterFilter(q)}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  quarterFilter === q
                    ? 'bg-[#0891B2] text-white'
                    : 'bg-[#FAF9FE] text-[#4C3D70] border border-[#E5DDF7]'
                }`}
              >
                {q === 'all' ? 'Барлығы' : `${q} тоқсан`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-mono text-[#6B5B8D] mr-1">Түрі:</span>
            {(
              [
                ['all', 'Барлығы'],
                ['lab', 'Зертханалық тәжірибе'],
                ['practical', 'Практикалық жұмыс'],
                ['demo', 'Көрсетілім'],
              ] as const
            ).map(([t, label]) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  typeFilter === t
                    ? 'bg-[#4C1D95] text-white'
                    : 'bg-[#FAF9FE] text-[#4C3D70] border border-[#E5DDF7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notice Modal/Banner when clicking an unfinished/pending lab */}
      {pendingNoticeLab && (
        <div className="bg-white border border-[#D97706] rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <div className="font-bold text-[#92400E]">
              {pendingNoticeLab.titleKk} — {pendingNoticeLab.statusLabelKk}
            </div>
            <p className="text-[#5B4D7A]">{pendingNoticeLab.ktzhVerificationNoteKk}</p>
          </div>
          <button
            type="button"
            onClick={() => setPendingNoticeLab(null)}
            className="px-3 py-1.5 rounded-lg bg-[#FAF9FE] border border-[#DDD6FE] text-xs font-semibold text-[#2E1065] cursor-pointer"
          >
            Жабу
          </button>
        </div>
      )}

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredLabs.map((spec) => {
          const isWorking = spec.status === 'working';
          const prevResult = savedResults[spec.id];
          return (
            <article
              key={spec.id}
              data-testid={`lab-card-${spec.id}`}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 bg-white ${
                isWorking ? 'border-[#0891B2]/60 shadow-xs' : 'border-[#E5DDF7] opacity-90'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#4C1D95]">
                    {spec.gradeLabelKk} {spec.trackLabelKk ? `(${spec.gradeKey.includes('jmb') ? 'ЖМБ' : 'ҚГБ'})` : ''} · {spec.quarter} тоқсан
                  </span>
                  <span
                    className={`font-semibold ${
                      isWorking
                        ? 'text-[#059669]'
                        : spec.status === 'in_development'
                          ? 'text-[#6D28D9]'
                          : 'text-[#B45309]'
                    }`}
                  >
                    {isWorking ? '● ' : spec.status === 'in_development' ? '○ ' : '◆ '}
                    {spec.statusLabelKk}
                  </span>
                </div>

                <div className="text-[11px] font-medium text-[#0891B2]">
                  {spec.activityTypeLabelKk} · {spec.unitKk}
                </div>

                <h3 className="font-display text-lg font-bold text-[#170F2B] leading-snug">
                  {spec.titleKk}
                </h3>

                <p className="text-xs text-[#4C3D70] leading-relaxed">{spec.objectiveKk}</p>
              </div>

              <div className="pt-3 border-t border-[#F1ECF9] flex items-center justify-between gap-2">
                {prevResult ? (
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#059669]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {prevResult.score}/10 балл
                  </span>
                ) : (
                  <span className="text-[11px] text-[#6B5B8D] inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#4C1D95]" />
                    8 кезеңді 3D жұмыс
                  </span>
                )}

                {isWorking ? (
                  <button
                    type="button"
                    onClick={() => openExperiment(spec)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] cursor-pointer"
                  >
                    <Beaker className="w-3.5 h-3.5 text-[#22D3EE]" />
                    <span>3D Зертхананы бастау</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => openExperiment(spec)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DDD6FE] text-xs font-medium text-[#5B4D7A] hover:bg-[#FAF9FE] cursor-pointer"
                  >
                    <span>{spec.statusLabelKk}</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
