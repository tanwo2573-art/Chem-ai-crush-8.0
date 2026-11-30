/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { getPeriodicElementBySymbol } from './periodicTable118';

export const AVOGADRO = 6.02214076e23;
export const GAS_CONSTANT_R = 8.314462618; // кПа·л / (моль·К)

export interface CalculationResult {
  ok: true;
  valueLabel: string;
  numericValue: number;
  unit: string;
  formula: string;
  stepsKk: string[];
}

export interface CalculationError {
  ok: false;
  errorKk: string;
}

export type CalcOutput = CalculationResult | CalculationError;

export interface FormulaElementBreakdown {
  symbol: string;
  nameKk: string;
  count: number;
  atomicMass: number;
  subtotal: number;
}

export interface MolarMassOutput {
  ok: true;
  formula: string;
  molarMass: number;
  breakdown: FormulaElementBreakdown[];
  stepsKk: string[];
}

/**
 * Parses a chemical formula including nested parentheses and crystal hydrates (e.g., CuSO4*5H2O or Ca(OH)2).
 */
export function parseChemicalFormula(rawFormula: string): Record<string, number> {
  const cleaned = rawFormula.trim().replace(/\s+/g, '');
  if (!cleaned) {
    throw new Error('Химиялық формуланы енгізіңіз (мысалы: H2SO4, Ca(OH)2).');
  }

  // Handle hydrate dot or asterisk, e.g., CuSO4·5H2O or CuSO4*5H2O
  const parts = cleaned.split(/[·*]/);
  const totalCounts: Record<string, number> = {};

  for (const part of parts) {
    if (!part) {
      throw new Error('Формуладағы кристаллогидрат бөлігі бос болмауы тиіс.');
    }
    let idx = 0;
    let leadingCoeff = '';
    while (idx < part.length && /\d/.test(part[idx])) {
      leadingCoeff += part[idx];
      idx++;
    }
    const partMultiplier = leadingCoeff ? Number(leadingCoeff) : 1;
    if (!Number.isFinite(partMultiplier) || partMultiplier <= 0) {
      throw new Error('Формула алдындағы коэффициент оң сан болуы тиіс.');
    }

    const subCounts = parseGroup(part.slice(idx));
    for (const [sym, cnt] of Object.entries(subCounts)) {
      totalCounts[sym] = (totalCounts[sym] ?? 0) + cnt * partMultiplier;
    }
  }

  if (Object.keys(totalCounts).length === 0) {
    throw new Error('Формуладан химиялық элемент табылмады.');
  }

  return totalCounts;
}

function parseGroup(segment: string): Record<string, number> {
  if (!segment) {
    throw new Error('Формула толық емес.');
  }

  const stack: Array<Record<string, number>> = [{}];
  let i = 0;

  while (i < segment.length) {
    const ch = segment[i];

    if (ch === '(' || ch === '[') {
      stack.push({});
      i++;
    } else if (ch === ')' || ch === ']') {
      if (stack.length <= 1) {
        throw new Error('Жақшалар дұрыс ашылмаған.');
      }
      i++;
      let numStr = '';
      while (i < segment.length && /\d/.test(segment[i])) {
        numStr += segment[i];
        i++;
      }
      const mult = numStr ? Number(numStr) : 1;
      if (mult <= 0) throw new Error('Индекс оң сан болуы тиіс.');
      const popped = stack.pop()!;
      const top = stack[stack.length - 1];
      for (const [sym, cnt] of Object.entries(popped)) {
        top[sym] = (top[sym] ?? 0) + cnt * mult;
      }
    } else if (/[A-Z]/.test(ch)) {
      let symbol = ch;
      i++;
      while (i < segment.length && /[a-z]/.test(segment[i])) {
        symbol += segment[i];
        i++;
      }
      const el = getPeriodicElementBySymbol(symbol);
      if (!el) {
        throw new Error(`Белгісіз химиялық элемент: «${symbol}».`);
      }
      let numStr = '';
      while (i < segment.length && /\d/.test(segment[i])) {
        numStr += segment[i];
        i++;
      }
      const count = numStr ? Number(numStr) : 1;
      if (count <= 0) throw new Error('Атом саны оң сан болуы тиіс.');
      const top = stack[stack.length - 1];
      top[symbol] = (top[symbol] ?? 0) + count;
    } else {
      throw new Error(`Формулада жарамсыз таңба кездесті: «${ch}».`);
    }
  }

  if (stack.length !== 1) {
    throw new Error('Ашылған жақша жабылмаған.');
  }

  return stack[0];
}

export function calculateMolarMass(formula: string): MolarMassOutput | CalculationError {
  try {
    const counts = parseChemicalFormula(formula);
    const breakdown: FormulaElementBreakdown[] = [];
    let total = 0;

    for (const [symbol, count] of Object.entries(counts)) {
      const el = getPeriodicElementBySymbol(symbol)!;
      const subtotal = Number((el.atomicMass * count).toFixed(4));
      total += subtotal;
      breakdown.push({
        symbol,
        nameKk: el.nameKk,
        count,
        atomicMass: el.atomicMass,
        subtotal,
      });
    }

    const roundedTotal = Number(total.toFixed(3));
    const sumExpr = breakdown
      .map((b) => `${b.count} × ${b.atomicMass} (${b.symbol})`)
      .join(' + ');

    return {
      ok: true,
      formula: formula.trim(),
      molarMass: roundedTotal,
      breakdown,
      stepsKk: [
        `Формула құрамы: ${breakdown.map((b) => `${b.nameKk} (${b.symbol}) — ${b.count} атом`).join('; ')}.`,
        `M(${formula.trim()}) = ${sumExpr}`,
        `M(${formula.trim()}) = ${roundedTotal} г/моль`,
      ],
    };
  } catch (err) {
    return {
      ok: false,
      errorKk: err instanceof Error ? err.message : 'Формуланы есептеу кезінде қате шықты.',
    };
  }
}

export function calculateAmountOfSubstance(massG: number, molarMassGPerMol: number): CalcOutput {
  if (!Number.isFinite(massG) || massG < 0) {
    return { ok: false, errorKk: 'Масса (m) теріс емес нақты сан болуы тиіс.' };
  }
  if (!Number.isFinite(molarMassGPerMol) || molarMassGPerMol <= 0) {
    return { ok: false, errorKk: 'Молярлық масса (M) нөлден үлкен болуы тиіс.' };
  }
  const n = Number((massG / molarMassGPerMol).toFixed(5));
  return {
    ok: true,
    valueLabel: 'Зат мөлшері (n)',
    numericValue: n,
    unit: 'моль',
    formula: 'n = m / M',
    stepsKk: [
      `Берілгені: m = ${massG} г, M = ${molarMassGPerMol} г/моль`,
      `n = ${massG} / ${molarMassGPerMol} = ${n} моль`,
    ],
  };
}

export function calculateMassFromMoles(moles: number, molarMassGPerMol: number): CalcOutput {
  if (!Number.isFinite(moles) || moles < 0) {
    return { ok: false, errorKk: 'Зат мөлшері (n) теріс емес сан болуы тиіс.' };
  }
  if (!Number.isFinite(molarMassGPerMol) || molarMassGPerMol <= 0) {
    return { ok: false, errorKk: 'Молярлық масса (M) нөлден үлкен болуы тиіс.' };
  }
  const m = Number((moles * molarMassGPerMol).toFixed(4));
  return {
    ok: true,
    valueLabel: 'Зат массасы (m)',
    numericValue: m,
    unit: 'г',
    formula: 'm = n · M',
    stepsKk: [
      `Берілгені: n = ${moles} моль, M = ${molarMassGPerMol} г/моль`,
      `m = ${moles} · ${molarMassGPerMol} = ${m} г`,
    ],
  };
}

export function calculateParticlesFromMoles(moles: number): CalcOutput {
  if (!Number.isFinite(moles) || moles < 0) {
    return { ok: false, errorKk: 'Зат мөлшері (n) теріс емес сан болуы тиіс.' };
  }
  const count = moles * AVOGADRO;
  return {
    ok: true,
    valueLabel: 'Бөлшектер саны (N)',
    numericValue: count,
    unit: 'бөлшек',
    formula: 'N = n · Nₐ  (Nₐ = 6.022 × 10²³ моль⁻¹)',
    stepsKk: [
      `Берілгені: n = ${moles} моль, Nₐ = 6.022 × 10²³ моль⁻¹`,
      `N = ${moles} · 6.022 × 10²³ = ${count.toExponential(3)} бөлшек`,
    ],
  };
}

export function calculateMolesFromParticles(particlesMantissa: number, exponent: number): CalcOutput {
  if (!Number.isFinite(particlesMantissa) || particlesMantissa < 0 || !Number.isFinite(exponent)) {
    return { ok: false, errorKk: 'Бөлшектер санын дұрыс енгізіңіз.' };
  }
  const totalParticles = particlesMantissa * Math.pow(10, exponent);
  const n = Number((totalParticles / AVOGADRO).toFixed(5));
  return {
    ok: true,
    valueLabel: 'Зат мөлшері (n)',
    numericValue: n,
    unit: 'моль',
    formula: 'n = N / Nₐ',
    stepsKk: [
      `Берілгені: N = ${particlesMantissa} × 10^${exponent}, Nₐ = 6.022 × 10²³ моль⁻¹`,
      `n = (${totalParticles.toExponential(3)}) / (6.022 × 10²³) = ${n} моль`,
    ],
  };
}

export type GasCondition = 'stp' | 'satp' | 'custom';

export function calculateGasVolume(
  moles: number,
  condition: GasCondition,
  customTempC = 0,
  customPressureKpa = 101.325,
): CalcOutput {
  if (!Number.isFinite(moles) || moles < 0) {
    return { ok: false, errorKk: 'Зат мөлшері (n) теріс емес сан болуы тиіс.' };
  }

  if (condition === 'stp') {
    const vm = 22.4;
    const v = Number((moles * vm).toFixed(4));
    return {
      ok: true,
      valueLabel: 'Газ көлемі (V)',
      numericValue: v,
      unit: 'л',
      formula: 'V = n · Vₘ (қ.ж.: T = 273.15 K / 0 °C, P = 101.325 кПа, Vₘ = 22.4 л/моль)',
      stepsKk: [
        `Шарт: Қалыпты жағдай (қ.ж., 0 °C, 101.325 кПа), Vₘ = 22.4 л/моль`,
        `V = ${moles} · 22.4 = ${v} л`,
      ],
    };
  }

  if (condition === 'satp') {
    const vm = 24.79;
    const v = Number((moles * vm).toFixed(4));
    return {
      ok: true,
      valueLabel: 'Газ көлемі (V)',
      numericValue: v,
      unit: 'л',
      formula: 'V = n · Vₘ (SATP: T = 298.15 K / 25 °C, P = 100 кПа, Vₘ = 24.79 л/моль)',
      stepsKk: [
        `Шарт: Стандартты қоршаған жағдай (25 °C, 100 кПа), Vₘ = 24.79 л/моль`,
        `V = ${moles} · 24.79 = ${v} л`,
      ],
    };
  }

  const tempK = customTempC + 273.15;
  if (!Number.isFinite(tempK) || tempK <= 0) {
    return { ok: false, errorKk: 'Абсолюттік температура 0 K (-273.15 °C) мәнінен жоғары болуы тиіс.' };
  }
  if (!Number.isFinite(customPressureKpa) || customPressureKpa <= 0) {
    return { ok: false, errorKk: 'Қысым (P) нөлден үлкен болуы тиіс.' };
  }
  const v = Number(((moles * GAS_CONSTANT_R * tempK) / customPressureKpa).toFixed(4));
  return {
    ok: true,
    valueLabel: 'Газ көлемі (V)',
    numericValue: v,
    unit: 'л',
    formula: 'V = (n · R · T) / P (Клапейрон–Менделеев теңдеуі)',
    stepsKk: [
      `Шарт: T = ${customTempC} °C = ${tempK.toFixed(2)} K, P = ${customPressureKpa} кПа, R = 8.314 кПа·л/(моль·К)`,
      `V = (${moles} · 8.314 · ${tempK.toFixed(2)}) / ${customPressureKpa} = ${v} л`,
    ],
  };
}

export function calculateMassFraction(soluteMassG: number, solventMassG: number): CalcOutput {
  if (!Number.isFinite(soluteMassG) || soluteMassG < 0) {
    return { ok: false, errorKk: 'Еріген зат массасы теріс емес сан болуы тиіс.' };
  }
  if (!Number.isFinite(solventMassG) || solventMassG < 0) {
    return { ok: false, errorKk: 'Еріткіш массасы теріс емес сан болуы тиіс.' };
  }
  const solutionMass = soluteMassG + solventMassG;
  if (solutionMass <= 0) {
    return { ok: false, errorKk: 'Ерітіндінің жалпы массасы нөлден үлкен болуы тиіс.' };
  }
  const omega = Number(((soluteMassG / solutionMass) * 100).toFixed(3));
  return {
    ok: true,
    valueLabel: 'Массалық үлес (ω)',
    numericValue: omega,
    unit: '%',
    formula: 'ω = (m(еріген зат) / (m(еріген зат) + m(еріткіш))) · 100%',
    stepsKk: [
      `m(ерітінді) = ${soluteMassG} + ${solventMassG} = ${solutionMass} г`,
      `ω = (${soluteMassG} / ${solutionMass}) · 100% = ${omega}%`,
    ],
  };
}

export function calculateMolarConcentration(moles: number, volumeLiters: number): CalcOutput {
  if (!Number.isFinite(moles) || moles < 0) {
    return { ok: false, errorKk: 'Зат мөлшері (n) теріс емес болуы тиіс.' };
  }
  if (!Number.isFinite(volumeLiters) || volumeLiters <= 0) {
    return { ok: false, errorKk: 'Ерітінді көлемі (V) нөлден үлкен болуы тиіс.' };
  }
  const cm = Number((moles / volumeLiters).toFixed(4));
  return {
    ok: true,
    valueLabel: 'Молярлық концентрация (Cₘ)',
    numericValue: cm,
    unit: 'моль/л (M)',
    formula: 'Cₘ = n / V',
    stepsKk: [
      `Берілгені: n = ${moles} моль, V = ${volumeLiters} л`,
      `Cₘ = ${moles} / ${volumeLiters} = ${cm} моль/л`,
    ],
  };
}

export function calculateDilution(
  c1MolPerL: number,
  c2MolPerL: number,
  v2Liters: number,
): CalcOutput {
  if (!Number.isFinite(c1MolPerL) || c1MolPerL <= 0) {
    return { ok: false, errorKk: 'Бастапқы концентрация (C₁) нөлден үлкен болуы тиіс.' };
  }
  if (!Number.isFinite(c2MolPerL) || c2MolPerL <= 0 || c2MolPerL > c1MolPerL) {
    return {
      ok: false,
      errorKk: 'Мақсатты концентрация (C₂) оң сан болуы және C₁ мәнінен аспауы тиіс.',
    };
  }
  if (!Number.isFinite(v2Liters) || v2Liters <= 0) {
    return { ok: false, errorKk: 'Соңғы көлем (V₂) нөлден үлкен болуы тиіс.' };
  }
  const v1 = Number(((c2MolPerL * v2Liters) / c1MolPerL).toFixed(4));
  const waterToAdd = Number((v2Liters - v1).toFixed(4));
  return {
    ok: true,
    valueLabel: 'Бастапқы ерітінді көлемі (V₁)',
    numericValue: v1,
    unit: 'л',
    formula: 'C₁ · V₁ = C₂ · V₂  ⇒  V₁ = (C₂ · V₂) / C₁',
    stepsKk: [
      `V₁ = (${c2MolPerL} · ${v2Liters}) / ${c1MolPerL} = ${v1} л`,
      `Қосылатын еріткіш (су) көлемі: ΔV = V₂ − V₁ = ${v2Liters} − ${v1} = ${waterToAdd} л`,
    ],
  };
}

export interface StoichiometryReaction {
  id: string;
  equationKk: string;
  reactantFormula: string;
  reactantCoeff: number;
  secondReactantFormula: string;
  secondReactantCoeff: number;
  productFormula: string;
  productCoeff: number;
}

export const STOICHIOMETRY_REACTIONS: StoichiometryReaction[] = [
  {
    id: 'h2-o2',
    equationKk: '2H₂ + O₂ → 2H₂O',
    reactantFormula: 'H2',
    reactantCoeff: 2,
    secondReactantFormula: 'O2',
    secondReactantCoeff: 1,
    productFormula: 'H2O',
    productCoeff: 2,
  },
  {
    id: 'ca-hcl',
    equationKk: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂',
    reactantFormula: 'CaCO3',
    reactantCoeff: 1,
    secondReactantFormula: 'HCl',
    secondReactantCoeff: 2,
    productFormula: 'CO2',
    productCoeff: 1,
  },
  {
    id: 'fe-s',
    equationKk: 'Fe + S → FeS',
    reactantFormula: 'Fe',
    reactantCoeff: 1,
    secondReactantFormula: 'S',
    secondReactantCoeff: 1,
    productFormula: 'FeS',
    productCoeff: 1,
  },
  {
    id: 'n2-h2',
    equationKk: 'N₂ + 3H₂ → 2NH₃',
    reactantFormula: 'N2',
    reactantCoeff: 1,
    secondReactantFormula: 'H2',
    secondReactantCoeff: 3,
    productFormula: 'NH3',
    productCoeff: 2,
  },
];

export function calculateStoichiometry(
  reaction: StoichiometryReaction,
  mass1G: number,
  mass2G?: number,
): CalcOutput {
  if (!Number.isFinite(mass1G) || mass1G <= 0) {
    return { ok: false, errorKk: '1-реагент массасы нөлден үлкен болуы тиіс.' };
  }

  const m1Res = calculateMolarMass(reaction.reactantFormula);
  const m2Res = calculateMolarMass(reaction.secondReactantFormula);
  const mpRes = calculateMolarMass(reaction.productFormula);

  if (!m1Res.ok || !m2Res.ok || !mpRes.ok) {
    return { ok: false, errorKk: 'Реакция заттарының молярлық массасын есептеу мүмкін болмады.' };
  }

  const n1 = mass1G / m1Res.molarMass;
  const equiv1 = n1 / reaction.reactantCoeff;

  let limitingLabel = `${reaction.reactantFormula} бойынша есептелді`;
  let effectiveEquiv = equiv1;
  const steps: string[] = [
    `Теңдеу: ${reaction.equationKk}`,
    `M(${reaction.reactantFormula}) = ${m1Res.molarMass} г/моль ⇒ n(${reaction.reactantFormula}) = ${mass1G} / ${m1Res.molarMass} = ${n1.toFixed(4)} моль`,
  ];

  if (mass2G !== undefined && Number.isFinite(mass2G) && mass2G > 0) {
    const n2 = mass2G / m2Res.molarMass;
    const equiv2 = n2 / reaction.secondReactantCoeff;
    steps.push(
      `M(${reaction.secondReactantFormula}) = ${m2Res.molarMass} г/моль ⇒ n(${reaction.secondReactantFormula}) = ${mass2G} / ${m2Res.molarMass} = ${n2.toFixed(4)} моль`,
    );
    if (equiv1 <= equiv2) {
      limitingLabel = `Шектеуші реагент: ${reaction.reactantFormula} (${reaction.secondReactantFormula} артық мөлшерде)`;
      effectiveEquiv = equiv1;
    } else {
      limitingLabel = `Шектеуші реагент: ${reaction.secondReactantFormula} (${reaction.reactantFormula} артық мөлшерде)`;
      effectiveEquiv = equiv2;
    }
    steps.push(limitingLabel);
  }

  const nProduct = effectiveEquiv * reaction.productCoeff;
  const massProduct = Number((nProduct * mpRes.molarMass).toFixed(4));

  steps.push(
    `n(${reaction.productFormula}) = ${nProduct.toFixed(4)} моль; M(${reaction.productFormula}) = ${mpRes.molarMass} г/моль`,
    `m(${reaction.productFormula}) = ${nProduct.toFixed(4)} · ${mpRes.molarMass} = ${massProduct} г`,
  );

  return {
    ok: true,
    valueLabel: `${reaction.productFormula} өнімінің теориялық массасы`,
    numericValue: massProduct,
    unit: 'г',
    formula: 'n(өнім) / c = n(шектеуші реагент) / a',
    stepsKk: steps,
  };
}
