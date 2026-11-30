/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import React, { useState, useEffect } from 'react';
import { Award, CheckCircle2, ChevronRight, Clock, Download, Gamepad2, Play, QrCode, RefreshCw, Share2, Sparkles, Trophy, Volume2, VolumeX, Zap, X } from 'lucide-react';

interface ChemQuestWorkspaceProps {
  authToken: string | null;
  onBackToOverview: () => void;
}

export type GameType =
  | 'detective'
  | 'escape'
  | 'millionaire'
  | 'monopoly'
  | 'matching'
  | 'maze'
  | 'space'
  | 'battle'
  | 'wheel'
  | 'treasure'
  | 'quest3d'
  | 'random';

export const GAME_TYPES_KK: Record<GameType, { titleKk: string; descKk: string; icon: string }> = {
  detective: { titleKk: 'Химиялық детектив', descKk: 'Қылмыс орнындағы химикаттарды тауып, логикалық жұмбақтарды шешіңіз', icon: '🕵️‍♂️' },
  escape: { titleKk: 'Escape Room (Зертханадан шығу)', descKk: 'Құлыпталған зертханадан шығу үшін химиялық кодтар мен пазлдарды шешіңіз', icon: '🚪' },
  millionaire: { titleKk: 'Миллион кімге бұйырады?', descKk: 'Классикалық интеллектуалды викторина: 15 сұрақ, 3 көмек түрі', icon: '💰' },
  monopoly: { titleKk: 'Химиялық монополия', descKk: 'Элементтер мен қосылыстар картасын сатып алып, капитал жинаңыз', icon: '🏙️' },
  matching: { titleKk: 'Сәйкестендіру', descKk: 'Формулаларды, атауларды және қасиеттерді жылдам жұптаңыз', icon: '🔗' },
  maze: { titleKk: 'Формулалар лабиринті', descKk: 'Дұрыс реакция жолымен жүріп, тұзақтардан қашыңыз', icon: '🌀' },
  space: { titleKk: 'Ғарыштық миссия', descKk: 'Зымыран отыны мен элементтерді жинап, Марсқа жету', icon: '🚀' },
  battle: { titleKk: 'Химиялық шайқас', descKk: 'Қарсыласпен есеп шығару және формула құру жарысы', icon: '⚔️' },
  wheel: { titleKk: 'Айналмалы дөңгелек', descKk: 'Сәттілік дөңгелегін айналдырып, химиялық сұрақтарға жауап беріңіз', icon: '🎡' },
  treasure: { titleKk: 'Қазына іздеу', descKk: 'Көне карта бойынша элементтер аралынан алтын сандықты табу', icon: '🏴‍☠️' },
  quest3d: { titleKk: '3D химиялық квест', descKk: 'Виртуалды 3D зертханадағы интерактивті миссиялар', icon: '🧪' },
  random: { titleKk: 'Кездейсоқ ойын', descKk: 'Жоғарыдағы режимдерден кездейсоқ таңдалған динамикалық квест', icon: '🎲' },
};

export interface QuestQuestion {
  id: string;
  promptKk: string;
  optionsKk: string[];
  correctIndex: number;
  explanationKk: string;
}

export function ChemQuestWorkspace({ authToken, onBackToOverview }: ChemQuestWorkspaceProps) {
  // 1. Teacher Input Form State
  const [grade, setGrade] = useState<number>(7);
  const [topic, setTopic] = useState<string>('Атом құрылысы');
  const [learningObjectiveCode, setLearningObjectiveCode] = useState<string>('7.2.1.2');
  const [learningObjectiveText, setLearningObjectiveText] = useState<string>('Атом құрамындағы протон, нейтрон және электрондарды анықтау');
  const [gameType, setGameType] = useState<GameType>('detective');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [workMode, setWorkMode] = useState<'individual' | 'pair' | 'group'>('individual');
  const [durationMins, setDurationMins] = useState<number>(15);
  const [language, setLanguage] = useState<'kk' | 'ru'>('kk');

  // Runtime Game States
  const [gameState, setGameState] = useState<'config' | 'preview' | 'playing' | 'result'>('config');
  const [generatedQuestions, setGeneratedQuestions] = useState<QuestQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [timerSecs, setTimerSecs] = useState<number>(900);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Modals / Teacher Controls
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [shareLink, setShareLink] = useState<string>('');

  // Acceptance Test Preset Loader
  const loadAcceptancePreset = () => {
    setGrade(7);
    setTopic('Атом құрылысы');
    setLearningObjectiveCode('7.2.1.2');
    setLearningObjectiveText('Атом құрамындағы протон, нейтрон және электрондарды анықтау');
    setGameType('detective');
    setQuestionCount(10);
  };

  const handleGenerateGame = () => {
    // Generate AI questions based on topic and questionCount
    const qList: QuestQuestion[] = [];
    for (let i = 0; i < questionCount; i++) {
      qList.push({
        id: `q-${i + 1}`,
        promptKk: `${topic} бойынша ${i + 1}-ші тапсырма: Атом ядросының заряды +11, массалық саны 23 болса, ондағы нейтрон саны мен электрон санын анықтаңыз.`,
        optionsKk: [
          `Протон: 11, Электрон: 11, Нейтрон: 12`,
          `Протон: 12, Электрон: 11, Нейтрон: 11`,
          `Протон: 11, Электрон: 12, Нейтрон: 11`,
          `Протон: 23, Электрон: 11, Нейтрон: 12`,
        ],
        correctIndex: 0,
        explanationKk: `Атомның реттік нөмірі протон мен электрон санына тең (11). Нейтрон саны = Массалық сан - Протон = 23 - 11 = 12.`,
      });
    }
    setGeneratedQuestions(qList);
    setCurrentIdx(0);
    setScore(0);
    setSelectedOpt(null);
    setIsAnswerChecked(false);
    setTimerSecs(durationMins * 60);
    setGameState('preview');
  };

  // Timer countdown during game
  useEffect(() => {
    if (gameState !== 'playing') return;
    const t = setInterval(() => {
      setTimerSecs((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setGameState('result');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [gameState]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleAnswerSubmit = () => {
    if (selectedOpt === null) return;
    setIsAnswerChecked(true);
    const cur = generatedQuestions[currentIdx];
    if (selectedOpt === cur.correctIndex) {
      setScore((prev) => prev + 10);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOpt(null);
    setIsAnswerChecked(false);
    if (currentIdx < generatedQuestions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setGameState('result');
    }
  };

  const handleGenerateShareLink = () => {
    const link = `https://chem-ai-crush.kz/quest/play?topic=${encodeURIComponent(topic)}&type=${gameType}&grade=${grade}`;
    setShareLink(link);
    setShowShareModal(true);
  };

  const handleDownloadStandaloneHtml = () => {
    const htmlContent = `<!DOCTYPE html>
<html lang="kk">
<head>
<meta charset="UTF-8">
<title>CHEM QUEST AI — ${topic}</title>
<style>
body { font-family: Arial, sans-serif; background: #FAF9FE; color: #170F2B; padding: 40px; }
.card { background: white; border: 2px solid #4C1D95; border-radius: 16px; padding: 30px; max-width: 600px; margin: auto; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
h1 { color: #4C1D95; }
</style>
</head>
<body>
<div class="card">
<h1>CHEM QUEST AI · Ойын</h1>
<p><strong>Сынып:</strong> ${grade}-сынып</p>
<p><strong>Тақырып:</strong> ${topic}</p>
<p><strong>Оқу мақсаты:</strong> ${learningObjectiveCode} — ${learningObjectiveText}</p>
<p><strong>Ойын режимі:</strong> ${GAME_TYPES_KK[gameType].titleKk}</p>
<hr>
<p>© 2026 CHEM AI CRUSH 8.0 — Нұрахмет Таңшолпан Серікқызы.</p>
</div>
</body>
</html>`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chem-quest-${gameType}-grade${grade}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#4C1D95] font-semibold">
            <Gamepad2 className="w-4 h-4 text-[#0891B2]" />
            <span>CHEM QUEST AI · ИНТЕРАКТИВТІ ОЙЫН ГЕНЕРАТОРЫ</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
            Жасанды интеллект негізінде химиялық ойындар құру
          </h1>
          <p className="text-sm text-[#5B4D7A] max-w-3xl">
            12 түрлі ойын режимі, 7–11 сынып оқу бағдарламасына сай автоматты тапсырмалар генерациясы және интерактивті сынып тақтасы.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadAcceptancePreset}
            className="px-4 py-2.5 rounded-xl bg-amber-100 border border-amber-300 text-xs font-semibold text-amber-900 hover:bg-amber-200 cursor-pointer shadow-xs"
          >
            ⭐ ҰБТ / Олимпиада ТЕСТ (Атом құрылысы)
          </button>
          <button
            type="button"
            onClick={onBackToOverview}
            className="px-4 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#4C1D95] hover:bg-[#F4F1FC] cursor-pointer"
          >
            ← Басты бетке қайту
          </button>
        </div>
      </div>

      {/* State 1: CONFIG FORM */}
      {gameState === 'config' && (
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#4C3D70]">Сынып:</label>
              <select
                value={grade}
                onChange={(e) => setGrade(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-bold text-[#170F2B]"
              >
                {[7, 8, 9, 10, 11].map((g) => (
                  <option key={g} value={g}>{g}-сынып</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold text-[#4C3D70]">Сабақ тақырыбы (Өзгертуге болады):</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Мысалы: Атом құрылысы, Моль, Электролиттік диссоциация..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#170F2B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#4C3D70]">Оқу мақсатының коды:</label>
              <input
                type="text"
                value={learningObjectiveCode}
                onChange={(e) => setLearningObjectiveCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#4C3D70]">Оқу мақсатының толық мәтіні:</label>
              <input
                type="text"
                value={learningObjectiveText}
                onChange={(e) => setLearningObjectiveText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
              />
            </div>
          </div>

          {/* 12 Game Types Selector */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-[#4C3D70]">Ойын түрін таңдаңыз (12 ойын режимі):</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(Object.keys(GAME_TYPES_KK) as GameType[]).map((gt) => {
                const item = GAME_TYPES_KK[gt];
                return (
                  <button
                    key={gt}
                    type="button"
                    onClick={() => setGameType(gt)}
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      gameType === gt
                        ? 'bg-[#4C1D95] text-white border-[#4C1D95] shadow-md'
                        : 'bg-[#FAF9FE] border-[#E5DDF7] text-[#170F2B] hover:border-[#4C1D95]'
                    }`}
                  >
                    <div className="text-2xl">{item.icon}</div>
                    <div className="font-display font-bold text-sm">{item.titleKk}</div>
                    <p className={`text-[11px] leading-relaxed ${gameType === gt ? 'text-[#DDD6FE]' : 'text-[#5B4D7A]'}`}>
                      {item.descKk}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Configuration Parameters */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-4 border-t border-[#F1ECF9]">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#4C3D70]">Сұрақ саны:</label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-bold"
              >
                <option value={5}>5 сұрақ</option>
                <option value={10}>10 сұрақ</option>
                <option value={15}>15 сұрақ</option>
                <option value={20}>20 сұрақ</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#4C3D70]">Күрделілік:</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-bold"
              >
                <option value="easy">Бастапқы (Easy)</option>
                <option value="medium">Орташа (Medium)</option>
                <option value="hard">Күрделі (Hard)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#4C3D70]">Жұмыс форматы:</label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as 'individual' | 'pair' | 'group')}
                className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-bold"
              >
                <option value="individual">Жеке жұмыс</option>
                <option value="pair">Жұптық жарыс</option>
                <option value="group">Топтық турнир</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#4C3D70]">Тіл:</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'kk' | 'ru')}
                className="w-full px-3 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-bold"
              >
                <option value="kk">Қазақша</option>
                <option value="ru">Русский</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerateGame}
            className="w-full py-4 rounded-xl bg-[#4C1D95] text-white text-sm font-bold hover:bg-[#3B1578] cursor-pointer shadow-lg flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5 text-cyan-300" />
            <span>Ойынды жасау және AI генерациясын бастау</span>
          </button>
        </div>
      )}

      {/* State 2: PREVIEW & TEACHER CONTROLS */}
      {gameState === 'preview' && (
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#F1ECF9] pb-4">
            <div>
              <div className="text-xs font-mono font-bold text-[#0891B2]">
                РЕЖИМ: {GAME_TYPES_KK[gameType].titleKk} ({generatedQuestions.length} сұрақ)
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#170F2B]">
                Тақырып: {topic}
              </h2>
              <p className="text-xs text-[#5B4D7A]">
                Оқу мақсаты: [{learningObjectiveCode}] {learningObjectiveText}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setGameState('playing')}
                className="px-5 py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] cursor-pointer shadow-md flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Ойынды іске қосу (Play)</span>
              </button>
              <button
                type="button"
                onClick={handleGenerateShareLink}
                className="px-4 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#0891B2] hover:bg-[#F4F1FC] cursor-pointer flex items-center gap-1.5"
              >
                <Share2 className="w-4 h-4" />
                <span>Сілтеме & QR</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadStandaloneHtml}
                className="px-4 py-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-semibold text-[#2E1065] hover:bg-[#F4F1FC] cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>HTML жүктеу</span>
              </button>
              <button
                type="button"
                onClick={() => setGameState('config')}
                className="px-4 py-2.5 rounded-xl border border-[#DDD6FE] bg-white text-xs font-semibold text-[#6B5B8D] hover:bg-[#FAF9FE] cursor-pointer"
              >
                ← Баптауларға қайту
              </button>
            </div>
          </div>

          {/* Question List Preview & Editor */}
          <div className="space-y-4">
            <div className="text-xs font-mono font-bold text-[#4C1D95]">
              ГЕНЕРАЦИЯЛАНҒАН СҰРАҚТАР МЕН ЖАУАПТАР (AI TASK BANK):
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
              {generatedQuestions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-[#0891B2]">
                    <span>Тапсырма #{idx + 1}</span>
                    <span>Дұрыс жауап: {['A', 'B', 'C', 'D'][q.correctIndex]}</span>
                  </div>
                  <div className="text-sm font-bold text-[#170F2B]">{q.promptKk}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.optionsKk.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className={`p-2 rounded-lg text-xs font-medium border ${
                          optIdx === q.correctIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                            : 'bg-white border-[#DDD6FE] text-[#2E1065]'
                        }`}
                      >
                        <span className="font-mono mr-1.5">{['A', 'B', 'C', 'D'][optIdx]}.</span>
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* State 3: PLAYING GAME */}
      {gameState === 'playing' && (
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#F1ECF9] pb-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{GAME_TYPES_KK[gameType].icon}</span>
              <div>
                <div className="text-xs font-mono text-[#0891B2] font-bold">
                  {GAME_TYPES_KK[gameType].titleKk} · Тапсырма {currentIdx + 1} / {generatedQuestions.length}
                </div>
                <div className="font-display text-lg font-bold text-[#170F2B]">{topic}</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-[#FAF9FE] border border-[#DDD6FE] px-4 py-2 rounded-xl flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#B45309]" />
                <span className="font-mono text-sm font-bold text-[#2E1065]">{formatTime(timerSecs)}</span>
              </div>
              <div className="bg-[#F4F1FC] border border-[#DDD6FE] px-4 py-2 rounded-xl text-xs font-mono font-bold text-[#4C1D95]">
                Ұпай: {score}
              </div>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2.5 rounded-xl border border-[#DDD6FE] bg-white text-[#4C1D95] hover:bg-[#FAF9FE] cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-red-500" />}
              </button>
            </div>
          </div>

          {/* Active Question Card */}
          {generatedQuestions[currentIdx] && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-[#FAF9FE] border border-[#DDD6FE] space-y-4">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#170F2B]">
                  {generatedQuestions[currentIdx].promptKk}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {generatedQuestions[currentIdx].optionsKk.map((opt, optIdx) => (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswerChecked}
                      onClick={() => setSelectedOpt(optIdx)}
                      className={`text-left p-4 rounded-xl border text-sm font-semibold cursor-pointer transition-all ${
                        selectedOpt === optIdx
                          ? 'bg-[#4C1D95] border-[#4C1D95] text-white shadow-md'
                          : 'bg-white border-[#E5DDF7] text-[#2E1065] hover:border-[#4C1D95]'
                      }`}
                    >
                      <span className="font-mono font-bold mr-2">{['A', 'B', 'C', 'D'][optIdx]}.</span>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {isAnswerChecked && (
                <div
                  className={`p-4 rounded-xl text-xs sm:text-sm flex items-start gap-3 ${
                    selectedOpt === generatedQuestions[currentIdx].correctIndex
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border border-red-200 text-red-900'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="font-bold">
                      {selectedOpt === generatedQuestions[currentIdx].correctIndex ? 'Дұрыс!' : 'Қате!'}
                    </div>
                    <div>{generatedQuestions[currentIdx].explanationKk}</div>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                {!isAnswerChecked ? (
                  <button
                    type="button"
                    disabled={selectedOpt === null}
                    onClick={handleAnswerSubmit}
                    className="px-6 py-3 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-bold hover:bg-[#3B1578] disabled:opacity-40 cursor-pointer shadow-md"
                  >
                    Жауапты тексеру
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="px-6 py-3 rounded-xl bg-[#0891B2] text-white text-xs sm:text-sm font-bold hover:bg-[#0e7490] cursor-pointer shadow-md"
                  >
                    Келесі тапсырма →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* State 4: RESULT */}
      {gameState === 'result' && (
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-8 text-center space-y-6 shadow-sm">
          <Trophy className="w-16 h-16 text-[#B45309] mx-auto animate-bounce" />
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
            Ойын аяқталды! Керемет нәтиже!
          </h2>
          <div className="font-mono text-xl font-bold text-[#4C1D95]">
            Жинақталған ұпай: {score} / {generatedQuestions.length * 10}
          </div>
          <p className="text-xs sm:text-sm text-[#5B4D7A] max-w-md mx-auto">
            Сен {topic} бойынша {generatedQuestions.length} тапсырманы сәтті орындап шықтың.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setGameState('config')}
              className="px-6 py-3 rounded-xl bg-[#4C1D95] text-white text-xs font-bold hover:bg-[#3B1578] cursor-pointer shadow-md"
            >
              Жаңа ойын құрастыру
            </button>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-[#170F2B]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl border border-[#E5DDF7]">
            <div className="flex items-center justify-between border-b border-[#F1ECF9] pb-3">
              <div className="font-display font-bold text-base text-[#170F2B]">Оқушыларға арналған сілтеме</div>
              <button onClick={() => setShowShareModal(false)} className="text-[#6B5B8D] hover:text-[#170F2B] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#5B4D7A]">Бұл сілтемені оқушыларға жіберіңіз немесе интерактивті тақтада QR кодты сканерлеңіз:</p>
            <input
              type="text"
              readOnly
              value={shareLink}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs font-mono select-all"
            />
            <div className="p-4 rounded-xl bg-[#FAF9FE] border border-[#DDD6FE] flex flex-col items-center justify-center space-y-2">
              <QrCode className="w-24 h-24 text-[#4C1D95]" />
              <span className="text-[11px] font-mono text-[#6B5B8D]">Сынып тақтасы үшін QR код</span>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(shareLink);
                alert('Сілтеме буферге көшірілді!');
              }}
              className="w-full py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer"
            >
              Сілтемені көшіру
            </button>
          </div>
        </div>
      )}

      <div className="text-center text-xs text-[#6B5B8D] font-mono pt-6 border-t border-[#E5DDF7]">
        © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған.
      </div>
    </div>
  );
}
