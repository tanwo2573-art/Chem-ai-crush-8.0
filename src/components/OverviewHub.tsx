/* © 2026 CHEM AI CRUSH 10.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Atom,
  Award,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  Newspaper,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { PLATFORM_SYSTEMS, type SystemId } from '../data/platformSystems';
import { getPlatformStats } from '../chemistry/untExamEngine';
import { getUnt2026BankStats } from '../data/unt2026/variantsIndex';
import { EqualAccessLogo } from './common/EqualAccessLogo';
import { getAuthorPortraitUrl } from './AuthorProfilePage';
import type { ActiveRoute } from './Navbar';
import { LEARNING_MODULES } from '../data/learningModules';

interface OverviewHubProps {
  onOpenConstructor: (presetZ?: number) => void;
  onInspectSystem: (systemId: SystemId) => void;
  onNavigate: (route: ActiveRoute, moduleId?: string) => void;
}

interface HomepageModuleTile {
  key: string;
  code: string;
  titleKk: string;
  descriptionKk: string;
  statusLabelKk: string;
  isActive: boolean;
  icon: ReactNode;
  accentBg: string;
  onClick: () => void;
}

export function OverviewHub({
  onOpenConstructor,
  onInspectSystem,
  onNavigate,
}: OverviewHubProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [authorPortraitUrl] = useState<string | null>(getAuthorPortraitUrl);

  const platformStats = getPlatformStats(PLATFORM_SYSTEMS);
  const unt2026Stats = getUnt2026BankStats();

  // Exact 4-column × 2-row module order requested
  const moduleTiles: HomepageModuleTile[] = [
    // Row 1
    {
      key: 'chem-lab-360',
      code: 'CHEM LAB 360°',
      titleKk: 'Виртуалды 3D зертхана',
      descriptionKk: '7–11 сыныпқа арналған Three.js 3D зертханалары және атом конструкторы.',
      statusLabelKk: 'Белсенді',
      isActive: true,
      icon: <FlaskConical className="w-6 h-6 text-[#0891B2]" />,
      accentBg: 'bg-[#ECFEFF] border-[#CFFAFE]',
      onClick: () => onNavigate('lab360'),
    },
    {
      key: 'chem-universe',
      code: 'CHEM UNIVERSE',
      titleKk: '118 элемент және құралдар',
      descriptionKk: 'Менделеев кестесінің 118 элементі, 8 калькулятор және ерігіштік кестесі.',
      statusLabelKk: 'Белсенді',
      isActive: true,
      icon: <Atom className="w-6 h-6 text-[#4C1D95]" />,
      accentBg: 'bg-[#F4F1FC] border-[#DDD6FE]',
      onClick: () => onNavigate('periodic'),
    },
    {
      key: 'chem-academy',
      code: 'CHEM ACADEMY',
      titleKk: '7–11 сынып академиясы',
      descriptionKk: '4 тоқсандық теориялық сабақтар (ЖМБ/ҚГБ) және 10-сұрақтық тесттер.',
      statusLabelKk: 'Белсенді',
      isActive: true,
      icon: <BookOpen className="w-6 h-6 text-[#6D28D9]" />,
      accentBg: 'bg-[#F4F1FC] border-[#DDD6FE]',
      onClick: () => onNavigate('academy'),
    },
    {
      key: 'chem-unt',
      code: 'CHEM UNT',
      titleKk: 'ҰБТ-2026 нұсқалары',
      descriptionKk: '40 сұрақ · 50 балл ресми спецификация, 120 нұсқалық каталог және талдау.',
      statusLabelKk: 'Белсенді',
      isActive: true,
      icon: <ClipboardCheck className="w-6 h-6 text-[#0891B2]" />,
      accentBg: 'bg-[#ECFEFF] border-[#CFFAFE]',
      onClick: () => onNavigate('unt'),
    },
    // Row 2
    {
      key: 'chem-olympiad',
      code: 'CHEM OLYMPIAD',
      titleKk: 'Олимпиадалық дайындық',
      descriptionKk: 'Мектеп, облыстық және республикалық деңгейдегі күрделі есептер жиынтығы.',
      statusLabelKk: 'Белсенді',
      isActive: true,
      icon: <Award className="w-6 h-6 text-[#B45309]" />,
      accentBg: 'bg-[#FFFBEB] border-[#FDE68A]',
      onClick: () => onNavigate('olympiad'),
    },
    {
      key: 'teacher-command',
      code: 'TEACHER COMMAND',
      titleKk: 'Мұғалім басқару панелі',
      descriptionKk: 'Сыныптар мен тапсырмаларды басқару, үлгерімді CSV форматында экспорттау.',
      statusLabelKk: 'Белсенді',
      isActive: true,
      icon: <GraduationCap className="w-6 h-6 text-[#4C1D95]" />,
      accentBg: 'bg-[#F4F1FC] border-[#DDD6FE]',
      onClick: () => onNavigate('teacher'),
    },
    {
      key: 'equal-access',
      code: 'ТЕҢ МҮМКІНДІКТЕР',
      titleKk: 'Инклюзивті білім ортасы',
      descriptionKk: 'Ірі қаріп, жоғары контраст, пернетақта навигациясы және дыбыстап оқу.',
      statusLabelKk: 'Белсенді',
      isActive: true,
      icon: <EqualAccessLogo className="w-6 h-6 shrink-0" />,
      accentBg: 'bg-[#F4F1FC] border-[#DDD6FE]',
      onClick: () => onNavigate('ebq'),
    },
    {
      key: 'chem-quest',
      code: 'CHEM QUEST',
      titleKk: 'Ойын миссиялары',
      descriptionKk: 'Химиялық білімді қызықты миссиялар мен командалық лигалар арқылы бекіту.',
      statusLabelKk: 'Әзірлену үстінде',
      isActive: false,
      icon: <Gamepad2 className="w-6 h-6 text-[#6B5B8D]" />,
      accentBg: 'bg-[#FAF9FE] border-[#E5DDF7]',
      onClick: () => onInspectSystem('chem-quest'),
    },
  ];

  const newsUpdates = [
    {
      id: 'news-unt-2026',
      dateLabel: 'Жаңарту · 2026',
      titleKk: 'ҰБТ-2026 (40 сұрақ · 50 балл) жүйесі іске қосылды',
      summaryKk: `Нұсқа №001–№003 (${unt2026Stats.totalValidatedQuestions} сұрақ) толық тексерілді: олеум, пластинка массасы, параллель реакциялар.`,
      actionLabel: 'ҰБТ-ға өту',
      onAction: () => onNavigate('unt'),
    },
    {
      id: 'news-lab-360',
      dateLabel: 'Зертхана · 3D',
      titleKk: 'CHEM LAB 360° және 3D Атом конструкторы',
      summaryKk: '7–11 сынып зертханалық жұмыстары, N₂/O₂ модельдеу, титрлеу және протон-электрон конструкторы.',
      actionLabel: 'Зертхана 360°',
      onAction: () => onNavigate('lab360'),
    },
    {
      id: 'news-calc',
      dateLabel: 'Құралдар · 8',
      titleKk: '8 Химиялық калькулятор мен Ерігіштік кестесі',
      summaryKk: 'Молярлық масса, моль, газ заңдары, ерітінді массалық үлесі және стехиометрия есептегіші.',
      actionLabel: 'Калькуляторлар',
      onAction: () => onNavigate('calculators'),
    },
  ];

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-10 space-y-6">
      <section aria-label="CHEM AI CRUSH 10.0 жаңа бөлімдері" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#087C90] text-white p-5 sm:p-7 shadow-lg">
        <div className="flex items-center gap-4">
          <div aria-hidden="true" className="shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-3xl font-black text-[#2E1065] bg-[radial-gradient(circle_at_32%_25%,white,#67e8f9_45%,#0891b2)] shadow-[0_6px_0_#210d53]">•ᴗ•</div>
          <div><p className="text-xs font-bold tracking-wide text-[#A5F3FC]">13.12.2026 · ЖАҢА НҰСҚА</p><h1 className="text-2xl sm:text-4xl font-extrabold">CHEM AI CRUSH 10.0</h1><p className="text-sm text-[#EDE9FE] mt-1">Жаңа оқу әлемдері мен сабақ құралдары — тікелей басты беттен.</p></div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-5">
          {LEARNING_MODULES.slice(0,6).map(m=><button type="button" key={m.id} onClick={()=>onNavigate('learning',m.id)} className="min-w-0 text-left rounded-2xl p-3 bg-white text-[#2E1065] border border-[#DDD6FE] shadow-[0_4px_0_#BCA6F0] hover:bg-[#ECFEFF] focus-visible:ring-2 focus-visible:ring-[#67E8F9]">
            <span aria-hidden="true" className="block text-3xl mb-2">{m.emoji}</span><span className="block text-[11px] font-bold text-[#6D28D9] break-words">{m.name}</span><span className="block font-bold text-sm mt-1">{m.title}</span><span className="block text-xs mt-1 text-[#5B4D7A]">{m.access==='teacher'?'Мұғалім аккаунты қажет':m.desc}</span>
          </button>)}
        </div>
      </section>
      {/* 2. CHEMISTRY HERO BANNER WITH AUTHOR PROFILE (Image 2 Composition) */}
      <section aria-label="Басты беттің негізгі баннері" className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Title + Description + CTAs + Badges */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-4 bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] text-xs font-mono font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>ҚАЗАҚСТАН ХИМИЯ БІЛІМ БЕРУ ЕКОЖҮЙЕСІ</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B] leading-[1.16] text-balance">
              CHEM AI CRUSH 10.0 — Цифрлық химия ғаламы
            </h1>
            <p className="text-sm text-[#4C3D70] leading-relaxed">
              7–11 сынып оқушылары мен химия мұғалімдеріне арналған заманауи білім беру платформасы:
              интерактивті 3D зертхана, Академия, мұғалім студиясы, сыныптық сабақ құралдары және химиялық ойындар.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('lab360')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B1578] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FlaskConical className="w-4 h-4 text-[#22D3EE]" />
              <span>Зертхана 360°</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('unt')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ECFEFF] border border-[#67E8F9] text-[#155E75] text-xs sm:text-sm font-bold hover:bg-[#CFFAFE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>ҰБТ-2026</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Center: Chemistry Glassware & Molecular Background (Lavender, Cyan, Violet Lighting) */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#E5DDF7] bg-[#1E103C] min-h-[260px] lg:min-h-[340px]"
        >
          {!heroImgError ? (
            <img
              src={new URL('../assets/images/chem_hero_scene_1795447336680.jpg', import.meta.url).href}
              alt="Фотореалистік зертханалық шыны ыдыстар, күлгін, көгілдір және күлгін жарықпен жарықтандырылған 3D молекулалар"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#0891B2]">
              <Atom className="w-12 h-12 text-[#22D3EE] mb-3 animate-spin" style={{ animationDuration: '20s' }} />
              <p className="font-display font-bold text-white">
                CHEM AI CRUSH 10.0 Зертханасы
              </p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#170F2B]/95 via-[#170F2B]/60 to-transparent pt-12 p-5 text-white">
            <p className="text-[11px] font-mono text-[#67E8F9] mb-1">
              ГРАФИКАЛЫҚ 3D ҚОЗҒАЛТҚЫШ · THREE.JS
            </p>
            <p className="text-sm font-medium leading-snug">
              Шынайы зертханалық тәжірибелер мен кванттық атом модельдері
            </p>
          </div>
        </motion.div>

        {/* Right: Author Profile Card with Real Uploaded Portrait */}
        <motion.aside
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          aria-labelledby="hero-author-card"
          className="lg:col-span-3 bg-white border border-[#E5DDF7] rounded-2xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden"
        >
          <div className="h-[3px] inset-x-0 top-0 absolute bg-gradient-to-r from-[#4C1D95] via-[#D97706] to-[#0891B2]" />

          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-2 text-[11px] font-mono font-semibold text-[#B45309]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              <span>Авторлық куәлік</span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl border border-[#DDD6FE] bg-gradient-to-br from-[#F4F1FC] to-[#ECFEFF] overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                {authorPortraitUrl ? (
                  <img
                    src={authorPortraitUrl}
                    alt="Нұрахмет Таңшолпан Серікқызы"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-display text-lg font-extrabold text-[#4C1D95]">НТ</span>
                )}
              </div>
              <div className="min-w-0">
                <h2
                  id="hero-author-card"
                  className="font-display text-sm sm:text-base font-extrabold text-[#170F2B] leading-snug"
                >
                  Нұрахмет Таңшолпан Серікқызы
                </h2>
                <p className="text-xs font-semibold text-[#0891B2] mt-0.5">
                  Химия пәні мұғалімі
                </p>
              </div>
            </div>

            <div className="text-xs text-[#4C3D70] leading-relaxed space-y-1.5 border-t border-[#F1ECF9] pt-3">
              <p className="font-semibold text-[#2E1065]">
                CHEM AI CRUSH 10.0 — авторлық цифрлық білім беру платформасы
              </p>
              <p>
                Идея авторы және жоба әзірлеушісі. Оқушылар мен мұғалімдерге арналған түпнұсқа экожүйе.
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('author')}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#22D3EE]" />
              <span>Автор туралы толығырақ</span>
            </button>
          </div>
        </motion.aside>
      </section>

      <section aria-label="Қосымша оқу құралдары" className="space-y-3">
        <h2 className="font-display text-xl font-extrabold text-[#170F2B]">CHEMI · Интерактивті оқу орталығы</h2>
        <p className="text-xs text-[#5B4D7A]">Бастапқы оқу нұсқалары. LIVE және серверлік нәтижелерге толық Supabase интеграциясы қажет.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {LEARNING_MODULES.slice(6).map(m=><button type="button" key={m.id} onClick={()=>onNavigate('learning',m.id)} className="min-w-0 p-3 rounded-2xl text-left bg-white border border-[#DDD6FE] shadow-[0_3px_0_#E5DDF7] hover:bg-[#F4F1FC]">
          <span aria-hidden="true" className="block text-3xl">{m.emoji}</span><strong className="block text-xs text-[#4C1D95] mt-2 break-words">{m.name}</strong><span className="block text-sm font-bold mt-1">{m.title}</span><span className="block text-xs text-[#5B4D7A] mt-1">{m.desc}</span></button>)}
        </div>
      </section>
      {/* 3 & 4. EIGHT EDUCATIONAL MODULE CARDS (4×2 Grid) + NEWS SIDEBAR (Right on desktop) */}
      <section id="systems-directory" aria-label="Білім беру модульдері мен жаңалықтар" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#170F2B]">
            Сегіз негізгі оқу модулі
          </h2>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-4 items-stretch">
          {/* 3. Exact 4-column × 2-row Uniform Height Card Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {moduleTiles.map((tile) => (
              <article
                key={tile.key}
                className="bg-white border border-[#E5DDF7] hover:border-[#C4B5FD] rounded-xl p-4 flex flex-col justify-between gap-4 h-full transition-colors shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 shadow-xs ${tile.accentBg}`}
                    >
                      {tile.icon}
                    </div>
                    <span
                      className={`text-[11px] font-semibold whitespace-nowrap ${
                        tile.isActive ? 'text-[#0891B2]' : 'text-[#6D28D9]'
                      }`}
                    >
                      {tile.statusLabelKk}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] font-mono font-bold text-[#6B5B8D] tracking-wide">
                      {tile.code}
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-extrabold text-[#170F2B] leading-snug">
                      {tile.titleKk}
                    </h3>
                    <p className="text-xs text-[#5B4D7A] leading-relaxed line-clamp-2">
                      {tile.descriptionKk}
                    </p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#F1ECF9]">
                  <button
                    type="button"
                    onClick={tile.onClick}
                    aria-label={`${tile.titleKk} модулін ашу`}
                    className="w-full inline-flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#FAF9FE] border border-[#DDD6FE] text-xs font-semibold text-[#2E1065] hover:bg-[#4C1D95] hover:text-white hover:border-[#4C1D95] transition-colors cursor-pointer"
                  >
                    <span className="truncate">Модульді ашу</span>
                    <span className="w-6 h-6 rounded-md bg-[#4C1D95] text-white flex items-center justify-center shrink-0 hover:bg-[#3B1578]">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* 4. News and Updates Sidebar (Right on desktop, below on mobile) */}
          <aside
            id="platform-news" style={{scrollMarginTop:80}} aria-label="Жаңалықтар мен жаңартулар"
            className="bg-white border border-[#E5DDF7] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-[#F1ECF9] pb-2.5">
                <Newspaper className="w-4 h-4 text-[#4C1D95] shrink-0" />
                <h3 className="font-display text-sm font-extrabold text-[#170F2B]">
                  Жаңалықтар мен жаңартулар
                </h3>
              </div>

              <div className="divide-y divide-[#F1ECF9]">
                {newsUpdates.map((item) => (
                  <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                    <div className="text-[11px] font-mono text-[#0891B2] font-semibold">
                      {item.dateLabel}
                    </div>
                    <div className="text-xs font-bold text-[#170F2B] leading-snug">
                      {item.titleKk}
                    </div>
                    <p className="text-[11px] text-[#5B4D7A] leading-relaxed">
                      {item.summaryKk}
                    </p>
                    <button
                      type="button"
                      onClick={item.onAction}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4C1D95] hover:text-[#0891B2] pt-0.5 cursor-pointer"
                    >
                      <span>{item.actionLabel}</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#F1ECF9] text-[11px] text-[#6B5B8D] leading-snug">
              © 2026 CHEM AI CRUSH 10.0 · Нұрахмет Таңшолпан Серікқызы
            </div>
          </aside>
        </div>
      </section>

      {/* 5. Compact Horizontal Statistics Strip */}
      <section aria-label="Платформа статистикасы" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-[#E5DDF7] rounded-xl px-4 py-3.5 shadow-xs">
          <div className="text-xs text-[#6B5B8D] font-medium">Белсенді жүйелер</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-[#170F2B] tabular-nums mt-0.5">
            {platformStats.activeRatioLabel}
          </div>
          <div className="text-[11px] text-[#5B4D7A] mt-0.5">Инклюзивті ортамен</div>
        </div>

        <div className="bg-white border border-[#E5DDF7] rounded-xl px-4 py-3.5 shadow-xs">
          <div className="text-xs text-[#6B5B8D] font-medium">Мектеп бағдарламасы</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-[#170F2B] tabular-nums mt-0.5">
            7–11 сынып
          </div>
          <div className="text-[11px] text-[#5B4D7A] mt-0.5">4 тоқсан · ЖМБ / ҚГБ</div>
        </div>

        <div className="bg-white border border-[#E5DDF7] rounded-xl px-4 py-3.5 shadow-xs">
          <div className="text-xs text-[#6B5B8D] font-medium">Периодтық кесте</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-[#0891B2] tabular-nums mt-0.5">
            118 элемент
          </div>
          <div className="text-[11px] text-[#5B4D7A] mt-0.5">3D Атом конструкторы + 8 калькулятор</div>
        </div>

        <div className="bg-white border border-[#E5DDF7] rounded-xl px-4 py-3.5 shadow-xs">
          <div className="text-xs text-[#6B5B8D] font-medium">ҰБТ-2026 нұсқалар базасы</div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-[#4C1D95] tabular-nums mt-0.5">
            {unt2026Stats.validatedVariantCount} / {unt2026Stats.totalVariantSlots} нұсқа
          </div>
          <div className="text-[11px] text-[#5B4D7A] mt-0.5 tabular-nums">
            {unt2026Stats.totalValidatedQuestions} сұрақ орны · 120 бірегей сұрақ
          </div>
        </div>
      </section>
    </div>
  );
}
