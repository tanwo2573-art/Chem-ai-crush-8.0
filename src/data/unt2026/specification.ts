/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

export const UNT_2026_TOTAL_VARIANTS = 120;
export const UNT_2026_QUESTIONS_PER_VARIANT = 40;
export const UNT_2026_MAX_SCORE = 50;
export const UNT_2026_PRACTICE_MINUTES = 80;

export type Unt2026Difficulty = 'A' | 'B' | 'C';

export type Unt2026QuestionType = 'single' | 'context_single' | 'matching' | 'multi';

export type Unt2026SectionId =
  | 'sec1_atom'
  | 'sec2_laws'
  | 'sec3_solutions'
  | 'sec4_redox'
  | 'sec5_inorganic'
  | 'sec6_organic';

export interface Unt2026Section {
  id: Unt2026SectionId;
  titleKk: string;
}

export interface Unt2026Topic {
  id: string;
  sectionId: Unt2026SectionId;
  code: string;
  titleKk: string;
}

export const UNT_2026_SECTIONS: Unt2026Section[] = [
  { id: 'sec1_atom', titleKk: 'I. Атом құрылысы, периодтық заң және химиялық байланыс' },
  { id: 'sec2_laws', titleKk: 'II. Химиялық реакциялардың заңдылықтары (термодинамика, кинетика, тепе-теңдік)' },
  { id: 'sec3_solutions', titleKk: 'III. Зат мөлшері, стехиометрия және ерітінділер' },
  { id: 'sec4_redox', titleKk: 'IV. Тотығу-тотықсыздану процестері және электрохимия' },
  { id: 'sec5_inorganic', titleKk: 'V. Бейорганикалық химия және сапалық талдау' },
  { id: 'sec6_organic', titleKk: 'VI. Органикалық химия және жоғары молекулалы қосылыстар' },
];

export const UNT_2026_TOPICS: Unt2026Topic[] = [
  { id: 't01_atom', sectionId: 'sec1_atom', code: '01', titleKk: 'Атом құрылысы, квант сандары және электрондық конфигурация' },
  { id: 't02_periodic', sectionId: 'sec1_atom', code: '02', titleKk: 'Периодтық заң және элементтер қасиеттерінің өзгеруі' },
  { id: 't03_bonding', sectionId: 'sec1_atom', code: '03', titleKk: 'Химиялық байланыс түрлері, гибридтелу және кристалл торлар' },
  { id: 't04_thermo', sectionId: 'sec2_laws', code: '04', titleKk: 'Химиялық термодинамика, Гесс заңы және термохимиялық есептер' },
  { id: 't05_kinetics', sectionId: 'sec2_laws', code: '05', titleKk: 'Химиялық кинетика және реакция жылдамдығы' },
  { id: 't06_equilibrium', sectionId: 'sec2_laws', code: '06', titleKk: 'Химиялық тепе-теңдік және Ле Шателье принципі' },
  { id: 't07_stoich', sectionId: 'sec3_solutions', code: '07', titleKk: 'Стехиометрия заңдары, газдар, шығым және қоспалар' },
  { id: 't08_oleum', sectionId: 'sec3_solutions', code: '08', titleKk: 'Ерітінділер, концентрация, олеум және H₂SO₄ қоспалары' },
  { id: 't09_ed_pH', sectionId: 'sec3_solutions', code: '09', titleKk: 'Электролиттік диссоциация, гидролиз, pH және ион алмасу' },
  { id: 't10_redox', sectionId: 'sec4_redox', code: '10', titleKk: 'Тотығу-тотықсыздану реакциялары (ТТР) және потенциалдар' },
  { id: 't11_electrolysis', sectionId: 'sec4_redox', code: '11', titleKk: 'Тұздар мен балқымалар электролизі' },
  { id: 't12_classes', sectionId: 'sec5_inorganic', code: '12', titleKk: 'Бейорганикалық қосылыстар кластары және генетикалық байланыс' },
  { id: 't13_nonmetals', sectionId: 'sec5_inorganic', code: '13', titleKk: 'Бейметалдар (VIIA–IVA) және олардың қосылыстары' },
  { id: 't14_metals', sectionId: 'sec5_inorganic', code: '14', titleKk: 'Металдар, металл ығыстыру және пластинка массасы' },
  { id: 't15_qualitative', sectionId: 'sec5_inorganic', code: '15', titleKk: 'Сапалық талдау және химиялық өндіріс' },
  { id: 't16_hydrocarbons', sectionId: 'sec6_organic', code: '16', titleKk: 'Органика теориясы, изомерия және көмірсутектер' },
  { id: 't17_oxygen_org', sectionId: 'sec6_organic', code: '17', titleKk: 'Оттекті органикалық қосылыстар (спирт, альдегид, қышқыл, эфир)' },
  { id: 't18_bio_org', sectionId: 'sec6_organic', code: '18', titleKk: 'Көмірсулар, аминдер, аминқышқылдар және нәруыздар' },
  { id: 't19_polymers_formula', sectionId: 'sec6_organic', code: '19', titleKk: 'Полимерлер және жану өнімдері арқылы формула анықтау' },
];

export const UNT_2026_DIFFICULTY_META: Record<
  Unt2026Difficulty,
  { labelKk: string; targetCount: number; shareLabel: string }
> = {
  A: { labelKk: 'A деңгейі (Базалық)', targetCount: 20, shareLabel: '50%' },
  B: { labelKk: 'B деңгейі (Негізгі)', targetCount: 12, shareLabel: '30%' },
  C: { labelKk: 'C деңгейі (Күрделі)', targetCount: 8, shareLabel: '20%' },
};

export interface MatchingPromptData {
  /** Two statements on the left (e.g. ["1. ...", "2. ..."]) */
  leftItemsKk: [string, string];
  /** Four candidate options on the right (A, B, C, D) */
  rightOptionsKk: [string, string, string, string];
  /** Index 0..3 of the right option matching left[0] and left[1] */
  correctRightIndices: [number, number];
}

export interface Unt2026Question {
  id: string;
  variantId: string;
  questionNumber: number; // 1..40
  sectionId: Unt2026SectionId;
  topicId: string;
  difficulty: Unt2026Difficulty;
  questionType: Unt2026QuestionType;
  maxPoints: 1 | 2;
  scoringRuleKk: string;
  contextId?: string;
  contextTitleKk?: string;
  contextTextKk?: string;
  promptKk: string;
  /** Used for single, context_single (4 options A-D) and multi (6 options A-F) */
  optionsKk?: string[];
  /** Used for single and context_single (0..3) */
  correctIndex?: number;
  /** Used for multi (indices among 0..5) */
  correctIndices?: number[];
  /** Used for matching (Q31..Q35) */
  matching?: MatchingPromptData;
  explanationKk: string;
  calculationStepsKk?: string[];
}

export type VariantPopulationStatus = 'validated' | 'pending';

export interface Unt2026VariantCatalogEntry {
  variantId: string; // "v001" .. "v120"
  number: number; // 1 .. 120
  labelKk: string; // "Нұсқа №001"
  status: VariantPopulationStatus;
  focusSummaryKk: string;
  questionCount: number;
  maxScore: number;
  difficultyDistribution: { A: number; B: number; C: number };
}

export const VALIDATED_VARIANT_FOCUS: Record<number, string> = {
  1: 'Олеум және H₂SO₄ қоспалары (контекст), электролиз, өнім шығымы, атом және органика',
  2: 'Металл ығыстыру және пластинка массасы (контекст), қоспа мен қоспасыз зат, кинетика',
  3: 'Параллель реакциялар (контекст), жану арқылы формула табу, тепе-теңдік және электрохимия',
};

export function formatVariantId(num: number): string {
  return `v${String(num).padStart(3, '0')}`;
}

export function formatVariantLabel(num: number): string {
  return `Нұсқа №${String(num).padStart(3, '0')}`;
}
