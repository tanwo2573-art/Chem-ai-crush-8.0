import { calculateMolarMass } from "../chemistry/calculators";
export const valence = { C: 4, H: 1, N: 3, O: 2 };
export type Symbol9 = keyof typeof valence;
export type Atom = [Symbol9, number, number, number];
export type Bond = [number, number, number];
export type Graph = { atoms: Atom[]; bonds: Bond[] };
export type Template = Graph & { label: string; note: string; ru: string };
const templates: Template[] = [];
function model(
  label: string,
  atoms: Atom[],
  bonds: Bond[],
  note: string,
  ru: string,
) {
  templates.push({ label, atoms, bonds, note, ru });
}
const C: Atom = ["C", 0, 0, 0],
  O: Atom = ["O", 0, 0, 0];
const tetra: Atom[] = [
  ["H", -0.36, 1.03, 0],
  ["H", -0.36, -0.51, 0.89],
  ["H", -0.36, -0.51, -0.89],
];
for (const [el, length, order] of [
  ["H", 0.74, 1],
  ["O", 1.21, 2],
  ["N", 1.1, 3],
] as const)
  model(
    el + "₂",
    [
      [el, 0, 0, 0],
      [el, length, 0, 0],
    ],
    [[0, 1, order]],
    "Екі атом · полюссіз",
    "Два атома · неполярная",
  );
model(
  "H₂O",
  [O, ["H", -0.757, 0.586, 0], ["H", 0.757, 0.586, 0]],
  [
    [0, 1, 1],
    [0, 2, 1],
  ],
  "Бұрыштық · 104,5° · полюсті",
  "Угловая · 104,5° · полярная",
);
model(
  "CO₂",
  [C, ["O", -1.16, 0, 0], ["O", 1.16, 0, 0]],
  [
    [0, 1, 2],
    [0, 2, 2],
  ],
  "Сызықтық · 180° · полюссіз",
  "Линейная · 180° · неполярная",
);
model(
  "NH₃",
  [
    ["N", 0, 0, 0],
    ["H", 0.94, 0, -0.38],
    ["H", -0.47, 0.814, -0.38],
    ["H", -0.47, -0.814, -0.38],
  ],
  [
    [0, 1, 1],
    [0, 2, 1],
    [0, 3, 1],
  ],
  "Үшбұрышты пирамида · 107°",
  "Тригональная пирамида · 107°",
);
const methyl: Bond[] = [
  [0, 1, 1],
  [0, 2, 1],
  [0, 3, 1],
  [0, 4, 1],
];
model(
  "CH₄",
  [C, ...tetra, ["H", 1.09, 0, 0]],
  methyl,
  "Тетраэдр · 109,5° · sp³",
  "Тетраэдр · 109,5° · sp³",
);
model(
  "C₂H₄",
  [
    C,
    ["C", 1.34, 0, 0],
    ["H", -0.54, 0.94, 0],
    ["H", -0.54, -0.94, 0],
    ["H", 1.88, 0.94, 0],
    ["H", 1.88, -0.94, 0],
  ],
  [
    [0, 1, 2],
    [0, 2, 1],
    [0, 3, 1],
    [1, 4, 1],
    [1, 5, 1],
  ],
  "Жазық · ≈120° · sp²",
  "Плоская · ≈120° · sp²",
);
model(
  "C₂H₂",
  [C, ["C", 1.2, 0, 0], ["H", -1.06, 0, 0], ["H", 2.26, 0, 0]],
  [
    [0, 1, 3],
    [0, 2, 1],
    [1, 3, 1],
  ],
  "Сызықтық · 180° · sp",
  "Линейная · 180° · sp",
);
model(
  "CH₃OH",
  [C, ...tetra, ["O", 1.43, 0, 0], ["H", 1.75, 0.91, 0]],
  [...methyl, [4, 5, 1]],
  "Спирт · гидроксил тобы",
  "Спирт · гидроксильная группа",
);
model(
  "C₂H₅OH",
  [
    C,
    ...tetra,
    ["C", 1.52, 0, 0],
    ["H", 1.88, 0.51, 0.89],
    ["H", 1.88, 0.51, -0.89],
    ["O", 2, -1.35, 0],
    ["H", 2.96, -1.34, 0],
  ],
  [...methyl, [4, 5, 1], [4, 6, 1], [4, 7, 1], [7, 8, 1]],
  "Этанол · гидроксил тобы",
  "Этанол · гидроксильная группа",
);
model(
  "CH₃COOH",
  [
    C,
    ...tetra,
    ["C", 1.5, 0, 0],
    ["O", 2.11, 1.05, 0],
    ["O", 2.17, -1.16, 0],
    ["H", 3.13, -1.04, 0],
  ],
  [...methyl, [4, 5, 2], [4, 6, 1], [6, 7, 1]],
  "Сірке қышқылы · карбоксил тобы",
  "Уксусная кислота · карбоксильная группа",
);
const ring: Graph = { atoms: [], bonds: [] };
for (let i = 0; i < 6; i++) {
  const a = (i * Math.PI) / 3;
  ring.atoms.push(
    ["C", 1.4 * Math.cos(a), 1.4 * Math.sin(a), 0],
    ["H", 2.48 * Math.cos(a), 2.48 * Math.sin(a), 0],
  );
  ring.bonds.push(
    [2 * i, 2 * i + 1, 1],
    [2 * i, (2 * i + 2) % 12, 1 + (i % 2)],
  );
}
model(
  "C₆H₆",
  ring.atoms,
  ring.bonds,
  "Бензол · 120° · Кекуле сызбасы, π электрондары ортақ",
  "Бензол · 120° · схема Кекуле, π-электроны делокализованы",
);
export { templates };
export function validGraph(g: Graph) {
  return (
    Array.isArray(g?.atoms) &&
    g.atoms.length > 0 &&
    g.atoms.length <= 32 &&
    g.atoms.every(
      (a) =>
        Array.isArray(a) &&
        a.length === 4 &&
        Object.hasOwn(valence, a[0]) &&
        a
          .slice(1)
          .every(
            (x) =>
              typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= 15,
          ),
    ) &&
    Array.isArray(g.bonds) &&
    g.bonds.length < 100 &&
    g.bonds.every(
      (b) =>
        Array.isArray(b) &&
        b.length === 3 &&
        b.every(Number.isInteger) &&
        b[0] !== b[1] &&
        g.atoms[b[0]] &&
        g.atoms[b[1]] &&
        b[2] >= 1 &&
        b[2] <= 3,
    )
  );
}
export function inspect(g: Graph) {
  if (!validGraph(g)) throw Error("Модель жарамсыз");
  const symbols = g.atoms.map((a) => a[0]);
  const formula = (["C", "H", "N", "O"] as const)
    .map((k) => {
      const n = symbols.filter((s) => s === k).length;
      return n ? k + (n > 1 ? n : "") : "";
    })
    .join("");
  const mass = calculateMolarMass(formula);
  const used = g.atoms.map(() => 0);
  const seen = new Set([0]);
  for (const [a, b, n] of g.bonds) {
    used[a] += n;
    used[b] += n;
  }
  for (let i = 0; i < symbols.length; i++)
    for (const [a, b] of g.bonds)
      if (seen.has(a) || seen.has(b)) {
        seen.add(a);
        seen.add(b);
      }
  return {
    formula,
    mass: mass.ok ? mass.molarMass : undefined,
    connected: seen.size === symbols.length,
    incomplete: symbols.flatMap((s, i) =>
      used[i] !== valence[s] ? [s + (i + 1)] : [],
    ),
  };
}
