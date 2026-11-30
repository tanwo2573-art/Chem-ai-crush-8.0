import { ELEMENTS_1_TO_36, getElementByZ, type ElementRecord } from './elementsData';

export interface SubshellOccupancy {
  label: string;
  n: number;
  l: 's' | 'p' | 'd';
  electrons: number;
  capacity: number;
}

export type NuclearStabilityStatus = 'stable' | 'isotope_shift' | 'unstable';

export interface AtomAnalysis {
  protons: number;
  neutrons: number;
  electrons: number;
  element: ElementRecord;
  massNumber: number;
  netCharge: number;
  chargeFormatted: string;
  ionTypeKk: string;
  isotopeNotation: string;
  shells: [number, number, number, number];
  shellLabels: string[];
  subshells: SubshellOccupancy[];
  configurationString: string;
  valenceElectrons: number;
  unpairedEstimate: number;
  magneticBehaviorKk: string;
  stabilityStatus: NuclearStabilityStatus;
  stabilityLabelKk: string;
  neutronToProtonRatio: number;
}

export interface GuidedChallenge {
  id: string;
  titleKk: string;
  gradeKk: string;
  promptKk: string;
  hintKk: string;
  targetProtons: number;
  targetNeutrons: number;
  targetElectrons: number;
}

export const GUIDED_CHALLENGES: GuidedChallenge[] = [
  {
    id: 'ch-carbon-12',
    titleKk: 'Бейтарап Көміртек-12 атомы',
    gradeKk: '7-сынып · Атом құрылысы',
    promptKk: 'Массалық саны 12-ге тең бейтарап көміртек (¹²₆C) атомын құрастырыңыз.',
    hintKk: 'Көміртектің реттік нөмірі Z = 6. Бейтарап атомда p⁺ = e⁻ = 6, ал нейтрондар саны 12 - 6 = 6.',
    targetProtons: 6,
    targetNeutrons: 6,
    targetElectrons: 6,
  },
  {
    id: 'ch-sodium-cation',
    titleKk: 'Натрий катионы (Na⁺)',
    gradeKk: '8-сынып · Иондық байланыс',
    promptKk: 'Бір оң зарядты натрий катионын (²³₁₁Na⁺) жинап, неон конфигурациясын алыңыз.',
    hintKk: 'Z = 11 (протон), N = 12 (нейтрон). +1 заряд алу үшін 1 электронды азайтып e⁻ = 10 қалдырыңыз.',
    targetProtons: 11,
    targetNeutrons: 12,
    targetElectrons: 10,
  },
  {
    id: 'ch-oxide-anion',
    titleKk: 'Оттегі анионы (O²⁻)',
    gradeKk: '8-сынып · Октет ережесі',
    promptKk: 'Толық 2s²2p⁶ октетіне жеткен оттегі-16 анионын (¹⁶₈O²⁻) құрастырыңыз.',
    hintKk: 'Оттегіде p⁺ = 8, n⁰ = 8. Заряды -2 болуы үшін қосымша 2 электрон қосып, e⁻ = 10 етіңіз.',
    targetProtons: 8,
    targetNeutrons: 8,
    targetElectrons: 10,
  },
  {
    id: 'ch-carbon-14',
    titleKk: 'Көміртек-14 радиоизотопы',
    gradeKk: '9-сынып · Изотоптар',
    promptKk: 'Археологияда жас мөлшерін анықтауда қолданылатын бейтарап Көміртек-14 изотопын жасаңыз.',
    hintKk: 'p⁺ = 6 және e⁻ = 6 сақталады, бірақ массалық сан 14 болуы үшін нейтрондар санын n⁰ = 8 етіңіз.',
    targetProtons: 6,
    targetNeutrons: 8,
    targetElectrons: 6,
  },
  {
    id: 'ch-chromium-jump',
    titleKk: 'Хром атомы (3d⁵ 4s¹ ауытқуы)',
    gradeKk: '10-сынып · d-элементтер',
    promptKk: 'Электрон секіруі байқалатын бейтарап Хром-52 (⁵²₂₄Cr) атомын құрастырыңыз.',
    hintKk: 'Хром үшін p⁺ = 24, n⁰ = 28, e⁻ = 24. Жартылай толған 3d⁵ күйі энергетикалық тұрғыдан тиімді.',
    targetProtons: 24,
    targetNeutrons: 28,
    targetElectrons: 24,
  },
];

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
};

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

export function toSuperscript(value: string | number): string {
  return String(value)
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch)
    .join('');
}

export function toSubscript(value: string | number): string {
  return String(value)
    .split('')
    .map((ch) => SUBSCRIPT_DIGITS[ch] ?? ch)
    .join('');
}

const AUFBAU_ORDER: Array<{ label: string; n: number; l: 's' | 'p' | 'd'; capacity: number }> = [
  { label: '1s', n: 1, l: 's', capacity: 2 },
  { label: '2s', n: 2, l: 's', capacity: 2 },
  { label: '2p', n: 2, l: 'p', capacity: 6 },
  { label: '3s', n: 3, l: 's', capacity: 2 },
  { label: '3p', n: 3, l: 'p', capacity: 6 },
  { label: '4s', n: 4, l: 's', capacity: 2 },
  { label: '3d', n: 3, l: 'd', capacity: 10 },
  { label: '4p', n: 4, l: 'p', capacity: 6 },
];

export function computeSubshells(protons: number, electrons: number): SubshellOccupancy[] {
  const clampedE = Math.max(0, Math.min(36, Math.round(electrons)));
  const clampedZ = Math.max(1, Math.min(36, Math.round(protons)));

  // Neutral Aufbau distribution first, with ion removal removing outermost n (4s before 3d)
  const counts: Record<string, number> = {};
  for (const sub of AUFBAU_ORDER) {
    counts[sub.label] = 0;
  }

  const isNeutralOrAnion = clampedE >= clampedZ;
  const fillTotal = isNeutralOrAnion ? clampedE : clampedZ;

  let remaining = fillTotal;
  for (const sub of AUFBAU_ORDER) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, sub.capacity);
    counts[sub.label] = take;
    remaining -= take;
  }

  // Real Aufbau exceptions for neutral Cr (Z=24) and Cu (Z=29)
  if (fillTotal === 24) {
    counts['4s'] = 1;
    counts['3d'] = 5;
  } else if (fillTotal === 29) {
    counts['4s'] = 1;
    counts['3d'] = 10;
  }

  // If cation (clampedE < clampedZ), remove electrons from highest principal quantum number n first (4p -> 4s -> 3d -> 3p -> 3s -> 2p -> 2s -> 1s)
  if (!isNeutralOrAnion) {
    let toRemove = clampedZ - clampedE;
    const removalOrder = ['4p', '4s', '3d', '3p', '3s', '2p', '2s', '1s'];
    for (const key of removalOrder) {
      if (toRemove <= 0) break;
      const available = counts[key] ?? 0;
      const removed = Math.min(available, toRemove);
      counts[key] = available - removed;
      toRemove -= removed;
    }
  }

  return AUFBAU_ORDER.filter((sub) => counts[sub.label] > 0).map((sub) => ({
    label: sub.label,
    n: sub.n,
    l: sub.l,
    electrons: counts[sub.label],
    capacity: sub.capacity,
  }));
}

export function evaluateNuclearStability(protons: number, neutrons: number): {
  status: NuclearStabilityStatus;
  labelKk: string;
} {
  const el = getElementByZ(protons);
  if (!el) {
    return { status: 'unstable', labelKk: 'Тұрақсыз ядро' };
  }

  // Special physical cases for light nuclides (H-1, H-2, He-3, He-4, Be-9, etc.)
  if (protons === 1 && (neutrons === 0 || neutrons === 1)) {
    return { status: 'stable', labelKk: 'Тұрақты ядро' };
  }
  if (protons === 1 && neutrons === 2) {
    return { status: 'isotope_shift', labelKk: 'Радиоактивті изотоп (Тритий)' };
  }
  if (protons === 2 && (neutrons === 1 || neutrons === 2)) {
    return { status: 'stable', labelKk: 'Тұрақты ядро' };
  }

  const diff = Math.abs(neutrons - el.defaultNeutrons);
  if (diff <= 1 && (protons <= 20 ? neutrons >= protons - 1 : neutrons >= protons)) {
    return { status: 'stable', labelKk: 'Тұрақты ядро' };
  }
  if (diff <= 3) {
    return { status: 'isotope_shift', labelKk: 'Изотоптық ауытқу (әлсіз тұрақсыз)' };
  }
  return { status: 'unstable', labelKk: 'Тұрақсыз / Радиоактивті ядро' };
}

export function estimateUnpairedElectrons(subshells: SubshellOccupancy[]): number {
  let unpaired = 0;
  for (const sub of subshells) {
    const orbitals = sub.capacity / 2;
    if (sub.electrons <= orbitals) {
      unpaired += sub.electrons;
    } else {
      unpaired += sub.capacity - sub.electrons;
    }
  }
  return unpaired;
}

export function analyzeAtom(protons: number, neutrons: number, electrons: number): AtomAnalysis {
  const p = Math.max(1, Math.min(36, Math.round(protons)));
  const n = Math.max(0, Math.min(54, Math.round(neutrons)));
  const e = Math.max(0, Math.min(36, Math.round(electrons)));

  const element = getElementByZ(p) ?? ELEMENTS_1_TO_36[0];
  const massNumber = p + n;
  const netCharge = p - e;

  let chargeFormatted = '0';
  let ionTypeKk = 'Бейтарап атом';
  if (netCharge > 0) {
    chargeFormatted = `+${netCharge}`;
    ionTypeKk = `Катион (${chargeFormatted})`;
  } else if (netCharge < 0) {
    chargeFormatted = `${netCharge}`;
    ionTypeKk = `Анион (${chargeFormatted})`;
  }

  const chargeSup =
    netCharge === 0
      ? ''
      : netCharge === 1
        ? '⁺'
        : netCharge === -1
          ? '⁻'
          : netCharge > 1
            ? `${toSuperscript(netCharge)}⁺`
            : `${toSuperscript(Math.abs(netCharge))}⁻`;

  const isotopeNotation = `${toSuperscript(massNumber)}${toSubscript(p)}${element.symbol}${chargeSup}`;

  const subshells = computeSubshells(p, e);
  const shells: [number, number, number, number] = [0, 0, 0, 0];
  for (const sub of subshells) {
    if (sub.n >= 1 && sub.n <= 4) {
      shells[sub.n - 1] += sub.electrons;
    }
  }

  const configurationString =
    subshells.length > 0
      ? subshells.map((s) => `${s.label}${toSuperscript(s.electrons)}`).join(' ')
      : 'Электрондар жоқ (толық иондалған ядро)';

  const highestN = subshells.reduce((max, s) => Math.max(max, s.n), 0);
  const valenceElectrons =
    highestN === 0
      ? 0
      : subshells
          .filter((s) => s.n === highestN || (s.n === highestN - 1 && s.l === 'd' && s.electrons < 10))
          .reduce((sum, s) => sum + s.electrons, 0);

  const unpairedEstimate = estimateUnpairedElectrons(subshells);
  const magneticBehaviorKk = unpairedEstimate > 0 ? 'Парамагнитті' : 'Диамагнитті';

  const stability = evaluateNuclearStability(p, n);

  return {
    protons: p,
    neutrons: n,
    electrons: e,
    element,
    massNumber,
    netCharge,
    chargeFormatted,
    ionTypeKk,
    isotopeNotation,
    shells,
    shellLabels: ['K (n=1)', 'L (n=2)', 'M (n=3)', 'N (n=4)'],
    subshells,
    configurationString,
    valenceElectrons,
    unpairedEstimate,
    magneticBehaviorKk,
    stabilityStatus: stability.status,
    stabilityLabelKk: stability.labelKk,
    neutronToProtonRatio: Number((n / p).toFixed(2)),
  };
}

export function evaluateChallenge(
  state: { protons: number; neutrons: number; electrons: number },
  challenge: GuidedChallenge,
): {
  completed: boolean;
  protonsOk: boolean;
  neutronsOk: boolean;
  electronsOk: boolean;
  feedbackKk: string;
} {
  const protonsOk = state.protons === challenge.targetProtons;
  const neutronsOk = state.neutrons === challenge.targetNeutrons;
  const electronsOk = state.electrons === challenge.targetElectrons;
  const completed = protonsOk && neutronsOk && electronsOk;

  if (completed) {
    return {
      completed: true,
      protonsOk,
      neutronsOk,
      electronsOk,
      feedbackKk: 'Тапсырма сәтті орындалды! Атомдық құрылым ғылыми дәл жиналды.',
    };
  }

  const missing: string[] = [];
  if (!protonsOk) missing.push(`протондар (p⁺ = ${challenge.targetProtons})`);
  if (!neutronsOk) missing.push(`нейтрондар (n⁰ = ${challenge.targetNeutrons})`);
  if (!electronsOk) missing.push(`электрондар (e⁻ = ${challenge.targetElectrons})`);

  return {
    completed: false,
    protonsOk,
    neutronsOk,
    electronsOk,
    feedbackKk: `Реттеу қажет: ${missing.join(', ')}.`,
  };
}
