/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useEffect, useMemo, useState } from 'react';
import {
  Atom,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  HelpCircle,
  Info,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  gradeAcademyQuiz,
  summarizeProgress,
  type LessonProgressEntry,
  type QuizAttemptResult,
} from '../../chemistry/academyGrading';
import {
  ACADEMY_LESSONS,
  type AcademyLesson,
  type CurriculumTrack,
} from '../../data/academyLessons';
import { CURRICULUM_7_TO_11 } from '../../data/platformSystems';

interface AcademyWorkspaceProps {
  onOpenConstructor: (presetZ: number) => void;
  authToken: string | null;
}

const GUEST_PROGRESS_KEY = 'chem_ai_crush_academy_progress_v1';
const GRADES: Array<7 | 8 | 9 | 10 | 11> = [7, 8, 9, 10, 11];
const QUARTERS: Array<'all' | 'I' | 'II' | 'III' | 'IV'> = ['all', 'I', 'II', 'III', 'IV'];

function LessonVisualDiagram({ type, titleKk, captionKk }: AcademyLesson['visualDiagram']) {
  return (
    <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-4 space-y-3">
      <div className="text-xs font-mono font-semibold text-[#4C1D95]">{titleKk}</div>
      <div className="bg-white border border-[#E5DDF7] rounded-lg p-3 flex items-center justify-center">
        {type === 'atom' && (
          <svg viewBox="0 0 360 120" className="w-full max-w-sm h-28" role="img" aria-label={titleKk}>
            <circle cx="95" cy="60" r="46" fill="none" stroke="#C4B5FD" strokeWidth="1.5" />
            <circle cx="95" cy="60" r="28" fill="none" stroke="#8B5CF6" strokeWidth="1.5" />
            <circle cx="95" cy="60" r="11" fill="#4C1D95" />
            <text x="95" y="64" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold">
              Ядро
            </text>
            <circle cx="95" cy="32" r="4" fill="#0891B2" />
            <circle cx="95" cy="88" r="4" fill="#0891B2" />
            <circle cx="49" cy="60" r="4" fill="#0891B2" />
            <circle cx="141" cy="60" r="4" fill="#0891B2" />
            <text x="190" y="45" fill="#170F2B" fontSize="11" fontWeight="bold">
              p⁺ (+1), n⁰ (0) → Ядрода
            </text>
            <text x="190" y="67" fill="#0891B2" fontSize="11" fontWeight="bold">
              e⁻ (−1) → Қабаттарда (2n²)
            </text>
            <text x="190" y="88" fill="#5B4D7A" fontSize="10">
              s (шар) · p (гантель) · d
            </text>
          </svg>
        )}
        {type === 'mole' && (
          <svg viewBox="0 0 380 110" className="w-full max-w-md h-28" role="img" aria-label={titleKk}>
            <rect x="145" y="34" width="90" height="40" rx="10" fill="#4C1D95" />
            <text x="190" y="58" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">
              n (моль)
            </text>
            <rect x="8" y="10" width="96" height="34" rx="8" fill="#F4F1FC" stroke="#C4B5FD" />
            <text x="56" y="31" textAnchor="middle" fill="#2E1065" fontSize="10" fontWeight="bold">
              m = n · M (г)
            </text>
            <rect x="8" y="66" width="96" height="34" rx="8" fill="#ECFEFF" stroke="#67E8F9" />
            <text x="56" y="87" textAnchor="middle" fill="#155E75" fontSize="10" fontWeight="bold">
              V = n · 22.4 л
            </text>
            <rect x="276" y="36" width="96" height="38" rx="8" fill="#F4F1FC" stroke="#C4B5FD" />
            <text x="324" y="59" textAnchor="middle" fill="#2E1065" fontSize="10" fontWeight="bold">
              N = n · 6.02×10²³
            </text>
            <line x1="104" y1="28" x2="145" y2="48" stroke="#4C1D95" strokeWidth="1.5" />
            <line x1="104" y1="82" x2="145" y2="60" stroke="#0891B2" strokeWidth="1.5" />
            <line x1="235" y1="54" x2="276" y2="54" stroke="#4C1D95" strokeWidth="1.5" />
          </svg>
        )}
        {type === 'bond' && (
          <svg viewBox="0 0 360 110" className="w-full max-w-md h-28" role="img" aria-label={titleKk}>
            <circle cx="70" cy="55" r="24" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="1.5" />
            <circle cx="105" cy="55" r="24" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.5" opacity="0.85" />
            <text x="87" y="59" textAnchor="middle" fill="#170F2B" fontSize="11" fontWeight="bold">
              e⁻ : e⁻
            </text>
            <text x="87" y="96" textAnchor="middle" fill="#4C1D95" fontSize="10">
              Коваленттік (ортақ жұп)
            </text>
            <circle cx="235" cy="52" r="18" fill="#EDE9FE" stroke="#4C1D95" strokeWidth="1.5" />
            <text x="235" y="56" textAnchor="middle" fill="#2E1065" fontSize="11" fontWeight="bold">
              Na⁺
            </text>
            <circle cx="305" cy="52" r="22" fill="#ECFEFF" stroke="#0891B2" strokeWidth="1.5" />
            <text x="305" y="56" textAnchor="middle" fill="#155E75" fontSize="11" fontWeight="bold">
              Cl⁻
            </text>
            <path d="M255 52 L280 52" stroke="#0891B2" strokeWidth="2" strokeDasharray="3 2" />
            <text x="270" y="96" textAnchor="middle" fill="#0891B2" fontSize="10">
              Иондық тартылыс
            </text>
          </svg>
        )}
        {(type === 'states' ||
          type === 'electrolyte' ||
          type === 'equilibrium' ||
          type === 'electrochem' ||
          type === 'organic') && (
          <svg viewBox="0 0 380 104" className="w-full max-w-md h-24" role="img" aria-label={titleKk}>
            <rect x="12" y="20" width="102" height="58" rx="10" fill="#F4F1FC" stroke="#C4B5FD" />
            <text x="63" y="45" textAnchor="middle" fill="#2E1065" fontSize="10" fontWeight="bold">
              {type === 'states'
                ? '1. Қоспа'
                : type === 'electrolyte'
                  ? '1. Кристалл'
                  : type === 'equilibrium'
                    ? 'Тура үдеріс'
                    : type === 'electrochem'
                      ? 'Анод (−)'
                      : 'Мономер'}
            </text>
            <text x="63" y="63" textAnchor="middle" fill="#5B4D7A" fontSize="9.5">
              {type === 'states'
                ? 'NaCl + Құм + H₂O'
                : type === 'electrolyte'
                  ? 'Na⁺ Cl⁻ торы'
                  : type === 'equilibrium'
                    ? 'v(тура)'
                    : type === 'electrochem'
                      ? 'Тотығу (−e⁻)'
                      : 'CH₂=CH₂'}
            </text>
            <path d="M120 49 L142 49" stroke="#0891B2" strokeWidth="2" />
            <rect x="146" y="20" width="96" height="58" rx="10" fill="#ECFEFF" stroke="#67E8F9" />
            <text x="194" y="45" textAnchor="middle" fill="#155E75" fontSize="10" fontWeight="bold">
              {type === 'states'
                ? '2. Сүзу'
                : type === 'electrolyte'
                  ? '2. Гидратация'
                  : type === 'equilibrium'
                    ? 'Тепе-теңдік'
                    : type === 'electrochem'
                      ? 'Тізбек + Тұз көпірі'
                      : 'Қос байланыс'}
            </text>
            <text x="194" y="63" textAnchor="middle" fill="#0891B2" fontSize="9.5">
              {type === 'states'
                ? 'Құм бөлінеді'
                : type === 'electrolyte'
                  ? 'H₂O қоршайды'
                  : type === 'equilibrium'
                    ? 'v₁ = v₂'
                    : type === 'electrochem'
                      ? 'e⁻ қозғалысы'
                      : 'ашылуы'}
            </text>
            <path d="M248 49 L270 49" stroke="#4C1D95" strokeWidth="2" />
            <rect x="274" y="20" width="96" height="58" rx="10" fill="#4C1D95" />
            <text x="322" y="45" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">
              {type === 'states'
                ? '3. Буландыру'
                : type === 'electrolyte'
                  ? '3. Еркін иондар'
                  : type === 'equilibrium'
                    ? 'Өнімдер'
                    : type === 'electrochem'
                      ? 'Катод (+)'
                      : 'Полимер'}
            </text>
            <text x="322" y="63" textAnchor="middle" fill="#67E8F9" fontSize="9.5">
              {type === 'states'
                ? 'Таза NaCl'
                : type === 'electrolyte'
                  ? 'Ток өткізеді'
                  : type === 'equilibrium'
                    ? 'Ле Шателье'
                    : type === 'electrochem'
                      ? 'Тотықсыздану'
                      : '(−CH₂−CH₂−)ₙ'}
            </text>
          </svg>
        )}
      </div>
      <p className="text-xs text-[#5B4D7A]">{captionKk}</p>
    </div>
  );
}

export function AcademyWorkspace({ onOpenConstructor, authToken }: AcademyWorkspaceProps) {
  const [selectedGrade, setSelectedGrade] = useState<7 | 8 | 9 | 10 | 11>(7);
  const [selectedQuarter, setSelectedQuarter] = useState<'all' | 'I' | 'II' | 'III' | 'IV'>('all');
  const [selectedTrack, setSelectedTrack] = useState<'all' | CurriculumTrack>('all');
  const [activeLessonId, setActiveLessonId] = useState<string>(ACADEMY_LESSONS[0].id);

  // Answers & results
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<QuizAttemptResult | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgressEntry>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(GUEST_PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [syncNoticeKk, setSyncNoticeKk] = useState<string | null>(null);

  // Fetch authenticated progress if signed in
  useEffect(() => {
    if (!authToken) return;
    let active = true;
    fetch('/api/progress', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.academy) {
          setProgressMap((prev) => ({ ...prev, ...data.academy }));
        }
      })
      .catch(() => {
        // Keep local fallback quietly
      });
    return () => {
      active = false;
    };
  }, [authToken]);

  const filteredLessons = useMemo(() => {
    return ACADEMY_LESSONS.filter((lesson) => {
      if (lesson.grade !== selectedGrade) return false;
      if (selectedQuarter !== 'all' && lesson.quarter !== selectedQuarter) return false;
      if (selectedGrade >= 10 && selectedTrack !== 'all' && lesson.track !== selectedTrack) {
        return false;
      }
      return true;
    });
  }, [selectedGrade, selectedQuarter, selectedTrack]);

  const activeLesson = useMemo(() => {
    return (
      filteredLessons.find((l) => l.id === activeLessonId) ??
      filteredLessons[0] ??
      ACADEMY_LESSONS.find((l) => l.grade === selectedGrade) ??
      ACADEMY_LESSONS[0]
    );
  }, [filteredLessons, activeLessonId, selectedGrade]);

  const gradeRoadmap = useMemo(
    () => CURRICULUM_7_TO_11.find((g) => g.grade === selectedGrade) ?? CURRICULUM_7_TO_11[0],
    [selectedGrade],
  );

  const summary = useMemo(
    () => summarizeProgress(progressMap, ACADEMY_LESSONS.length),
    [progressMap],
  );

  const handleSelectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setQuizAnswers({});
    setQuizResult(null);
    setSyncNoticeKk(null);
  };

  const handleSelectGrade = (grade: 7 | 8 | 9 | 10 | 11) => {
    setSelectedGrade(grade);
    setSelectedQuarter('all');
    if (grade < 10) setSelectedTrack('all');
    const first = ACADEMY_LESSONS.find((l) => l.grade === grade);
    if (first) {
      handleSelectLesson(first.id);
    }
  };

  const handleAnswer = (qId: string, idx: number) => {
    setQuizAnswers((prev) => ({ ...prev, [qId]: idx }));
  };

  const handleSubmitQuiz = async () => {
    const result = gradeAcademyQuiz(activeLesson.questions, quizAnswers);
    setQuizResult(result);

    const prevBest = progressMap[activeLesson.id]?.bestScore ?? 0;
    const bestScore = Math.max(prevBest, result.score);
    const completed = bestScore >= 7;

    const entry: LessonProgressEntry = {
      lessonId: activeLesson.id,
      bestScore,
      totalQuestions: result.total,
      completed,
      updatedAt: new Date().toISOString(),
    };

    const nextMap = { ...progressMap, [activeLesson.id]: entry };
    setProgressMap(nextMap);

    try {
      window.localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(nextMap));
    } catch {
      // ignore local storage error
    }

    if (authToken) {
      try {
        const res = await fetch('/api/progress/academy', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            lessonId: activeLesson.id,
            score: result.score,
            totalQuestions: result.total,
          }),
        });
        if (res.ok) {
          setSyncNoticeKk('Нәтиже серверлік дерекқорға сақталды.');
        }
      } catch {
        setSyncNoticeKk('Жергілікті жадқа сақталды (серверге жіберу сәтсіз болды).');
      }
    } else {
      setSyncNoticeKk('Қонақ режимі: нәтиже браузер жадына сақталды.');
    }
  };

  const answeredCount = activeLesson.questions.filter(
    (q) => typeof quizAnswers[q.id] === 'number',
  ).length;

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header & Progress Bar */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#4C1D95] font-semibold">
            CHEM ACADEMY · 7–11 СЫНЫПТАР · 4 ТОҚСАНДЫҚ ОҚУ ЖҮЙЕСІ
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
            Құрылымдалған химия сабақтары және 10 сұрақтық тест
          </h1>
          <p className="text-sm text-[#5B4D7A]">
            Теория, реакция теңдеулері, шығарылған есеп үлгілері, күнделікті өмірмен байланыс және
            әр сабаққа 10 сұрақтан тұратын автоматты тексеру.
          </p>
        </div>

        <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl px-4 py-3 flex items-center gap-5 shrink-0">
          <div>
            <div className="text-xs text-[#6B5B8D]">Аяқталған сабақтар</div>
            <div className="font-mono text-xl font-extrabold text-[#2E1065]">
              {summary.completedCount} / {ACADEMY_LESSONS.length}
            </div>
          </div>
          <div className="h-8 w-px bg-[#E5DDF7]" />
          <div>
            <div className="text-xs text-[#6B5B8D]">Орташа балл</div>
            <div className="font-mono text-xl font-extrabold text-[#0891B2]">
              {summary.averageScore} / 10
            </div>
          </div>
        </div>
      </div>

      {/* Filters Row: Grades 7-11 + Quarter I-IV + 10-11 JMB/QGB */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {GRADES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => handleSelectGrade(g)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  selectedGrade === g
                    ? 'bg-[#4C1D95] text-white'
                    : 'bg-[#F4F1FC] text-[#4C3D70] hover:bg-[#EDE9FE]'
                }`}
              >
                {g}-сынып
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {QUARTERS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setSelectedQuarter(q)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold cursor-pointer transition-colors ${
                  selectedQuarter === q
                    ? 'bg-[#0891B2] text-white'
                    : 'bg-[#FAF9FE] border border-[#E5DDF7] text-[#4C3D70] hover:border-[#4C1D95]'
                }`}
              >
                {q === 'all' ? 'Барлық тоқсан' : `${q} тоқсан`}
              </button>
            ))}
          </div>
        </div>

        {selectedGrade >= 10 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F1ECF9]">
            <span className="text-xs font-semibold text-[#5B4D7A]">Оқыту бағыты (10–11 сынып):</span>
            {[
              { id: 'all' as const, label: 'Барлық бағыт' },
              { id: 'jmb' as const, label: 'ЖМБ (Жаратылыстану-математикалық)' },
              { id: 'qgb' as const, label: 'ҚГБ (Қоғамдық-гуманитарлық)' },
            ].map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => setSelectedTrack(tr.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  selectedTrack === tr.id
                    ? 'bg-[#2E1065] text-white'
                    : 'bg-[#FAF9FE] border border-[#DDD6FE] text-[#4C3D70]'
                }`}
              >
                {tr.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Split: Left Lesson List + Quarter Roadmap | Right Full Lesson & 10Q Quiz */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#E5DDF7] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#170F2B]">
                {selectedGrade}-сынып сабақтары ({filteredLessons.length})
              </h2>
            </div>

            {filteredLessons.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] text-xs text-[#5B4D7A] space-y-2">
                <p>
                  Бұл тоқсан бойынша толық интерактивті сабақ конспектісі әлі қосылу үстінде.
                  Қолжетімді сабақты көру үшін «Барлық тоқсан» түймесін таңдаңыз.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedQuarter('all')}
                  className="text-[#4C1D95] font-semibold underline cursor-pointer"
                >
                  Барлық қолжетімді сабақтарды көрсету
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredLessons.map((lesson) => {
                  const isActive = activeLesson.id === lesson.id;
                  const prog = progressMap[lesson.id];
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => handleSelectLesson(lesson.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                        isActive
                          ? 'bg-[#F4F1FC] border-[#4C1D95]'
                          : 'bg-[#FAF9FE] border-[#E5DDF7] hover:border-[#C4B5FD]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#0891B2] font-semibold">
                          {lesson.grade}-сынып · {lesson.quarter} тоқсан
                          {lesson.track !== 'general' ? ` · ${lesson.track.toUpperCase()}` : ''}
                        </span>
                        {prog && (
                          <span
                            className={`font-bold ${
                              prog.completed ? 'text-emerald-700' : 'text-[#6B5B8D]'
                            }`}
                          >
                            {prog.bestScore}/10
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-[#170F2B] leading-snug">
                        {lesson.titleKk}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Honest Quarter Map & KTZ Verification Notice */}
          <div className="bg-white border border-[#E5DDF7] rounded-2xl p-4 space-y-3">
            <div className="text-xs font-mono font-semibold text-[#4C1D95]">
              {gradeRoadmap.labelKk} · ТОҚСАНДЫҚ ҚҰРЫЛЫМ
            </div>
            <div className="space-y-2">
              {gradeRoadmap.quarters.map((q) => (
                <div key={q.quarter} className="p-2.5 rounded-lg bg-[#FAF9FE] border border-[#F1ECF9]">
                  <div className="text-[11px] font-mono font-bold text-[#0891B2]">
                    {q.quarter} ТОҚСАН — {q.titleKk}
                  </div>
                  <div className="text-xs text-[#5B4D7A] mt-0.5">{q.topicsKk.join(' · ')}</div>
                </div>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                Ресми ҚР МЖМБС/КТЖ оқу мақсаттарының кодтары сыртқы тексерусіз ойдан
                қосылмаған. Бағдарлама сәйкестігі: <strong>тексерілуде</strong>.
              </span>
            </div>
          </div>
        </aside>

        {/* Right Full Lesson + 10-Question Quiz */}
        <div className="lg:col-span-8 space-y-6">
          <article className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-7 space-y-6">
            <div className="border-b border-[#F1ECF9] pb-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#0891B2] font-semibold">
                  {activeLesson.trackLabelKk} · {activeLesson.quarter} тоқсан
                </span>
                <span className="inline-flex items-center gap-1 text-[#6B5B8D]">
                  <Clock className="w-3.5 h-3.5" />
                  {activeLesson.durationMin} мин · {activeLesson.curriculumNoticeKk}
                </span>
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#170F2B]">
                {activeLesson.titleKk}
              </h2>
              <p className="text-sm text-[#4C3D70] leading-relaxed">{activeLesson.summaryKk}</p>
            </div>

            {/* Theory Sections */}
            <div className="space-y-4">
              {activeLesson.theorySectionsKk.map((sec) => (
                <section key={sec.headingKk} className="space-y-1.5">
                  <h3 className="font-display text-base font-bold text-[#2E1065] flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#4C1D95]" />
                    <span>{sec.headingKk}</span>
                  </h3>
                  <p className="text-sm text-[#3E315E] leading-relaxed">{sec.bodyKk}</p>
                </section>
              ))}
            </div>

            {/* Key Formulas / Equations */}
            <div className="bg-[#F4F1FC] border border-[#DDD6FE] rounded-xl p-4 space-y-2">
              <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                НЕГІЗГІ ФОРМУЛАЛАР ЖӘНЕ ТЕҢДЕУЛЕР
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeLesson.keyFormulas.map((f) => (
                  <div
                    key={f}
                    className="bg-white border border-[#E5DDF7] rounded-lg px-3 py-2 font-mono text-xs sm:text-sm font-bold text-[#170F2B]"
                  >
                    {f}
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Concept Diagram */}
            <LessonVisualDiagram {...activeLesson.visualDiagram} />

            {/* Worked Example */}
            <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-4 sm:p-5 space-y-3">
              <div className="text-xs font-mono font-semibold text-[#0891B2]">
                ШЫҒАРЫЛҒАН ЕСЕП ҮЛГІСІ
              </div>
              <p className="text-sm font-semibold text-[#170F2B]">
                {activeLesson.workedExampleKk.problemKk}
              </p>
              <ol className="space-y-1 text-sm text-[#3E315E]">
                {activeLesson.workedExampleKk.solutionStepsKk.map((st, idx) => (
                  <li key={idx}>{st}</li>
                ))}
              </ol>
              <div className="text-sm font-mono font-bold text-[#2E1065] pt-1">
                Жауабы: {activeLesson.workedExampleKk.answerKk}
              </div>
            </div>

            {/* Everyday & Kazakhstan Context */}
            <div className="p-4 rounded-xl bg-[#ECFEFF]/70 border border-[#A5F3FC] space-y-1">
              <div className="text-xs font-mono font-semibold text-[#0E7490] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>КҮНДЕЛІКТІ ӨМІРДЕГІ ЖӘНЕ ӨНДІРІСТЕГІ ҚОЛДАНЫЛУЫ</span>
              </div>
              <p className="text-sm text-[#155E75] leading-relaxed">
                {activeLesson.everydayApplicationKk}
              </p>
            </div>

            {activeLesson.linkedAtomZ && (
              <button
                type="button"
                onClick={() => onOpenConstructor(activeLesson.linkedAtomZ!)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B1578] cursor-pointer"
              >
                <Atom className="w-4 h-4 text-[#22D3EE]" />
                <span>Тақырыпқа сай 3D Атом моделін ашу (Z = {activeLesson.linkedAtomZ})</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </article>

          {/* 10-Question Interactive Quiz */}
          <section className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1ECF9] pb-4">
              <div>
                <div className="text-xs font-mono font-semibold text-[#4C1D95]">
                  БІЛІМДІ БЕКІТУ ТЕСТІ (10 СҰРАҚ)
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#170F2B]">
                  {activeLesson.titleKk} — Бақылау тесті
                </h3>
              </div>
              <div className="text-xs font-mono text-[#5B4D7A]">
                Белгіленді: <strong>{answeredCount}</strong> / {activeLesson.questions.length}
              </div>
            </div>

            {quizResult && (
              <div
                className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${
                  quizResult.passed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                <div className="space-y-1">
                  <div className="font-display text-lg font-extrabold">
                    Нәтиже: {quizResult.score} / {quizResult.total} балл ({quizResult.percentage}%)
                  </div>
                  <div className="text-xs">
                    {quizResult.passed
                      ? 'Тақырып сәтті меңгерілді (≥ 7/10 балл).'
                      : 'Қайта пысықтап көріңіз: меңгерілді мәртебесі үшін кемінде 7/10 балл қажет.'}
                  </div>
                  {syncNoticeKk && (
                    <div className="text-[11px] font-mono opacity-80">{syncNoticeKk}</div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizResult(null);
                    setSyncNoticeKk(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#DDD6FE] text-xs font-semibold text-[#2E1065] hover:bg-[#F4F1FC] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Қайта тапсыру</span>
                </button>
              </div>
            )}

            <div className="space-y-4">
              {activeLesson.questions.map((q, qIdx) => {
                const chosen = quizAnswers[q.id];
                const fb = quizResult?.feedback.find((f) => f.questionId === q.id);

                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl border border-[#E5DDF7] bg-[#FAF9FE] space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#4C1D95] mt-0.5">
                        {String(qIdx + 1).padStart(2, '0')}.
                      </span>
                      <p className="text-sm font-semibold text-[#170F2B]">{q.promptKk}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.optionsKk.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isCorrectOpt = q.correctIndex === optIdx;

                        let btnClass =
                          'bg-white border-[#E5DDF7] text-[#3E315E] hover:border-[#4C1D95]';
                        if (!quizResult && isSelected) {
                          btnClass = 'bg-[#4C1D95] border-[#4C1D95] text-white';
                        } else if (quizResult) {
                          if (isCorrectOpt) {
                            btnClass = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                          } else if (isSelected && !isCorrectOpt) {
                            btnClass = 'bg-red-50 border-red-400 text-red-900';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={Boolean(quizResult)}
                            onClick={() => handleAnswer(q.id, optIdx)}
                            className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${btnClass}`}
                          >
                            <span className="font-mono font-bold mr-2">
                              {['A', 'B', 'C', 'D'][optIdx]}.
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {fb && (
                      <div
                        className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                          fb.isCorrect
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                            : 'bg-amber-50 text-amber-950 border border-amber-200'
                        }`}
                      >
                        {fb.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <strong>
                            {fb.isCorrect ? 'Дұрыс!' : 'Қате жауап. Түсіндірме:'}
                          </strong>{' '}
                          {fb.explanationKk}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!quizResult && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#6B5B8D]">
                  <HelpCircle className="w-4 h-4" />
                  Барлық 10 сұраққа жауап бергеннен кейін тексеру ұсынылады.
                </span>
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="px-6 py-3 rounded-xl bg-[#4C1D95] text-white text-sm font-semibold hover:bg-[#3B1578] cursor-pointer"
                >
                  Тестті тексеру (10 сұрақ)
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
