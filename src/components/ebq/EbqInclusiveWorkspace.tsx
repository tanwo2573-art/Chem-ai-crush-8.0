/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useState } from 'react';
import {
  Atom,
  CheckCircle2,
  Eye,
  Keyboard,
  RotateCcw,
  Sliders,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { analyzeAtom } from '../../chemistry/atomPhysics';
import {
  useAccessibility,
  type AccommodationFocus,
  type FontScaleOption,
} from '../../context/AccessibilityContext';
import { EqualAccessLogo } from '../common/EqualAccessLogo';

interface EbqInclusiveWorkspaceProps {
  onOpenConstructor: (presetZ: number) => void;
}

const NEED_PROFILES: Array<{
  id: AccommodationFocus;
  titleKk: string;
  descKk: string;
}> = [
  {
    id: 'vision',
    titleKk: 'Көруді қолдау (Ірі қаріп және контраст)',
    descKk: 'Қаріпті 120%–140% үлкейту, айқын шекаралар мен жоғары контрасттық палитра.',
  },
  {
    id: 'attention',
    titleKk: 'Оқу мен зейінді қолдау (Қадамдық құрылым)',
    descKk: 'Қысқа абзацтар, артық анимацияларды өшіру және бір экранда тек бір тапсырма.',
  },
  {
    id: 'motor',
    titleKk: 'Қимыл-қозғалыс және пернетақта баламасы',
    descKk: '3D тышқан қимылын қажет етпейтін пернетақта/батырмалық атом басқаруы.',
  },
  {
    id: 'hearing_speech',
    titleKk: 'Мәтінді дауыстап оқу және визуалды белгілер',
    descKk: 'Web Speech API дыбыстық оқу құралы және барлық кері байланыстың жазбаша көрсетілуі.',
  },
];

const STEP_CARDS = [
  {
    step: 1,
    titleKk: '1-қадам: Зат және атом деген не?',
    shortKk:
      'Қоршаған ортадағы барлық нәрсе өте кішкентай бөлшектерден — атомдардан тұрады. Атомның ортасында ядро бар.',
    audioKk:
      'Бірінші қадам. Атом — заттың ең кіші бөлшегі. Ортасында оң зарядты ядро орналасқан.',
  },
  {
    step: 2,
    titleKk: '2-қадам: Ядрода не бар?',
    shortKk:
      'Ядро протоннан (+) және нейтроннан (0) тұрады. Протон саны элементтің реттік нөмірін көрсетеді.',
    audioKk:
      'Екінші қадам. Ядрода оң зарядты протондар мен заряды жоқ нейтрондар болады.',
  },
  {
    step: 3,
    titleKk: '3-қадам: Электрондар қайда жүреді?',
    shortKk:
      'Теріс зарядты электрондар (−) ядроның айналасындағы қабаттарда қозғалады. 1-қабатқа ең көбі 2 электрон сыяды.',
    audioKk:
      'Үшінші қадам. Теріс электрондар ядроны айналып қозғалады. Бірінші қабатта екі электронға дейін болады.',
  },
];

const GENTLE_QUIZ = [
  {
    id: 'ebq-1',
    promptKk: 'Ядроның ішінде орналасқан ОҢ (+) зарядты бөлшек қайсы?',
    optionsKk: ['Протон', 'Электрон', 'Молекула'],
    correctIdx: 0,
    hintKk: 'П — Протон, Плюс (+). Ал электрон теріс (−) зарядты.',
  },
  {
    id: 'ebq-2',
    promptKk: 'Егер атомда 6 протон және 6 электрон болса, ол қандай элемент?',
    optionsKk: ['Сутек (Z=1)', 'Көміртек (Z=6)', 'Оттегі (Z=8)'],
    correctIdx: 1,
    hintKk: 'Реттік нөмір Z протон санына тең: 6-нөмірлі элемент — Көміртек.',
  },
  {
    id: 'ebq-3',
    promptKk: 'Құм мен суды бөлудің ең оңай тәсілі қайсы?',
    optionsKk: ['Сүзгі қағаз арқылы сүзу', 'Мұздату', 'Магнит жақындату'],
    correctIdx: 0,
    hintKk: 'Сүзгі суды өткізеді, ал ірі құм түйірлерін ұстап қалады.',
  },
];

export function EbqInclusiveWorkspace({ onOpenConstructor }: EbqInclusiveWorkspaceProps) {
  const {
    settings,
    updateSettings,
    toggleNeed,
    resetSettings,
    speakText,
    stopSpeaking,
    isSpeaking,
  } = useAccessibility();

  const [audioNoticeKk, setAudioNoticeKk] = useState<string | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  // Alternative Keyboard / Button Atom Builder (No mouse drag required)
  const [altProtons, setAltProtons] = useState(6);
  const [altNeutrons, setAltNeutrons] = useState(6);
  const [altElectrons, setAltElectrons] = useState(6);

  // Untimed accessible quiz state
  const [ebqAnswers, setEbqAnswers] = useState<Record<string, number>>({});

  const atomAnalysis = analyzeAtom(altProtons, altNeutrons, altElectrons);

  const handleReadAloud = (text: string) => {
    const status = speakText(text);
    if (!status.supported) {
      setAudioNoticeKk('Бұл браузерде дыбыстық оқу (Speech Synthesis) қолжетімсіз.');
    } else if (!status.hasKazakhVoice) {
      setAudioNoticeKk(
        'Мәтін дауыстап оқылуда. Ескерту: жүйеде арнайы қазақ тілінің (kk-KZ) дауыс пакеті орнатылмағандықтан, әдепкі жүйелік дауыс қолданылады.',
      );
    } else {
      setAudioNoticeKk('Қазақ тіліндегі дыбыстық сүйемелдеу іске қосылды.');
    }
  };

  const handleKeyboardAtomKeyDown = (e: React.KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (key === 'p') {
      setAltProtons((v) => Math.min(18, v + 1));
    } else if (key === 'o') {
      setAltProtons((v) => Math.max(1, v - 1));
    } else if (key === 'e') {
      setAltElectrons((v) => Math.min(18, v + 1));
    } else if (key === 'w') {
      setAltElectrons((v) => Math.max(0, v - 1));
    }
  };

  const stepCard = STEP_CARDS[activeStepIdx];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header Banner */}
      <div
        className={`rounded-2xl border p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
          settings.ebqEnabled && settings.highContrast
            ? 'bg-black text-white border-yellow-400'
            : 'bg-white border-[#E5DDF7] text-[#170F2B]'
        }`}
      >
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2.5 text-xs font-mono font-semibold text-[#0891B2]">
            <EqualAccessLogo className="w-7 h-7 shrink-0" />
            <span>ТЕҢ МҮМКІНДІКТЕР · ИНКЛЮЗИВТІ БІЛІМ БЕРУ ОРТАЛЫҒЫ</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            Тең мүмкіндіктер
          </h1>
          <p className="text-sm sm:text-base font-semibold text-[#4C1D95]">
            Барлық оқушыға қолжетімді және ыңғайлы оқу ортасы
          </p>
          <p className="text-sm opacity-85">
            Әр оқушының қабылдау ерекшелігі әртүрлі. Төменнен өзіңізге қажетті көру, оқу, дыбыс
            немесе пернетақта баптауларын жеке таңдап алыңыз.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => updateSettings({ ebqEnabled: !settings.ebqEnabled })}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
              settings.ebqEnabled
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-[#4C1D95] text-white hover:bg-[#3B1578]'
            }`}
          >
            {settings.ebqEnabled
              ? 'Тең мүмкіндіктер режимі: ҚОСУЛЫ'
              : 'Тең мүмкіндіктер режимін бүкіл сайтқа қосу'}
          </button>
          <button
            type="button"
            onClick={resetSettings}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-white text-[#2E1065] text-xs font-semibold hover:bg-[#F4F1FC] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Бастапқы күй</span>
          </button>
        </div>
      </div>

      {/* Individual Accommodation Profile + Display Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-[#170F2B]">
            <Sliders className="w-5 h-5 text-[#4C1D95]" />
            <h2>1. Жеке қажеттілік бағыттары</h2>
          </div>
          <p className="text-xs text-[#5B4D7A]">
            Барлық оқушыға бірдей қалып таңылмайды — тек өзіңізге ыңғайлы қолдау түрлерін
            белгілеңіз:
          </p>
          <div className="space-y-2.5">
            {NEED_PROFILES.map((prof) => {
              const checked = settings.selectedNeeds.includes(prof.id);
              return (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => toggleNeed(prof.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
                    checked
                      ? 'bg-[#F4F1FC] border-[#4C1D95]'
                      : 'bg-[#FAF9FE] border-[#E5DDF7] hover:border-[#C4B5FD]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                      checked
                        ? 'bg-[#4C1D95] border-[#4C1D95] text-white'
                        : 'bg-white border-[#C4B5FD]'
                    }`}
                  >
                    {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#170F2B]">{prof.titleKk}</div>
                    <div className="text-xs text-[#5B4D7A] mt-0.5">{prof.descKk}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 bg-white border border-[#E5DDF7] rounded-2xl p-5 space-y-5">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-[#170F2B]">
            <Eye className="w-5 h-5 text-[#0891B2]" />
            <h2>2. Экран және оқу баптаулары</h2>
          </div>

          {/* Font Scale */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#4C3D70]">Қаріп өлшемі</div>
            <div className="grid grid-cols-3 gap-2">
              {([100, 120, 140] as FontScaleOption[]).map((scale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => updateSettings({ fontScale: scale, ebqEnabled: true })}
                  className={`py-2.5 rounded-xl border font-mono text-sm font-bold cursor-pointer ${
                    settings.fontScale === scale
                      ? 'bg-[#4C1D95] border-[#4C1D95] text-white'
                      : 'bg-[#FAF9FE] border-[#DDD6FE] text-[#2E1065]'
                  }`}
                >
                  {scale}%
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                key: 'highContrast' as const,
                labelKk: 'Жоғары контраст',
                val: settings.highContrast,
              },
              {
                key: 'wideSpacing' as const,
                labelKk: 'Кең жоларалық интервал',
                val: settings.wideSpacing,
              },
              {
                key: 'reducedMotion' as const,
                labelKk: 'Анимацияны азайту',
                val: settings.reducedMotion,
              },
              {
                key: 'simplifiedInstructions' as const,
                labelKk: 'Қысқа нұсқаулық режимі',
                val: settings.simplifiedInstructions,
              },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => updateSettings({ [item.key]: !item.val, ebqEnabled: true })}
                className={`p-3.5 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
                  item.val
                    ? 'bg-[#ECFEFF] border-[#0891B2] text-[#155E75]'
                    : 'bg-[#FAF9FE] border-[#E5DDF7] text-[#3E315E]'
                }`}
              >
                <span className="text-xs sm:text-sm font-semibold">{item.labelKk}</span>
                <span className="font-mono text-xs font-bold">
                  {item.val ? 'ҚОСУЛЫ' : 'ӨШІРУЛІ'}
                </span>
              </button>
            ))}
          </div>

          {/* Web Speech Audio Control */}
          <div className="p-4 rounded-xl bg-[#F4F1FC] border border-[#DDD6FE] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#2E1065]">
                Аудио сүйемелдеу (Мәтінді дауыстап оқу)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleReadAloud(
                      `${stepCard.titleKk}. ${stepCard.audioKk} Қалған сұрақтарды асықпай, қадамдап орындаңыз.`,
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4C1D95] text-white text-xs font-semibold cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Тыңдау</span>
                </button>
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DDD6FE] text-[#2E1065] text-xs font-semibold cursor-pointer"
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Тоқтату</span>
                  </button>
                )}
              </div>
            </div>
            {audioNoticeKk && <p className="text-xs text-[#4C3D70]">{audioNoticeKk}</p>}
          </div>
        </section>
      </div>

      {/* Step-by-Step Simplified Lesson + Alternative Keyboard Atom Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-[#0891B2]">
              ҚАДАМДЫҚ САБАҚ ({activeStepIdx + 1} / {STEP_CARDS.length})
            </span>
            <button
              type="button"
              onClick={() => handleReadAloud(`${stepCard.titleKk}. ${stepCard.audioKk}`)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4C1D95] hover:underline cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Оқып беру</span>
            </button>
          </div>

          <div className="p-5 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-3 min-h-[150px]">
            <h2 className="font-display text-lg font-extrabold text-[#170F2B]">
              {stepCard.titleKk}
            </h2>
            <p className="text-base text-[#2E1065] leading-relaxed">{stepCard.shortKk}</p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={activeStepIdx === 0}
              onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-xl border border-[#DDD6FE] text-xs font-semibold text-[#2E1065] disabled:opacity-40 cursor-pointer"
            >
              ← Алдыңғы қадам
            </button>
            <button
              type="button"
              disabled={activeStepIdx === STEP_CARDS.length - 1}
              onClick={() => setActiveStepIdx((i) => Math.min(STEP_CARDS.length - 1, i + 1))}
              className="px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Келесі қадам →
            </button>
          </div>
        </section>

        {/* Keyboard & Button Accessible Alternative for 3D Atom Builder */}
        <section
          tabIndex={0}
          onKeyDown={handleKeyboardAtomKeyDown}
          className="lg:col-span-7 bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 space-y-4 focus:outline-none focus:ring-2 focus:ring-[#4C1D95]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Keyboard className="w-5 h-5 text-[#4C1D95]" />
              <h2 className="font-display text-lg font-bold text-[#170F2B]">
                Пернетақтаға және ірі батырмаларға бейімделген Атом моделі
              </h2>
            </div>
            <span className="text-xs font-mono text-[#6B5B8D]">
              Пернетақта: P/O (p⁺), E/W (e⁻)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-5 bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-4 text-center space-y-2">
              <svg viewBox="0 0 160 160" className="w-36 h-36 mx-auto" role="img" aria-label={atomAnalysis.element.nameKk}>
                {atomAnalysis.shells.map((cnt, sIdx) => {
                  if (cnt === 0) return null;
                  const r = 28 + sIdx * 13;
                  return (
                    <g key={sIdx}>
                      <circle cx="80" cy="80" r={r} fill="none" stroke="#8B5CF6" strokeWidth="1.5" />
                      {Array.from({ length: cnt }, (_, idx) => {
                        const a = (2 * Math.PI * idx) / cnt - Math.PI / 2;
                        return (
                          <circle
                            key={idx}
                            cx={80 + r * Math.cos(a)}
                            cy={80 + r * Math.sin(a)}
                            r="3.5"
                            fill="#0891B2"
                          />
                        );
                      })}
                    </g>
                  );
                })}
                <circle cx="80" cy="80" r="16" fill="#4C1D95" />
                <text x="80" y="85" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">
                  {atomAnalysis.element.symbol}
                </text>
              </svg>
              <div className="font-display text-base font-extrabold text-[#170F2B]">
                {atomAnalysis.element.nameKk} ({atomAnalysis.element.symbol})
              </div>
              <div className="font-mono text-xs text-[#4C1D95]">
                Заряд: {atomAnalysis.chargeFormatted} · Массалық сан A = {atomAnalysis.massNumber}
              </div>
            </div>

            <div className="sm:col-span-7 space-y-3">
              {[
                {
                  labelKk: 'Протон (p⁺)',
                  val: altProtons,
                  dec: () => setAltProtons((v) => Math.max(1, v - 1)),
                  inc: () => setAltProtons((v) => Math.min(18, v + 1)),
                },
                {
                  labelKk: 'Нейтрон (n⁰)',
                  val: altNeutrons,
                  dec: () => setAltNeutrons((v) => Math.max(0, v - 1)),
                  inc: () => setAltNeutrons((v) => Math.min(22, v + 1)),
                },
                {
                  labelKk: 'Электрон (e⁻)',
                  val: altElectrons,
                  dec: () => setAltElectrons((v) => Math.max(0, v - 1)),
                  inc: () => setAltElectrons((v) => Math.min(18, v + 1)),
                },
              ].map((ctrl) => (
                <div
                  key={ctrl.labelKk}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7]"
                >
                  <span className="text-sm font-bold text-[#170F2B]">{ctrl.labelKk}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={ctrl.dec}
                      aria-label={`${ctrl.labelKk} азайту`}
                      className="w-10 h-10 rounded-xl bg-white border border-[#DDD6FE] text-lg font-bold text-[#2E1065] hover:bg-[#EDE9FE] cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-mono text-base font-extrabold text-[#170F2B]">
                      {ctrl.val}
                    </span>
                    <button
                      type="button"
                      onClick={ctrl.inc}
                      aria-label={`${ctrl.labelKk} көбейту`}
                      className="w-10 h-10 rounded-xl bg-[#4C1D95] text-white text-lg font-bold hover:bg-[#3B1578] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => onOpenConstructor(altProtons)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0891B2] text-white text-xs sm:text-sm font-semibold hover:bg-[#0E7490] cursor-pointer"
              >
                <Atom className="w-4 h-4" />
                <span>Толық 3D модельде көру ({atomAnalysis.element.symbol})</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Untimed Supportive Quiz */}
      <section className="bg-white border border-[#E5DDF7] rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <div className="text-xs font-mono font-semibold text-[#4C1D95]">
            УАҚЫТ ШЕКТЕУІНСІЗ ҚОЛДАУ ТЕСТІ
          </div>
          <h2 className="font-display text-lg font-bold text-[#170F2B]">
            Қадамдық бекіту тапсырмалары (жедел көмекші кеңестермен)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {GENTLE_QUIZ.map((q) => {
            const chosen = ebqAnswers[q.id];
            const answered = typeof chosen === 'number';
            const isCorrect = chosen === q.correctIdx;

            return (
              <div
                key={q.id}
                className="p-4 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#170F2B]">{q.promptKk}</p>
                    <button
                      type="button"
                      onClick={() => handleReadAloud(q.promptKk)}
                      aria-label="Сұрақты дауыстап оқу"
                      className="p-1.5 rounded-lg bg-white border border-[#DDD6FE] text-[#4C1D95] cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {q.optionsKk.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setEbqAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                        className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer ${
                          chosen === idx
                            ? idx === q.correctIdx
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold'
                              : 'bg-amber-50 border-amber-400 text-amber-950'
                            : 'bg-white border-[#DDD6FE] text-[#2E1065] hover:border-[#4C1D95]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {answered && (
                  <div
                    className={`p-2.5 rounded-lg text-xs ${
                      isCorrect
                        ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                        : 'bg-amber-50 text-amber-900 border border-amber-200'
                    }`}
                  >
                    {isCorrect ? 'Жарайсың! Дұрыс жауап.' : `Көмекші кеңес: ${q.hintKk}`}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
