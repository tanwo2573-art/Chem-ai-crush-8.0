import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Atom,
  BookmarkCheck,
  CheckCircle2,
  CircleAlert,
  Minus,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  analyzeAtom,
  evaluateChallenge,
  GUIDED_CHALLENGES,
} from '../../chemistry/atomPhysics';
import { ELEMENTS_1_TO_36, getElementByZ } from '../../chemistry/elementsData';
import { AtomCanvas3D, type InspectedTarget } from './AtomCanvas3D';

interface SavedAtomRecord {
  id: string;
  label: string;
  protons: number;
  neutrons: number;
  electrons: number;
  createdAt: string;
  isPresetSeed?: boolean;
}

interface AtomConstructorWorkspaceProps {
  initialPresetZ?: number;
  onBackToOverview: () => void;
}

type DeckTab = 'particles' | 'challenges' | 'saved';

export function AtomConstructorWorkspace({
  initialPresetZ = 6,
  onBackToOverview,
}: AtomConstructorWorkspaceProps) {
  const initialElement = getElementByZ(initialPresetZ) ?? ELEMENTS_1_TO_36[5];

  const [protons, setProtons] = useState<number>(initialElement.z);
  const [neutrons, setNeutrons] = useState<number>(initialElement.defaultNeutrons);
  const [electrons, setElectrons] = useState<number>(initialElement.z);
  const [deckTab, setDeckTab] = useState<DeckTab>('particles');
  const [elementQuery, setElementQuery] = useState<string>('');
  const [activeChallengeId, setActiveChallengeId] = useState<string>(GUIDED_CHALLENGES[0].id);
  const [inspectedTarget, setInspectedTarget] = useState<InspectedTarget | null>(null);

  // Saved models state (Full-stack Express API)
  const [savedAtoms, setSavedAtoms] = useState<SavedAtomRecord[]>([]);
  const [savedLoading, setSavedLoading] = useState<boolean>(true);
  const [savedError, setSavedError] = useState<string | null>(null);
  const [saveLabel, setSaveLabel] = useState<string>('');
  const [saveSubmitting, setSaveSubmitting] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    const el = getElementByZ(initialPresetZ);
    if (el) {
      setProtons(el.z);
      setNeutrons(el.defaultNeutrons);
      setElectrons(el.z);
    }
  }, [initialPresetZ]);

  const analysis = useMemo(
    () => analyzeAtom(protons, neutrons, electrons),
    [protons, neutrons, electrons],
  );

  const activeChallenge = useMemo(
    () => GUIDED_CHALLENGES.find((c) => c.id === activeChallengeId) ?? GUIDED_CHALLENGES[0],
    [activeChallengeId],
  );

  const challengeResult = useMemo(
    () => evaluateChallenge({ protons, neutrons, electrons }, activeChallenge),
    [protons, neutrons, electrons, activeChallenge],
  );

  const filteredElements = useMemo(() => {
    const q = elementQuery.trim().toLowerCase();
    if (!q) return ELEMENTS_1_TO_36;
    return ELEMENTS_1_TO_36.filter(
      (el) =>
        el.nameKk.toLowerCase().includes(q) ||
        el.symbol.toLowerCase().includes(q) ||
        String(el.z) === q,
    );
  }, [elementQuery]);

  const loadSavedAtoms = useCallback(async () => {
    setSavedLoading(true);
    setSavedError(null);
    try {
      const res = await fetch('/api/atoms/saved');
      if (!res.ok) throw new Error('Серверден сақталған модельдерді жүктеу сәтсіз аяқталды.');
      const data = (await res.json()) as { atoms: SavedAtomRecord[] };
      setSavedAtoms(data.atoms ?? []);
    } catch {
      setSavedError('Сақталған модельдерді оқу кезінде қате шықты.');
    } finally {
      setSavedLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSavedAtoms();
  }, [loadSavedAtoms]);

  const selectElementPreset = (z: number) => {
    const el = getElementByZ(z);
    if (!el) return;
    setProtons(el.z);
    setNeutrons(el.defaultNeutrons);
    setElectrons(el.z);
    setInspectedTarget(null);
  };

  const handleSaveAtom = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    const trimmed = saveLabel.trim() || `${analysis.element.nameKk}-${analysis.massNumber} (${analysis.ionTypeKk})`;
    setSaveSubmitting(true);
    try {
      const res = await fetch('/api/atoms/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: trimmed.slice(0, 60),
          protons,
          neutrons,
          electrons,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveMessage(data.error ?? 'Сақтау мүмкін болмады.');
        return;
      }
      setSavedAtoms((prev) => [data.atom as SavedAtomRecord, ...prev]);
      setSaveLabel('');
      setSaveMessage('Модель сәтті сақталды.');
    } catch {
      setSaveMessage('Желілік қате: модель сақталмады.');
    } finally {
      setSaveSubmitting(false);
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      const res = await fetch(`/api/atoms/saved/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setSavedAtoms((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      setSavedError('Модельді өшіру кезінде қате шықты.');
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Top Telemetry & Context Ribbon */}
      <div className="bg-white border border-[#E5DDF7] rounded-xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={onBackToOverview}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DDD6FE] text-xs font-semibold text-[#2E1065] hover:bg-[#F4F1FC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Экожүйе</span>
          </button>

          <div>
            <div className="text-xs font-mono text-[#0891B2] font-semibold">
              CHEM LAB 360° · 3D АТОМ МОДЕЛІ КОНСТРУКТОРЫ
            </div>
            <div className="flex flex-wrap items-baseline gap-2.5 mt-0.5">
              <span className="font-display text-xl sm:text-2xl font-extrabold text-[#170F2B]">
                {analysis.element.nameKk} ({analysis.element.symbol})
              </span>
              <span className="inline-flex items-center font-mono text-[#4C1D95] leading-none tabular-nums">
                <span className="flex flex-col items-end text-[10px] leading-[1.05] mr-0.5 font-semibold text-[#6B5B8D]">
                  <span>{analysis.massNumber}</span>
                  <span>{analysis.protons}</span>
                </span>
                <span className="text-base font-bold">{analysis.element.symbol}</span>
                {analysis.netCharge !== 0 && (
                  <span className="text-[11px] font-bold self-start -mt-0.5 ml-0.5 text-[#0891B2]">
                    {analysis.netCharge > 0
                      ? analysis.netCharge === 1
                        ? '+'
                        : `${analysis.netCharge}+`
                      : analysis.netCharge === -1
                        ? '−'
                        : `${Math.abs(analysis.netCharge)}−`}
                  </span>
                )}
              </span>
              <span className="text-xs text-[#5B4D7A]">
                {analysis.element.period}-период · {analysis.element.group}-топ ·{' '}
                {analysis.element.block}-блок · {analysis.element.curriculumGrade}
              </span>
            </div>
          </div>
        </div>

        {/* Status Signifiers (Text-first, non-hue-only) */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          <span
            className={
              analysis.netCharge === 0
                ? 'text-[#059669] font-semibold'
                : 'text-[#D97706] font-semibold'
            }
          >
            {analysis.netCharge === 0 ? '● ' : '▲ '}
            {analysis.ionTypeKk}
          </span>
          <span className="text-[#DDD6FE]" aria-hidden="true">
            |
          </span>
          <span
            className={
              analysis.stabilityStatus === 'stable'
                ? 'text-[#0891B2] font-semibold'
                : analysis.stabilityStatus === 'isotope_shift'
                  ? 'text-[#6D28D9] font-semibold'
                  : 'text-[#DC2626] font-semibold'
            }
          >
            {analysis.stabilityStatus === 'stable'
              ? '● '
              : analysis.stabilityStatus === 'isotope_shift'
                ? '◆ '
                : '✖ '}
            {analysis.stabilityLabelKk}
          </span>
        </div>
      </div>

      {/* Main Split Scientific Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Control Deck (4 cols on desktop) */}
        <aside className="lg:col-span-4 bg-white border border-[#E5DDF7] rounded-xl overflow-hidden">
          {/* Deck Tab Switcher */}
          <div
            role="tablist"
            aria-label="Конструктор панельдері"
            className="grid grid-cols-3 bg-[#F4F1FC] p-1 border-b border-[#E5DDF7]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={deckTab === 'particles'}
              onClick={() => setDeckTab('particles')}
              className={`py-2.5 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                deckTab === 'particles'
                  ? 'bg-white text-[#2E1065] shadow-xs'
                  : 'text-[#5B4D7A] hover:text-[#2E1065]'
              }`}
            >
              Бөлшектер
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={deckTab === 'challenges'}
              onClick={() => setDeckTab('challenges')}
              className={`py-2.5 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                deckTab === 'challenges'
                  ? 'bg-white text-[#2E1065] shadow-xs'
                  : 'text-[#5B4D7A] hover:text-[#2E1065]'
              }`}
            >
              Тапсырмалар
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={deckTab === 'saved'}
              onClick={() => setDeckTab('saved')}
              className={`py-2.5 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                deckTab === 'saved'
                  ? 'bg-white text-[#2E1065] shadow-xs'
                  : 'text-[#5B4D7A] hover:text-[#2E1065]'
              }`}
            >
              Сақталған ({savedAtoms.length})
            </button>
          </div>

          <div className="p-5 space-y-5">
            {deckTab === 'particles' && (
              <>
                {/* Subatomic Particle Builders */}
                <div className="space-y-4">
                  {/* Protons */}
                  <div className="space-y-2 pb-3 border-b border-[#F1ECF9]">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="proton-slider" className="text-sm font-semibold text-[#170F2B]">
                        Протондар (p⁺)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setProtons((v) => Math.max(1, v - 1))}
                          disabled={protons <= 1}
                          aria-label="Протон санын азайту"
                          className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DDD6FE] text-[#2E1065] hover:bg-[#F4F1FC] disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span
                          data-testid="proton-count"
                          className="w-10 text-center font-mono text-base font-bold text-[#4C1D95] tabular-nums"
                        >
                          {protons}
                        </span>
                        <button
                          type="button"
                          onClick={() => setProtons((v) => Math.min(36, v + 1))}
                          disabled={protons >= 36}
                          aria-label="Протон санын көбейту"
                          className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DDD6FE] text-[#2E1065] hover:bg-[#F4F1FC] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <input
                      id="proton-slider"
                      type="range"
                      min={1}
                      max={36}
                      value={protons}
                      onChange={(e) => setProtons(Number(e.target.value))}
                      className="chem-slider w-full"
                    />
                  </div>

                  {/* Neutrons */}
                  <div className="space-y-2 pb-3 border-b border-[#F1ECF9]">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="neutron-slider" className="text-sm font-semibold text-[#170F2B]">
                        Нейтрондар (n⁰)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setNeutrons((v) => Math.max(0, v - 1))}
                          disabled={neutrons <= 0}
                          aria-label="Нейтрон санын азайту"
                          className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DDD6FE] text-[#2E1065] hover:bg-[#F4F1FC] disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span
                          data-testid="neutron-count"
                          className="w-10 text-center font-mono text-base font-bold text-[#475569] tabular-nums"
                        >
                          {neutrons}
                        </span>
                        <button
                          type="button"
                          onClick={() => setNeutrons((v) => Math.min(54, v + 1))}
                          disabled={neutrons >= 54}
                          aria-label="Нейтрон санын көбейту"
                          className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DDD6FE] text-[#2E1065] hover:bg-[#F4F1FC] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <input
                      id="neutron-slider"
                      type="range"
                      min={0}
                      max={54}
                      value={neutrons}
                      onChange={(e) => setNeutrons(Number(e.target.value))}
                      className="chem-slider w-full"
                    />
                  </div>

                  {/* Electrons */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="electron-slider" className="text-sm font-semibold text-[#170F2B]">
                        Электрондар (e⁻)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setElectrons((v) => Math.max(0, v - 1))}
                          disabled={electrons <= 0}
                          aria-label="Электрон санын азайту"
                          className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DDD6FE] text-[#2E1065] hover:bg-[#F4F1FC] disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span
                          data-testid="electron-count"
                          className="w-10 text-center font-mono text-base font-bold text-[#0891B2] tabular-nums"
                        >
                          {electrons}
                        </span>
                        <button
                          type="button"
                          onClick={() => setElectrons((v) => Math.min(36, v + 1))}
                          disabled={electrons >= 36}
                          aria-label="Электрон санын көбейту"
                          className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DDD6FE] text-[#2E1065] hover:bg-[#F4F1FC] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <input
                      id="electron-slider"
                      type="range"
                      min={0}
                      max={36}
                      value={electrons}
                      onChange={(e) => setElectrons(Number(e.target.value))}
                      className="chem-slider w-full"
                    />
                  </div>

                  {/* Quick Balance Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setElectrons(protons)}
                      className="px-3 py-2 rounded-lg border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#2E1065] hover:border-[#4C1D95] transition-colors cursor-pointer"
                    >
                      Бейтараптандыру (e⁻ = p⁺)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNeutrons(analysis.element.defaultNeutrons)}
                      className="px-3 py-2 rounded-lg border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#2E1065] hover:border-[#4C1D95] transition-colors cursor-pointer"
                    >
                      Тұрақты нейтрон ({analysis.element.defaultNeutrons})
                    </button>
                  </div>
                </div>

                {/* Element Preset Selector (Z = 1..36) */}
                <div className="space-y-2.5 pt-3 border-t border-[#E5DDF7]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#4C1D95]">
                      ЭЛЕМЕНТ ТАҢДАУ (Z = 1–36)
                    </span>
                    <span className="text-xs text-[#6B5B8D]">{filteredElements.length} элемент</span>
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-[#6B5B8D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={elementQuery}
                      onChange={(e) => setElementQuery(e.target.value)}
                      placeholder="Атауы, таңбасы немесе Z..."
                      aria-label="Элемент іздеу"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#DDD6FE] bg-[#FAF9FE] text-sm text-[#170F2B] placeholder:text-[#8E7FB0] focus:outline-none focus:border-[#4C1D95]"
                    />
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-1.5 max-h-[210px] overflow-y-auto pr-1">
                    {filteredElements.map((el) => {
                      const active = el.z === protons;
                      return (
                        <button
                          key={el.z}
                          type="button"
                          onClick={() => selectElementPreset(el.z)}
                          className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#4C1D95] border-[#4C1D95] text-white'
                              : 'bg-[#FAF9FE] border-[#E5DDF7] text-[#170F2B] hover:border-[#4C1D95]'
                          }`}
                        >
                          <div
                            className={`text-[10px] font-mono tabular-nums ${
                              active ? 'text-[#A5F3FC]' : 'text-[#6B5B8D]'
                            }`}
                          >
                            {el.z}
                          </div>
                          <div className="font-display text-sm font-bold leading-tight">
                            {el.symbol}
                          </div>
                          <div
                            className={`text-[10px] truncate ${
                              active ? 'text-[#EDE9FE]' : 'text-[#5B4D7A]'
                            }`}
                          >
                            {el.nameKk}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {deckTab === 'challenges' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                    ОҚУ ТАПСЫРМАЛАРЫ (7–10 СЫНЫП)
                  </div>
                  <div className="space-y-1.5">
                    {GUIDED_CHALLENGES.map((ch) => {
                      const selected = ch.id === activeChallenge.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setActiveChallengeId(ch.id)}
                          className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                              : 'bg-[#FAF9FE] text-[#170F2B] border-[#E5DDF7] hover:border-[#4C1D95]'
                          }`}
                        >
                          <div
                            className={`font-mono text-[10px] ${
                              selected ? 'text-[#67E8F9]' : 'text-[#6B5B8D]'
                            }`}
                          >
                            {ch.gradeKk}
                          </div>
                          <div className="font-semibold text-sm mt-0.5">{ch.titleKk}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Challenge Verification Card */}
                <div
                  className={`rounded-xl border p-4 space-y-3 ${
                    challengeResult.completed
                      ? 'bg-[#ECFDF5] border-[#6EE7B7]'
                      : 'bg-[#F8F6FF] border-[#DDD6FE]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {challengeResult.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                    ) : (
                      <Sparkles className="w-5 h-5 text-[#4C1D95] shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#170F2B]">{activeChallenge.titleKk}</p>
                      <p className="text-xs text-[#3C2D5E] leading-relaxed">
                        {activeChallenge.promptKk}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-1">
                    <div
                      className={`py-1.5 rounded-md border ${
                        challengeResult.protonsOk
                          ? 'bg-white border-[#10B981] text-[#047857]'
                          : 'bg-white border-[#DDD6FE] text-[#5B4D7A]'
                      }`}
                    >
                      p⁺: {protons}/{activeChallenge.targetProtons}
                    </div>
                    <div
                      className={`py-1.5 rounded-md border ${
                        challengeResult.neutronsOk
                          ? 'bg-white border-[#10B981] text-[#047857]'
                          : 'bg-white border-[#DDD6FE] text-[#5B4D7A]'
                      }`}
                    >
                      n⁰: {neutrons}/{activeChallenge.targetNeutrons}
                    </div>
                    <div
                      className={`py-1.5 rounded-md border ${
                        challengeResult.electronsOk
                          ? 'bg-white border-[#10B981] text-[#047857]'
                          : 'bg-white border-[#DDD6FE] text-[#5B4D7A]'
                      }`}
                    >
                      e⁻: {electrons}/{activeChallenge.targetElectrons}
                    </div>
                  </div>

                  <p
                    data-testid="challenge-feedback"
                    className={`text-xs font-medium ${
                      challengeResult.completed ? 'text-[#047857]' : 'text-[#4C3D70]'
                    }`}
                  >
                    {challengeResult.feedbackKk}
                  </p>
                  <p className="text-xs text-[#6B5B8D] border-t border-[#E5DDF7] pt-2">
                    Кеңес: {activeChallenge.hintKk}
                  </p>
                </div>
              </div>
            )}

            {deckTab === 'saved' && (
              <div className="space-y-4">
                <form onSubmit={handleSaveAtom} className="space-y-2.5">
                  <label htmlFor="save-atom-label" className="block text-xs font-mono font-semibold text-[#4C1D95]">
                    АҒЫМДАҒЫ МОДЕЛЬДІ САҚТАУ
                  </label>
                  <input
                    id="save-atom-label"
                    type="text"
                    value={saveLabel}
                    onChange={(e) => setSaveLabel(e.target.value)}
                    placeholder={`${analysis.element.nameKk}-${analysis.massNumber}`}
                    maxLength={60}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD6FE] bg-[#FAF9FE] text-sm text-[#170F2B] focus:outline-none focus:border-[#4C1D95]"
                  />
                  <button
                    type="submit"
                    disabled={saveSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saveSubmitting ? 'Сақталуда...' : 'Серверге сақтау'}</span>
                  </button>
                  {saveMessage && (
                    <p className="text-xs font-medium text-[#0891B2]">{saveMessage}</p>
                  )}
                </form>

                <div className="space-y-2 pt-3 border-t border-[#E5DDF7]">
                  <div className="text-xs font-mono font-semibold text-[#6B5B8D]">
                    САҚТАЛҒАН МОДЕЛЬДЕР
                  </div>

                  {savedLoading && (
                    <p className="text-xs text-[#5B4D7A] py-3">Жүктелуде...</p>
                  )}

                  {savedError && (
                    <div className="text-xs text-[#DC2626] flex items-center gap-1.5 py-2">
                      <CircleAlert className="w-4 h-4 shrink-0" />
                      <span>{savedError}</span>
                    </div>
                  )}

                  {!savedLoading && savedAtoms.length === 0 && (
                    <p className="text-xs text-[#5B4D7A] py-3">
                      Әзірге сақталған модельдер жоқ.
                    </p>
                  )}

                  <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                    {savedAtoms.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-lg border border-[#E5DDF7] bg-[#FAF9FE] flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setProtons(item.protons);
                            setNeutrons(item.neutrons);
                            setElectrons(item.electrons);
                          }}
                          className="text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-[#170F2B] truncate flex items-center gap-1.5">
                            <BookmarkCheck className="w-3.5 h-3.5 text-[#0891B2] shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </div>
                          <div className="text-[11px] font-mono text-[#5B4D7A] tabular-nums mt-0.5">
                            p⁺:{item.protons} · n⁰:{item.neutrons} · e⁻:{item.electrons}
                          </div>
                        </button>
                        {!item.isPresetSeed && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteSaved(item.id)}
                            aria-label={`${item.label} моделін өшіру`}
                            className="p-2 rounded-md text-[#6B5B8D] hover:text-[#DC2626] hover:bg-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Center/Right 3D Stage & Scientific Readout (8 cols on desktop) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Interactive Three.js 3D Viewport */}
          <div className="h-[480px] sm:h-[540px] lg:h-[560px]">
            <AtomCanvas3D analysis={analysis} onInspect={setInspectedTarget} />
          </div>

          {/* Scientific Readout Strip */}
          <div className="bg-white border border-[#E5DDF7] rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-[#6B5B8D]">ЭЛЕКТРОНДЫҚ ҚАБАТТАР</div>
              <div
                data-testid="shell-distribution"
                className="font-mono text-sm font-semibold text-[#170F2B] tabular-nums"
              >
                K:{analysis.shells[0]} · L:{analysis.shells[1]} · M:{analysis.shells[2]} · N:
                {analysis.shells[3]}
              </div>
              <div
                data-testid="electron-config"
                className="font-mono text-xs text-[#4C1D95] break-words"
              >
                {analysis.configurationString}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-mono text-[#6B5B8D]">КВАНТТЫҚ ЖӘНЕ ЯДРО ДЕРЕКТЕРІ</div>
              <div className="text-sm font-semibold text-[#170F2B] tabular-nums">
                Массалық сан A = {analysis.massNumber} · Валенттік e⁻: {analysis.valenceElectrons}
              </div>
              <div className="text-xs text-[#5B4D7A]">
                {analysis.magneticBehaviorKk} · n⁰/p⁺ қатынасы: {analysis.neutronToProtonRatio}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-mono text-[#0891B2]">
                {inspectedTarget ? 'ТАҢДАЛҒАН 3D АЙМАҚ' : 'ЭЛЕМЕНТ ДЕРЕГІ'}
              </div>
              {inspectedTarget ? (
                <>
                  <div className="text-sm font-bold text-[#170F2B]">
                    {inspectedTarget.labelKk}
                  </div>
                  <div className="text-xs text-[#4C3D70]">{inspectedTarget.detailKk}</div>
                </>
              ) : (
                <>
                  <div className="text-sm font-semibold text-[#170F2B] flex items-center gap-1.5">
                    <Atom className="w-4 h-4 text-[#4C1D95]" />
                    <span>{analysis.element.categoryKk}</span>
                  </div>
                  <p className="text-xs text-[#5B4D7A] leading-relaxed">
                    {analysis.element.kazakhFact}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
