/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import type {
  ElectrochemLabState,
  ElectrochemPair,
  KineticsLabState,
  LabEquipmentItem,
  LabExperimentSpec,
  LabRubricBreakdown,
  MolecularBuilderState,
  MolecularTargetSpec,
  PhLabState,
  QualitativeLabState,
  ReactionBenchState,
  SeparationState,
  ThermalLabState,
} from './labTypes';

// ============================================================================
// 1. LAB 1 (GRADE 7): «ЛАС АС ТҰЗЫН ТАЗАРТУ» (SEPARATION ENGINE)
// ============================================================================

export function createInitialSeparationState(): SeparationState {
  return {
    stage: 'initial',
    temperatureC: 22,
    waterMl: 0,
    dissolvedPct: 0,
    filtrateMl: 0,
    residueSandPct: 0,
    waterEvaporatedPct: 0,
    recoveredSaltG: 0,
    impureSaltInitialG: 12.0,
  };
}

export type SeparationAction =
  | 'add_water'
  | 'stir_mixture'
  | 'assemble_filter'
  | 'pour_to_filter'
  | 'transfer_to_dish'
  | 'heat_evaporate'
  | 'collect_crystals'
  | 'reset';

export function stepSeparation(
  state: SeparationState,
  action: SeparationAction,
): { state: SeparationState; messageKk: string } {
  if (action === 'reset') {
    return {
      state: createInitialSeparationState(),
      messageKk: 'Зертханалық қондырғы бастапқы күйге келтірілді.',
    };
  }

  if (action === 'add_water') {
    if (state.stage !== 'initial') {
      return { state, messageKk: 'Дистилденген су бұрын құйылған.' };
    }
    return {
      state: {
        ...state,
        stage: 'water_added',
        waterMl: 50,
        dissolvedPct: 35,
      },
      messageKk: '50 мл дистилденген су стақанға құйылды. NaCl біртіндеп ери бастады, ал құм (SiO₂) түбінде қалады.',
    };
  }

  if (action === 'stir_mixture') {
    if (state.stage !== 'water_added') {
      return {
        state,
        messageKk:
          state.stage === 'initial'
            ? 'Алдымен стақанға 50 мл дистилденген су құйыңыз.'
            : 'Қоспа бұрын араластырылған.',
      };
    }
    return {
      state: {
        ...state,
        stage: 'stirred',
        dissolvedPct: 100,
      },
      messageKk: 'Шыны таяқшамен араластыру нәтижесінде барлық NaCl ерітіндіге өтті, SiO₂ ерімеген күйде қалды.',
    };
  }

  if (action === 'assemble_filter') {
    if (state.stage !== 'stirred') {
      return {
        state,
        messageKk: 'Алдымен лас тұз қоспасын суда толық ерітіп алыңыз.',
      };
    }
    return {
      state: {
        ...state,
        stage: 'filter_assembled',
      },
      messageKk: 'Құйғыға сүзгі қағазы орнатылып, қабылдағыш конустық колба үстіне бекітілді.',
    };
  }

  if (action === 'pour_to_filter') {
    if (state.stage !== 'filter_assembled') {
      return {
        state,
        messageKk: 'Алдымен сүзу жүйесін (құйғы + сүзгі қағазы + колба) құрастырыңыз.',
      };
    }
    return {
      state: {
        ...state,
        stage: 'filtered',
        filtrateMl: 48,
        residueSandPct: 100,
      },
      messageKk: 'Сүзу сәтті өтті! Ерімейтін құм (SiO₂) сүзгі қағазда қалды, ал мөлдір тұз ерітіндісі (фильтрат) колбаға жиналды.',
    };
  }

  if (action === 'transfer_to_dish') {
    if (state.stage !== 'filtered') {
      return {
        state,
        messageKk: 'Алдымен ерітіндіні сүзгі арқылы өткізіп, мөлдір фильтрат алыңыз.',
      };
    }
    return {
      state: {
        ...state,
        stage: 'transferred_to_dish',
      },
      messageKk: 'Мөлдір фильтрат штатив сақинасындағы фарфор буландырғыш табақшаға құйылды.',
    };
  }

  if (action === 'heat_evaporate') {
    if (state.stage !== 'transferred_to_dish') {
      return {
        state,
        messageKk: 'Алдымен фильтратты фарфор буландырғыш табақшаға ауыстырыңыз.',
      };
    }
    return {
      state: {
        ...state,
        stage: 'heating',
        temperatureC: 100,
        waterEvaporatedPct: 100,
        recoveredSaltG: 9.6,
      },
      messageKk: 'Спиртшам жағылып, ерітінді 100 °C-қа дейін қыздырылды. Су буға айналып, табақша түбінде ақ NaCl кристалдары түзілді.',
    };
  }

  if (action === 'collect_crystals') {
    if (state.stage !== 'heating') {
      return {
        state,
        messageKk: 'Кристалдарды жинау үшін алдымен суды толық буландырыңыз.',
      };
    }
    return {
      state: {
        ...state,
        stage: 'crystallized',
        temperatureC: 36,
      },
      messageKk: 'Тазаланған NaCl кристалдары (9.60 г, шығым 80%) алынды. Қоспа толық бөлінді!',
    };
  }

  return { state, messageKk: 'Әрекет анықталмады.' };
}

export function getSeparationProgressPct(stage: SeparationState['stage']): number {
  const order: SeparationState['stage'][] = [
    'initial',
    'water_added',
    'stirred',
    'filter_assembled',
    'filtered',
    'transferred_to_dish',
    'heating',
    'crystallized',
  ];
  const idx = order.indexOf(stage);
  return Math.round((idx / (order.length - 1)) * 100);
}

// ============================================================================
// 2. LAB 3 (GRADE 9): ИОНДАРҒА САПАЛЫҚ ТАЛДАУ (QUALITATIVE ANALYSIS)
// ============================================================================

export function createInitialQualitativeState(): QualitativeLabState {
  return {
    selectedTubeId: 'tube-cl',
    selectedReagent: 'AgNO₃',
    testsPerformedCount: 0,
    identifiedMap: {},
    tubes: [
      {
        tubeId: 'tube-cl',
        sampleFormula: 'NaCl',
        sampleLabelKk: '1-сынауық: Белгісіз хлорид/тұз (А)',
        reagentsAdded: [],
        lastReagent: null,
        precipitateColorHex: null,
        precipitateOpacity: 0,
        liquidColorHex: '#E0F2FE',
        hasGasBubbles: false,
        observationKk: 'Түссіз мөлдір ерітінді. Сапалық реактив тамызылмаған.',
        equationKk: 'Реакция жүргізілмеді',
        identifiedIon: null,
      },
      {
        tubeId: 'tube-so4',
        sampleFormula: 'Na₂SO₄',
        sampleLabelKk: '2-сынауық: Белгісіз тұз (Ә)',
        reagentsAdded: [],
        lastReagent: null,
        precipitateColorHex: null,
        precipitateOpacity: 0,
        liquidColorHex: '#E0F2FE',
        hasGasBubbles: false,
        observationKk: 'Түссіз мөлдір ерітінді. Сапалық реактив тамызылмаған.',
        equationKk: 'Реакция жүргізілмеді',
        identifiedIon: null,
      },
      {
        tubeId: 'tube-co3',
        sampleFormula: 'Na₂CO₃',
        sampleLabelKk: '3-сынауық: Белгісіз тұз (Б)',
        reagentsAdded: [],
        lastReagent: null,
        precipitateColorHex: null,
        precipitateOpacity: 0,
        liquidColorHex: '#E0F2FE',
        hasGasBubbles: false,
        observationKk: 'Түссіз мөлдір ерітінді. Сапалық реактив тамызылмаған.',
        equationKk: 'Реакция жүргізілмеді',
        identifiedIon: null,
      },
      {
        tubeId: 'tube-cu',
        sampleFormula: 'CuSO₄',
        sampleLabelKk: '4-сынауық: Көгілдір ерітінді (В)',
        reagentsAdded: [],
        lastReagent: null,
        precipitateColorHex: null,
        precipitateOpacity: 0,
        liquidColorHex: '#60A5FA',
        hasGasBubbles: false,
        observationKk: 'Ашық көгілдір түсті ерітінді.',
        equationKk: 'Реакция жүргізілмеді',
        identifiedIon: null,
      },
      {
        tubeId: 'tube-fe',
        sampleFormula: 'FeCl₃',
        sampleLabelKk: '5-сынауық: Сары-қоңыр ерітінді (Г)',
        reagentsAdded: [],
        lastReagent: null,
        precipitateColorHex: null,
        precipitateOpacity: 0,
        liquidColorHex: '#FBBF24',
        hasGasBubbles: false,
        observationKk: 'Ашық сары-қоңырқай ерітінді.',
        equationKk: 'Реакция жүргізілмеді',
        identifiedIon: null,
      },
    ],
  };
}

export const QUALITATIVE_REAGENTS = [
  { id: 'AgNO₃', labelKk: 'AgNO₃ (Күміс нитраты)' },
  { id: 'BaCl₂', labelKk: 'BaCl₂ (Барий хлориді)' },
  { id: 'HCl', labelKk: 'HCl (Тұз қышқылы)' },
  { id: 'NaOH', labelKk: 'NaOH (Натрий гидроксиді)' },
] as const;

export function applyQualitativeReagent(
  state: QualitativeLabState,
  tubeId: string,
  reagent: string,
): QualitativeLabState {
  const nextTubes = state.tubes.map((tube) => {
    if (tube.tubeId !== tubeId) return tube;

    const base = {
      ...tube,
      reagentsAdded: Array.from(new Set([...tube.reagentsAdded, reagent])),
      lastReagent: reagent,
    };

    if (tube.sampleFormula === 'NaCl' && reagent === 'AgNO₃') {
      return {
        ...base,
        precipitateColorHex: '#F8FAFC',
        precipitateOpacity: 0.96,
        hasGasBubbles: false,
        observationKk: 'Ақ ірімшік тәрізді (AgCl↓) тұнба түзілді — бұл Cl⁻ хлорид-ионына сапалық реакция.',
        equationKk: 'NaCl + AgNO₃ → AgCl↓ + NaNO₃  |  Ag⁺ + Cl⁻ → AgCl↓',
        identifiedIon: 'Cl⁻',
      };
    }

    if (tube.sampleFormula === 'Na₂SO₄' && reagent === 'BaCl₂') {
      return {
        ...base,
        precipitateColorHex: '#FFFFFF',
        precipitateOpacity: 0.94,
        hasGasBubbles: false,
        observationKk: 'Қышқылда ерімейтін ақ кристалды (BaSO₄↓) тұнба түзілді — SO₄²⁻ сульфат-ионы анықталды.',
        equationKk: 'Na₂SO₄ + BaCl₂ → BaSO₄↓ + 2NaCl  |  Ba²⁺ + SO₄²⁻ → BaSO₄↓',
        identifiedIon: 'SO₄²⁻',
      };
    }

    if (tube.sampleFormula === 'Na₂CO₃' && reagent === 'HCl') {
      return {
        ...base,
        precipitateColorHex: null,
        precipitateOpacity: 0,
        hasGasBubbles: true,
        observationKk: 'Көмірқышқыл газының (CO₂↑) қарқынды көпіршіктері бөлінді — CO₃²⁻ карбонат-ионы анықталды.',
        equationKk: 'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑  |  CO₃²⁻ + 2H⁺ → H₂O + CO₂↑',
        identifiedIon: 'CO₃²⁻',
      };
    }

    if (tube.sampleFormula === 'CuSO₄' && reagent === 'NaOH') {
      return {
        ...base,
        precipitateColorHex: '#2563EB',
        precipitateOpacity: 0.92,
        liquidColorHex: '#93C5FD',
        hasGasBubbles: false,
        observationKk: 'Көгілдір-көк іркілдек Cu(OH)₂↓ тұнбасы түсті — Cu²⁺ катионы анықталды.',
        equationKk: 'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄  |  Cu²⁺ + 2OH⁻ → Cu(OH)₂↓',
        identifiedIon: 'Cu²⁺',
      };
    }

    if (tube.sampleFormula === 'CuSO₄' && reagent === 'BaCl₂') {
      return {
        ...base,
        precipitateColorHex: '#FFFFFF',
        precipitateOpacity: 0.92,
        liquidColorHex: '#93C5FD',
        hasGasBubbles: false,
        observationKk: 'Көгілдір ерітінді ішінде ақ BaSO₄↓ тұнбасы түсті (SO₄²⁻ бар екенін дәлелдейді).',
        equationKk: 'CuSO₄ + BaCl₂ → BaSO₄↓ + CuCl₂',
        identifiedIon: tube.identifiedIon ?? 'SO₄²⁻',
      };
    }

    if (tube.sampleFormula === 'FeCl₃' && reagent === 'NaOH') {
      return {
        ...base,
        precipitateColorHex: '#9A3412',
        precipitateOpacity: 0.95,
        liquidColorHex: '#FCD34D',
        hasGasBubbles: false,
        observationKk: 'Қоңыр-қызыл (тат түстес) Fe(OH)₃↓ тұнбасы түзілді — Fe³⁺ катионы анықталды.',
        equationKk: 'FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl  |  Fe³⁺ + 3OH⁻ → Fe(OH)₃↓',
        identifiedIon: 'Fe³⁺',
      };
    }

    if (tube.sampleFormula === 'FeCl₃' && reagent === 'AgNO₃') {
      return {
        ...base,
        precipitateColorHex: '#F1F5F9',
        precipitateOpacity: 0.88,
        liquidColorHex: '#FDE68A',
        hasGasBubbles: false,
        observationKk: 'Ақ AgCl↓ тұнбасы түсті (құрамында Cl⁻ хлорид-ионы бар).',
        equationKk: 'FeCl₃ + 3AgNO₃ → 3AgCl↓ + Fe(NO₃)₃',
        identifiedIon: tube.identifiedIon ?? 'Cl⁻',
      };
    }

    return {
      ...base,
      precipitateColorHex: null,
      precipitateOpacity: 0,
      hasGasBubbles: false,
      observationKk: `${reagent} қосқанда көрінетін тұнба немесе газ бөлінуі байқалмады. Басқа сапалық реактивті сынап көріңіз.`,
      equationKk: 'Көрінетін ион алмасу реакциясы жүрмеді',
    };
  });

  const nextIdentified: Record<string, string> = { ...state.identifiedMap };
  for (const t of nextTubes) {
    if (t.identifiedIon) {
      nextIdentified[t.tubeId] = t.identifiedIon;
    }
  }

  return {
    ...state,
    tubes: nextTubes,
    testsPerformedCount: state.testsPerformedCount + 1,
    identifiedMap: nextIdentified,
  };
}

// ============================================================================
// 3. LAB 4 (GRADE 10-11): 3D МОЛЕКУЛАЛЫҚ БАЙЛАНЫС ЖӘНЕ КРИСТАЛДЫҚ ТОР (N₂, O₂, АЛМАЗ, КӨМІРСУТЕКТЕР)
// ============================================================================

export const MOLECULAR_TARGETS: Record<string, MolecularTargetSpec> = {
  N2: {
    id: 'N2',
    formula: 'N₂',
    nameKk: 'Азот молекуласы (N≡N)',
    bondTypeKk: 'Ковалентті полюссіз (үш еселі байланыс: 1 σ + 2 π)',
    hybridization: 'sp',
    bondAngleDeg: '180° (сызықтық)',
    geometryKk: 'Сызықтық (байланыс энергиясы 945 кДж/моль)',
    descriptionKk:
      'Әр азот атомы сыртқы қабатындағы 3 жұптаспаған электронды ортақ пайдаланып, берік үш еселі ковалентті байланыс түзеді.',
    atoms: [
      { id: 'n1', symbol: 'N', x: -0.95, y: 0, z: 0 },
      { id: 'n2', symbol: 'N', x: 0.95, y: 0, z: 0 },
    ],
    bonds: [{ from: 0, to: 1, order: 3 }],
  },
  O2: {
    id: 'O2',
    formula: 'O₂',
    nameKk: 'Оттек молекуласы (O=O)',
    bondTypeKk: 'Ковалентті полюссіз (қос байланыс: 1 σ + 1 π)',
    hybridization: 'sp²',
    bondAngleDeg: '180° (сызықтық)',
    geometryKk: 'Сызықтық (байланыс энергиясы 498 кДж/моль)',
    descriptionKk:
      'Екі оттек атомы 2 жұп ортақ электрон арқылы қос ковалентті байланыс (O=O) түзеді.',
    atoms: [
      { id: 'o1', symbol: 'O', x: -1.0, y: 0, z: 0 },
      { id: 'o2', symbol: 'O', x: 1.0, y: 0, z: 0 },
    ],
    bonds: [{ from: 0, to: 1, order: 2 }],
  },
  DIAMOND: {
    id: 'DIAMOND',
    formula: 'Cₙ (Алмаз)',
    nameKk: 'Алмаз атомдық кристалдық торы',
    bondTypeKk: 'Ковалентті полюссіз (дара σ-байланыстар торы)',
    hybridization: 'sp³',
    bondAngleDeg: '109.5° (тетраэдр)',
    geometryKk: 'Тетраэдрлік 3D кеңістіктік атомдық тор',
    descriptionKk:
      'Алмазда әр көміртек атомы sp³-гибридтеніп, 109.5° бұрышпен көршілес 4 көміртек атомымен берік ковалентті байланыс түзеді.',
    atoms: [
      { id: 'c0', symbol: 'C', x: 0, y: 0, z: 0 },
      { id: 'c1', symbol: 'C', x: 1.1, y: 1.1, z: 1.1 },
      { id: 'c2', symbol: 'C', x: -1.1, y: -1.1, z: 1.1 },
      { id: 'c3', symbol: 'C', x: -1.1, y: 1.1, z: -1.1 },
      { id: 'c4', symbol: 'C', x: 1.1, y: -1.1, z: -1.1 },
      { id: 'c5', symbol: 'C', x: 2.2, y: 0.0, z: 2.2 },
      { id: 'c6', symbol: 'C', x: 0.0, y: 2.2, z: 2.2 },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
      { from: 1, to: 5, order: 1 },
      { from: 1, to: 6, order: 1 },
    ],
  },
  CH4: {
    id: 'CH4',
    formula: 'CH₄',
    nameKk: 'Метан молекуласы',
    bondTypeKk: 'Ковалентті әлсіз полюсті (4 дара C–H σ-байланыс)',
    hybridization: 'sp³',
    bondAngleDeg: '109.5°',
    geometryKk: 'Дұрыс тетраэдр',
    descriptionKk:
      'Көміртек атомы sp³-гибридтену күйінде 4 сутек атомымен кеңістікте 109.5° бұрышпен орналасады.',
    atoms: [
      { id: 'c', symbol: 'C', x: 0, y: 0, z: 0 },
      { id: 'h1', symbol: 'H', x: 1.0, y: 1.0, z: 1.0 },
      { id: 'h2', symbol: 'H', x: -1.0, y: -1.0, z: 1.0 },
      { id: 'h3', symbol: 'H', x: -1.0, y: 1.0, z: -1.0 },
      { id: 'h4', symbol: 'H', x: 1.0, y: -1.0, z: -1.0 },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
    ],
  },
  C2H6: {
    id: 'C2H6',
    formula: 'C₂H₆',
    nameKk: 'Этан молекуласы',
    bondTypeKk: 'Ковалентті σ-байланыстар (C–C және C–H)',
    hybridization: 'sp³',
    bondAngleDeg: '109.5°',
    geometryKk: 'Қос тетраэдрлік қаңқа',
    descriptionKk:
      'Этан молекуласында екі көміртек атомы өзара дара σ-байланыспен, ал әрқайсысы 3 сутек атомымен байланысқан.',
    atoms: [
      { id: 'c1', symbol: 'C', x: -0.9, y: 0, z: 0 },
      { id: 'c2', symbol: 'C', x: 0.9, y: 0, z: 0 },
      { id: 'h1', symbol: 'H', x: -1.55, y: 0.95, z: 0.55 },
      { id: 'h2', symbol: 'H', x: -1.55, y: -0.95, z: 0.55 },
      { id: 'h3', symbol: 'H', x: -1.55, y: 0, z: -1.1 },
      { id: 'h4', symbol: 'H', x: 1.55, y: 0.95, z: -0.55 },
      { id: 'h5', symbol: 'H', x: 1.55, y: -0.95, z: -0.55 },
      { id: 'h6', symbol: 'H', x: 1.55, y: 0, z: 1.1 },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
      { from: 1, to: 5, order: 1 },
      { from: 1, to: 6, order: 1 },
      { from: 1, to: 7, order: 1 },
    ],
  },
  C2H2: {
    id: 'C2H2',
    formula: 'C₂H₂',
    nameKk: 'Этин (Ацетилен) H–C≡C–H',
    bondTypeKk: 'Ковалентті үш еселі (C≡C: 1 σ + 2 π) және дара C–H',
    hybridization: 'sp',
    bondAngleDeg: '180°',
    geometryKk: 'Сызықтық молекула',
    descriptionKk:
      'Этин молекуласында sp-гибридтелген көміртек атомдары өзара үш еселі байланыспен (180°) байланысады.',
    atoms: [
      { id: 'c1', symbol: 'C', x: -0.75, y: 0, z: 0 },
      { id: 'c2', symbol: 'C', x: 0.75, y: 0, z: 0 },
      { id: 'h1', symbol: 'H', x: -2.05, y: 0, z: 0 },
      { id: 'h2', symbol: 'H', x: 2.05, y: 0, z: 0 },
    ],
    bonds: [
      { from: 0, to: 1, order: 3 },
      { from: 0, to: 2, order: 1 },
      { from: 1, to: 3, order: 1 },
    ],
  },
};

export function createInitialMolecularState(targetId = 'N2'): MolecularBuilderState {
  const spec = MOLECULAR_TARGETS[targetId] ?? MOLECULAR_TARGETS.N2;
  return {
    targetId: spec.id,
    placedAtomCount: spec.atoms.length,
    connectedBondCount: 0,
    targetTotalAtoms: spec.atoms.length,
    targetTotalBonds: spec.bonds.length,
    selectedOrder: spec.bonds[0]?.order ?? 1,
    verifiedMolecules: [],
    inspectionNoteKk: `${spec.nameKk} моделін құрастыру үшін байланыс еселігін таңдап, атомдарды қосыңыз.`,
  };
}

export function selectMolecularTarget(
  state: MolecularBuilderState,
  targetId: string,
): MolecularBuilderState {
  const spec = MOLECULAR_TARGETS[targetId] ?? MOLECULAR_TARGETS.N2;
  return {
    ...state,
    targetId: spec.id,
    placedAtomCount: spec.atoms.length,
    connectedBondCount: 0,
    targetTotalAtoms: spec.atoms.length,
    targetTotalBonds: spec.bonds.length,
    selectedOrder: spec.bonds[0]?.order ?? 1,
    inspectionNoteKk: `${spec.nameKk} таңдалды (${spec.hybridization}, ${spec.bondAngleDeg}). Байланыстарды орнатыңыз.`,
  };
}

export function connectNextBond(state: MolecularBuilderState): MolecularBuilderState {
  const spec = MOLECULAR_TARGETS[state.targetId] ?? MOLECULAR_TARGETS.N2;
  if (state.connectedBondCount >= spec.bonds.length) {
    return {
      ...state,
      inspectionNoteKk: `${spec.formula} моделі толық құрастырылған!`,
    };
  }
  const requiredBond = spec.bonds[state.connectedBondCount];
  if (state.selectedOrder !== requiredBond.order) {
    const orderName =
      requiredBond.order === 3 ? 'үш еселі (≡)' : requiredBond.order === 2 ? 'қос (=)' : 'дара (—)';
    return {
      ...state,
      inspectionNoteKk: `Қате байланыс еселігі! Бұл байланыс үшін ${orderName} байланысты таңдаңыз.`,
    };
  }
  const nextCount = state.connectedBondCount + 1;
  const completed = nextCount >= spec.bonds.length;
  const verifiedMolecules = completed
    ? Array.from(new Set([...state.verifiedMolecules, spec.id]))
    : state.verifiedMolecules;

  return {
    ...state,
    connectedBondCount: nextCount,
    verifiedMolecules,
    inspectionNoteKk: completed
      ? `${spec.formula} (${spec.nameKk}) толық 3D құрылымы сәтті жиналды!`
      : `Байланыс орнатылды (${nextCount}/${spec.bonds.length}). Келесі байланысты қосыңыз.`,
  };
}

export function completeAllBondsQuick(state: MolecularBuilderState): MolecularBuilderState {
  const spec = MOLECULAR_TARGETS[state.targetId] ?? MOLECULAR_TARGETS.N2;
  return {
    ...state,
    placedAtomCount: spec.atoms.length,
    connectedBondCount: spec.bonds.length,
    verifiedMolecules: Array.from(new Set([...state.verifiedMolecules, spec.id])),
    inspectionNoteKk: `${spec.formula} (${spec.nameKk}) толық 3D моделі құрастырылды.`,
  };
}

// ============================================================================
// 4. ADDITIONAL WORKING SIMULATIONS (THERMAL, pH, REACTION BENCH, KINETICS, ELECTROCHEM)
// ============================================================================

export function createInitialThermalState(mode: 'boiling' | 'cooling' = 'boiling'): ThermalLabState {
  if (mode === 'cooling') {
    return {
      mode: 'cooling',
      heaterOn: true,
      heatPower: 1,
      timeMin: 0,
      tempC: 82,
      phaseKk: 'Сұйық парафин/стеарин салқындауда',
      bubblesIntensity: 0,
      history: [{ timeMin: 0, tempC: 82 }],
      reachedTargetPhase: false,
    };
  }
  return {
    mode: 'boiling',
    heaterOn: false,
    heatPower: 2,
    timeMin: 0,
    tempC: 22,
    phaseKk: 'Бөлме температурасындағы сұйық су',
    bubblesIntensity: 0,
    history: [{ timeMin: 0, tempC: 22 }],
    reachedTargetPhase: false,
  };
}

export function advanceThermalMinute(state: ThermalLabState): ThermalLabState {
  const nextTime = state.timeMin + 1;
  if (state.mode === 'boiling') {
    if (!state.heaterOn) {
      return {
        ...state,
        timeMin: nextTime,
        history: [...state.history, { timeMin: nextTime, tempC: state.tempC }].slice(-18),
      };
    }
    const delta = state.heatPower === 3 ? 16 : state.heatPower === 2 ? 12 : 8;
    const nextTemp = Math.min(100, state.tempC + delta);
    const isBoiling = nextTemp >= 100;
    const phaseKk = isBoiling
      ? 'Қайнау (100 °C плато — сұйық → бу)'
      : nextTemp > 70
        ? 'Ыстық су, алғашқы көпіршіктер түзілуде'
        : 'Қызу сатысы (молекулалар қозғалысы артуда)';
    return {
      ...state,
      timeMin: nextTime,
      tempC: nextTemp,
      phaseKk,
      bubblesIntensity: isBoiling ? 1 : nextTemp > 65 ? 0.35 : 0.05,
      history: [...state.history, { timeMin: nextTime, tempC: nextTemp }].slice(-18),
      reachedTargetPhase: state.reachedTargetPhase || isBoiling,
    };
  }

  // Cooling curve with 54°C crystallization plateau
  let nextTemp = state.tempC;
  let phaseKk = state.phaseKk;
  if (state.tempC > 54) {
    nextTemp = Math.max(54, state.tempC - 7);
    phaseKk = nextTemp === 54 ? 'Қатаю платосы (54 °C — кристалл түзілуі)' : 'Сұйық күйден салқындау';
  } else if (state.tempC === 54 && state.history.filter((p) => p.tempC === 54).length < 3) {
    nextTemp = 54;
    phaseKk = 'Қатаю платосы (54 °C — жылу бөліну есебінен T тұрақты)';
  } else {
    nextTemp = Math.max(24, state.tempC - 6);
    phaseKk = 'Қатты кристалдық зат одан әрі сууда';
  }

  return {
    ...state,
    timeMin: nextTime,
    tempC: nextTemp,
    phaseKk,
    history: [...state.history, { timeMin: nextTime, tempC: nextTemp }].slice(-18),
    reachedTargetPhase: state.reachedTargetPhase || nextTemp <= 54,
  };
}

export function createInitialPhState(): PhLabState {
  return {
    selectedSampleId: 'hcl',
    selectedIndicator: 'litmus',
    completedSamplesCount: 0,
    samples: [
      {
        id: 'hcl',
        nameKk: 'Тұз қышқылы ерітіндісі',
        formula: 'HCl',
        truePh: 1.2,
        trueMediumKk: 'Қышқылдық',
        testedIndicator: null,
        solutionColorHex: '#E0F2FE',
        measuredWithMeter: false,
        observationKk: 'Түссіз ерітінді. Индикатор немесе pH-метр қолданыңыз.',
      },
      {
        id: 'water',
        nameKk: 'Дистилденген су',
        formula: 'H₂O',
        truePh: 7.0,
        trueMediumKk: 'Бейтарап',
        testedIndicator: null,
        solutionColorHex: '#E0F2FE',
        measuredWithMeter: false,
        observationKk: 'Таза бейтарап еріткіш.',
      },
      {
        id: 'naoh',
        nameKk: 'Натрий гидроксиді ерітіндісі',
        formula: 'NaOH',
        truePh: 13.0,
        trueMediumKk: 'Сілтілік',
        testedIndicator: null,
        solutionColorHex: '#E0F2FE',
        measuredWithMeter: false,
        observationKk: 'Сілті ерітіндісі. Индикатор түсін бақылаңыз.',
      },
      {
        id: 'ch3cooh',
        nameKk: 'Сірке қышқылы ерітіндісі',
        formula: 'CH₃COOH',
        truePh: 3.1,
        trueMediumKk: 'Қышқылдық',
        testedIndicator: null,
        solutionColorHex: '#E0F2FE',
        measuredWithMeter: false,
        observationKk: 'Әлсіз органикалық қышқыл ерітіндісі.',
      },
    ],
  };
}

export function applyPhIndicatorOrMeter(
  state: PhLabState,
  sampleId: string,
  action: 'indicator' | 'meter',
): PhLabState {
  const nextSamples = state.samples.map((s) => {
    if (s.id !== sampleId) return s;
    if (action === 'meter') {
      return {
        ...s,
        measuredWithMeter: true,
        observationKk: `pH-метр көрсеткіші: pH = ${s.truePh.toFixed(1)} (${s.trueMediumKk} орта).`,
      };
    }

    let colorHex = s.solutionColorHex;
    let colorName = '';
    if (state.selectedIndicator === 'litmus') {
      colorHex = s.truePh < 5 ? '#EF4444' : s.truePh > 8 ? '#2563EB' : '#8B5CF6';
      colorName =
        s.truePh < 5 ? 'қызыл түс (қышқыл)' : s.truePh > 8 ? 'көк түс (сілті)' : 'күлгін (бейтарап)';
    } else if (state.selectedIndicator === 'methyl_orange') {
      colorHex = s.truePh < 4 ? '#F43F5E' : s.truePh > 6 ? '#FACC15' : '#FB923C';
      colorName = s.truePh < 4 ? 'қызғылт-қызыл' : s.truePh > 6 ? 'сары' : 'қызғылт-сары';
    } else {
      colorHex = s.truePh >= 8.5 ? '#EC4899' : '#E0F2FE';
      colorName = s.truePh >= 8.5 ? 'таңқурай түсі (сілті)' : 'түссіз күйде қалады';
    }

    const indLabel =
      state.selectedIndicator === 'litmus'
        ? 'Лакмус'
        : state.selectedIndicator === 'methyl_orange'
          ? 'Метилоранж'
          : 'Фенолфталеин';

    return {
      ...s,
      testedIndicator: indLabel,
      solutionColorHex: colorHex,
      observationKk: `${indLabel} тамызғанда ерітінді ${colorName} болды (${s.trueMediumKk} орта).`,
    };
  });

  const completed = nextSamples.filter((s) => s.testedIndicator || s.measuredWithMeter).length;
  return {
    ...state,
    samples: nextSamples,
    completedSamplesCount: completed,
  };
}

export function createInitialReactionBench(
  variant: ReactionBenchState['variant'],
): ReactionBenchState {
  if (variant === 'conservation_mass_8') {
    return {
      variant,
      selectedSlotId: 'sealed-flask',
      sealedSystem: true,
      limewaterTested: false,
      massBeforeG: 142.5,
      massAfterG: 142.5,
      reactionsTriggeredCount: 0,
      vessels: [
        {
          id: 'sealed-flask',
          labelKk: 'Жабық конустық колба: Na₂CO₃ + HCl',
          subLabelKk: 'Электронды таразы (дәлдік 0.01 г)',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#E0F2FE',
          precipitateColorHex: null,
          solidCoatingColorHex: null,
          massG: 142.5,
          observationKk: 'Тығынмен мықтап жабылған колба таразыға қойылды: 142.50 г.',
          equationKk: 'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑',
        },
      ],
    };
  }

  if (variant === 'reactivity_series_8') {
    return {
      variant,
      selectedSlotId: 'mg',
      sealedSystem: false,
      limewaterTested: false,
      massBeforeG: 0,
      massAfterG: 0,
      reactionsTriggeredCount: 0,
      vessels: [
        {
          id: 'mg',
          labelKk: '1-сынауық: Mg + HCl',
          subLabelKk: 'Магний таспасы',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#E0F2FE',
          precipitateColorHex: null,
          solidCoatingColorHex: '#CBD5E1',
          massG: 20,
          observationKk: 'Сұйытылған HCl ерітіндісіне Mg салуға дайын.',
          equationKk: 'Mg + 2HCl → MgCl₂ + H₂↑',
        },
        {
          id: 'zn',
          labelKk: '2-сынауық: Zn + HCl',
          subLabelKk: 'Мырыш түйірі',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#E0F2FE',
          precipitateColorHex: null,
          solidCoatingColorHex: '#94A3B8',
          massG: 20,
          observationKk: 'Мырыш түйірі мен HCl ерітіндісі.',
          equationKk: 'Zn + 2HCl → ZnCl₂ + H₂↑',
        },
        {
          id: 'fe',
          labelKk: '3-сынауық: Fe + HCl',
          subLabelKk: 'Темір шеге',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#E0F2FE',
          precipitateColorHex: null,
          solidCoatingColorHex: '#64748B',
          massG: 20,
          observationKk: 'Темір мен тұз қышқылы.',
          equationKk: 'Fe + 2HCl → FeCl₂ + H₂↑',
        },
        {
          id: 'cu',
          labelKk: '4-сынауық: Cu + HCl',
          subLabelKk: 'Мыс сымы',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#E0F2FE',
          precipitateColorHex: null,
          solidCoatingColorHex: '#EA580C',
          massG: 20,
          observationKk: 'Мыс (H-тан кейін орналасқан) және HCl.',
          equationKk: 'Cu + HCl → реакция жүрмейді',
        },
      ],
    };
  }

  if (variant === 'gas_co2_7') {
    return {
      variant,
      selectedSlotId: 'caco3-hcl',
      sealedSystem: false,
      limewaterTested: false,
      massBeforeG: 45,
      massAfterG: 44.1,
      reactionsTriggeredCount: 0,
      vessels: [
        {
          id: 'caco3-hcl',
          labelKk: 'Мәрмәр (CaCO₃) + HCl → CO₂↑',
          subLabelKk: 'Газ өткізгіш түтік және әк суы',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#E0F2FE',
          precipitateColorHex: null,
          solidCoatingColorHex: '#F8FAFC',
          massG: 45,
          observationKk: 'Мәрмәр кесектеріне тұз қышқылын тамызуға дайын.',
          equationKk: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑',
        },
        {
          id: 'limewater',
          labelKk: 'Әк суы Ca(OH)₂ + CO₂',
          subLabelKk: 'Сапалық анықтауыш ыдыс',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#E0F2FE',
          precipitateColorHex: null,
          solidCoatingColorHex: null,
          massG: 30,
          observationKk: 'Мөлдір әк суы. CO₂ өткізілгенде ақ тұнба түзіліп лайланады.',
          equationKk: 'Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O',
        },
      ],
    };
  }

  if (variant === 'acetic_acid_11') {
    return {
      variant,
      selectedSlotId: 'ch3cooh-na2co3',
      sealedSystem: false,
      limewaterTested: false,
      massBeforeG: 0,
      massAfterG: 0,
      reactionsTriggeredCount: 0,
      vessels: [
        {
          id: 'ch3cooh-na2co3',
          labelKk: 'CH₃COOH + Na₂CO₃',
          subLabelKk: 'Карбонатпен әрекеттесу',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#E0F2FE',
          precipitateColorHex: null,
          solidCoatingColorHex: null,
          massG: 20,
          observationKk: 'Сірке қышқылына сода ерітіндісін қосу.',
          equationKk: '2CH₃COOH + Na₂CO₃ → 2CH₃COONa + H₂O + CO₂↑',
        },
        {
          id: 'ch3cooh-mg',
          labelKk: 'CH₃COOH + Mg',
          subLabelKk: 'Белсенді металмен әрекеттесу',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#E0F2FE',
          precipitateColorHex: null,
          solidCoatingColorHex: '#CBD5E1',
          massG: 20,
          observationKk: 'Сірке қышқылына магний салу.',
          equationKk: '2CH₃COOH + Mg → (CH₃COO)₂Mg + H₂↑',
        },
      ],
    };
  }

  if (variant === 'protein_denaturation_11') {
    return {
      variant,
      selectedSlotId: 'heat-egg',
      sealedSystem: false,
      limewaterTested: false,
      massBeforeG: 0,
      massAfterG: 0,
      reactionsTriggeredCount: 0,
      vessels: [
        {
          id: 'heat-egg',
          labelKk: 'Альбумин + Қыздыру (80 °C)',
          subLabelKk: 'Термиялық денатурация',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#FEF3C7',
          precipitateColorHex: null,
          solidCoatingColorHex: null,
          massG: 20,
          observationKk: 'Жұмыртқа ақуызының мөлдір коллоидты ерітіндісі.',
          equationKk: 'Екінші және үшінші реттік құрылымның бұзылуы (қайтымсыз ұю)',
        },
        {
          id: 'cu-biuret',
          labelKk: 'Альбумин + NaOH + CuSO₄',
          subLabelKk: 'Биурет сапалық реакциясы',
          reacted: false,
          bubblesIntensity: 0,
          liquidColorHex: '#FEF3C7',
          precipitateColorHex: null,
          solidCoatingColorHex: null,
          massG: 20,
          observationKk: 'Пептидтік байланысты анықтауға дайын.',
          equationKk: 'Пептидтік байланыс + Cu²⁺ (сілті орта) → Күлгін-сия көк кешен',
        },
      ],
    };
  }

  // phenomena_7 default
  return {
    variant: 'phenomena_7',
    selectedSlotId: 'precipitate',
    sealedSystem: false,
    limewaterTested: false,
    massBeforeG: 0,
    massAfterG: 0,
    reactionsTriggeredCount: 0,
    vessels: [
      {
        id: 'precipitate',
        labelKk: '1. Тұнба түзілу: CuSO₄ + NaOH',
        subLabelKk: 'Түс және агрегаттық күй өзгеруі',
        reacted: false,
        bubblesIntensity: 0,
        liquidColorHex: '#60A5FA',
        precipitateColorHex: null,
        solidCoatingColorHex: null,
        massG: 20,
        observationKk: 'Көгілдір CuSO₄ ерітіндісі сілті қосуға дайын.',
        equationKk: 'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄',
      },
      {
        id: 'gas',
        labelKk: '2. Газ бөліну: CaCO₃ + HCl',
        subLabelKk: 'Көпіршіктер бөлінуі',
        reacted: false,
        bubblesIntensity: 0,
        liquidColorHex: '#E0F2FE',
        precipitateColorHex: null,
        solidCoatingColorHex: '#F8FAFC',
        massG: 20,
        observationKk: 'Мәрмәр мен тұз қышқылы сынауығы.',
        equationKk: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑',
      },
      {
        id: 'color',
        labelKk: '3. Түс өзгеру: Fe + CuSO₄',
        subLabelKk: 'Мыс жабыны және ерітінді түсі',
        reacted: false,
        bubblesIntensity: 0,
        liquidColorHex: '#60A5FA',
        precipitateColorHex: null,
        solidCoatingColorHex: '#64748B',
        massG: 20,
        observationKk: 'Темір шеге көгілдір ерітіндіде.',
        equationKk: 'Fe + CuSO₄ → FeSO₄ + Cu↓',
      },
    ],
  };
}

export function triggerReactionBenchSlot(
  state: ReactionBenchState,
  slotId: string,
  toggleSealed?: boolean,
): ReactionBenchState {
  const nextSealed = toggleSealed !== undefined ? toggleSealed : state.sealedSystem;

  const nextVessels = state.vessels.map((v) => {
    if (v.id !== slotId) return v;

    if (state.variant === 'conservation_mass_8') {
      return {
        ...v,
        reacted: true,
        bubblesIntensity: 0.85,
        massG: nextSealed ? 142.5 : 141.62,
        observationKk: nextSealed
          ? 'Реакция жүрді (CO₂ түзілді), бірақ жабық жүйеде масса өзгерген жоқ: 142.50 г = 142.50 г!'
          : 'Тығын ашық болғандықтан CO₂ газы ұшып кетіп, таразы 141.62 г көрсетті (-0.88 г).',
      };
    }

    if (state.variant === 'reactivity_series_8') {
      if (v.id === 'mg') {
        return {
          ...v,
          reacted: true,
          bubblesIntensity: 1.0,
          observationKk: 'Mg өте қарқынды әрекеттесіп, H₂ көпіршіктері буырқанып бөлінді!',
        };
      }
      if (v.id === 'zn') {
        return {
          ...v,
          reacted: true,
          bubblesIntensity: 0.6,
          observationKk: 'Zn орташа жылдамдықпен H₂ газын бөлуде.',
        };
      }
      if (v.id === 'fe') {
        return {
          ...v,
          reacted: true,
          bubblesIntensity: 0.25,
          liquidColorHex: '#A7F3D0',
          observationKk: 'Fe баяу әрекеттесіп, ерітінді ашық жасылдау түске (FeCl₂) ауысты.',
        };
      }
      return {
        ...v,
        reacted: true,
        bubblesIntensity: 0,
        observationKk: 'Cu сұйытылған тұз қышқылымен әрекеттеспейді (белсенділік қатарында H-тан кейін).',
      };
    }

    if (state.variant === 'gas_co2_7') {
      if (v.id === 'caco3-hcl') {
        return {
          ...v,
          reacted: true,
          bubblesIntensity: 0.9,
          observationKk: 'Мәрмәр бетінде қарқынды CO₂ көпіршіктері бөлінді!',
        };
      }
      return {
        ...v,
        reacted: true,
        bubblesIntensity: 0.3,
        precipitateColorHex: '#FFFFFF',
        liquidColorHex: '#F1F5F9',
        observationKk: 'Әк суы CaCO₃ ақ тұнбасының түзілуінен лайланды — CO₂ газы дәлелденді!',
      };
    }

    if (state.variant === 'acetic_acid_11') {
      if (v.id === 'ch3cooh-na2co3') {
        return {
          ...v,
          reacted: true,
          bubblesIntensity: 0.85,
          observationKk: 'Ысылдап CO₂ көпіршіктері бөлінді — карбон қышқылы карбонатты ығыстырды.',
        };
      }
      return {
        ...v,
        reacted: true,
        bubblesIntensity: 0.55,
        observationKk: 'Магний бетінен H₂ газы бөлінді.',
      };
    }

    if (state.variant === 'protein_denaturation_11') {
      if (v.id === 'heat-egg') {
        return {
          ...v,
          reacted: true,
          precipitateColorHex: '#FFFFFF',
          liquidColorHex: '#F8FAFC',
          observationKk: 'Қыздырғанда альбумин ақ үлпек түрінде қайтымсыз ұйыды (денатурация).',
        };
      }
      return {
        ...v,
        reacted: true,
        liquidColorHex: '#7C3AED',
        observationKk: 'Ашық күлгін-сия көк түске боялды — нәруыздағы пептидтік байланыстар анықталды!',
      };
    }

    // phenomena_7
    if (v.id === 'precipitate') {
      return {
        ...v,
        reacted: true,
        precipitateColorHex: '#2563EB',
        liquidColorHex: '#93C5FD',
        observationKk: 'Көгілдір-көк Cu(OH)₂↓ тұнбасы түсті!',
      };
    }
    if (v.id === 'gas') {
      return {
        ...v,
        reacted: true,
        bubblesIntensity: 0.9,
        observationKk: 'Қарқынды CO₂↑ газ көпіршіктері бөлінді!',
      };
    }
    return {
      ...v,
      reacted: true,
      liquidColorHex: '#A7F3D0',
      solidCoatingColorHex: '#EA580C',
      observationKk: 'Темір шеге қызғылт мыспен қапталып, ерітінді ашық жасылдау түске (FeSO₄) айналды!',
    };
  });

  const mainMassAfter =
    state.variant === 'conservation_mass_8'
      ? nextVessels[0].massG
      : state.massAfterG;

  return {
    ...state,
    sealedSystem: nextSealed,
    selectedSlotId: slotId,
    massAfterG: mainMassAfter,
    vessels: nextVessels,
    reactionsTriggeredCount: nextVessels.filter((v) => v.reacted).length,
  };
}

export function createInitialKineticsState(): KineticsLabState {
  return {
    temperatureC: 25,
    concentrationM: 1.0,
    hasCatalyst: false,
    running: false,
    elapsedSec: 0,
    gasVolumeMl: 0,
    rateRelative: 1.0,
    history: [{ timeSec: 0, gasVolumeMl: 0 }],
    trialsRecorded: 0,
  };
}

export function computeRelativeRate(tempC: number, concM: number, hasCatalyst: boolean): number {
  const vantHoff = Math.pow(2, (tempC - 25) / 10);
  const concFactor = concM;
  const catFactor = hasCatalyst ? 3.2 : 1.0;
  return Number((vantHoff * concFactor * catFactor).toFixed(2));
}

export function advanceKineticsStep(state: KineticsLabState): KineticsLabState {
  const rate = computeRelativeRate(state.temperatureC, state.concentrationM, state.hasCatalyst);
  const nextSec = state.elapsedSec + 5;
  const maxGas = 80 * state.concentrationM;
  const nextGas = Number(
    Math.min(maxGas, maxGas * (1 - Math.exp(-0.025 * rate * nextSec))).toFixed(1),
  );
  return {
    ...state,
    elapsedSec: nextSec,
    gasVolumeMl: nextGas,
    rateRelative: rate,
    history: [...state.history, { timeSec: nextSec, gasVolumeMl: nextGas }].slice(-16),
    trialsRecorded: state.trialsRecorded + 1,
  };
}

export const ELECTROCHEM_PAIRS: Record<string, ElectrochemPair> = {
  'Zn-Cu': {
    id: 'Zn-Cu',
    anodeMetal: 'Zn',
    cathodeMetal: 'Cu',
    anodeColorHex: '#94A3B8',
    cathodeColorHex: '#EA580C',
    eCellStandardV: 1.1,
    halfCellEquationKk: 'Анод (−): Zn − 2e⁻ → Zn²⁺  |  Катод (+): Cu²⁺ + 2e⁻ → Cu',
  },
  'Fe-Cu': {
    id: 'Fe-Cu',
    anodeMetal: 'Fe',
    cathodeMetal: 'Cu',
    anodeColorHex: '#64748B',
    cathodeColorHex: '#EA580C',
    eCellStandardV: 0.78,
    halfCellEquationKk: 'Анод (−): Fe − 2e⁻ → Fe²⁺  |  Катод (+): Cu²⁺ + 2e⁻ → Cu',
  },
  'Mg-Cu': {
    id: 'Mg-Cu',
    anodeMetal: 'Mg',
    cathodeMetal: 'Cu',
    anodeColorHex: '#CBD5E1',
    cathodeColorHex: '#EA580C',
    eCellStandardV: 2.71,
    halfCellEquationKk: 'Анод (−): Mg − 2e⁻ → Mg²⁺  |  Катод (+): Cu²⁺ + 2e⁻ → Cu',
  },
};

export function createInitialElectrochemState(): ElectrochemLabState {
  return {
    pairId: 'Zn-Cu',
    saltBridgeInserted: false,
    circuitClosed: false,
    molarityAnode: 1.0,
    molarityCathode: 1.0,
    measuredVoltageV: 0,
    anodeMassDeltaMg: 0,
    cathodeMassDeltaMg: 0,
    measurementsCount: 0,
  };
}

export function updateElectrochemState(state: ElectrochemLabState): ElectrochemLabState {
  const pair = ELECTROCHEM_PAIRS[state.pairId] ?? ELECTROCHEM_PAIRS['Zn-Cu'];
  if (!state.saltBridgeInserted || !state.circuitClosed) {
    return {
      ...state,
      measuredVoltageV: 0,
    };
  }
  // Nernst at 298 K (n=2): E = E° - (0.0592/2) * log10([Anode]/[Cathode])
  const ratio = Math.max(0.05, state.molarityAnode) / Math.max(0.05, state.molarityCathode);
  const nernstV = Number((pair.eCellStandardV - 0.0296 * Math.log10(ratio)).toFixed(3));
  return {
    ...state,
    measuredVoltageV: Math.max(0.01, nernstV),
    anodeMassDeltaMg: -12,
    cathodeMassDeltaMg: 12,
    measurementsCount: state.measurementsCount + 1,
  };
}

// ============================================================================
// 5. EQUIPMENT VALIDATION & 10-POINT RUBRIC GRADER
// ============================================================================

export function evaluateEquipmentSelection(
  equipment: LabEquipmentItem[],
  selectedIds: string[],
): { score: number; missingKk: string[]; extraWrongKk: string[]; allRequiredSelected: boolean } {
  const selectedSet = new Set(selectedIds);
  const required = equipment.filter((e) => e.required);
  const missing = required.filter((e) => !selectedSet.has(e.id)).map((e) => e.nameKk);
  const extraWrong = equipment
    .filter((e) => !e.required && selectedSet.has(e.id))
    .map((e) => e.nameKk);

  if (required.length === 0) {
    return { score: 2, missingKk: [], extraWrongKk: [], allRequiredSelected: true };
  }

  let score = 0;
  if (missing.length === 0 && extraWrong.length === 0) {
    score = 2;
  } else if (missing.length <= 1) {
    score = 1;
  }

  return {
    score,
    missingKk: missing,
    extraWrongKk: extraWrong,
    allRequiredSelected: missing.length === 0 && extraWrong.length === 0,
  };
}

export interface LabRubricInput {
  spec: LabExperimentSpec;
  safetyCheckedCount: number;
  selectedEquipmentIds: string[];
  experimentCompletionRatio: number; // 0..1
  observationCheckpointsDone: number;
  customObservationText: string;
  selectedEquationIndex: number | null;
  conclusionText: string;
}

export function gradeLabRubric(input: LabRubricInput): LabRubricBreakdown {
  const {
    spec,
    safetyCheckedCount,
    selectedEquipmentIds,
    experimentCompletionRatio,
    observationCheckpointsDone,
    customObservationText,
    selectedEquationIndex,
    conclusionText,
  } = input;

  // 1. Safety (max 1)
  const safetyScore = safetyCheckedCount >= spec.safetyRulesKk.length ? 1 : 0;

  // 2. Equipment (max 2)
  const eqEval = evaluateEquipmentSelection(spec.equipment, selectedEquipmentIds);
  const equipmentScore = eqEval.score;

  // 3. 3D Experiment Execution (max 3)
  let experimentExecutionScore = 0;
  if (experimentCompletionRatio >= 0.95) experimentExecutionScore = 3;
  else if (experimentCompletionRatio >= 0.5) experimentExecutionScore = 2;
  else if (experimentCompletionRatio > 0) experimentExecutionScore = 1;

  // 4. Observations (max 2)
  const hasObsNote = customObservationText.trim().length >= 8;
  let observationScore = 0;
  if (observationCheckpointsDone >= 2 && hasObsNote) observationScore = 2;
  else if (observationCheckpointsDone >= 1 || hasObsNote) observationScore = 1;

  // 5. Equation & Conclusion (max 2)
  const eqCorrect = selectedEquationIndex === spec.equationQuestion.correctIndex;
  const hasConclusion = conclusionText.trim().length >= 12;
  const equationAndConclusionScore = (eqCorrect ? 1 : 0) + (hasConclusion ? 1 : 0);

  const totalScore =
    safetyScore +
    equipmentScore +
    experimentExecutionScore +
    observationScore +
    equationAndConclusionScore;

  const gradeLabelKk =
    totalScore >= 9
      ? 'Өте жақсы (Жоғары деңгей)'
      : totalScore >= 7
        ? 'Жақсы (Тұрақты меңгеру)'
        : totalScore >= 5
          ? 'Қанағаттанарлық (Толықтыру қажет)'
          : 'Қайта орындау ұсынылады';

  const feedbackKk: string[] = [];
  if (safetyScore === 0) {
    feedbackKk.push('2-қадамдағы барлық қауіпсіздік ережелерін белгілеңіз.');
  }
  if (equipmentScore < 2) {
    feedbackKk.push(
      eqEval.missingKk.length > 0
        ? `Құрал-жабдықтардан мына элементтер жетіспейді: ${eqEval.missingKk.join(', ')}.`
        : `Артық қажетсіз құралдарды алып тастаңыз: ${eqEval.extraWrongKk.join(', ')}.`,
    );
  }
  if (experimentExecutionScore < 3) {
    feedbackKk.push('3D зертханалық қондырғыдағы барлық практикалық әрекеттерді соңына дейін орындаңыз.');
  }
  if (observationScore < 2) {
    feedbackKk.push('5-қадамда бақылау белгілерін қойып, өз байқау жазбаңызды енгізіңіз.');
  }
  if (!eqCorrect) {
    feedbackKk.push('6-қадамда дұрыс химиялық теңдеуді/формуланы таңдаңыз.');
  }
  if (!hasConclusion) {
    feedbackKk.push('7-қадамда тәжірибе қорытындысын толық тұжырымдаңыз.');
  }
  if (feedbackKk.length === 0) {
    feedbackKk.push('Тамаша! Сіз зертханалық жұмыстың барлық 8 кезеңін ғылыми дәлдікпен сәтті орындадыңыз.');
  }

  return {
    safetyScore,
    equipmentScore,
    experimentExecutionScore,
    observationScore,
    equationAndConclusionScore,
    totalScore,
    gradeLabelKk,
    feedbackKk,
  };
}
