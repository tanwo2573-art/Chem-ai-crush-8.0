/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

export type SolubilityCode = 'Е' | 'АЕ' | 'ЕМ' | 'Ы';

export const SOLUBILITY_LEGEND: Record<SolubilityCode, { labelKk: string; styleClass: string }> = {
  Е: { labelKk: 'Ериді (> 1 г / 100 г H₂O)', styleClass: 'bg-[#ECFEFF] text-[#155E75] border-[#A5F3FC]' },
  АЕ: { labelKk: 'Аз ериді (0.1–1 г / 100 г H₂O)', styleClass: 'bg-[#F5F3FF] text-[#5B21B6] border-[#DDD6FE]' },
  ЕМ: { labelKk: 'Ерімейді (< 0.1 г / 100 г H₂O)', styleClass: 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]' },
  Ы: { labelKk: 'Суда ыдырайды / түзілмейді', styleClass: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]' },
};

export const SOLUBILITY_CATIONS = [
  'H⁺',
  'Li⁺',
  'Na⁺',
  'K⁺',
  'NH₄⁺',
  'Mg²⁺',
  'Ca²⁺',
  'Ba²⁺',
  'Al³⁺',
  'Fe²⁺',
  'Fe³⁺',
  'Cu²⁺',
  'Zn²⁺',
  'Ag⁺',
  'Pb²⁺',
] as const;

export const SOLUBILITY_ANIONS = [
  'OH⁻',
  'Cl⁻',
  'Br⁻',
  'I⁻',
  'NO₃⁻',
  'SO₄²⁻',
  'CO₃²⁻',
  'PO₄³⁻',
  'S²⁻',
  'SiO₃²⁻',
] as const;

// Rows match SOLUBILITY_ANIONS order, columns match SOLUBILITY_CATIONS order
export const SOLUBILITY_MATRIX: Record<string, SolubilityCode[]> = {
  'OH⁻': ['Е', 'Е', 'Е', 'Е', 'Е', 'ЕМ', 'АЕ', 'Е', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'Ы', 'ЕМ'],
  'Cl⁻': ['Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'ЕМ', 'АЕ'],
  'Br⁻': ['Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'ЕМ', 'АЕ'],
  'I⁻': ['Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Ы', 'Ы', 'Е', 'ЕМ', 'ЕМ'],
  'NO₃⁻': ['Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'Е'],
  'SO₄²⁻': ['Е', 'Е', 'Е', 'Е', 'Е', 'Е', 'АЕ', 'ЕМ', 'Е', 'Е', 'Е', 'Е', 'Е', 'АЕ', 'ЕМ'],
  'CO₃²⁻': ['Е', 'АЕ', 'Е', 'Е', 'Е', 'ЕМ', 'ЕМ', 'ЕМ', 'Ы', 'ЕМ', 'Ы', 'Ы', 'ЕМ', 'ЕМ', 'ЕМ'],
  'PO₄³⁻': ['Е', 'ЕМ', 'Е', 'Е', 'Е', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ'],
  'S²⁻': ['Е', 'Е', 'Е', 'Е', 'Е', 'Ы', 'Ы', 'Е', 'Ы', 'ЕМ', 'Ы', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ'],
  'SiO₃²⁻': ['ЕМ', 'ЕМ', 'Е', 'Е', 'Ы', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'ЕМ', 'Ы', 'ЕМ'],
};

export interface ActivityMetal {
  symbol: string;
  nameKk: string;
  ion: string;
  potentialV: number;
  groupLabelKk: string;
  behaviorKk: string;
}

export const METAL_ACTIVITY_SERIES: ActivityMetal[] = [
  { symbol: 'Li', nameKk: 'Литий', ion: 'Li⁺', potentialV: -3.04, groupLabelKk: 'Аса белсенді', behaviorKk: 'Суық сумен және қышқылдармен сутек бөле әрекеттеседі.' },
  { symbol: 'K', nameKk: 'Калий', ion: 'K⁺', potentialV: -2.93, groupLabelKk: 'Аса белсенді', behaviorKk: 'Суық сумен тұтана әрекеттесіп, KOH және H₂ түзеді.' },
  { symbol: 'Ba', nameKk: 'Барий', ion: 'Ba²⁺', potentialV: -2.91, groupLabelKk: 'Аса белсенді', behaviorKk: 'Суық сумен сілті және сутек түзе әрекеттеседі.' },
  { symbol: 'Ca', nameKk: 'Кальций', ion: 'Ca²⁺', potentialV: -2.87, groupLabelKk: 'Аса белсенді', behaviorKk: 'Суық сумен Ca(OH)₂ және H₂ бөледі.' },
  { symbol: 'Na', nameKk: 'Натрий', ion: 'Na⁺', potentialV: -2.71, groupLabelKk: 'Аса белсенді', behaviorKk: 'Сумен белсенді әрекеттесіп, NaOH және H₂ түзеді.' },
  { symbol: 'Mg', nameKk: 'Магний', ion: 'Mg²⁺', potentialV: -2.37, groupLabelKk: 'Орташа белсенді', behaviorKk: 'Ыстық сумен және қышқылдармен (H₂ бөле) әрекеттеседі.' },
  { symbol: 'Al', nameKk: 'Алюминий', ion: 'Al³⁺', potentialV: -1.66, groupLabelKk: 'Орташа белсенді', behaviorKk: 'Оксид қабықшасы жойылғанда сумен, ал қышқыл/сілтімен еркін әрекеттеседі.' },
  { symbol: 'Mn', nameKk: 'Марганец', ion: 'Mn²⁺', potentialV: -1.18, groupLabelKk: 'Орташа белсенді', behaviorKk: 'Сұйытылған қышқылдардан сутекті ығыстырады.' },
  { symbol: 'Zn', nameKk: 'Мырыш', ion: 'Zn²⁺', potentialV: -0.76, groupLabelKk: 'Орташа белсенді', behaviorKk: 'Қышқылдардан H₂ ығыстырады, сілтілермен де әрекеттеседі.' },
  { symbol: 'Fe', nameKk: 'Темір', ion: 'Fe²⁺', potentialV: -0.44, groupLabelKk: 'Орташа белсенді', behaviorKk: 'Қышқылдардан сутекті ығыстырып, Fe²⁺ тұздарын түзеді.' },
  { symbol: 'Ni', nameKk: 'Никель', ion: 'Ni²⁺', potentialV: -0.25, groupLabelKk: 'Орташа белсенді', behaviorKk: 'Қышқылдармен баяу әрекеттесіп, сутек бөледі.' },
  { symbol: 'Sn', nameKk: 'Қалайы', ion: 'Sn²⁺', potentialV: -0.14, groupLabelKk: 'Орташа белсенді', behaviorKk: 'Қыздырғанда қышқылдардан сутекті ығыстырады.' },
  { symbol: 'Pb', nameKk: 'Қорғасын', ion: 'Pb²⁺', potentialV: -0.13, groupLabelKk: 'Орташа белсенді', behaviorKk: 'Тұз және күкірт қышқылында ерімейтін қабықшамен пассивтеледі.' },
  { symbol: 'H₂', nameKk: 'Сутек (Эталон)', ion: 'H⁺', potentialV: 0.0, groupLabelKk: 'Эталон (0.00 В)', behaviorKk: 'Сутектен солдағы металдар сұйытылған қышқылдардан H₂ ығыстырады.' },
  { symbol: 'Cu', nameKk: 'Мыс', ion: 'Cu²⁺', potentialV: 0.34, groupLabelKk: 'Белсенділігі төмен', behaviorKk: 'Сұйытылған HCl, H₂SO₄ қышқылдарынан сутекті ығыстырмайды; тек тотықтырғыш қышқылдарда ериді.' },
  { symbol: 'Hg', nameKk: 'Сынап', ion: 'Hg²⁺', potentialV: 0.85, groupLabelKk: 'Белсенділігі төмен', behaviorKk: 'Концентрлі HNO₃ және ыстық H₂SO₄ қышқылымен әрекеттеседі.' },
  { symbol: 'Ag', nameKk: 'Күміс', ion: 'Ag⁺', potentialV: 0.8, groupLabelKk: 'Асыл металл', behaviorKk: 'Тотығуға төзімді; азот қышқылында ериді.' },
  { symbol: 'Pt', nameKk: 'Платина', ion: 'Pt²⁺', potentialV: 1.18, groupLabelKk: 'Асыл металл', behaviorKk: 'Тек «патша арағында» (HNO₃ + 3HCl) ериді.' },
  { symbol: 'Au', nameKk: 'Алтын', ion: 'Au³⁺', potentialV: 1.5, groupLabelKk: 'Асыл металл', behaviorKk: 'Ең инертті металл, тек «патша арағында» ериді.' },
];

export interface FormulaRefItem {
  titleKk: string;
  formula: string;
  meaningKk: string;
  unitsKk: string;
}

export const FORMULA_REFERENCE: FormulaRefItem[] = [
  { titleKk: 'Зат мөлшері (масса арқылы)', formula: 'n = m / M', meaningKk: 'Зат массасын оның молярлық массасына бөлу', unitsKk: 'n [моль], m [г], M [г/моль]' },
  { titleKk: 'Бөлшектер саны (Авогадро заңы)', formula: 'N = n · Nₐ', meaningKk: 'Nₐ = 6.022 × 10²³ моль⁻¹', unitsKk: 'N [бөлшек], n [моль]' },
  { titleKk: 'Газ көлемі (қ.ж.)', formula: 'V = n · Vₘ', meaningKk: 'Қалыпты жағдайда Vₘ = 22.4 л/моль (0 °C, 101.325 кПа)', unitsKk: 'V [л], n [моль]' },
  { titleKk: 'Менделеев–Клапейрон теңдеуі', formula: 'P · V = n · R · T', meaningKk: 'R = 8.314 кПа·л/(моль·К), T(K) = t(°C) + 273.15', unitsKk: 'P [кПа], V [л], T [K]' },
  { titleKk: 'Еріген заттың массалық үлесі', formula: 'ω = (m(зат) / m(ерітінді)) · 100%', meaningKk: 'Ерітіндідегі таза заттың пайыздық үлесі', unitsKk: 'ω [%], m [г]' },
  { titleKk: 'Молярлық концентрация', formula: 'Cₘ = n / V(ерітінді)', meaningKk: '1 литр ерітіндідегі еріген зат мөлшері', unitsKk: 'Cₘ [моль/л], V [л]' },
  { titleKk: 'Ерітіндіні сұйылту заңы', formula: 'C₁ · V₁ = C₂ · V₂', meaningKk: 'Сұйылту кезінде еріген зат мөлшері сақталады', unitsKk: 'C [моль/л], V [л немесе мл]' },
  { titleKk: 'Реакция өнімінің шығымы', formula: 'η = (m(тәж) / m(теор)) · 100%', meaningKk: 'Тәжірибелік өнімнің теориялық есепке қатынасы', unitsKk: 'η [%]' },
];
