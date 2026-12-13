import {
  calculateMolarMass,
  parseChemicalFormula,
} from "../chemistry/calculators";
type Side = Record<string, number>;
interface Reaction {
  left: Side;
  right: Side;
  ionic: string;
  note: string[];
  effect: "gas" | "solid" | "heat" | "metal";
}
export const reactions: Reaction[] = [
  {
    left: { HCl: 1, NaOH: 1 },
    right: { NaCl: 1, H2O: 1 },
    ionic: "H⁺ + OH⁻ → H₂O",
    effect: "heat",
    note: [
      "Бейтараптану · жылу бөлінеді.",
      "Нейтрализация · выделяется тепло.",
    ],
  },
  {
    left: { CaCl2: 1, Na2CO3: 1 },
    right: { CaCO3: 1, NaCl: 2 },
    ionic: "Ca²⁺ + CO₃²⁻ → CaCO₃↓",
    effect: "solid",
    note: [
      "Алмасу · кальций карбонатының ақ тұнбасы.",
      "Обмен · белый осадок карбоната кальция.",
    ],
  },
  {
    left: { NaHCO3: 1, CH3COOH: 1 },
    right: { CH3COONa: 1, H2O: 1, CO2: 1 },
    ionic: "CH₃COOH + HCO₃⁻ → CH₃COO⁻ + H₂O + CO₂↑",
    effect: "gas",
    note: [
      "Қышқыл мен гидрокарбонат · көмірқышқыл газы бөлінеді.",
      "Кислота и гидрокарбонат · выделяется углекислый газ.",
    ],
  },
  {
    left: { Fe: 1, CuSO4: 1 },
    right: { FeSO4: 1, Cu: 1 },
    ionic: "Fe + Cu²⁺ → Fe²⁺ + Cu",
    effect: "metal",
    note: [
      "Орынбасу · Fe тотығады, Cu²⁺ тотықсызданады. Мыс бөлініп, көк түс әлсірейді.",
      "Замещение · Fe окисляется, Cu²⁺ восстанавливается. Выделяется медь, голубой цвет слабеет.",
    ],
  },
  {
    left: { CaCl2: 1, NaOH: 2 },
    right: { "Ca(OH)2": 1, NaCl: 2 },
    ionic: "Ca²⁺ + 2OH⁻ → Ca(OH)₂↓",
    effect: "solid",
    note: [
      "Иондық көбейтінді ерігіштік көбейтіндісінен жоғары болғанда ақ тұнба түзіледі.",
      "Белый осадок при превышении произведения растворимости.",
    ],
  },
];
export const format = (s: string) =>
  s.replace(/\d/g, (c) => "₀₁₂₃₄₅₆₇₈₉"[Number(c)]);
export function equation(side: Side) {
  return Object.entries(side)
    .map(([f, c]) => (c === 1 ? "" : c) + format(f))
    .join(" + ");
}
export function elements(side: Side) {
  const sum: Side = {};
  for (const [f, n] of Object.entries(side))
    for (const [k, v] of Object.entries(parseChemicalFormula(f)))
      sum[k] = (sum[k] || 0) + n * v;
  return sum;
}
export function simulate(a: string, b: string, x: number, y: number) {
  const rule = reactions.find(
    (r) => Object.hasOwn(r.left, a) && Object.hasOwn(r.left, b),
  );
  if (
    !rule ||
    a === b ||
    ![x, y].every((n) => Number.isFinite(n) && n > 0 && n <= 100)
  )
    return null;
  const extent = Math.min(x / rule.left[a], y / rule.left[b]);
  return {
    rule,
    extent,
    products: Object.entries(rule.right).map(([f, c]) => ({
      formula: f,
      moles: extent * c,
    })),
  };
}
export function massHelp(raw: string) {
  const formula = raw
    .trim()
    .replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 8320));
  if (
    !/^[A-Z(][a-zA-Z0-9()·*]{0,59}$/.test(formula) ||
    /\d{4}|(^|[^0-9])0|\(\)/.test(formula)
  )
    return null;
  const result = calculateMolarMass(formula);
  return result.ok &&
    Number.isFinite(result.molarMass) &&
    result.molarMass > 0 &&
    result.molarMass < 1e6
    ? result
    : null;
}
