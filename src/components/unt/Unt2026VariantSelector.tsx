/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Lock, Play, RotateCcw, Search } from 'lucide-react';
import {
  UNT_2026_PRACTICE_MINUTES,
  type Unt2026VariantCatalogEntry,
} from '../../data/unt2026/specification';
import {
  getUnt2026BankStats,
  UNT_2026_VARIANT_CATALOG,
} from '../../data/unt2026/variantsIndex';

export interface VariantAttemptSummary {
  variantId: string;
  score: number;
  maxScore: number;
  pct: number;
  completedAt: string;
}

export interface Unt2026VariantDraft {
  variantId: string;
  secondsLeft: number;
  currentIdx: number;
  answers: Record<string, unknown>;
  flaggedIds: string[];
  submitted: boolean;
}

interface Unt2026VariantSelectorProps {
  draftsByVariant: Record<string, Unt2026VariantDraft>;
  attemptsByVariant: Record<string, VariantAttemptSummary>;
  onLaunchVariant: (variantId: string, reset?: boolean) => void;
}

export function Unt2026VariantSelector({
  draftsByVariant,
  attemptsByVariant,
  onLaunchVariant,
}: Unt2026VariantSelectorProps) {
  const [filter, setFilter] = useState<'validated' | 'all' | 'completed'>('validated');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = getUnt2026BankStats();

  const filteredVariants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UNT_2026_VARIANT_CATALOG.filter((entry) => {
      if (filter === 'validated' && entry.status !== 'validated') return false;
      if (filter === 'completed' && !attemptsByVariant[entry.variantId]) return false;
      if (!q) return true;
      return (
        entry.labelKk.toLowerCase().includes(q) ||
        String(entry.number).includes(q) ||
        entry.focusSummaryKk.toLowerCase().includes(q)
      );
    });
  }, [filter, searchQuery, attemptsByVariant]);

  const completedCount = Object.keys(attemptsByVariant).length;

  return (
    <div className="space-y-5">
      {/* Official 2026 Specification Overview Strip */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-[#0891B2]">
              2026 РЕСМИ СПЕЦИФИКАЦИЯ ҚҰРЫЛЫМЫ · 120 НҰСҚАЛЫҚ КАТАЛОГ
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#170F2B]">
              Нұсқа таңдау (№001 – №120)
            </h2>
            <p className="text-xs sm:text-sm text-[#4C3D70]">
              №004–120 жаттығулары алғашқы үш нұсқаның сұрақтарынан құрастырылған. Әр нұсқада 40 сұрақ (1–25 бір жауапты · 26–30 ортақ контекст · 31–35 сәйкестік [2 б.] ·
              36–40 көп жауапты [2 б.]), ең жоғары 50 балл, деңгей үлесі A: 50% · B: 30% · C: 20%.
              Платформалық жаттығу таймері: {UNT_2026_PRACTICE_MINUTES} минут.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0 text-center">
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7]">
              <div className="text-[11px] text-[#6B5B8D]">Дайын нұсқа</div>
              <div className="font-mono text-lg font-bold text-[#4C1D95] tabular-nums">
                {stats.validatedVariantCount}/{stats.totalVariantSlots}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7]">
              <div className="text-[11px] text-[#6B5B8D]">Сұрақ орны</div>
              <div className="font-mono text-lg font-bold text-[#0891B2] tabular-nums">
                {stats.totalValidatedQuestions}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7]">
              <div className="text-[11px] text-[#6B5B8D]">Орындалды</div>
              <div className="font-mono text-lg font-bold text-[#170F2B] tabular-nums">
                {completedCount}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Bar + Variant Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#F1ECF9]">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F4F1FC] rounded-xl">
            <button
              type="button"
              onClick={() => setFilter('validated')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                filter === 'validated'
                  ? 'bg-white text-[#2E1065] shadow-xs'
                  : 'text-[#5B4D7A] hover:text-[#2E1065]'
              }`}
            >
              Дайын нұсқалар ({stats.validatedVariantCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                filter === 'all'
                  ? 'bg-white text-[#2E1065] shadow-xs'
                  : 'text-[#5B4D7A] hover:text-[#2E1065]'
              }`}
            >
              Барлық 120 нұсқа
            </button>
            <button
              type="button"
              onClick={() => setFilter('completed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                filter === 'completed'
                  ? 'bg-white text-[#2E1065] shadow-xs'
                  : 'text-[#5B4D7A] hover:text-[#2E1065]'
              }`}
            >
              Аяқталғандар ({completedCount})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#6B5B8D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Нұсқа № іздеу (мыс: 001, 045)..."
              aria-label="Нұсқа нөмірі немесе тақырып бойынша іздеу"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs text-[#170F2B] focus:outline-none focus:border-[#4C1D95]"
            />
          </div>
        </div>
      </div>

      {/* Variant Cards Grid */}
      {filteredVariants.length === 0 ? (
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-8 text-center text-sm text-[#5B4D7A]">
          Таңдалған сүзгі бойынша нұсқа табылмады.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredVariants.map((entry: Unt2026VariantCatalogEntry) => {
            const isReady = entry.status === 'validated';
            const prevAttempt = attemptsByVariant[entry.variantId];
            const draft = draftsByVariant[entry.variantId];
            const hasInProgress =
              isReady && draft && !draft.submitted && Object.keys(draft.answers).length > 0;

            let statusText = 'Толтырылуда (0/40)';
            let statusCls = 'text-[#6B5B8D]';
            if (isReady && prevAttempt) {
              statusText = 'Аяқталды';
              statusCls = 'text-emerald-700';
            } else if (hasInProgress) {
              statusText = 'Жалғасуда';
              statusCls = 'text-[#0891B2]';
            } else if (isReady) {
              statusText = 'Дайын (40 сұрақ)';
              statusCls = 'text-[#4C1D95]';
            }

            return (
              <div
                key={entry.variantId}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                  isReady
                    ? 'bg-white border-[#DDD6FE] hover:border-[#4C1D95]'
                    : 'bg-[#FAF9FE] border-[#E5DDF7] opacity-85'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-[#170F2B] tabular-nums">
                      {entry.labelKk}
                    </span>
                    <span className={`font-semibold whitespace-nowrap ${statusCls}`}>
                      {statusText}
                    </span>
                  </div>

                  <p className="text-xs text-[#4C3D70] leading-relaxed line-clamp-2 min-h-[2.25rem]">
                    {entry.focusSummaryKk}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-[#6B5B8D] tabular-nums">
                    <span>40 сұрақ · 50 б.</span>
                    <span aria-hidden="true">·</span>
                    <span>A:50% B:30% C:20%</span>
                  </div>

                  {prevAttempt && (
                    <div className="pt-1 flex items-center justify-between text-xs border-t border-[#F1ECF9]">
                      <span className="text-[#5B4D7A] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Соңғы нәтиже:
                      </span>
                      <span className="font-mono font-bold text-[#0891B2] tabular-nums">
                        {prevAttempt.score} / {prevAttempt.maxScore} ({prevAttempt.pct}%)
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#F1ECF9] flex items-center gap-2">
                  {isReady ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onLaunchVariant(entry.variantId, false)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] transition-colors cursor-pointer"
                      >
                        {hasInProgress ? (
                          <>
                            <Clock className="w-3.5 h-3.5 text-[#22D3EE]" />
                            <span>Жалғастыру</span>
                          </>
                        ) : prevAttempt ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5 text-[#22D3EE]" />
                            <span>Қайта тапсыру</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 text-[#22D3EE]" />
                            <span>Бастау</span>
                          </>
                        )}
                      </button>
                      {hasInProgress && (
                        <button
                          type="button"
                          onClick={() => onLaunchVariant(entry.variantId, true)}
                          aria-label={`${entry.labelKk} жаңадан бастау`}
                          title="Нұсқаны жаңадан бастау"
                          className="p-2 rounded-lg border border-[#DDD6FE] text-[#4C3D70] hover:border-[#4C1D95] cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5DDF7] bg-white text-[11px] font-medium text-[#6B5B8D]">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>Қоры толықтырылуда</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
