/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useMemo, useState } from 'react';
import { Atom, Filter, Info, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORY_META,
  PERIODIC_TABLE_118,
  type ElementCategory,
  type ElementStateSTP,
  type PeriodicElement,
} from '../../chemistry/periodicTable118';

interface PeriodicTableWorkspaceProps {
  onOpenConstructor: (presetZ: number) => void;
}

const ALL_CATEGORIES = Object.keys(CATEGORY_META) as ElementCategory[];
const PERIOD_OPTIONS = [1, 2, 3, 4, 5, 6, 7] as const;
const BLOCK_OPTIONS = ['s', 'p', 'd', 'f'] as const;
const STATE_OPTIONS: ElementStateSTP[] = ['Қатты', 'Сұйық', 'Газ'];

function ElementBohrSvg({ element }: { element: PeriodicElement }) {
  const shells = element.shells;
  const maxR = 88;
  const minR = 26;
  const step = shells.length > 1 ? (maxR - minR) / (shells.length - 1) : 0;

  return (
    <svg
      viewBox="0 0 210 210"
      className="w-44 h-44 mx-auto"
      role="img"
      aria-label={`${element.nameKk} (${element.symbol}) электрондық қабаттарының сызбасы`}
    >
      <circle cx="105" cy="105" r="98" fill="#FAF9FE" stroke="#E5DDF7" strokeWidth="1" />
      {shells.map((electronCount, idx) => {
        const radius = shells.length === 1 ? 52 : minR + idx * step;
        const electrons = Array.from({ length: electronCount }, (_, eIdx) => {
          const angle = (2 * Math.PI * eIdx) / electronCount - Math.PI / 2;
          return {
            x: 105 + radius * Math.cos(angle),
            y: 105 + radius * Math.sin(angle),
          };
        });
        return (
          <g key={`shell-${idx}`}>
            <circle
              cx="105"
              cy="105"
              r={radius}
              fill="none"
              stroke="#C4B5FD"
              strokeWidth="1.2"
              strokeDasharray={idx % 2 === 1 ? '3 2' : undefined}
            />
            {electrons.map((pt, eIdx) => (
              <circle
                key={`e-${idx}-${eIdx}`}
                cx={pt.x}
                cy={pt.y}
                r="3.1"
                fill="#0891B2"
                stroke="#FFFFFF"
                strokeWidth="0.8"
              />
            ))}
          </g>
        );
      })}
      <circle cx="105" cy="105" r="17" fill="#4C1D95" />
      <text
        x="105"
        y="109"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="11"
        fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
      >
        {element.symbol}
      </text>
    </svg>
  );
}

export function PeriodicTableWorkspace({ onOpenConstructor }: PeriodicTableWorkspaceProps) {
  const [selectedElement, setSelectedElement] = useState<PeriodicElement>(
    () => PERIODIC_TABLE_118.find((e) => e.z === 6) ?? PERIODIC_TABLE_118[0],
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ElementCategory | 'all'>('all');
  const [periodFilter, setPeriodFilter] = useState<number | 'all'>('all');
  const [blockFilter, setBlockFilter] = useState<'s' | 'p' | 'd' | 'f' | 'all'>('all');
  const [stateFilter, setStateFilter] = useState<ElementStateSTP | 'all'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'list'>('table');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingSet = useMemo(() => {
    const ids = new Set<number>();
    for (const el of PERIODIC_TABLE_118) {
      const matchesSearch =
        !normalizedQuery ||
        el.nameKk.toLowerCase().includes(normalizedQuery) ||
        el.symbol.toLowerCase().includes(normalizedQuery) ||
        String(el.z) === normalizedQuery;

      const matchesCategory = categoryFilter === 'all' || el.category === categoryFilter;
      const matchesPeriod = periodFilter === 'all' || el.period === periodFilter;
      const matchesBlock = blockFilter === 'all' || el.block === blockFilter;
      const matchesState = stateFilter === 'all' || el.stateAtSTP === stateFilter;

      if (matchesSearch && matchesCategory && matchesPeriod && matchesBlock && matchesState) {
        ids.add(el.z);
      }
    }
    return ids;
  }, [normalizedQuery, categoryFilter, periodFilter, blockFilter, stateFilter]);

  const hasActiveFilter =
    Boolean(normalizedQuery) ||
    categoryFilter !== 'all' ||
    periodFilter !== 'all' ||
    blockFilter !== 'all' ||
    stateFilter !== 'all';

  const filteredList = useMemo(
    () => PERIODIC_TABLE_118.filter((el) => matchingSet.has(el.z)),
    [matchingSet],
  );

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setPeriodFilter('all');
    setBlockFilter('all');
    setStateFilter('all');
  };

  const catMeta = CATEGORY_META[selectedElement.category];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#0891B2] font-semibold">
            CHEM UNIVERSE · ИНТЕРАКТИВТІ МЕНДЕЛЕЕВ ЖҮЙЕСІ
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
            118 химиялық элементтің периодтық кестесі
          </h1>
          <p className="text-sm text-[#5B4D7A]">
            Іздеу, топтастыру сүзгілері, электрондық қабаттар сызбасы және Z = 1–36 элементтерін 3D
            Атом конструкторында тікелей ашу.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex rounded-xl bg-[#F4F1FC] p-1 border border-[#E5DDF7]">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-[#2E1065] shadow-xs'
                  : 'text-[#5B4D7A] hover:text-[#2E1065]'
              }`}
            >
              Периодтық тор (18×10)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-[#2E1065] shadow-xs'
                  : 'text-[#5B4D7A] hover:text-[#2E1065]'
              }`}
            >
              Тізім түрі ({filteredList.length})
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <label className="relative block lg:col-span-2">
            <span className="sr-only">Элементті іздеу</span>
            <Search className="w-4 h-4 text-[#6B5B8D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Атауы, таңбасы немесе реттік нөмірі (мысалы: Оттегі, Fe, 79)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm text-[#170F2B] placeholder:text-[#7C6D9E] focus:outline-none focus:border-[#4C1D95]"
            />
          </label>

          <label className="block">
            <span className="sr-only">Санат сүзгісі</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as ElementCategory | 'all')}
              className="w-full px-3 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm text-[#170F2B] focus:outline-none focus:border-[#4C1D95]"
            >
              <option value="all">Барлық топтар (118)</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_META[cat].labelKk}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="sr-only">Период сүзгісі</span>
            <select
              value={periodFilter === 'all' ? 'all' : String(periodFilter)}
              onChange={(e) =>
                setPeriodFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="w-full px-3 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm text-[#170F2B] focus:outline-none focus:border-[#4C1D95]"
            >
              <option value="all">Барлық периодтар (1–7)</option>
              {PERIOD_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}-период
                </option>
              ))}
            </select>
          </label>

          <div className="flex gap-2">
            <select
              aria-label="Агрегаттық күйі"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value as ElementStateSTP | 'all')}
              className="flex-1 px-3 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-sm text-[#170F2B] focus:outline-none focus:border-[#4C1D95]"
            >
              <option value="all">Күйі: Барлығы</option>
              {STATE_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                title="Сүзгілерді тазалау"
                className="px-3 py-2 rounded-xl border border-[#DDD6FE] text-xs font-semibold text-[#4C1D95] hover:bg-[#F4F1FC] cursor-pointer inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Тазалау</span>
              </button>
            )}
          </div>
        </div>

        {/* Block Quick Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#F1ECF9]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B5B8D]">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Электрондық блок:
            </span>
            <button
              type="button"
              onClick={() => setBlockFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                blockFilter === 'all'
                  ? 'bg-[#4C1D95] text-white'
                  : 'bg-[#F4F1FC] text-[#4C3D70] hover:bg-[#EDE9FE]'
              }`}
            >
              Барлығы
            </button>
            {BLOCK_OPTIONS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBlockFilter(b)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                  blockFilter === b
                    ? 'bg-[#0891B2] text-white'
                    : 'bg-[#F4F1FC] text-[#4C3D70] hover:bg-[#EDE9FE]'
                }`}
              >
                {b}-блок
              </button>
            ))}
          </div>
          <div className="text-xs font-mono text-[#5B4D7A]">
            Табылған элемент: <strong className="text-[#170F2B]">{filteredList.length}</strong> / 118
          </div>
        </div>
      </div>

      {/* Main Split: Periodic Grid / List + Detailed Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white border border-[#E5DDF7] rounded-2xl p-4 sm:p-5 overflow-hidden">
          {viewMode === 'table' ? (
            <div className="space-y-4">
              <div className="overflow-x-auto pb-2">
                <div
                  className="grid gap-1 min-w-[820px]"
                  style={{
                    gridTemplateColumns: 'repeat(18, minmax(40px, 1fr))',
                    gridTemplateRows: 'repeat(10, auto)',
                  }}
                >
                  {PERIODIC_TABLE_118.map((el) => {
                    const isMatched = matchingSet.has(el.z);
                    const isSelected = selectedElement.z === el.z;
                    const meta = CATEGORY_META[el.category];
                    return (
                      <button
                        key={el.z}
                        type="button"
                        onClick={() => setSelectedElement(el)}
                        style={{
                          gridRowStart: el.gridRow,
                          gridColumnStart: el.gridCol,
                        }}
                        title={`${el.z}. ${el.nameKk} (${el.symbol}) — ${el.massLabel}`}
                        className={`p-1 rounded-lg border text-left transition-all cursor-pointer select-none flex flex-col justify-between min-h-[54px] ${
                          meta.bgClass
                        } ${meta.borderClass} ${
                          isSelected
                            ? 'ring-2 ring-[#4C1D95] ring-offset-1 shadow-sm z-10 scale-[1.03]'
                            : 'hover:border-[#4C1D95]'
                        } ${!isMatched ? 'opacity-25' : 'opacity-100'}`}
                      >
                        <div className="flex items-center justify-between text-[9px] font-mono leading-none text-[#5B4D7A]">
                          <span>{el.z}</span>
                          <span>{el.block}</span>
                        </div>
                        <div className={`font-display text-sm font-extrabold leading-tight ${meta.textClass}`}>
                          {el.symbol}
                        </div>
                        <div className="text-[8.5px] leading-none text-[#4C3D70] truncate">
                          {el.nameKk}
                        </div>
                      </button>
                    );
                  })}

                  {/* Lanthanide & Actinide Placeholders in Period 6 & 7 Group 3 */}
                  <div
                    style={{ gridRowStart: 6, gridColumnStart: 3 }}
                    className="p-1 rounded-lg border border-dashed border-[#FCD34D] bg-[#FFFBEB]/60 flex flex-col items-center justify-center text-center min-h-[54px]"
                  >
                    <span className="font-mono text-[9px] font-bold text-[#92400E]">57–71</span>
                    <span className="text-[8px] text-[#78350F]">La–Lu</span>
                  </div>
                  <div
                    style={{ gridRowStart: 7, gridColumnStart: 3 }}
                    className="p-1 rounded-lg border border-dashed border-[#F59E0B] bg-[#FEF3C7]/60 flex flex-col items-center justify-center text-center min-h-[54px]"
                  >
                    <span className="font-mono text-[9px] font-bold text-[#92400E]">89–103</span>
                    <span className="text-[8px] text-[#713F12]">Ac–Lr</span>
                  </div>
                  <div
                    style={{ gridRowStart: 9, gridColumnStart: 1, gridColumnEnd: 4 }}
                    className="flex items-center justify-end pr-2 text-[10px] font-mono font-semibold text-[#78350F]"
                  >
                    Лантаноидтар (57–71) →
                  </div>
                  <div
                    style={{ gridRowStart: 10, gridColumnStart: 1, gridColumnEnd: 4 }}
                    className="flex items-center justify-end pr-2 text-[10px] font-mono font-semibold text-[#713F12]"
                  >
                    Актиноидтар (89–103) →
                  </div>
                </div>
              </div>

              {/* Compact Category Legend */}
              <div className="pt-3 border-t border-[#F1ECF9] flex flex-wrap gap-2">
                {ALL_CATEGORIES.map((cat) => {
                  const meta = CATEGORY_META[cat];
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(active ? 'all' : cat)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs cursor-pointer transition-all ${
                        meta.bgClass
                      } ${meta.borderClass} ${meta.textClass} ${
                        active ? 'ring-2 ring-[#4C1D95]' : ''
                      }`}
                    >
                      <span className="font-medium">{meta.labelKk}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[680px] overflow-y-auto pr-1">
              {filteredList.length === 0 ? (
                <div className="sm:col-span-2 lg:col-span-3 py-12 text-center text-sm text-[#5B4D7A]">
                  Сүзгі шарттарына сәйкес элемент табылмады.
                </div>
              ) : (
                filteredList.map((el) => {
                  const meta = CATEGORY_META[el.category];
                  const isSelected = selectedElement.z === el.z;
                  return (
                    <button
                      key={el.z}
                      type="button"
                      onClick={() => setSelectedElement(el)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#F4F1FC] border-[#4C1D95]'
                          : 'bg-[#FAF9FE] border-[#E5DDF7] hover:border-[#C4B5FD]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-lg border flex flex-col items-center justify-center ${meta.bgClass} ${meta.borderClass}`}
                        >
                          <span className={`font-display text-sm font-extrabold ${meta.textClass}`}>
                            {el.symbol}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#170F2B]">
                            {el.z}. {el.nameKk}
                          </div>
                          <div className="text-xs text-[#5B4D7A]">{el.categoryKk}</div>
                        </div>
                      </div>
                      <div className="text-right font-mono text-xs text-[#4C1D95]">
                        <div>{el.massLabel}</div>
                        <div className="text-[11px] text-[#6B5B8D]">
                          {el.period}-п · {el.group}-т
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Right Element Information Panel */}
        <aside className="xl:col-span-4 bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 space-y-5 xl:sticky xl:top-20">
          <div className="flex items-start justify-between gap-4 border-b border-[#F1ECF9] pb-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-16 h-16 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${catMeta.bgClass} ${catMeta.borderClass}`}
              >
                <span className="font-mono text-[11px] font-bold text-[#5B4D7A]">
                  Z = {selectedElement.z}
                </span>
                <span className={`font-display text-2xl font-extrabold leading-none ${catMeta.textClass}`}>
                  {selectedElement.symbol}
                </span>
              </div>
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#170F2B]">
                  {selectedElement.nameKk}
                </h2>
                <p className="text-xs font-medium text-[#4C1D95]">{selectedElement.categoryKk}</p>
                <p className="text-xs font-mono text-[#6B5B8D] mt-0.5">
                  Ar = {selectedElement.massLabel} а.м.б.
                </p>
              </div>
            </div>
          </div>

          {/* Atomic Shell Visualization */}
          <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-semibold text-[#4C1D95]">
                БОР ҚАБАТТАРЫ ({selectedElement.shells.join(' · ')})
              </span>
              <span className="font-mono text-[#0891B2]">{selectedElement.block}-элемент</span>
            </div>
            <ElementBohrSvg element={selectedElement} />
            <div className="text-center font-mono text-xs text-[#2E1065] bg-white border border-[#E5DDF7] rounded-lg py-1.5 px-2 break-all">
              {selectedElement.electronConfiguration}
            </div>
          </div>

          {/* Key Quantitative Specs */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-3">
              <div className="text-[#6B5B8D]">Период / Топ</div>
              <div className="font-mono font-bold text-[#170F2B] mt-0.5">
                {selectedElement.period}-период · {selectedElement.group}-топ
              </div>
            </div>
            <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-3">
              <div className="text-[#6B5B8D]">Агрегаттық күйі</div>
              <div className="font-mono font-bold text-[#170F2B] mt-0.5">
                {selectedElement.stateAtSTP} (қ.ж.)
              </div>
            </div>
            <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-3">
              <div className="text-[#6B5B8D]">Электртерістілік</div>
              <div className="font-mono font-bold text-[#170F2B] mt-0.5">
                {selectedElement.electronegativity !== null
                  ? `${selectedElement.electronegativity} (Полинг)`
                  : 'Дерек жоқ'}
              </div>
            </div>
            <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-3">
              <div className="text-[#6B5B8D]">Тотығу дәрежелері</div>
              <div className="font-mono font-bold text-[#170F2B] mt-0.5">
                {selectedElement.oxidationStates}
              </div>
            </div>
          </div>

          {/* Properties & Uses */}
          <div className="space-y-3 text-sm">
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-[#4C1D95]">ҚАСИЕТТЕРІ</div>
              <p className="text-[#3E315E] leading-relaxed">{selectedElement.propertiesKk}</p>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-[#0891B2]">ҚОЛДАНЫЛУЫ</div>
              <p className="text-[#3E315E] leading-relaxed">{selectedElement.usesKk}</p>
            </div>
          </div>

          {/* 3D Constructor Action */}
          {selectedElement.z <= 36 ? (
            <button
              type="button"
              onClick={() => onOpenConstructor(selectedElement.z)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#4C1D95] text-white text-sm font-semibold hover:bg-[#3B1578] transition-colors cursor-pointer"
            >
              <Atom className="w-4 h-4 text-[#22D3EE]" />
              <span>3D Атом конструкторында ашу (Z={selectedElement.z})</span>
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] text-xs text-[#5B4D7A] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#4C1D95] shrink-0 mt-0.5" />
              <span>
                3D WebGL Атом конструкторы қазір Z = 1–36 элементтеріне оңтайландырылған. Z ={' '}
                {selectedElement.z} элементінің қабаттық құрылымы жоғарыдағы 2D Бор сызбасында
                көрсетілген.
              </span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
