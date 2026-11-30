/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useState } from 'react';
import { Calculator, FlaskConical, ListChecks, Scale, Zap } from 'lucide-react';
import {
  calculateAmountOfSubstance,
  calculateDilution,
  calculateGasVolume,
  calculateMassFraction,
  calculateMassFromMoles,
  calculateMolarConcentration,
  calculateMolarMass,
  calculateMolesFromParticles,
  calculateParticlesFromMoles,
  calculateStoichiometry,
  STOICHIOMETRY_REACTIONS,
  type CalcOutput,
  type GasCondition,
} from '../../chemistry/calculators';
import {
  FORMULA_REFERENCE,
  METAL_ACTIVITY_SERIES,
  SOLUBILITY_ANIONS,
  SOLUBILITY_CATIONS,
  SOLUBILITY_LEGEND,
  SOLUBILITY_MATRIX,
} from '../../chemistry/referenceTables';

type CalcTab = 'calculators' | 'solubility' | 'activity' | 'formulas';
type ToolId =
  | 'molar_mass'
  | 'moles'
  | 'particles'
  | 'gas'
  | 'mass_fraction'
  | 'concentration'
  | 'dilution'
  | 'stoichiometry';

const TOOL_LIST: Array<{ id: ToolId; labelKk: string; formula: string }> = [
  { id: 'molar_mass', labelKk: 'Молярлық масса (M)', formula: 'M = Σ nᵢ · Aᵣ' },
  { id: 'moles', labelKk: 'Зат мөлшері ↔ Масса', formula: 'n = m / M' },
  { id: 'particles', labelKk: 'Бөлшектер саны (Nₐ)', formula: 'N = n · Nₐ' },
  { id: 'gas', labelKk: 'Газ көлемі (қ.ж. / SATP / PV=nRT)', formula: 'V = n · Vₘ' },
  { id: 'mass_fraction', labelKk: 'Массалық үлес (ω)', formula: 'ω = m₁ / m(ер-ді)' },
  { id: 'concentration', labelKk: 'Молярлық концентрация (Cₘ)', formula: 'Cₘ = n / V' },
  { id: 'dilution', labelKk: 'Ерітіндіні сұйылту', formula: 'C₁V₁ = C₂V₂' },
  { id: 'stoichiometry', labelKk: 'Реакция стехиометриясы', formula: 'n₁/a = n₂/b' },
];

export function CalculatorsWorkspace() {
  const [activeTab, setActiveTab] = useState<CalcTab>('calculators');
  const [activeTool, setActiveTool] = useState<ToolId>('molar_mass');

  // Calculator state
  const [formulaInput, setFormulaInput] = useState('H2SO4');
  const [moleDir, setMoleDir] = useState<'to_moles' | 'to_mass'>('to_moles');
  const [massInput, setMassInput] = useState('49');
  const [molarMassInput, setMolarMassInput] = useState('98.078');
  const [molesForMass, setMolesForMass] = useState('0.5');

  const [particleDir, setParticleDir] = useState<'to_particles' | 'to_moles'>('to_particles');
  const [molesForParticles, setMolesForParticles] = useState('2');
  const [mantissaInput, setMantissaInput] = useState('1.2044');
  const [expInput, setExpInput] = useState('24');

  const [gasMoles, setGasMoles] = useState('1');
  const [gasCond, setGasCond] = useState<GasCondition>('stp');
  const [gasTempC, setGasTempC] = useState('25');
  const [gasPressureKpa, setGasPressureKpa] = useState('101.325');

  const [soluteMass, setSoluteMass] = useState('25');
  const [solventMass, setSolventMass] = useState('175');

  const [concMoles, setConcMoles] = useState('0.5');
  const [concVolL, setConcVolL] = useState('0.25');

  const [dilC1, setDilC1] = useState('2');
  const [dilC2, setDilC2] = useState('0.5');
  const [dilV2, setDilV2] = useState('1');

  const [stoichRxnId, setStoichRxnId] = useState(STOICHIOMETRY_REACTIONS[0].id);
  const [stoichMass1, setStoichMass1] = useState('4.032');
  const [stoichMass2, setStoichMass2] = useState('32');

  // Selected cell highlight in solubility table
  const [selectedIonPair, setSelectedIonPair] = useState<{ anion: string; cationIdx: number } | null>(
    null,
  );

  // Compute current tool output
  const molarMassResult = calculateMolarMass(formulaInput);

  let stdOutput: CalcOutput | null = null;
  if (activeTool === 'moles') {
    stdOutput =
      moleDir === 'to_moles'
        ? calculateAmountOfSubstance(Number(massInput), Number(molarMassInput))
        : calculateMassFromMoles(Number(molesForMass), Number(molarMassInput));
  } else if (activeTool === 'particles') {
    stdOutput =
      particleDir === 'to_particles'
        ? calculateParticlesFromMoles(Number(molesForParticles))
        : calculateMolesFromParticles(Number(mantissaInput), Number(expInput));
  } else if (activeTool === 'gas') {
    stdOutput = calculateGasVolume(
      Number(gasMoles),
      gasCond,
      Number(gasTempC),
      Number(gasPressureKpa),
    );
  } else if (activeTool === 'mass_fraction') {
    stdOutput = calculateMassFraction(Number(soluteMass), Number(solventMass));
  } else if (activeTool === 'concentration') {
    stdOutput = calculateMolarConcentration(Number(concMoles), Number(concVolL));
  } else if (activeTool === 'dilution') {
    stdOutput = calculateDilution(Number(dilC1), Number(dilC2), Number(dilV2));
  } else if (activeTool === 'stoichiometry') {
    const rxn =
      STOICHIOMETRY_REACTIONS.find((r) => r.id === stoichRxnId) ?? STOICHIOMETRY_REACTIONS[0];
    const m2 = stoichMass2.trim() === '' ? undefined : Number(stoichMass2);
    stdOutput = calculateStoichiometry(rxn, Number(stoichMass1), m2);
  }

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header & Top Tab Switcher */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#0891B2] font-semibold">
            CHEM UNIVERSE · ҒЫЛЫМИ ЕСЕПТЕУ ЖӘНЕ АНЫҚТАМА ҚҰРАЛДАРЫ
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
            Химиялық калькуляторлар және анықтамалық кестелер
          </h1>
          <p className="text-sm text-[#5B4D7A]">
            Барлық формулалар, өлшем бірліктері және қадамдық шешу жолдары қазақ тілінде нақты
            тексерілген.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-[#F4F1FC] p-1 rounded-xl border border-[#E5DDF7]">
          <button
            type="button"
            onClick={() => setActiveTab('calculators')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === 'calculators'
                ? 'bg-white text-[#2E1065] shadow-xs'
                : 'text-[#5B4D7A] hover:text-[#2E1065]'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>8 Калькулятор</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('solubility')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === 'solubility'
                ? 'bg-white text-[#2E1065] shadow-xs'
                : 'text-[#5B4D7A] hover:text-[#2E1065]'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Ерігіштік кестесі</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('activity')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === 'activity'
                ? 'bg-white text-[#2E1065] shadow-xs'
                : 'text-[#5B4D7A] hover:text-[#2E1065]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Кернеу қатары</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('formulas')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === 'formulas'
                ? 'bg-white text-[#2E1065] shadow-xs'
                : 'text-[#5B4D7A] hover:text-[#2E1065]'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>Формулалар</span>
          </button>
        </div>
      </div>

      {/* TAB 1: 8 CALCULATORS */}
      {activeTab === 'calculators' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Tool Selector */}
          <div className="lg:col-span-4 bg-white border border-[#E5DDF7] rounded-2xl p-3 space-y-1.5">
            {TOOL_LIST.map((tool) => {
              const active = activeTool === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setActiveTool(tool.id)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-[#4C1D95] border-[#4C1D95] text-white'
                      : 'bg-[#FAF9FE] border-transparent text-[#170F2B] hover:border-[#DDD6FE]'
                  }`}
                >
                  <span className="text-sm font-semibold">{tool.labelKk}</span>
                  <span
                    className={`font-mono text-xs ${
                      active ? 'text-[#67E8F9]' : 'text-[#6B5B8D]'
                    }`}
                  >
                    {tool.formula}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Workspace */}
          <div className="lg:col-span-8 bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 space-y-6">
            {activeTool === 'molar_mass' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-bold text-[#170F2B]">
                    Молярлық масса (M) калькуляторы
                  </h2>
                  <p className="text-sm text-[#5B4D7A]">
                    Жай, жақшалы және кристаллогидраттық формулаларды қолдайды (мысалы:{' '}
                    <code className="font-mono text-[#4C1D95]">H2SO4</code>,{' '}
                    <code className="font-mono text-[#4C1D95]">Ca(OH)2</code>,{' '}
                    <code className="font-mono text-[#4C1D95]">CuSO4*5H2O</code>).
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {['H2O', 'H2SO4', 'Ca(OH)2', 'Al2(SO4)3', 'CuSO4*5H2O', 'KMnO4'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setFormulaInput(preset)}
                      className="px-3 py-1.5 rounded-lg bg-[#F4F1FC] text-xs font-mono font-semibold text-[#4C1D95] hover:bg-[#EDE9FE] cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#4C3D70]">Химиялық формула</span>
                  <input
                    type="text"
                    value={formulaInput}
                    onChange={(e) => setFormulaInput(e.target.value)}
                    placeholder="Мысалы: Ca(NO3)2"
                    className="w-full px-4 py-3 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-base text-[#170F2B] focus:outline-none focus:border-[#4C1D95]"
                  />
                </label>

                {molarMassResult.ok ? (
                  <div className="space-y-4">
                    <div className="bg-[#FAF9FE] border border-[#0891B2] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-mono text-[#0891B2] font-semibold">
                          НӘТИЖЕ · M({molarMassResult.formula})
                        </div>
                        <div className="font-mono text-3xl font-extrabold text-[#170F2B] mt-1">
                          {molarMassResult.molarMass}{' '}
                          <span className="text-base font-medium text-[#5B4D7A]">г/моль</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMolarMassInput(String(molarMassResult.molarMass));
                          setActiveTool('moles');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] cursor-pointer"
                      >
                        Осы M арқылы моль есептеу →
                      </button>
                    </div>

                    <div className="border border-[#E5DDF7] rounded-xl overflow-hidden">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#F4F1FC] text-xs font-mono text-[#4C1D95]">
                          <tr>
                            <th className="px-4 py-2.5">Элемент</th>
                            <th className="px-4 py-2.5">Атом саны</th>
                            <th className="px-4 py-2.5">Aᵣ (г/моль)</th>
                            <th className="px-4 py-2.5 text-right">Үлесі (г/моль)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1ECF9]">
                          {molarMassResult.breakdown.map((b) => (
                            <tr key={b.symbol} className="bg-white">
                              <td className="px-4 py-2.5 font-medium">
                                <span className="font-mono font-bold text-[#2E1065] mr-1.5">
                                  {b.symbol}
                                </span>
                                <span className="text-[#5B4D7A]">({b.nameKk})</span>
                              </td>
                              <td className="px-4 py-2.5 font-mono">{b.count}</td>
                              <td className="px-4 py-2.5 font-mono">{b.atomicMass}</td>
                              <td className="px-4 py-2.5 font-mono text-right font-semibold">
                                {b.subtotal}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-4 space-y-1.5">
                      <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                        ҚАДАМДЫҚ ШЕШУ ЖОЛЫ
                      </div>
                      {molarMassResult.stepsKk.map((st, idx) => (
                        <div key={idx} className="text-sm text-[#2E1065] font-mono">
                          {idx + 1}. {st}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {molarMassResult.errorKk}
                  </div>
                )}
              </div>
            )}

            {activeTool === 'moles' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[#170F2B]">
                    Зат мөлшері мен массаны түрлендіру
                  </h2>
                  <div className="inline-flex bg-[#F4F1FC] p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setMoleDir('to_moles')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        moleDir === 'to_moles' ? 'bg-white text-[#2E1065]' : 'text-[#5B4D7A]'
                      }`}
                    >
                      m → n (моль табу)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMoleDir('to_mass')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        moleDir === 'to_mass' ? 'bg-white text-[#2E1065]' : 'text-[#5B4D7A]'
                      }`}
                    >
                      n → m (масса табу)
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {moleDir === 'to_moles' ? (
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#4C3D70]">Зат массасы, m (г)</span>
                      <input
                        type="number"
                        step="any"
                        value={massInput}
                        onChange={(e) => setMassInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                      />
                    </label>
                  ) : (
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#4C3D70]">
                        Зат мөлшері, n (моль)
                      </span>
                      <input
                        type="number"
                        step="any"
                        value={molesForMass}
                        onChange={(e) => setMolesForMass(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                      />
                    </label>
                  )}
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#4C3D70]">
                      Молярлық масса, M (г/моль)
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={molarMassInput}
                      onChange={(e) => setMolarMassInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTool === 'particles' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[#170F2B]">
                    Авогадро заңы (Бөлшектер саны)
                  </h2>
                  <div className="inline-flex bg-[#F4F1FC] p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setParticleDir('to_particles')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        particleDir === 'to_particles'
                          ? 'bg-white text-[#2E1065]'
                          : 'text-[#5B4D7A]'
                      }`}
                    >
                      n → N (бөлшек табу)
                    </button>
                    <button
                      type="button"
                      onClick={() => setParticleDir('to_moles')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        particleDir === 'to_moles' ? 'bg-white text-[#2E1065]' : 'text-[#5B4D7A]'
                      }`}
                    >
                      N → n (моль табу)
                    </button>
                  </div>
                </div>
                {particleDir === 'to_particles' ? (
                  <label className="block space-y-1 max-w-xs">
                    <span className="text-xs font-semibold text-[#4C3D70]">
                      Зат мөлшері, n (моль)
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={molesForParticles}
                      onChange={(e) => setMolesForParticles(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                    />
                  </label>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#4C3D70]">
                        Мантисса (мысалы: 1.2044)
                      </span>
                      <input
                        type="number"
                        step="any"
                        value={mantissaInput}
                        onChange={(e) => setMantissaInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#4C3D70]">
                        10 дәрежесі (мысалы: 24)
                      </span>
                      <input
                        type="number"
                        step="1"
                        value={expInput}
                        onChange={(e) => setExpInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            {activeTool === 'gas' && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#170F2B]">
                  Газдардың молярлық көлемі және күй теңдеуі
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'stp' as const, label: 'Қ.ж. (STP: 0 °C, 101.325 кПа, Vₘ=22.4)' },
                    { id: 'satp' as const, label: 'SATP (25 °C, 100 кПа, Vₘ=24.79)' },
                    { id: 'custom' as const, label: 'Еркін шарт (PV = nRT)' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGasCond(opt.id)}
                      className={`p-3 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
                        gasCond === opt.id
                          ? 'bg-[#F4F1FC] border-[#4C1D95] text-[#2E1065]'
                          : 'bg-[#FAF9FE] border-[#E5DDF7] text-[#5B4D7A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#4C3D70]">
                      Газ мөлшері, n (моль)
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={gasMoles}
                      onChange={(e) => setGasMoles(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                    />
                  </label>
                  {gasCond === 'custom' && (
                    <>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#4C3D70]">
                          Температура, t (°C)
                        </span>
                        <input
                          type="number"
                          step="any"
                          value={gasTempC}
                          onChange={(e) => setGasTempC(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#4C3D70]">Қысым, P (кПа)</span>
                        <input
                          type="number"
                          step="any"
                          value={gasPressureKpa}
                          onChange={(e) => setGasPressureKpa(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                        />
                      </label>
                    </>
                  )}
                </div>
              </div>
            )}

            {activeTool === 'mass_fraction' && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#170F2B]">
                  Еріген заттың массалық үлесі (ω)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#4C3D70]">
                      Еріген зат массасы, m(зат) (г)
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={soluteMass}
                      onChange={(e) => setSoluteMass(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#4C3D70]">
                      Еріткіш (су) массасы, m(су) (г)
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={solventMass}
                      onChange={(e) => setSolventMass(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTool === 'concentration' && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#170F2B]">
                  Молярлық концентрация (Cₘ = n / V)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#4C3D70]">
                      Еріген зат мөлшері, n (моль)
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={concMoles}
                      onChange={(e) => setConcMoles(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#4C3D70]">
                      Ерітінді көлемі, V (литр)
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={concVolL}
                      onChange={(e) => setConcVolL(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTool === 'dilution' && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#170F2B]">
                  Ерітіндіні сұйылту калькуляторы (C₁V₁ = C₂V₂)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#4C3D70]">
                      Бастапқы C₁ (моль/л)
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={dilC1}
                      onChange={(e) => setDilC1(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#4C3D70]">
                      Қажетті C₂ (моль/л)
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={dilC2}
                      onChange={(e) => setDilC2(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#4C3D70]">
                      Соңғы көлем V₂ (л)
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={dilV2}
                      onChange={(e) => setDilV2(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTool === 'stoichiometry' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Scale className="w-5 h-5 text-[#4C1D95]" />
                  <h2 className="font-display text-xl font-bold text-[#170F2B]">
                    Реакция теңдеуі бойынша стехиометрия және шектеуші реагент
                  </h2>
                </div>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#4C3D70]">
                    Теңдестірілген химиялық реакцияны таңдаңыз
                  </span>
                  <select
                    value={stoichRxnId}
                    onChange={(e) => setStoichRxnId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                  >
                    {STOICHIOMETRY_REACTIONS.map((rxn) => (
                      <option key={rxn.id} value={rxn.id}>
                        {rxn.equationKk} (Өнім: {rxn.productFormula})
                      </option>
                    ))}
                  </select>
                </label>
                {(() => {
                  const rxn =
                    STOICHIOMETRY_REACTIONS.find((r) => r.id === stoichRxnId) ??
                    STOICHIOMETRY_REACTIONS[0];
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#4C3D70]">
                          1-реагент массасы m({rxn.reactantFormula}), г
                        </span>
                        <input
                          type="number"
                          step="any"
                          value={stoichMass1}
                          onChange={(e) => setStoichMass1(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#4C3D70]">
                          2-реагент массасы m({rxn.secondReactantFormula}), г (міндетті емес)
                        </span>
                        <input
                          type="number"
                          step="any"
                          value={stoichMass2}
                          onChange={(e) => setStoichMass2(e.target.value)}
                          placeholder="Бос қалдырсаңыз — 1-реагент толық жұмсалады"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                        />
                      </label>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Shared Output Panel for Standard Calculators */}
            {activeTool !== 'molar_mass' && stdOutput && (
              <div className="pt-2">
                {stdOutput.ok ? (
                  <div className="space-y-4">
                    <div className="bg-[#FAF9FE] border border-[#0891B2] rounded-xl p-4 space-y-1">
                      <div className="text-xs font-mono font-semibold text-[#0891B2]">
                        {stdOutput.valueLabel.toUpperCase()}
                      </div>
                      <div className="font-mono text-3xl font-extrabold text-[#170F2B]">
                        {stdOutput.numericValue > 1e6
                          ? stdOutput.numericValue.toExponential(4)
                          : stdOutput.numericValue}{' '}
                        <span className="text-base font-medium text-[#5B4D7A]">
                          {stdOutput.unit}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-[#4C1D95] pt-1">
                        Формула: {stdOutput.formula}
                      </div>
                    </div>
                    <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-4 space-y-1.5">
                      <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                        ЕСЕПТЕУ ҚАДАМДАРЫ
                      </div>
                      {stdOutput.stepsKk.map((st, idx) => (
                        <div key={idx} className="text-sm text-[#2E1065] font-mono">
                          {idx + 1}. {st}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {stdOutput.errorKk}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SOLUBILITY TABLE */}
      {activeTab === 'solubility' && (
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#170F2B]">
                Қышқылдардың, негіздердің және тұздардың суда ерігіштік кестесі
              </h2>
              <p className="text-sm text-[#5B4D7A]">
                Ұяшықты басып катион мен анион жұбының ерігіштік сипаттамасын қараңыз.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SOLUBILITY_LEGEND).map(([code, meta]) => (
                <div
                  key={code}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${meta.styleClass}`}
                >
                  <strong className="font-mono mr-1">{code}</strong> — {meta.labelKk}
                </div>
              ))}
            </div>
          </div>

          {selectedIonPair && (
            <div className="p-3.5 rounded-xl bg-[#F4F1FC] border border-[#DDD6FE] text-sm text-[#2E1065]">
              Таңдалған жұп:{' '}
              <strong className="font-mono">
                {SOLUBILITY_CATIONS[selectedIonPair.cationIdx]} + {selectedIonPair.anion}
              </strong>{' '}
              ⇒{' '}
              <strong>
                {
                  SOLUBILITY_LEGEND[
                    SOLUBILITY_MATRIX[selectedIonPair.anion][selectedIonPair.cationIdx]
                  ].labelKk
                }
              </strong>
            </div>
          )}

          <div className="overflow-x-auto border border-[#E5DDF7] rounded-xl">
            <table className="w-full text-xs text-center border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-[#2E1065] text-white font-mono">
                  <th className="px-3 py-2.5 text-left sticky left-0 bg-[#2E1065] z-10">
                    Анион \ Катион
                  </th>
                  {SOLUBILITY_CATIONS.map((cat) => (
                    <th key={cat} className="px-2 py-2.5 font-semibold border-l border-[#4C1D95]">
                      {cat}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SOLUBILITY_ANIONS.map((anion) => {
                  const row = SOLUBILITY_MATRIX[anion];
                  return (
                    <tr key={anion} className="border-t border-[#E5DDF7]">
                      <th className="px-3 py-2.5 text-left font-mono font-bold text-[#2E1065] bg-[#F4F1FC] sticky left-0 z-10 border-r border-[#DDD6FE]">
                        {anion}
                      </th>
                      {row.map((code, cIdx) => {
                        const meta = SOLUBILITY_LEGEND[code];
                        const isPicked =
                          selectedIonPair?.anion === anion &&
                          selectedIonPair?.cationIdx === cIdx;
                        return (
                          <td
                            key={`${anion}-${cIdx}`}
                            className="p-1 border-l border-[#F1ECF9]"
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedIonPair({ anion, cationIdx: cIdx })}
                              className={`w-full py-1.5 rounded-md border font-mono font-bold cursor-pointer transition-transform ${
                                meta.styleClass
                              } ${isPicked ? 'ring-2 ring-[#4C1D95] scale-105' : ''}`}
                            >
                              {code}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: METAL ACTIVITY SERIES */}
      {activeTab === 'activity' && (
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#170F2B]">
              Н. Н. Бекетовтың металдардың электрохимиялық кернеу қатары
            </h2>
            <p className="text-sm text-[#5B4D7A]">
              Солдан оңға қарай металдардың тотықсыздандырғыш қасиеті кемиді; H₂-ден солдағы
              металдар сұйытылған қышқылдардан сутекті ығыстырады.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {METAL_ACTIVITY_SERIES.map((metal) => {
              const isHydrogen = metal.symbol === 'H₂';
              return (
                <div
                  key={metal.symbol}
                  className={`rounded-xl border p-4 space-y-2 ${
                    isHydrogen
                      ? 'bg-[#ECFEFF] border-[#0891B2]'
                      : metal.potentialV < -2.0
                        ? 'bg-[#F5F3FF] border-[#DDD6FE]'
                        : 'bg-[#FAF9FE] border-[#E5DDF7]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-extrabold text-[#2E1065]">
                        {metal.symbol}
                      </span>
                      <span className="text-sm font-semibold text-[#170F2B]">
                        {metal.nameKk}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#0891B2]">
                      E° = {metal.potentialV > 0 ? `+${metal.potentialV.toFixed(2)}` : metal.potentialV.toFixed(2)} В
                    </span>
                  </div>
                  <div className="text-xs font-mono text-[#6B5B8D]">
                    Ион: {metal.ion} · {metal.groupLabelKk}
                  </div>
                  <p className="text-xs text-[#4C3D70] leading-relaxed">{metal.behaviorKk}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: FORMULA REFERENCE */}
      {activeTab === 'formulas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FORMULA_REFERENCE.map((item) => (
            <div
              key={item.titleKk}
              className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-2"
            >
              <div className="text-xs font-mono font-semibold text-[#0891B2]">
                {item.unitsKk}
              </div>
              <h3 className="font-display text-base font-bold text-[#170F2B]">{item.titleKk}</h3>
              <div className="bg-[#F4F1FC] border border-[#DDD6FE] rounded-xl px-4 py-3 font-mono text-lg font-bold text-[#2E1065]">
                {item.formula}
              </div>
              <p className="text-sm text-[#4C3D70]">{item.meaningKk}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
