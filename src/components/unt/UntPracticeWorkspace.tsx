/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  FileText,
  Layers,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import {
  UNT_DIFFICULTY_LABELS,
  UNT_FORMAT_LABELS,
  UNT_QUESTION_BANK,
  UNT_TOPICS,
  type UntQuestion,
  type UntTopicId,
} from '../../data/untBank';
import {
  analyzeUntExam,
  getQuestionDifficulty,
  getQuestionFormat,
  gradeUntQuestion,
  isUntQuestionAnswered,
  type UntAnswerValue,
} from '../../chemistry/untExamEngine';
import { UNT_2026_PRACTICE_MINUTES } from '../../data/unt2026/specification';
import {
  getUnt2026BankStats,
  getValidatedVariantQuestions,
  UNT_2026_VARIANT_CATALOG,
} from '../../data/unt2026/variantsIndex';
import {
  Unt2026VariantSelector,
  type Unt2026VariantDraft,
  type VariantAttemptSummary,
} from './Unt2026VariantSelector';
import { Unt2026ExamRunner } from './Unt2026ExamRunner';

interface UntPracticeWorkspaceProps {
  authToken: string | null;
}

interface UntHistoryEntry {
  id: string;
  modeKk: string;
  score: number;
  total: number;
  accuracyPct: number;
  weakestTopicKk: string | null;
  createdAt: string;
}

const GUEST_UNT_KEY = 'chem_ai_crush_unt_history_v1';
const UNT2026_DRAFTS_KEY = 'chem_ai_crush_unt2026_drafts_v1';
const UNT2026_ATTEMPTS_KEY = 'chem_ai_crush_unt2026_attempts_v1';

/** Maps 2026 19-topic IDs to preserved Topic Practice 6 buckets */
function mapUnt2026TopicToPracticeTopic(topicId: string): UntTopicId {
  if (topicId === 't01_atom' || topicId === 't02_periodic') return 'atom_periodic';
  if (topicId === 't03_bonding') return 'bonding';
  if (topicId === 't04_thermo' || topicId === 't05_kinetics' || topicId === 't06_equilibrium') {
    return 'kinetics';
  }
  if (topicId === 't07_stoich' || topicId === 't08_oleum' || topicId === 't09_ed_pH') {
    return 'stoichiometry';
  }
  if (
    topicId === 't16_hydrocarbons' ||
    topicId === 't17_oxygen_org' ||
    topicId === 't18_bio_org' ||
    topicId === 't19_polymers_formula'
  ) {
    return 'organic';
  }
  return 'inorganic';
}

function createFreshVariantDraft(variantId: string): Unt2026VariantDraft {
  return {
    variantId,
    secondsLeft: UNT_2026_PRACTICE_MINUTES * 60,
    currentIdx: 0,
    answers: {},
    flaggedIds: [],
    submitted: false,
  };
}

export function UntPracticeWorkspace({ authToken }: UntPracticeWorkspaceProps) {
  const [mode, setMode] = useState<'variants2026' | 'topic'>('variants2026');
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);

  // Preserved Topic Practice state
  const [selectedTopic, setSelectedTopic] = useState<UntTopicId | 'all'>('all');
  const [topicAnswers, setTopicAnswers] = useState<Record<string, UntAnswerValue>>({});
  const [topicSubmitted, setTopicSubmitted] = useState(false);

  // UNT 2026 Drafts & Completed Variant Attempts
  const [draftsByVariant, setDraftsByVariant] = useState<Record<string, Unt2026VariantDraft>>(
    () => {
      if (typeof window === 'undefined') return {};
      try {
        const raw = window.localStorage.getItem(UNT2026_DRAFTS_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    },
  );

  const [attemptsByVariant, setAttemptsByVariant] = useState<
    Record<string, VariantAttemptSummary>
  >(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(UNT2026_ATTEMPTS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [history, setHistory] = useState<UntHistoryEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(GUEST_UNT_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(UNT2026_DRAFTS_KEY, JSON.stringify(draftsByVariant));
    } catch {
      // ignore storage errors
    }
  }, [draftsByVariant]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(UNT2026_ATTEMPTS_KEY, JSON.stringify(attemptsByVariant));
    } catch {
      // ignore storage errors
    }
  }, [attemptsByVariant]);

  useEffect(() => {
    if (!authToken) return;
    fetch('/api/progress', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.unt && Array.isArray(data.unt)) {
          setHistory(data.unt);
        }
      })
      .catch(() => {});
  }, [authToken]);

  const recordAttempt = (
    modeKk: string,
    score: number,
    total: number,
    accuracyPct: number,
    weakestTopicKk: string | null,
  ) => {
    const entry: UntHistoryEntry = {
      id: `unt-${Date.now()}`,
      modeKk,
      score,
      total,
      accuracyPct,
      weakestTopicKk,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [entry, ...history].slice(0, 20);
    setHistory(nextHistory);
    try {
      window.localStorage.setItem(GUEST_UNT_KEY, JSON.stringify(nextHistory));
    } catch {
      // ignore
    }

    if (authToken) {
      fetch('/api/progress/unt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(entry),
      }).catch(() => {});
    }
  };

  // Topic Practice computation
  const topicQuestions = useMemo(() => {
    if (selectedTopic === 'all') return UNT_QUESTION_BANK;
    return UNT_QUESTION_BANK.filter((q) => q.topic === selectedTopic);
  }, [selectedTopic]);

  const topicAnalysis = useMemo(
    () => analyzeUntExam(topicQuestions, topicAnswers),
    [topicQuestions, topicAnswers],
  );

  const topicAnsweredCount = useMemo(
    () => topicQuestions.filter((q) => isUntQuestionAnswered(q, topicAnswers[q.id])).length,
    [topicQuestions, topicAnswers],
  );

  const updateTopicAnswer = (q: UntQuestion, nextVal: UntAnswerValue) => {
    if (topicSubmitted) return;
    setTopicAnswers((prev) => ({ ...prev, [q.id]: nextVal }));
  };

  const toggleTopicMulti = (q: UntQuestion, optIdx: number) => {
    const cur = topicAnswers[q.id];
    const arr = Array.isArray(cur) ? cur : [];
    const next = arr.includes(optIdx) ? arr.filter((i) => i !== optIdx) : [...arr, optIdx];
    updateTopicAnswer(q, next);
  };

  const handleSubmitTopic = () => {
    setTopicSubmitted(true);
    const label =
      selectedTopic === 'all'
        ? `Тақырыптық жаттығу (${topicQuestions.length} сұрақ)`
        : UNT_TOPICS[selectedTopic];
    recordAttempt(
      label,
      topicAnalysis.totalCorrect,
      topicAnalysis.totalQuestions,
      topicAnalysis.pct,
      topicAnalysis.weakestTopicKk,
    );
  };

  // UNT 2026 Variant Handlers
  const handleLaunchVariant = (variantId: string, reset = false) => {
    const questions = getValidatedVariantQuestions(variantId);
    if (!questions) return;

    setDraftsByVariant((prev) => {
      const existing = prev[variantId];
      if (!existing || reset || existing.submitted) {
        return { ...prev, [variantId]: createFreshVariantDraft(variantId) };
      }
      return prev;
    });
    setActiveVariantId(variantId);
    setMode('variants2026');
  };

  const handlePracticeWeakTopics = (weakTopicIds: string[]) => {
    const firstMapped =
      weakTopicIds.length > 0 ? mapUnt2026TopicToPracticeTopic(weakTopicIds[0]) : 'all';
    setSelectedTopic(firstMapped);
    setTopicAnswers({});
    setTopicSubmitted(false);
    setActiveVariantId(null);
    setMode('topic');
  };

  const activeVariantQuestions = activeVariantId
    ? getValidatedVariantQuestions(activeVariantId)
    : null;
  const activeVariantMeta = activeVariantId
    ? UNT_2026_VARIANT_CATALOG.find((v) => v.variantId === activeVariantId)
    : null;

  const bankStats = getUnt2026BankStats();

  const renderTopicInputs = (q: UntQuestion) => {
    const format = getQuestionFormat(q);
    const ans = topicAnswers[q.id];

    if (format === 'numeric') {
      const strVal = typeof ans === 'string' ? ans : '';
      return (
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[#4C3D70]">
            Есептелген сандық жауапты енгізіңіз {q.unitKk ? `(${q.unitKk})` : ''}:
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              inputMode="decimal"
              disabled={topicSubmitted}
              value={strVal}
              onChange={(e) => updateTopicAnswer(q, e.target.value)}
              placeholder="Мысалы: 11.2"
              className="w-48 px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm font-bold text-[#170F2B] focus:outline-none focus:border-[#4C1D95] disabled:opacity-75"
            />
            {q.unitKk && (
              <span className="text-xs font-mono font-semibold text-[#6B5B8D]">{q.unitKk}</span>
            )}
            {topicSubmitted && (
              <span className="text-xs font-mono font-bold text-[#0891B2]">
                Дұрыс жауап: {q.numericAnswer} {q.unitKk ?? ''}
              </span>
            )}
          </div>
        </div>
      );
    }

    if (format === 'multi') {
      const selectedArr = Array.isArray(ans) ? ans : [];
      const correctArr = q.correctIndices ?? [];
      return (
        <div className="space-y-2">
          <div className="text-[11px] font-mono font-semibold text-[#4C1D95]">
            Бірнеше дұрыс жауапты белгілеңіз:
          </div>
          <div className="grid grid-cols-1 gap-2">
            {q.optionsKk.map((opt, optIdx) => {
              const selected = selectedArr.includes(optIdx);
              const isRightOpt = correctArr.includes(optIdx);
              let cls = 'bg-[#FAF9FE] border-[#E5DDF7] text-[#2E1065] hover:border-[#4C1D95]';

              if (!topicSubmitted && selected) {
                cls = 'bg-[#4C1D95] border-[#4C1D95] text-white';
              } else if (topicSubmitted) {
                if (isRightOpt && selected) {
                  cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                } else if (isRightOpt && !selected) {
                  cls = 'bg-cyan-50 border-cyan-500 text-cyan-950 font-semibold';
                } else if (selected && !isRightOpt) {
                  cls = 'bg-red-50 border-red-400 text-red-900';
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={topicSubmitted}
                  onClick={() => toggleTopicMulti(q, optIdx)}
                  className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm cursor-pointer disabled:cursor-default flex items-center gap-2.5 ${cls}`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-mono shrink-0 ${
                      selected
                        ? topicSubmitted
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white text-[#4C1D95] border-white font-bold'
                        : 'border-[#C4B5FD] bg-white'
                    }`}
                  >
                    {selected ? '✓' : ''}
                  </span>
                  <span className="font-mono font-bold mr-1">
                    {['A', 'B', 'C', 'D', 'E', 'F'][optIdx]}.
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    const chosenIdx = typeof ans === 'number' ? ans : -1;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {q.optionsKk.map((opt, optIdx) => {
          const selected = chosenIdx === optIdx;
          const rightOpt = q.correctIndex === optIdx;
          let cls = 'bg-[#FAF9FE] border-[#E5DDF7] text-[#2E1065] hover:border-[#4C1D95]';

          if (!topicSubmitted && selected) {
            cls = 'bg-[#4C1D95] border-[#4C1D95] text-white';
          } else if (topicSubmitted) {
            if (rightOpt) {
              cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
            } else if (selected && !rightOpt) {
              cls = 'bg-red-50 border-red-400 text-red-900';
            }
          }

          return (
            <button
              key={optIdx}
              type="button"
              disabled={topicSubmitted}
              onClick={() => updateTopicAnswer(q, optIdx)}
              className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm cursor-pointer disabled:cursor-default ${cls}`}
            >
              <span className="font-mono font-bold mr-2">
                {['A', 'B', 'C', 'D'][optIdx]}.
              </span>
              {opt}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header & Top Mode Switcher */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-mono text-[#0891B2] font-semibold">
            CHEM UNT · 2026 СПЕЦИФИКАЦИЯ · {bankStats.validatedVariantCount}/{bankStats.totalVariantSlots} НҰСҚА ({bankStats.totalValidatedQuestions} СҰРАҚ) + {UNT_QUESTION_BANK.length} ТАҚЫРЫПТЫҚ СҰРАҚ
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
            ҰБТ-2026 емтихан орталығы және тақырыптық жаттығу
          </h1>
          <p className="text-sm text-[#5B4D7A]">
            40 сұрақ · 50 баллдық ресми 2026 нұсқа форматы (сәйкестік, көп жауапты, контекст,
            олеум және пластинка есептері) немесе тақырыптар бойынша бөлек жаттығу.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMode('variants2026')}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
              mode === 'variants2026'
                ? 'bg-[#4C1D95] text-white'
                : 'bg-[#F4F1FC] text-[#4C3D70] hover:bg-[#EDE9FE]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>ҰБТ-2026 Нұсқалары (001–120)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveVariantId(null);
              setMode('topic');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
              mode === 'topic'
                ? 'bg-[#0891B2] text-white'
                : 'bg-[#ECFEFF] border border-[#67E8F9] text-[#155E75] hover:bg-[#CFFAFE]'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Тақырыптық жаттығу ({UNT_QUESTION_BANK.length})</span>
          </button>
        </div>
      </div>

      {/* MODE 1: 2026 UNT 120-VARIANT CATALOG OR ACTIVE 40-Q EXAM RUNNER */}
      {mode === 'variants2026' && (
        <>
          {activeVariantId && activeVariantQuestions && activeVariantMeta ? (
            <Unt2026ExamRunner
              variantId={activeVariantId}
              variantLabelKk={activeVariantMeta.labelKk}
              questions={activeVariantQuestions}
              draft={draftsByVariant[activeVariantId] ?? createFreshVariantDraft(activeVariantId)}
              onUpdateDraft={(updater) =>
                setDraftsByVariant((prev) => {
                  const cur = prev[activeVariantId] ?? createFreshVariantDraft(activeVariantId);
                  const next = typeof updater === 'function' ? updater(cur) : updater;
                  return { ...prev, [activeVariantId]: next };
                })
              }
              onBackToCatalog={() => setActiveVariantId(null)}
              onRetryVariant={() => handleLaunchVariant(activeVariantId, true)}
              onExamSubmitted={(score, maxScore, pct, weakestTopicKk) => {
                setAttemptsByVariant((prev) => ({
                  ...prev,
                  [activeVariantId]: {
                    variantId: activeVariantId,
                    score,
                    maxScore,
                    pct,
                    completedAt: new Date().toISOString(),
                  },
                }));
                recordAttempt(
                  `ҰБТ-2026 · ${activeVariantMeta.labelKk} (40 сұрақ)`,
                  score,
                  maxScore,
                  pct,
                  weakestTopicKk,
                );
              }}
              onPracticeWeakTopics={handlePracticeWeakTopics}
            />
          ) : (
            <div className="space-y-6">
              <Unt2026VariantSelector
                draftsByVariant={draftsByVariant}
                attemptsByVariant={attemptsByVariant}
                onLaunchVariant={handleLaunchVariant}
              />

              {/* Recent Progress History Strip below variant selector */}
              {history.length > 0 && (
                <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2 font-display text-base font-bold text-[#170F2B]">
                    <BarChart3 className="w-4 h-4 text-[#4C1D95]" />
                    <h2>Соңғы талпыныстар тарихы</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {history.slice(0, 6).map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 font-bold text-[#170F2B]">
                          <span className="truncate">{item.modeKk}</span>
                          <span className="font-mono text-[#0891B2] shrink-0 tabular-nums">
                            {item.score}/{item.total} ({item.accuracyPct}%)
                          </span>
                        </div>
                        {item.weakestTopicKk && (
                          <div className="text-[11px] text-amber-800 truncate">
                            Күшейту қажет: {item.weakestTopicKk}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* MODE 2: PRESERVED TOPIC PRACTICE */}
      {mode === 'topic' && (
        <>
          <div className="bg-white border border-[#E5DDF7] rounded-2xl p-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedTopic('all');
                setTopicAnswers({});
                setTopicSubmitted(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                selectedTopic === 'all'
                  ? 'bg-[#2E1065] text-white'
                  : 'bg-[#FAF9FE] border border-[#E5DDF7] text-[#4C3D70]'
              }`}
            >
              Барлық тақырыптар ({UNT_QUESTION_BANK.length})
            </button>
            {(Object.entries(UNT_TOPICS) as Array<[UntTopicId, string]>).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSelectedTopic(id);
                  setTopicAnswers({});
                  setTopicSubmitted(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  selectedTopic === id
                    ? 'bg-[#4C1D95] text-white'
                    : 'bg-[#FAF9FE] border border-[#E5DDF7] text-[#4C3D70] hover:border-[#4C1D95]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-4">
              {topicSubmitted && (
                <div className="bg-white border border-[#0891B2] rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono font-semibold text-[#0891B2]">
                        ТАҚЫРЫПТЫҚ ТЕСТ НӘТИЖЕСІ
                      </div>
                      <h2 className="font-display text-2xl font-extrabold text-[#170F2B]">
                        {topicAnalysis.totalCorrect} / {topicAnalysis.totalQuestions} дұрыс (
                        {topicAnalysis.pct}%)
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTopicAnswers({});
                        setTopicSubmitted(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Қайта бастау</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {topicAnalysis.topicBreakdown.map((tb) => (
                      <div
                        key={tb.id}
                        className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#170F2B]">{tb.topicKk}</span>
                          <span className="font-mono font-bold text-[#4C1D95] tabular-nums">
                            {tb.correct}/{tb.total} ({tb.pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#EDE9FE] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              tb.pct >= 70 ? 'bg-[#0891B2]' : 'bg-amber-500'
                            }`}
                            style={{ width: `${tb.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {topicQuestions.map((q, idx) => {
                const { isCorrect } = gradeUntQuestion(q, topicAnswers[q.id]);
                const diff = getQuestionDifficulty(q);
                const fmt = getQuestionFormat(q);

                return (
                  <div
                    key={q.id}
                    className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-3.5"
                  >
                    {q.contextTextKk && (
                      <div className="p-4 rounded-xl bg-[#F4F1FC] border border-[#DDD6FE] space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#4C1D95]">
                          <FileText className="w-3.5 h-3.5" />
                          <span>{q.contextTitleKk}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#2E1065] leading-relaxed">
                          {q.contextTextKk}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm sm:text-base font-bold text-[#170F2B] flex-1">
                        <span className="font-mono text-[#0891B2] mr-2 tabular-nums">
                          {idx + 1}.
                        </span>
                        {q.promptKk}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#6B5B8D] shrink-0">
                        <span>{UNT_DIFFICULTY_LABELS[diff]}</span>
                        <span>·</span>
                        <span>{UNT_FORMAT_LABELS[fmt]}</span>
                      </div>
                    </div>

                    {renderTopicInputs(q)}

                    {topicSubmitted && (
                      <div
                        className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                          isCorrect
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                            : 'bg-amber-50 border border-amber-200 text-amber-950'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <strong>{isCorrect ? 'Дұрыс!' : 'Талдау:'}</strong> {q.explanationKk}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {!topicSubmitted && (
                <div className="bg-white border border-[#E5DDF7] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono text-[#5B4D7A] tabular-nums">
                    Белгіленді: {topicAnsweredCount} / {topicQuestions.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleSubmitTopic}
                    className="px-6 py-3 rounded-xl bg-[#4C1D95] text-white text-sm font-semibold hover:bg-[#3B1578] cursor-pointer"
                  >
                    Аяқтау және тексеру
                  </button>
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
              <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 font-display text-base font-bold text-[#170F2B]">
                  <Target className="w-4 h-4 text-[#0891B2]" />
                  <h2>Ағымдағы бақылау</h2>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7]">
                    <div className="text-[#6B5B8D]">Сұрақ саны</div>
                    <div className="font-mono text-lg font-bold text-[#170F2B] tabular-nums">
                      {topicQuestions.length}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7]">
                    <div className="text-[#6B5B8D]">Жауап берілді</div>
                    <div className="font-mono text-lg font-bold text-[#4C1D95] tabular-nums">
                      {topicAnsweredCount}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#5B4D7A]">
                  {authToken
                    ? 'Аккаунтқа кіргенсіз: нәтижелеріңіз серверлік базаға сақталады.'
                    : 'Қонақ режимі: нәтижелер браузер жадына сақталады.'}
                </p>
              </div>

              <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 font-display text-base font-bold text-[#170F2B]">
                  <BarChart3 className="w-4 h-4 text-[#4C1D95]" />
                  <h2>Жеке прогресс тарихы</h2>
                </div>
                {history.length === 0 ? (
                  <p className="text-xs text-[#6B5B8D]">
                    Әзірге аяқталған талпыныстар жоқ. Тестті аяқтаған соң талдау осында сақталады.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[360px] overflow-y-auto">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 font-bold text-[#170F2B]">
                          <span className="truncate">{item.modeKk}</span>
                          <span className="font-mono text-[#0891B2] shrink-0 tabular-nums">
                            {item.score}/{item.total} ({item.accuracyPct}%)
                          </span>
                        </div>
                        {item.weakestTopicKk && (
                          <div className="text-[11px] text-amber-800">
                            Күшейту қажет: {item.weakestTopicKk}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
