/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Flag,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import {
  UNT_2026_DIFFICULTY_META,
  UNT_2026_MAX_SCORE,
  UNT_2026_PRACTICE_MINUTES,
  UNT_2026_TOPICS,
  type Unt2026Question,
} from '../../data/unt2026/specification';
import {
  analyzeUnt2026Exam,
  gradeUnt2026Question,
  isUnt2026QuestionAnswered,
  type Unt2026AnswerValue,
} from '../../chemistry/unt2026Engine';
import type { Unt2026VariantDraft } from './Unt2026VariantSelector';

interface Unt2026ExamRunnerProps {
  variantId: string;
  variantLabelKk: string;
  questions: Unt2026Question[];
  draft: Unt2026VariantDraft;
  onUpdateDraft: (
    updater: Unt2026VariantDraft | ((prev: Unt2026VariantDraft) => Unt2026VariantDraft),
  ) => void;
  onBackToCatalog: () => void;
  onRetryVariant: () => void;
  onExamSubmitted: (score: number, maxScore: number, pct: number, weakestTopicKk: string | null) => void;
  onPracticeWeakTopics: (weakTopicIds: string[]) => void;
}

const LETTERS_4 = ['A', 'B', 'C', 'D'] as const;
const LETTERS_6 = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

const QUESTION_TYPE_LABELS: Record<Unt2026Question['questionType'], string> = {
  single: 'Бір жауапты (1 б.)',
  context_single: 'Контексттік (1 б.)',
  matching: 'Сәйкестендіру (2 б.)',
  multi: 'Көп жауапты (2 б.)',
};

function formatTimer(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function Unt2026ExamRunner({
  variantLabelKk,
  questions,
  draft,
  onUpdateDraft,
  onBackToCatalog,
  onRetryVariant,
  onExamSubmitted,
  onPracticeWeakTopics,
}: Unt2026ExamRunnerProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>('all');

  const typedAnswers = draft.answers as Record<string, Unt2026AnswerValue>;
  const topicTitleMap = useMemo(
    () => Object.fromEntries(UNT_2026_TOPICS.map((t) => [t.id, t.titleKk])),
    [],
  );

  // Countdown tick while exam is active and unsubmitted (functional updater prevents clobbering clicks)
  useEffect(() => {
    if (draft.submitted) return;
    const timer = window.setInterval(() => {
      onUpdateDraft((prev) => ({
        ...prev,
        secondsLeft: Math.max(0, prev.secondsLeft - 1),
      }));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.submitted, draft.variantId]);

  const analysis = useMemo(
    () => analyzeUnt2026Exam(questions, typedAnswers),
    [questions, typedAnswers],
  );

  // Auto-submit if countdown hits 0
  useEffect(() => {
    if (!draft.submitted && draft.secondsLeft === 0) {
      finalizeExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.secondsLeft, draft.submitted]);

  const answeredCount = useMemo(
    () => questions.filter((q) => isUnt2026QuestionAnswered(q, typedAnswers[q.id])).length,
    [questions, typedAnswers],
  );

  const finalizeExam = () => {
    setShowConfirm(false);
    if (draft.submitted) return;
    onUpdateDraft((prev) => ({ ...prev, submitted: true }));
    onExamSubmitted(
      analysis.totalPoints,
      analysis.maxPoints,
      analysis.pct,
      analysis.weakestTopics[0]?.titleKk ?? null,
    );
  };

  const setQuestionAnswer = (qId: string, val: Unt2026AnswerValue) => {
    if (draft.submitted) return;
    onUpdateDraft((prev) => ({
      ...prev,
      answers: { ...prev.answers, [qId]: val },
    }));
  };

  const setMatchingPairAnswer = (qId: string, leftPos: 0 | 1, rightIdx: number) => {
    if (draft.submitted) return;
    onUpdateDraft((prev) => {
      const existing = prev.answers[qId];
      const pair: [number | null, number | null] =
        Array.isArray(existing) && existing.length === 2
          ? [
              typeof existing[0] === 'number' ? existing[0] : null,
              typeof existing[1] === 'number' ? existing[1] : null,
            ]
          : [null, null];
      pair[leftPos] = rightIdx;
      return {
        ...prev,
        answers: { ...prev.answers, [qId]: pair },
      };
    });
  };

  const toggleMultiOption = (qId: string, optIdx: number) => {
    if (draft.submitted) return;
    onUpdateDraft((prev) => {
      const existing = prev.answers[qId];
      const arr: number[] = Array.isArray(existing)
        ? (existing as ReadonlyArray<number | null>).filter((x): x is number => typeof x === 'number')
        : [];
      const next: number[] = arr.includes(optIdx)
        ? arr.filter((i) => i !== optIdx)
        : [...arr, optIdx];
      return {
        ...prev,
        answers: { ...prev.answers, [qId]: next },
      };
    });
  };

  const toggleFlag = (qId: string) => {
    onUpdateDraft((prev) => {
      const exists = prev.flaggedIds.includes(qId);
      return {
        ...prev,
        flaggedIds: exists
          ? prev.flaggedIds.filter((id) => id !== qId)
          : [...prev.flaggedIds, qId],
      };
    });
  };

  const currentQuestion = questions[draft.currentIdx] ?? questions[0];

  const renderQuestionInputs = (q: Unt2026Question, readOnly: boolean) => {
    const ans = typedAnswers[q.id];

    // 1. Single or Shared-Context Single (Q1–30)
    if (q.questionType === 'single' || q.questionType === 'context_single') {
      const chosenIdx = typeof ans === 'number' ? ans : -1;
      const opts = q.optionsKk ?? [];
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {opts.map((opt, optIdx) => {
            const selected = chosenIdx === optIdx;
            const isRight = q.correctIndex === optIdx;
            let cls = 'bg-[#FAF9FE] border-[#E5DDF7] text-[#2E1065] hover:border-[#4C1D95]';

            if (!readOnly && selected) {
              cls = 'bg-[#4C1D95] border-[#4C1D95] text-white';
            } else if (readOnly) {
              if (isRight) {
                cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
              } else if (selected && !isRight) {
                cls = 'bg-red-50 border-red-400 text-red-900';
              }
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={readOnly}
                onClick={() => setQuestionAnswer(q.id, optIdx)}
                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm cursor-pointer disabled:cursor-default transition-colors ${cls}`}
              >
                <span className="font-mono font-bold mr-2">{LETTERS_4[optIdx]}.</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      );
    }

    // 2. Matching (Q31–35: 2 left statements × 4 right choices A–D)
    if (q.questionType === 'matching' && q.matching) {
      const pairAns: [number | null, number | null] =
        Array.isArray(ans) && ans.length === 2
          ? [ans[0] ?? null, ans[1] ?? null]
          : [null, null];

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3.5 rounded-xl bg-[#F4F1FC] border border-[#DDD6FE]">
            {q.matching.rightOptionsKk.map((rightText, rIdx) => (
              <div key={rIdx} className="text-xs text-[#2E1065] flex items-start gap-2">
                <span className="font-mono font-bold text-[#4C1D95] shrink-0">
                  {LETTERS_4[rIdx]}.
                </span>
                <span>{rightText}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            {([0, 1] as const).map((leftIdx) => {
              const chosenRight = pairAns[leftIdx];
              const expectedRight = q.matching!.correctRightIndices[leftIdx];

              return (
                <div
                  key={leftIdx}
                  className="rounded-xl border border-[#E5DDF7] bg-[#FAF9FE] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="text-xs sm:text-sm font-semibold text-[#170F2B]">
                    {q.matching!.leftItemsKk[leftIdx]}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {LETTERS_4.map((letter, rIdx) => {
                      const isPicked = chosenRight === rIdx;
                      const isCorrectRight = expectedRight === rIdx;

                      let cls =
                        'bg-white border-[#DDD6FE] text-[#2E1065] hover:border-[#4C1D95]';
                      if (!readOnly && isPicked) {
                        cls = 'bg-[#4C1D95] border-[#4C1D95] text-white';
                      } else if (readOnly) {
                        if (isCorrectRight) {
                          cls = 'bg-emerald-600 border-emerald-600 text-white';
                        } else if (isPicked && !isCorrectRight) {
                          cls = 'bg-red-500 border-red-500 text-white';
                        }
                      }

                      return (
                        <button
                          key={letter}
                          type="button"
                          disabled={readOnly}
                          aria-label={`${leftIdx + 1}-сөйлем үшін ${letter} жауабын таңдау`}
                          onClick={() => setMatchingPairAnswer(q.id, leftIdx, rIdx)}
                          className={`w-10 h-9 rounded-lg border font-mono text-xs font-bold cursor-pointer disabled:cursor-default transition-colors ${cls}`}
                        >
                          {letter}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // 3. Multiple Correct Answers (Q36–40: 6 options A–F)
    const selectedArr = Array.isArray(ans)
      ? ans.filter((x): x is number => typeof x === 'number')
      : [];
    const expectedArr = q.correctIndices ?? [];
    const opts = q.optionsKk ?? [];

    return (
      <div className="space-y-2.5">
        <div className="text-[11px] font-mono font-semibold text-[#4C1D95]">
          {q.scoringRuleKk}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {opts.map((opt, optIdx) => {
            const selected = selectedArr.includes(optIdx);
            const isRight = expectedArr.includes(optIdx);
            let cls = 'bg-[#FAF9FE] border-[#E5DDF7] text-[#2E1065] hover:border-[#4C1D95]';

            if (!readOnly && selected) {
              cls = 'bg-[#4C1D95] border-[#4C1D95] text-white';
            } else if (readOnly) {
              if (isRight && selected) {
                cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
              } else if (isRight && !selected) {
                cls = 'bg-cyan-50 border-cyan-500 text-cyan-950 font-semibold';
              } else if (selected && !isRight) {
                cls = 'bg-red-50 border-red-400 text-red-900';
              }
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={readOnly}
                onClick={() => toggleMultiOption(q.id, optIdx)}
                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm cursor-pointer disabled:cursor-default flex items-center gap-2.5 transition-colors ${cls}`}
              >
                <span
                  className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-mono shrink-0 ${
                    selected
                      ? readOnly
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white text-[#4C1D95] border-white font-bold'
                      : 'border-[#C4B5FD] bg-white'
                  }`}
                >
                  {selected ? '✓' : ''}
                </span>
                <span className="font-mono font-bold mr-0.5">{LETTERS_6[optIdx]}.</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const reviewedItems = useMemo(() => {
    if (!draft.submitted) return [];
    return questions
      .map((q) => ({
        q,
        graded: gradeUnt2026Question(q, typedAnswers[q.id]),
      }))
      .filter((item) => {
        if (reviewFilter === 'wrong') return !item.graded.isFullCorrect;
        if (reviewFilter === 'correct') return item.graded.isFullCorrect;
        return true;
      });
  }, [draft.submitted, questions, typedAnswers, reviewFilter]);

  if (draft.submitted) {
    return (
      <div className="space-y-6">
        {/* Graded Summary Card (out of 50 points) */}
        <div className="bg-white border border-[#0891B2] rounded-2xl p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#F1ECF9] pb-4">
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-[#0891B2]">
                ҰБТ-2026 НӘТИЖЕСІ · {variantLabelKk} · {questions.length} СҰРАҚ
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B] tabular-nums">
                {analysis.totalPoints} / {UNT_2026_MAX_SCORE} балл ({analysis.pct}%)
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#4C3D70]">
                <span className="text-emerald-700 font-semibold">
                  Толық дұрыс: {analysis.fullCorrectCount}
                </span>
                <span>·</span>
                <span className="text-[#0891B2] font-semibold">
                  Жартылай балл (1/2): {analysis.partialCount}
                </span>
                <span>·</span>
                <span className="text-red-700 font-semibold">Қате: {analysis.wrongCount}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {analysis.weakestTopics.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onPracticeWeakTopics(analysis.weakestTopics.map((w) => w.topicId))
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0891B2] text-white text-xs sm:text-sm font-semibold hover:bg-[#0E7490] cursor-pointer"
                >
                  <Target className="w-4 h-4" />
                  <span>Қате жіберілген тақырыптарды қайта жаттығу</span>
                </button>
              )}
              <button
                type="button"
                onClick={onRetryVariant}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B1578] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Нұсқаны қайта тапсыру</span>
              </button>
              <button
                type="button"
                onClick={onBackToCatalog}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DDD6FE] text-[#2E1065] text-xs sm:text-sm font-semibold hover:bg-[#F4F1FC] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>120 нұсқа каталогы</span>
              </button>
            </div>
          </div>

          {/* Section Breakdown (6 Sections) */}
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#170F2B]">
              Мазмұндық бөлімдер бойынша талдау
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {analysis.sectionBreakdown.map((sec) => (
                <div
                  key={sec.sectionId}
                  className="p-3.5 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#170F2B] leading-snug">
                      {sec.titleKk}
                    </span>
                    <span className="font-mono font-bold text-[#4C1D95] tabular-nums shrink-0">
                      {sec.earnedPoints}/{sec.maxPoints} б. ({sec.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#EDE9FE] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        sec.pct >= 70 ? 'bg-[#0891B2]' : 'bg-amber-500'
                      }`}
                      style={{ width: `${sec.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Difficulty Breakdown */}
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#170F2B]">
              Күрделілік деңгейлері бойынша нәтиже (A: 50% · B: 30% · C: 20%)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {analysis.difficultyBreakdown.map((db) => (
                <div
                  key={db.difficulty}
                  className="p-3.5 rounded-xl bg-white border border-[#E5DDF7] flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-[#2E1065]">
                    {db.labelKk} ({db.questionCount} сұрақ)
                  </span>
                  <span className="font-mono font-bold text-[#0891B2] tabular-nums">
                    {db.earnedPoints}/{db.maxPoints} б. ({db.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Question-by-Question Review & Worked Solutions */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-[#170F2B]">
              Барлық сұрақтардың шешімі мен қадамдық талдауы ({reviewedItems.length})
            </h3>
            <div className="flex gap-1.5 p-1 rounded-xl bg-[#EDE9FE]">
              {[
                { id: 'all' as const, label: 'Барлығы' },
                { id: 'wrong' as const, label: 'Қате және жартылай' },
                { id: 'correct' as const, label: 'Толық дұрыс' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setReviewFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    reviewFilter === f.id
                      ? 'bg-white text-[#2E1065] shadow-xs'
                      : 'text-[#5B4D7A]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {reviewedItems.map(({ q, graded }) => (
            <div
              key={q.id}
              className="bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-3"
            >
              {q.contextTextKk && (
                <div className="p-3.5 rounded-xl bg-[#F4F1FC] border border-[#DDD6FE] space-y-1">
                  <div className="text-[11px] font-mono font-bold text-[#4C1D95]">
                    {q.contextTitleKk}
                  </div>
                  <p className="text-xs text-[#2E1065] leading-relaxed">{q.contextTextKk}</p>
                </div>
              )}

              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 flex-1">
                  <div className="text-[11px] font-mono text-[#6B5B8D]">
                    {topicTitleMap[q.topicId]} · {q.difficulty} деңгейі ·{' '}
                    {QUESTION_TYPE_LABELS[q.questionType]}
                  </div>
                  <p className="text-sm font-bold text-[#170F2B]">
                    <span className="font-mono text-[#0891B2] mr-2 tabular-nums">
                      {q.questionNumber}.
                    </span>
                    {q.promptKk}
                  </p>
                </div>

                <span
                  className={`text-xs font-mono font-bold shrink-0 tabular-nums ${
                    graded.isFullCorrect
                      ? 'text-emerald-700'
                      : graded.isPartial
                        ? 'text-[#0891B2]'
                        : 'text-red-700'
                  }`}
                >
                  +{graded.earnedPoints} / {graded.maxPoints} балл
                </span>
              </div>

              {renderQuestionInputs(q, true)}

              <div
                className={`p-3.5 rounded-xl text-xs space-y-2 ${
                  graded.isFullCorrect
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : graded.isPartial
                      ? 'bg-cyan-50 border border-cyan-200 text-cyan-950'
                      : 'bg-amber-50 border border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-start gap-2">
                  {graded.isFullCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <strong>Түсіндірме:</strong> {q.explanationKk}
                  </div>
                </div>

                {q.calculationStepsKk && q.calculationStepsKk.length > 0 && (
                  <div className="pl-6 pt-1 border-t border-black/10 space-y-1">
                    <div className="font-mono font-bold text-[11px] tracking-wide">
                      Есептеу қадамдары:
                    </div>
                    <ol className="list-decimal list-inside space-y-0.5 font-mono text-[11px]">
                      {q.calculationStepsKk.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Sticky Exam Bar */}
      <div className="bg-[#2E1065] text-white rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 sticky top-16 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-[#22D3EE] shrink-0" />
          <div>
            <div className="text-[11px] font-mono text-[#67E8F9]">
              {variantLabelKk} · Платформалық тәжірибе уақыты ({UNT_2026_PRACTICE_MINUTES} мин)
            </div>
            <div className="font-mono text-xl sm:text-2xl font-extrabold tabular-nums">
              {formatTimer(draft.secondsLeft)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-mono tabular-nums text-[#DDD6FE] mr-1">
            Белгіленді: <strong className="text-white">{answeredCount}</strong> / {questions.length}
          </span>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="px-3.5 py-2 rounded-xl border border-[#7C3AED] text-xs font-semibold text-[#EDE9FE] hover:bg-[#3B1578] cursor-pointer"
          >
            Каталогқа оралу
          </button>
          <button
            type="button"
            onClick={() => setShowConfirm(true)}
            className="px-4 py-2 rounded-xl bg-[#06B6D4] text-[#0F172A] text-xs sm:text-sm font-bold hover:bg-[#22D3EE] transition-colors cursor-pointer"
          >
            Емтиханды аяқтау
          </button>
        </div>
      </div>

      {/* Main Split: Question Area (8 col) + Grouped 40-Question Map (4 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 space-y-5">
          {currentQuestion && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1ECF9] pb-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-1 rounded-md bg-[#F4F1FC] text-[#4C1D95] font-bold tabular-nums">
                    Сұрақ {currentQuestion.questionNumber} / {questions.length}
                  </span>
                  <span className="text-[#0891B2] font-semibold">
                    {topicTitleMap[currentQuestion.topicId]}
                  </span>
                  <span className="text-[#6B5B8D]">
                    · {UNT_2026_DIFFICULTY_META[currentQuestion.difficulty].labelKk}
                  </span>
                  <span className="text-[#4C3D70]">
                    · {QUESTION_TYPE_LABELS[currentQuestion.questionType]}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                    draft.flaggedIds.includes(currentQuestion.id)
                      ? 'bg-amber-50 border-amber-400 text-amber-900'
                      : 'bg-white border-[#DDD6FE] text-[#5B4D7A]'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>
                    {draft.flaggedIds.includes(currentQuestion.id)
                      ? 'Белгіленген'
                      : 'Кейінге белгілеу'}
                  </span>
                </button>
              </div>

              {currentQuestion.contextTextKk && (
                <div className="p-4 rounded-xl bg-[#F4F1FC] border border-[#DDD6FE] space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#4C1D95]">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{currentQuestion.contextTitleKk}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#2E1065] leading-relaxed">
                    {currentQuestion.contextTextKk}
                  </p>
                </div>
              )}

              <p className="text-base sm:text-lg font-bold text-[#170F2B] leading-relaxed">
                {currentQuestion.promptKk}
              </p>

              {renderQuestionInputs(currentQuestion, false)}

              <div className="pt-4 border-t border-[#F1ECF9] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={draft.currentIdx === 0}
                  onClick={() =>
                    onUpdateDraft({
                      ...draft,
                      currentIdx: Math.max(0, draft.currentIdx - 1),
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DDD6FE] text-xs sm:text-sm font-semibold text-[#2E1065] hover:bg-[#F4F1FC] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Алдыңғы сұрақ</span>
                </button>

                <span className="text-[11px] font-mono text-[#6B5B8D]">
                  Жауаптар автоматты сақталады
                </span>

                {draft.currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDraft({
                        ...draft,
                        currentIdx: Math.min(questions.length - 1, draft.currentIdx + 1),
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B1578] cursor-pointer"
                  >
                    <span>Келесі сұрақ</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowConfirm(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0891B2] text-white text-xs sm:text-sm font-bold hover:bg-[#0E7490] cursor-pointer"
                  >
                    <span>Тапсыруды растау</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Grouped 40-Question Navigation Map */}
        <aside className="lg:col-span-4 bg-white border border-[#E5DDF7] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm sm:text-base font-bold text-[#170F2B]">
              Сұрақтар картасы (1–{questions.length})
            </h2>
            <span className="text-xs font-mono text-[#0891B2] tabular-nums">
              50 баллдық жүйе
            </span>
          </div>

          {[
            { label: '1–25: Бір жауапты (1 б.)', start: 0, end: 25 },
            { label: '26–30: Ортақ контекст (1 б.)', start: 25, end: 30 },
            { label: '31–35: Сәйкестендіру (2 б.)', start: 30, end: 35 },
            { label: '36–40: Көп жауапты (2 б.)', start: 35, end: 40 },
          ].map((block) => (
            <div key={block.label} className="space-y-1.5">
              <div className="text-[11px] font-mono font-semibold text-[#5B4D7A]">
                {block.label}
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {questions.slice(block.start, block.end).map((q, localIdx) => {
                  const idx = block.start + localIdx;
                  const isCurrent = idx === draft.currentIdx;
                  const isAns = isUnt2026QuestionAnswered(q, typedAnswers[q.id]);
                  const isFlagged = draft.flaggedIds.includes(q.id);

                  let btnCls = 'bg-[#FAF9FE] border-[#E5DDF7] text-[#4C3D70]';
                  if (isAns) {
                    btnCls = 'bg-[#4C1D95] border-[#4C1D95] text-white font-bold';
                  }
                  if (isFlagged && !isAns) {
                    btnCls = 'bg-amber-50 border-amber-400 text-amber-900 font-bold';
                  }
                  if (isCurrent) {
                    btnCls += ' ring-2 ring-[#0891B2] ring-offset-1';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onUpdateDraft({ ...draft, currentIdx: idx })}
                      aria-label={`Сұрақ ${q.questionNumber}`}
                      className={`h-8 rounded-lg border font-mono text-xs tabular-nums transition-colors cursor-pointer relative ${btnCls}`}
                    >
                      {q.questionNumber}
                      {isFlagged && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-amber-400 absolute top-0.5 right-0.5"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>
      </div>

      {/* Confirmation Dialog */}
      {showConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="unt2026-submit-confirm-title"
          className="fixed inset-0 z-50 bg-[#170F2B]/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#E5DDF7] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div className="space-y-1">
                <h3
                  id="unt2026-submit-confirm-title"
                  className="font-display text-lg font-extrabold text-[#170F2B]"
                >
                  {variantLabelKk} — тапсыруды растау
                </h3>
                <p className="text-xs sm:text-sm text-[#4C3D70]">
                  Аяқтаған соң жауаптар 50 баллдық жүйе бойынша автоматты бағаланады.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-3">
              <div>
                <div className="text-[#6B5B8D]">Жауап берілді</div>
                <div className="font-mono text-base font-bold text-[#4C1D95] tabular-nums">
                  {answeredCount}
                </div>
              </div>
              <div>
                <div className="text-[#6B5B8D]">Бос</div>
                <div className="font-mono text-base font-bold text-[#170F2B] tabular-nums">
                  {questions.length - answeredCount}
                </div>
              </div>
              <div>
                <div className="text-[#6B5B8D]">Белгіленген</div>
                <div className="font-mono text-base font-bold text-amber-700 tabular-nums">
                  {draft.flaggedIds.length}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2.5 rounded-xl border border-[#DDD6FE] text-xs sm:text-sm font-semibold text-[#2E1065] hover:bg-[#F4F1FC] cursor-pointer"
              >
                Қайта оралу
              </button>
              <button
                type="button"
                onClick={finalizeExam}
                className="px-5 py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-bold hover:bg-[#3B1578] cursor-pointer"
              >
                Иә, тексеру ({UNT_2026_MAX_SCORE} б.)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
