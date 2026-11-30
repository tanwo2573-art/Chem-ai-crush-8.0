/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, ChevronRight, Clock, Eye, FlaskConical, Globe, Lightbulb, Play, RotateCcw, ShieldCheck, Sparkles, Trophy, XCircle } from 'lucide-react';
import {
  OLYMPIAD_PROBLEMS,
  type OlympiadCategory,
  type OlympiadGrade,
  type OlympiadLevel,
  type OlympiadProblem,
} from '../../data/olympiadBank';
import { OlympiadLabSim } from './OlympiadLabSim';

interface OlympiadWorkspaceProps {
  authToken: string | null;
}

const GUEST_OLYMP_KEY = 'chem_ai_crush_olympiad_solved_v3';

export function OlympiadWorkspace({ authToken }: OlympiadWorkspaceProps) {
  // Navigation states
  const [selectedGrade, setSelectedGrade] = useState<OlympiadGrade | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<OlympiadLevel | null>(null);
  const [activeRound, setActiveRound] = useState<1 | 2>(1);

  // Round 1 mode: 'menu' | 'official' | 'practice'
  const [r1Mode, setR1Mode] = useState<'menu' | 'official' | 'practice'>('menu');
  const [practiceConfig, setPracticeConfig] = useState<{ count: 30 | 40; durationMinutes: number }>({ count: 30, durationMinutes: 80 });

  // Exam runner states
  const [currentExamQuestions, setCurrentExamQuestions] = useState<OlympiadProblem[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [numericInputs, setNumericInputs] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(80 * 60);

  const [solvedMap, setSolvedMap] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(GUEST_OLYMP_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [labScores, setLabScores] = useState<Record<number, number>>({});

  // Timer countdown
  useEffect(() => {
    if (r1Mode === 'menu' || isSubmitted) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [r1Mode, isSubmitted]);

  const startPracticeExam = (count: 30 | 40, duration: number) => {
    // Gather matching grade problems or fallback/shuffle to reach count
    const base = OLYMPIAD_PROBLEMS.filter((p) => selectedGrade ? p.grade === selectedGrade : true);
    // If we need 30 or 40 distinct questions, we can repeat/extend or generate unique generated copies if pool is smaller
    const examList: OlympiadProblem[] = [];
    for (let i = 0; i < count; i++) {
      const src = base[i % base.length];
      examList.push({
        ...src,
        id: `${src.id}-exam-${i}`,
        titleKk: `${src.titleKk} (Вариант #${i + 1})`,
      });
    }
    setCurrentExamQuestions(examList);
    setCurrentIndex(0);
    setSelectedOptions({});
    setNumericInputs({});
    setRevealedHints({});
    setRevealedSolutions({});
    setIsSubmitted(false);
    setTimeLeft(duration * 60);
    setR1Mode('practice');
  };

  const startOfficialSimulation = () => {
    const base = OLYMPIAD_PROBLEMS.filter((p) => selectedGrade && selectedLevel ? p.grade === selectedGrade && p.level === selectedLevel : true);
    setCurrentExamQuestions(base.length > 0 ? base : OLYMPIAD_PROBLEMS.slice(0, 10));
    setCurrentIndex(0);
    setSelectedOptions({});
    setNumericInputs({});
    setRevealedHints({});
    setRevealedSolutions({});
    setIsSubmitted(false);
    setTimeLeft(120 * 60);
    setR1Mode('official');
  };

  // 1. Grade Selection View
  if (!selectedGrade) {
    const grades: { grade: OlympiadGrade; titleKk: string; descKk: string; icon: string }[] = [
      { grade: 7, titleKk: '7-сынып', descKk: 'Бастапқы ұғымдар, ерітінділер және физикалық құбылыстар', icon: '🧪' },
      { grade: 8, titleKk: '8-сынып', descKk: 'Стехиометрия, қышқылдар, негіздер, тұздар және сутек', icon: '⚗️' },
      { grade: 9, titleKk: '9-сынып', descKk: 'Бейорганикалық химия, иондық алмасу және сапалық талдау', icon: '🔬' },
      { grade: 10, titleKk: '10-сынып', descKk: 'Органикалық химия, синтез және реакция шығымы', icon: '🧬' },
      { grade: 11, titleKk: '11-сынып', descKk: 'Химиялық тепе-теңдік, термодинамика және IChO деңгейі', icon: '⚛️' },
    ];

    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF9FE] border border-[#DDD6FE] text-xs font-mono font-semibold text-[#4C1D95]">
              <Trophy className="w-3.5 h-3.5 text-[#B45309]" />
              <span>CHEM OLYMPIAD 8.0 · 2025–2026 ДАРЫН ЖҮЙЕСІ</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#170F2B]">
              Сыныпты таңдаңыз
            </h1>
            <p className="text-sm sm:text-base text-[#5B4D7A] max-w-2xl">
              Олимпиадалық дайындықты бастау үшін сынып деңгейін таңдаңыз. 30/40 сұрақтық толық емтихан режимдері және 3D зертхана қолжетімді.
            </p>
          </div>
          <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-2xl p-4 flex items-center gap-3 shrink-0">
            <Award className="w-8 h-8 text-[#4C1D95]" />
            <div>
              <div className="text-xs text-[#6B5B8D]">Ресми дереккөз</div>
              <div className="font-mono text-sm font-bold text-[#2E1065]">daryn.kz (2025)</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {grades.map((g) => (
            <button
              key={g.grade}
              type="button"
              onClick={() => setSelectedGrade(g.grade)}
              className="bg-white border border-[#E5DDF7] hover:border-[#4C1D95] rounded-2xl p-5 text-left space-y-4 cursor-pointer transition-all hover:shadow-lg group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#E5DDF7]/20 rounded-bl-full pointer-events-none group-hover:bg-[#4C1D95]/10 transition-colors" />
              <div className="w-12 h-12 rounded-xl bg-[#FAF9FE] border border-[#DDD6FE] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                {g.icon}
              </div>
              <div className="space-y-1">
                <div className="font-display text-xl font-extrabold text-[#170F2B] group-hover:text-[#4C1D95]">
                  {g.titleKk}
                </div>
                <p className="text-xs text-[#6B5B8D] leading-relaxed">
                  {g.descKk}
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs font-semibold text-[#0891B2] pt-2">
                <span>Өту</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>

        <div className="text-center text-xs text-[#6B5B8D] font-mono pt-6 border-t border-[#E5DDF7]">
          © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған.
        </div>
      </div>
    );
  }

  // 2. Olympiad Level Selection View
  if (!selectedLevel) {
    const levels: { level: OlympiadLevel; titleKk: string; descKk: string; badge: string }[] = [
      { level: 'district', titleKk: 'Аудандық кезең', descKk: 'Мектепішілік және аудандық іріктеу турларының стандартты есептері', badge: 'Бастапқы' },
      { level: 'regional', titleKk: 'Облыстық кезең', descKk: 'Күрделі есептеулер, сапалық талдау және реакция тізбектері', badge: 'Орташа' },
      { level: 'republican', titleKk: 'Республикалық кезең', descKk: 'Қ. Сәтпаев олимпиадасы және IChO халықаралық деңгейдегі күрделі тапсырмалар', badge: 'Жоғары' },
    ];

    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-[#4C1D95]">
              <button onClick={() => setSelectedGrade(null)} className="hover:underline cursor-pointer">Сыныпты өзгерту</button>
              <ChevronRight className="w-3.5 h-3.5 text-[#6B5B8D]" />
              <span className="font-bold">{selectedGrade}-сынып</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
              Олимпиада кезеңін таңдаңыз
            </h1>
            <p className="text-sm text-[#5B4D7A]">
              {selectedGrade}-сыныпқа арналған аудандық, облыстық немесе республикалық деңгейдегі сайыс бағытын белгілеңіз.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedGrade(null)}
            className="px-4 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#4C1D95] hover:bg-[#F4F1FC] cursor-pointer self-start"
          >
            ← Сыныпқа қайту
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {levels.map((lvl) => (
            <button
              key={lvl.level}
              type="button"
              onClick={() => setSelectedLevel(lvl.level)}
              className="bg-white border border-[#E5DDF7] hover:border-[#4C1D95] rounded-2xl p-6 text-left space-y-4 cursor-pointer transition-all hover:shadow-lg group"
            >
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#FAF9FE] border border-[#DDD6FE] text-xs font-mono font-bold text-[#4C1D95]">
                  {lvl.badge}
                </span>
                <Trophy className="w-5 h-5 text-[#B45309]" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-bold text-[#170F2B] group-hover:text-[#4C1D95]">
                  {lvl.titleKk}
                </h2>
                <p className="text-xs sm:text-sm text-[#5B4D7A] leading-relaxed">
                  {lvl.descKk}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0891B2] pt-2">
                <span>Кезеңді ашу</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 3. Round 2: Practical Lab Simulation View
  if (activeRound === 2) {
    return (
      <OlympiadLabSim
        grade={selectedGrade}
        levelLabel={selectedLevel === 'district' ? 'Аудандық кезең' : selectedLevel === 'regional' ? 'Облыстық кезең' : 'Республикалық кезең'}
        onCompleteLab={(sc) => setLabScores((prev) => ({ ...prev, [selectedGrade]: sc }))}
        onBack={() => setActiveRound(1)}
      />
    );
  }

  // 4. Round 1 Exam Runner (Official or Practice 30/40)
  if (r1Mode === 'practice' || r1Mode === 'official') {
    const curProb = currentExamQuestions[currentIndex];
    const formatTime = (secs: number) => {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const answeredCount = currentExamQuestions.filter(
      (p) => typeof selectedOptions[p.id] === 'number' || numericInputs[p.id]?.trim()
    ).length;

    let correctCount = 0;
    if (isSubmitted) {
      currentExamQuestions.forEach((p) => {
        if (typeof p.expectedNumericAnswer === 'number' && numericInputs[p.id]?.trim()) {
          const val = Number(numericInputs[p.id].replace(',', '.'));
          if (Math.abs(val - p.expectedNumericAnswer) <= (p.numericTolerance ?? 0.2)) correctCount++;
        } else if (selectedOptions[p.id] === p.correctOptionIndex) {
          correctCount++;
        }
      });
    }

    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Exam Header */}
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <div className="text-xs font-mono text-[#4C1D95] font-bold">
              {r1Mode === 'official' ? 'ДАРЫН РЕСМИ СИМУЛЯЦИЯСЫ' : `ПЛАТФОРМА ПРАКТИКАЛЫҚ ЕМТИХАНЫ (${currentExamQuestions.length} СҰРАҚ)`}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#170F2B]">
              {selectedGrade}-сынып · {selectedLevel === 'district' ? 'Аудандық' : selectedLevel === 'regional' ? 'Облыстық' : 'Республикалық'} тур
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-[#FAF9FE] border border-[#DDD6FE] px-4 py-2 rounded-xl flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#B45309]" />
              <span className="font-mono text-sm font-bold text-[#2E1065]">{formatTime(timeLeft)}</span>
            </div>
            <button
              type="button"
              onClick={() => setR1Mode('menu')}
              className="px-4 py-2 rounded-xl border border-[#DDD6FE] bg-white text-xs font-semibold text-[#4C1D95] hover:bg-[#FAF9FE] cursor-pointer"
            >
              Емтиханнан шығу
            </button>
          </div>
        </div>

        {isSubmitted ? (
          <div className="bg-white border border-emerald-300 rounded-2xl p-8 text-center space-y-4 shadow-sm">
            <Award className="w-16 h-16 text-emerald-600 mx-auto" />
            <h2 className="font-display text-2xl font-extrabold text-[#170F2B]">Емтихан аяқталды!</h2>
            <div className="text-lg font-mono text-[#4C1D95] font-bold">
              Нәтиже: {correctCount} / {currentExamQuestions.length} дұрыс жауап ({Math.round((correctCount / currentExamQuestions.length) * 100)}%)
            </div>
            <p className="text-xs text-[#5B4D7A] max-w-md mx-auto">
              Қате жіберілген есептерді төмендегі толық шешу жолдары мен әдістемелік кеңестер арқылы талдап шығыңыз.
            </p>
            <button
              type="button"
              onClick={() => setR1Mode('menu')}
              className="px-6 py-3 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] cursor-pointer"
            >
              Мәзірге оралу
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Question Palette Sidebar */}
            <div className="lg:col-span-1 bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-[#4C1D95]">
                <span>СҰРАҚТАР ПАЛИТРАСЫ</span>
                <span>{answeredCount} / {currentExamQuestions.length}</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 max-h-[380px] overflow-y-auto p-1">
                {currentExamQuestions.map((_, i) => {
                  const qId = currentExamQuestions[i].id;
                  const isAns = typeof selectedOptions[qId] === 'number' || numericInputs[qId]?.trim();
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCurrentIndex(i)}
                      className={`h-9 rounded-lg font-mono text-xs font-bold cursor-pointer transition-colors ${
                        currentIndex === i
                          ? 'bg-[#4C1D95] text-white ring-2 ring-[#4C1D95]/40'
                          : isAns
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : 'bg-[#FAF9FE] border border-[#DDD6FE] text-[#4C3D70] hover:bg-[#F4F1FC]'
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Емтиханды аяқтап, нәтижені тексеруді растайсыз ба?')) {
                    setIsSubmitted(true);
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-[#0891B2] text-white text-xs font-semibold hover:bg-[#0e7490] cursor-pointer shadow-md"
              >
                Емтиханды аяқтау және тапсыру
              </button>
            </div>

            {/* Active Question Panel */}
            <div className="lg:col-span-3 bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-7 space-y-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1ECF9] pb-3">
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="font-bold text-[#4C1D95]">Сұрақ #{currentIndex + 1}</span>
                  <span className="text-[#0891B2] font-semibold">· {curProb.categoryLabelKk}</span>
                </div>
                <span className="text-xs font-mono text-[#6B5B8D]">{curProb.darynSource.olympiadName} ({curProb.darynSource.year})</span>
              </div>

              <div className="space-y-3">
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#170F2B]">
                  {curProb.titleKk}
                </h2>
                <p className="text-sm sm:text-base text-[#2E1065] leading-relaxed">
                  {curProb.statementKk}
                </p>
              </div>

              {typeof curProb.expectedNumericAnswer === 'number' && (
                <div className="max-w-xs space-y-1">
                  <label className="text-xs font-semibold text-[#4C3D70]">
                    Сандық жауабыңыз ({curProb.unitKk ?? ''}):
                  </label>
                  <input
                    type="text"
                    value={numericInputs[curProb.id] ?? ''}
                    onChange={(e) =>
                      setNumericInputs((prev) => ({ ...prev, [curProb.id]: e.target.value }))
                    }
                    placeholder={`Мысалы: ${curProb.expectedNumericAnswer}`}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] font-mono text-sm"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {curProb.optionsKk.map((opt, optIdx) => (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() =>
                      setSelectedOptions((prev) => ({ ...prev, [curProb.id]: optIdx }))
                    }
                    className={`text-left px-4 py-3 rounded-xl border text-xs sm:text-sm cursor-pointer ${
                      selectedOptions[curProb.id] === optIdx
                        ? 'bg-[#4C1D95] border-[#4C1D95] text-white font-semibold'
                        : 'bg-[#FAF9FE] border-[#E5DDF7] text-[#2E1065] hover:border-[#4C1D95]'
                    }`}
                  >
                    <span className="font-mono font-bold mr-2">
                      {['A', 'B', 'C', 'D'][optIdx]}.
                    </span>
                    {opt}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[#F1ECF9]">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  className="px-4 py-2 rounded-xl border border-[#DDD6FE] bg-white text-xs font-semibold text-[#4C1D95] disabled:opacity-40 cursor-pointer"
                >
                  ← Алдыңғы
                </button>
                <button
                  type="button"
                  disabled={currentIndex === currentExamQuestions.length - 1}
                  onClick={() => setCurrentIndex((prev) => Math.min(currentExamQuestions.length - 1, prev + 1))}
                  className="px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] disabled:opacity-40 cursor-pointer"
                >
                  Келесі →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 5. Round 1 Menu View: Choose Official vs Practice 30/40
  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-[#4C1D95]">
            <button onClick={() => setSelectedGrade(null)} className="hover:underline cursor-pointer">Сынып</button>
            <ChevronRight className="w-3.5 h-3.5 text-[#6B5B8D]" />
            <span className="font-bold">{selectedGrade}-сынып</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#6B5B8D]" />
            <button onClick={() => setSelectedLevel(null)} className="hover:underline cursor-pointer">Кезең</button>
            <ChevronRight className="w-3.5 h-3.5 text-[#6B5B8D]" />
            <span className="text-[#0891B2] font-bold">
              {selectedLevel === 'district' ? 'Аудандық кезең' : selectedLevel === 'regional' ? 'Облыстық кезең' : 'Республикалық кезең'}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
            I ТУР — Теориялық дайындық және емтихан режимдері
          </h1>
          <p className="text-sm text-[#5B4D7A]">
            Ресми Daryn.kz симуляциясын немесе 30/40 сұрақтық жеке практикалық емтиханды таңдаңыз.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveRound(2)}
            className="px-4 py-2.5 rounded-xl bg-[#0891B2] text-white text-xs font-semibold hover:bg-[#0e7490] cursor-pointer shadow-md flex items-center gap-2"
          >
            <FlaskConical className="w-4 h-4" />
            <span>II Тур — 3D Зертханаға өту</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedLevel(null)}
            className="px-4 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#4C1D95] hover:bg-[#F4F1FC] cursor-pointer"
          >
            ← Кезеңге қайту
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Official Simulation Card */}
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-4 shadow-sm hover:border-[#4C1D95] transition-all">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-[#FAF9FE] border border-[#DDD6FE] text-xs font-mono font-bold text-[#4C1D95]">
              Ресми формат
            </span>
            <Globe className="w-5 h-5 text-[#B45309]" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold text-[#170F2B]">
              1. Офицалды Daryn.kz симуляциясы
            </h2>
            <p className="text-xs sm:text-sm text-[#5B4D7A] leading-relaxed">
              Таңдалған сынып пен деңгейдің ресми сұрақ саны мен 120 минуттық емтихан құрылымы.
            </p>
          </div>
          <button
            type="button"
            onClick={startOfficialSimulation}
            className="w-full py-3 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B1578] cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Ресми симуляцияны бастау</span>
          </button>
        </div>

        {/* Platform Practice Exam Card (30 or 40 questions) */}
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-4 shadow-sm hover:border-[#0891B2] transition-all">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-[#FAF9FE] border border-[#DDD6FE] text-xs font-mono font-bold text-[#0891B2]">
              Практикалық режим
            </span>
            <Trophy className="w-5 h-5 text-[#0891B2]" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold text-[#170F2B]">
              2. Платформа практикалық емтиханы (30 немесе 40 сұрақ)
            </h2>
            <p className="text-xs sm:text-sm text-[#5B4D7A] leading-relaxed">
              Толық 30 немесе 40 нақты олимпиадалық сұрақ, 80/120 минуттық таймер және автоматты бағалау жүйесі.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => startPracticeExam(30, 80)}
              className="py-2.5 rounded-xl border border-[#0891B2] bg-[#FAF9FE] text-xs font-semibold text-[#0891B2] hover:bg-[#0891B2] hover:text-white cursor-pointer transition-colors"
            >
              30 Сұрақ (80 мин)
            </button>
            <button
              type="button"
              onClick={() => startPracticeExam(40, 120)}
              className="py-2.5 rounded-xl bg-[#0891B2] text-white text-xs font-semibold hover:bg-[#0e7490] cursor-pointer shadow-md"
            >
              40 Сұрақ (120 мин)
            </button>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-[#6B5B8D] font-mono pt-6 border-t border-[#E5DDF7]">
        © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған.
      </div>
    </div>
  );
}
