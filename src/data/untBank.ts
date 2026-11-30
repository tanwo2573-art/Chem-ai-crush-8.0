/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { UNT_BANK_PART1 } from './untBankPart1';
import { UNT_BANK_PART2 } from './untBankPart2';

export type UntTopicId =
  | 'atom_periodic'
  | 'bonding'
  | 'stoichiometry'
  | 'kinetics'
  | 'inorganic'
  | 'organic';

export type UntQuestionFormat = 'single' | 'multi' | 'numeric';
export type UntDifficulty = 'easy' | 'medium' | 'hard';

export const UNT_TOPICS: Record<UntTopicId, string> = {
  atom_periodic: 'Атом құрылысы және периодтық заң',
  bonding: 'Химиялық байланыс және кристалл торлар',
  stoichiometry: 'Стехиометрия, моль және ерітінділер',
  kinetics: 'Кинетика, тепе-теңдік және энергетика',
  inorganic: 'Бейорганикалық химия және электролиз',
  organic: 'Органикалық химия және жоғары молекулалы қосылыстар',
};

export const UNT_DIFFICULTY_LABELS: Record<UntDifficulty, string> = {
  easy: 'Жеңіл',
  medium: 'Орташа',
  hard: 'Күрделі',
};

export const UNT_FORMAT_LABELS: Record<UntQuestionFormat, string> = {
  single: 'Бір жауапты',
  multi: 'Бірнеше жауапты',
  numeric: 'Есептік сандық жауап',
};

export interface UntQuestion {
  id: string;
  topic: UntTopicId;
  format?: UntQuestionFormat;
  difficulty?: UntDifficulty;
  contextTitleKk?: string;
  contextTextKk?: string;
  promptKk: string;
  optionsKk: string[];
  correctIndex?: number;
  correctIndices?: number[];
  numericAnswer?: number;
  numericTolerance?: number;
  unitKk?: string;
  explanationKk: string;
}

const LAB_CONTEXT_TEXT =
  'Оқушы зертханада белгісіз Х металының 6.5 г үлгісін сұйытылған тұз қышқылының (HCl) артық мөлшеріне салды. Реакция нәтижесінде қ.ж. 2.24 л түссіз газ бөлініп, металл толық еріп, МеCl₂ тұзы түзілді. Содан кейін алынған тұз ерітіндісіне NaOH сілтісін тамшылатқанда ақ тұнба түзіліп, сілтінің артық мөлшерінде қайта еріп кетті.';

const BASE_UNT_QUESTIONS: UntQuestion[] = [
  // atom_periodic (5)
  {
    id: 'unt-ap-1',
    topic: 'atom_periodic',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Қалыпты күйде сыртқы энергетикалық деңгейі 4s¹ болатын s-элемент:',
    optionsKk: ['Хром (Cr)', 'Калий (K)', 'Мыс (Cu)', 'Натрий (Na)'],
    correctIndex: 1,
    explanationKk: 'Калий (Z=19) — 4-периодтың IА тобындағы s-элемент ([Ar] 4s¹); Cr мен Cu d-элементтерге жатады.',
  },
  {
    id: 'unt-ap-2',
    topic: 'atom_periodic',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Период бойынша солдан оңға қарай бейметалдардың электртерістілігі мен тотықтырғыш қасиеті қалай өзгереді?',
    optionsKk: ['Кемиді', 'Артады', 'Өзгермейді', 'Басында артып, соңында нөлге түседі'],
    correctIndex: 1,
    explanationKk: 'Ядро заряды өсіп, атом радиусы кішірейгендіктен электртерістілік пен бейметалдық қасиет артады.',
  },
  {
    id: 'unt-ap-3',
    topic: 'atom_periodic',
    difficulty: 'medium',
    format: 'single',
    promptKk: 'S²⁻ (сульфид) анионында неше протон және неше электрон бар (Z(S)=16)?',
    optionsKk: ['16 p⁺, 14 e⁻', '16 p⁺, 18 e⁻', '18 p⁺, 16 e⁻', '14 p⁺, 16 e⁻'],
    correctIndex: 1,
    explanationKk: 'Күкірт ядросында 16 протон өзгермейді; 2− заряды 2 электрон қосылғанын білдіреді (16 + 2 = 18 e⁻).',
  },
  {
    id: 'unt-ap-4',
    topic: 'atom_periodic',
    difficulty: 'medium',
    format: 'single',
    promptKk: 'Жоғары оксидінің жалпы формуласы R₂O₅ болатын элементтер тобы:',
    optionsKk: ['IIIА топша', 'IVА топша', 'VА топша (N, P, As)', 'VIА топша'],
    correctIndex: 2,
    explanationKk: 'V топ элементтерінің жоғары тотығу дәрежесі +5, оксиді R₂O₅.',
  },
  {
    id: 'unt-ap-5',
    topic: 'atom_periodic',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Кремний (Z=14) атомының валенттік электрондарының орналасуы:',
    optionsKk: ['3s² 3p²', '2s² 2p²', '3s² 3p⁴', '3d² 4s²'],
    correctIndex: 0,
    explanationKk: 'Si — 3-период, IVА топ: 1s² 2s² 2p⁶ 3s² 3p².',
  },

  // bonding (5)
  {
    id: 'unt-bn-1',
    topic: 'bonding',
    difficulty: 'medium',
    format: 'single',
    promptKk: 'Аммоний ионы (NH₄⁺) түзілгенде төртінші N–H байланысы қандай механизммен пайда болады?',
    optionsKk: ['Иондық', 'Донорлы-акцепторлы', 'Металдық', 'Сутектік'],
    correctIndex: 1,
    explanationKk: 'Азоттың бос электрон жұбы донор, ал H⁺ бос 1s-орбиталы акцептор қызметін атқарады.',
  },
  {
    id: 'unt-bn-2',
    topic: 'bonding',
    difficulty: 'medium',
    format: 'single',
    promptKk: 'Молекуласы sp-гибридтелуге ие және сызықтық геометриялы қосылыс:',
    optionsKk: ['CH₄', 'H₂O', 'CO₂ (және C₂H₂)', 'NH₃'],
    correctIndex: 2,
    explanationKk: 'CO₂ (O=C=O) және ацетилен (H−C≡C−H) молекулаларында көміртек sp-гибридтелген (180°).',
  },
  {
    id: 'unt-bn-3',
    topic: 'bonding',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Судың (H₂O) салыстырмалы молекулалық массасы шағын болса да 100 °C-та қайнауының себебі:',
    optionsKk: ['Иондық байланыс', 'Молекулааралық сутектік байланыс', 'Металдық тор', 'Ван-дер-Ваальс күштерінің болмауы'],
    correctIndex: 1,
    explanationKk: 'Су молекулалары арасындағы берік сутектік байланыстарды үзуге қосымша энергия қажет.',
  },
  {
    id: 'unt-bn-4',
    topic: 'bonding',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Қай қатардағы барлық заттарда тек коваленттік полюсті байланыс бар?',
    optionsKk: ['HCl, NH₃, H₂S', 'NaCl, KBr, CaO', 'O₂, N₂, F₂', 'CH₄, Cl₂, MgO'],
    correctIndex: 0,
    explanationKk: 'HCl, NH₃, H₂S — әртүрлі бейметалдардан түзілген коваленттік полюсті молекулалар.',
  },
  {
    id: 'unt-bn-5',
    topic: 'bonding',
    difficulty: 'medium',
    format: 'single',
    promptKk: 'Кристалл торы атомдық болатын заттар жұбы:',
    optionsKk: ['Йод пен мұз', 'Алмаз бен кремний диоксиді (SiO₂)', 'Ас тұзы мен сода', 'Мыс пен темір'],
    correctIndex: 1,
    explanationKk: 'Алмаз (C) және кварц (SiO₂) — өте қатты атомдық кристалл торлы заттар.',
  },

  // stoichiometry (5)
  {
    id: 'unt-st-1',
    topic: 'stoichiometry',
    difficulty: 'medium',
    format: 'single',
    promptKk: '200 г 15%-дық тұз ерітіндісіне 50 г су қосқанда алынған жаңа ерітіндінің массалық үлесі қанша?',
    optionsKk: ['10%', '12%', '12.5%', '15%'],
    correctIndex: 1,
    explanationKk: 'm(тұз) = 200 · 0.15 = 30 г; жаңа m(ер-ді) = 200 + 50 = 250 г; ω = (30 / 250) · 100% = 12%.',
  },
  {
    id: 'unt-st-2',
    topic: 'stoichiometry',
    difficulty: 'medium',
    format: 'single',
    promptKk: '500 мл ерітіндіде 20 г NaOH (M = 40 г/моль) ерітілген. Ерітіндінің молярлық концентрациясы (моль/л):',
    optionsKk: ['0.5 М', '1.0 М', '1.5 М', '2.0 М'],
    correctIndex: 1,
    explanationKk: 'n(NaOH) = 20 / 40 = 0.5 моль; V = 0.5 л ⇒ Cₘ = 0.5 / 0.5 = 1.0 моль/л.',
  },
  {
    id: 'unt-st-3',
    topic: 'stoichiometry',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Массасы 10 г кальций карбонатын (CaCO₃, M = 100 г/моль) толық айырғанда қ.ж. неше литр CO₂ бөлінеді?',
    optionsKk: ['1.12 л', '2.24 л', '4.48 л', '22.4 л'],
    correctIndex: 1,
    explanationKk: 'n(CaCO₃) = 10 / 100 = 0.1 моль; CaCO₃ → CaO + CO₂ ⇒ V(CO₂) = 0.1 · 22.4 = 2.24 л.',
  },
  {
    id: 'unt-st-4',
    topic: 'stoichiometry',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Теориялық мүмкіндігі 50 г, ал тәжірибеде 42.5 г өнім алынса, реакция өнімінің шығымы η қанша?',
    optionsKk: ['75%', '80%', '85%', '90%'],
    correctIndex: 2,
    explanationKk: 'η = (42.5 / 50) · 100% = 85%.',
  },
  {
    id: 'unt-st-5',
    topic: 'stoichiometry',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Көлемі 44.8 л (қ.ж.) аммиактың (NH₃) массасы қанша (M = 17 г/моль)?',
    optionsKk: ['17 г', '22.4 г', '34 г', '51 г'],
    correctIndex: 2,
    explanationKk: 'n = 44.8 / 22.4 = 2 моль; m = 2 · 17 = 34 г.',
  },

  // kinetics (5)
  {
    id: 'unt-kn-1',
    topic: 'kinetics',
    difficulty: 'hard',
    format: 'single',
    promptKk: '2NO(г) + O₂(г) ⇌ 2NO₂(г) + Q жүйесінде қысымды 2 есе арттырғанда тура реакция жылдамдығы неше есе өседі?',
    optionsKk: ['2 есе', '4 есе', '8 есе', '16 есе'],
    correctIndex: 2,
    explanationKk: 'v = k · [NO]² · [O₂]; концентрациялар 2 есе артқанда v жаңа = 2² · 2 = 8 есе өседі.',
  },
  {
    id: 'unt-kn-2',
    topic: 'kinetics',
    difficulty: 'medium',
    format: 'single',
    promptKk: 'CaCO₃(қ) ⇌ CaO(қ) + CO₂(г) − Q жүйесінде CO₂ шығымын арттыру үшін қай шарт тиімді?',
    optionsKk: ['Қысымды арттыру және суыту', 'Температураны арттыру және CO₂ газын жүйеден әкету', 'Катализатор қосу', 'Қысымды арттыру'],
    correctIndex: 1,
    explanationKk: 'Эндотермиялық реакцияны қыздыру және өнім газын әкету тепе-теңдікті оңға ығыстырады.',
  },
  {
    id: 'unt-kn-3',
    topic: 'kinetics',
    difficulty: 'medium',
    format: 'single',
    promptKk: 'Температураны 20 °C-тан 50 °C-қа көтергенде (γ = 2) реакция жылдамдығы неше есе артады?',
    optionsKk: ['4 есе', '6 есе', '8 есе', '16 есе'],
    correctIndex: 2,
    explanationKk: 'ΔT = 30 °C; 2^(30/10) = 2³ = 8 есе.',
  },
  {
    id: 'unt-kn-4',
    topic: 'kinetics',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Гомогенді реакцияға жататыны:',
    optionsKk: ['Zn(қ) + 2HCl(с) →', 'H₂(г) + Cl₂(г) → 2HCl(г)', 'C(қ) + O₂(г) → CO₂(г)', 'CaO(қ) + H₂O(с) →'],
    correctIndex: 1,
    explanationKk: 'Барлық реагенттер бірдей агрегаттық күйде (газ фазасында) болғандықтан гомогенді.',
  },
  {
    id: 'unt-kn-5',
    topic: 'kinetics',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Термохимиялық теңдеу: CH₄ + 2O₂ → CO₂ + 2H₂O + 890 кДж. 0.5 моль метан жанғанда неше кДж жылу бөлінеді?',
    optionsKk: ['222.5 кДж', '445 кДж', '890 кДж', '1780 кДж'],
    correctIndex: 1,
    explanationKk: '1 моль CH₄ 890 кДж бөлсе, 0.5 моль 445 кДж бөледі.',
  },

  // inorganic (5 — includes 5-question ҰБТ Lab Context Block!)
  {
    id: 'unt-in-ctx-1',
    topic: 'inorganic',
    difficulty: 'easy',
    format: 'single',
    contextTitleKk: 'КОНТЕКСТ: БЕЛГІСІЗ МЕТАЛЛ (1/5)',
    contextTextKk: LAB_CONTEXT_TEXT,
    promptKk: 'Бөлінген 2.24 л (қ.ж.) газдың зат мөлшері мен формуласы қандай?',
    optionsKk: ['0.05 моль Cl₂', '0.1 моль H₂', '0.2 моль H₂', '0.1 моль O₂'],
    correctIndex: 1,
    explanationKk: 'n(H₂) = 2.24 / 22.4 = 0.1 моль; металл + сұйытылған HCl → сутек бөлінеді.',
  },
  {
    id: 'unt-in-ctx-2',
    topic: 'inorganic',
    difficulty: 'medium',
    format: 'single',
    contextTitleKk: 'КОНТЕКСТ: БЕЛГІСІЗ МЕТАЛЛ (2/5)',
    contextTextKk: LAB_CONTEXT_TEXT,
    promptKk: 'Белгісіз Х металының молярлық массасын және өзін анықтаңыз (Ме + 2HCl → МеCl₂ + H₂):',
    optionsKk: ['Магний (24 г/моль)', 'Темір (56 г/моль)', 'Мырыш (65 г/моль)', 'Кальций (40 г/моль)'],
    correctIndex: 2,
    explanationKk: 'n(Ме) = n(H₂) = 0.1 моль ⇒ M(Ме) = 6.5 / 0.1 = 65 г/моль → Мырыш (Zn).',
  },
  {
    id: 'unt-in-ctx-3',
    topic: 'inorganic',
    difficulty: 'medium',
    format: 'single',
    contextTitleKk: 'КОНТЕКСТ: БЕЛГІСІЗ МЕТАЛЛ (3/5)',
    contextTextKk: LAB_CONTEXT_TEXT,
    promptKk: 'Тұз ерітіндісіне NaOH қосқанда түзіліп, артық сілтіде еріген ақ тұнбаның формуласы:',
    optionsKk: ['Mg(OH)₂', 'Zn(OH)₂', 'Fe(OH)₂', 'Cu(OH)₂'],
    correctIndex: 1,
    explanationKk: 'Zn(OH)₂ — амфотерлі гидроксид, артық сілтіде Na₂[Zn(OH)₄] кешенді тұзын түзе ериді.',
  },
  {
    id: 'unt-in-ctx-4',
    topic: 'inorganic',
    difficulty: 'hard',
    format: 'single',
    contextTitleKk: 'КОНТЕКСТ: БЕЛГІСІЗ МЕТАЛЛ (4/5)',
    contextTextKk: LAB_CONTEXT_TEXT,
    promptKk: 'ZnCl₂ ерітіндісінің ортасы (гидролиз нәтижесінде pH) қандай болады?',
    optionsKk: ['Қышқылдық (pH < 7)', 'Бейтарап (pH = 7)', 'Сілтілік (pH > 7)', 'Орта анықталмайды'],
    correctIndex: 0,
    explanationKk: 'ZnCl₂ — әлсіз негіз мен күшті қышқыл тұзы, катион бойынша гидролизденіп қышқылдық орта береді.',
  },
  {
    id: 'unt-in-ctx-5',
    topic: 'inorganic',
    difficulty: 'medium',
    format: 'single',
    contextTitleKk: 'КОНТЕКСТ: БЕЛГІСІЗ МЕТАЛЛ (5/5)',
    contextTextKk: LAB_CONTEXT_TEXT,
    promptKk: 'Түзілген ZnCl₂ (0.1 моль) ерітіндісін толық Zn(OH)₂ тұнбасына айналдыру үшін неше моль NaOH қажет?',
    optionsKk: ['0.1 моль', '0.2 моль', '0.3 моль', '0.4 моль'],
    correctIndex: 1,
    explanationKk: 'ZnCl₂ + 2NaOH → Zn(OH)₂↓ + 2NaCl теңдеуі бойынша 0.1 · 2 = 0.2 моль NaOH қажет.',
  },

  // organic (5)
  {
    id: 'unt-or-1',
    topic: 'organic',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Алкандар гомологтық қатарының жалпы формуласы:',
    optionsKk: ['CₙH₂ₙ', 'CₙH₂ₙ₊₂', 'CₙH₂ₙ₋₂', 'CₙH₂ₙ₋₆'],
    correctIndex: 1,
    explanationKk: 'Қаныққан көмірсутектер (алкандар) CₙH₂ₙ₊₂ жалпы формуласына бағынады.',
  },
  {
    id: 'unt-or-2',
    topic: 'organic',
    difficulty: 'medium',
    format: 'single',
    promptKk: 'Бензол (C₆H₆) молекуласындағы көміртек атомдарының гибридтелу күйі:',
    optionsKk: ['sp³', 'sp²', 'sp', 'Гибридтелмеген'],
    correctIndex: 1,
    explanationKk: 'Бензол сақинасындағы барлық 6 көміртек атомы sp² гибридтелу күйінде (120°, жазық алтыбұрыш).',
  },
  {
    id: 'unt-or-3',
    topic: 'organic',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Этанол (C₂H₅OH) мен сірке қышқылының (CH₃COOH) әрекеттесуінен түзілетін күрделі эфир:',
    optionsKk: ['Метилацетат', 'Этилацетат (CH₃COOC₂H₅)', 'Диэтил эфирі', 'Этен'],
    correctIndex: 1,
    explanationKk: 'Этерификация реакциясы нәтижесінде этилацетат және су түзіледі.',
  },
  {
    id: 'unt-or-4',
    topic: 'organic',
    difficulty: 'medium',
    format: 'single',
    promptKk: 'Пентанда (C₅H₁₂) барлығы неше құрылымдық изомер болады?',
    optionsKk: ['2', '3', '4', '5'],
    correctIndex: 1,
    explanationKk: 'н-пентан, 2-метилбутан (изопентан) және 2,2-диметилпропан (неопентан) — 3 изомер.',
  },
  {
    id: 'unt-or-5',
    topic: 'organic',
    difficulty: 'easy',
    format: 'single',
    promptKk: 'Алкендердегі қос байланысты анықтаудың сапалық реакциясы:',
    optionsKk: ['Фенолфталеин қосу', 'Бром суын (Br₂) түссіздендіру', 'AgCl тұнбасын алу', 'Ізбес суын лайлау'],
    correctIndex: 1,
    explanationKk: 'Қанықпаған қос байланыс бром суын және KMnO₄ ерітіндісін жылдам түссіздендіреді.',
  },
];

export const UNT_QUESTION_BANK: UntQuestion[] = [
  ...BASE_UNT_QUESTIONS,
  ...UNT_BANK_PART1,
  ...UNT_BANK_PART2,
];
