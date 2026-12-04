/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { EqualAccessLogo } from './common/EqualAccessLogo';
import type { ActiveRoute } from './Navbar';

export const AUTHOR_PORTRAIT_STORAGE_KEY = 'chem_ai_crush_author_portrait_v2';
export const DEFAULT_AUTHOR_PORTRAIT_URL = new URL('./author-portrait.jpg', import.meta.url).href;

export function getAuthorPortraitUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_AUTHOR_PORTRAIT_URL;
  try {
    return window.localStorage.getItem(AUTHOR_PORTRAIT_STORAGE_KEY) || DEFAULT_AUTHOR_PORTRAIT_URL;
  } catch {
    return DEFAULT_AUTHOR_PORTRAIT_URL;
  }
}

interface AuthorProfilePageProps {
  onBack: () => void;
  onNavigate: (route: ActiveRoute) => void;
}

export function AuthorProfilePage({ onBack, onNavigate }: AuthorProfilePageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [portraitUrl, setPortraitUrl] = useState<string | null>(getAuthorPortraitUrl);
  const [uploadFeedbackKk, setUploadFeedbackKk] = useState<string | null>(null);
  const [uploadErrorKk, setUploadErrorKk] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadFeedbackKk(null);
    setUploadErrorKk(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadErrorKk('Тек сурет файлдарын (JPG, PNG, WEBP) жүктеуге болады.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setUploadErrorKk('Файл өлшемі 3 МБ-тан аспауы тиіс.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result) return;
      try {
        window.localStorage.setItem(AUTHOR_PORTRAIT_STORAGE_KEY, result);
        setPortraitUrl(result);
        setUploadFeedbackKk('Автор портреті сәтті жүктелді және браузер жадына сақталды.');
      } catch {
        setUploadErrorKk('Сурет өлшемі жад лимитінен асып кетті. Кішірек сурет таңдаңыз.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemovePortrait = () => {
    try {
      window.localStorage.removeItem(AUTHOR_PORTRAIT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setPortraitUrl(DEFAULT_AUTHOR_PORTRAIT_URL);
    setUploadFeedbackKk('Жеке портрет өшірілді. Негізгі автор портреті қалпына келтірілді.');
    setUploadErrorKk(null);
  };

  return (
    <div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4C1D95] hover:text-[#2E1065] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Басты бетке қайту</span>
      </button>

      {/* Main Author Identity Card */}
      <section className="bg-white border border-[#E5DDF7] rounded-2xl overflow-hidden shadow-xs">
        <div className="h-[4px] bg-gradient-to-r from-[#4C1D95] via-[#0891B2] to-[#D97706]" />
        <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Uploaded Author Portrait Area */}
          <div className="lg:col-span-4 flex flex-col items-center space-y-4">
            <div className="w-56 h-64 sm:w-64 sm:h-72 rounded-2xl border-2 border-[#DDD6FE] bg-gradient-to-br from-[#F4F1FC] via-white to-[#ECFEFF] overflow-hidden flex items-center justify-center relative">
              {portraitUrl ? (
                <img
                  src={portraitUrl}
                  alt="Нұрахмет Таңшолпан Серікқызы — автор портреті"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center px-5 space-y-3">
                  <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-[#4C1D95] to-[#0891B2] text-white font-display text-2xl font-extrabold flex items-center justify-center shadow-xs">
                    НТ
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#2E1065]">
                      Автор портреті жүктелмеген
                    </p>
                    <p className="text-[11px] text-[#6B5B8D] leading-relaxed">
                      Платформа авторының түпнұсқа фотосуретін төмендегі батырма арқылы жүктеңіз.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              aria-label="Автор портретін жүктеу"
              className="hidden"
            />

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{portraitUrl ? 'Суретті ауыстыру' : 'Автор суретін жүктеу'}</span>
              </button>
              {portraitUrl && portraitUrl !== DEFAULT_AUTHOR_PORTRAIT_URL && (
                <button
                  type="button"
                  onClick={handleRemovePortrait}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#DDD6FE] bg-white text-xs font-semibold text-[#6B5B8D] hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Өшіру</span>
                </button>
              )}
            </div>

            {uploadFeedbackKk && (
              <p className="text-[11px] text-emerald-700 font-medium text-center">
                {uploadFeedbackKk}
              </p>
            )}
            {uploadErrorKk && (
              <p className="text-[11px] text-red-700 font-medium text-center">{uploadErrorKk}</p>
            )}
          </div>

          {/* Author Identity & Biography */}
          <div className="lg:col-span-8 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-mono font-semibold text-[#0891B2] tracking-wide">
                АВТОРЛЫҚ ПРОФИЛЬ · ЖОБА НЕГІЗІН ҚАЛАУШЫ
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#170F2B]">
                Нұрахмет Таңшолпан Серікқызы
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm sm:text-base font-semibold text-[#4C1D95]">
                <span>Мамандығы: Химия пәні мұғалімі</span>
                <span className="text-[#C4B5FD]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#0891B2]">
                  CHEM AI CRUSH 8.0 — авторлық цифрлық білім беру платформасы
                </span>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] space-y-3 text-sm sm:text-base text-[#3E315E] leading-relaxed">
              <p>
                <strong>CHEM AI CRUSH 8.0</strong> — химия пәнін оқыту тәжірибесі мен заманауи
                цифрлық технологияларды тоғыстыру негізінде <strong>Нұрахмет Таңшолпан Серікқызы</strong>{' '}
                әзірлеген бірегей қазақтілді білім беру экожүйесі.
              </p>
              <p>
                Платформа оқушыларға формулаларды жаттап қана қоймай, атом құрылысы мен химиялық
                реакцияларды 3D кеңістікте зерттеуге, 7–11 сынып бағдарламасын жүйелі меңгеруге,
                ҰБТ мен олимпиадалық тапсырмаларға сапалы дайындалуға және инклюзивті «Тең
                мүмкіндіктер» ортасында кедергісіз білім алуға жағдай жасайды.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('lab360')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0891B2] text-white text-xs sm:text-sm font-semibold hover:bg-[#0E7490] cursor-pointer"
              >
                <FlaskConical className="w-4 h-4" />
                <span>CHEM LAB 360° ашу</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('unt')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B1578] cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Толық нұсқалық ҰБТ</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('copyright')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] text-xs sm:text-sm font-semibold text-[#92400E] hover:border-[#D97706] cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#D97706]" />
                <span>Авторлық құқық және пайдалану шарттары</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Educational Goals Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#4C1D95]">
            <Sparkles className="w-4 h-4 text-[#0891B2]" />
            <span>ЖОБА МИССИЯСЫ</span>
          </div>
          <h2 className="font-display text-xl font-bold text-[#170F2B]">
            Ғылыми дәлдік пен қолжетімді цифрлық педагогика
          </h2>
          <p className="text-sm text-[#4C3D70] leading-relaxed">
            Қазақстан мектептеріндегі химия сабақтарын заманауи интерактивті визуализациямен,
            нақты зертханалық тәжірибе модельдерімен және дербес диагностика құралдарымен
            байытып, әр оқушының ғылыми ойлау қабілетін дамыту.
          </p>
        </div>

        <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#0891B2]">
            <BookOpen className="w-4 h-4 text-[#4C1D95]" />
            <span>БІЛІМ БЕРУ МАҚСАТТАРЫ</span>
          </div>
          <ul className="space-y-2.5 text-sm text-[#4C3D70]">
            <li className="flex items-start gap-2">
              <span className="text-[#0891B2] font-mono font-bold">01.</span>
              <span>7–11 сыныптардың (ЖМБ және ҚГБ) химия мазмұнын қазақ тілінде жүйелеу</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#0891B2] font-mono font-bold">02.</span>
              <span>Қауіпсіз Three.js 3D виртуалды зертханалары мен атом конструкторын ұсыну</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#0891B2] font-mono font-bold">03.</span>
              <span>120+ сұрақтық ҰБТ диагностикасы арқылы тақырыптық олқылықтарды анықтау</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#0891B2] font-mono font-bold">04.</span>
              <span>«Тең мүмкіндіктер» ортасы арқылы барлық оқушыға қолайлы оқу жағдайын жасау</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Inclusive Education + Copyright Banner */}
      <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#FAF9FE] border border-[#E5DDF7] flex items-center justify-center shrink-0">
            <EqualAccessLogo className="w-9 h-9" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-base sm:text-lg font-bold text-[#170F2B]">
              Тең мүмкіндіктер &amp; Авторлық құқықты қорғау
            </h3>
            <p className="text-xs sm:text-sm text-[#5B4D7A]">
              © 2026 CHEM AI CRUSH 8.0 | Нұрахмет Таңшолпан Серікқызы | Барлық құқықтар қорғалған.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('ebq')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F4F1FC] text-xs sm:text-sm font-semibold text-[#4C1D95] hover:bg-[#EDE9FE] shrink-0 cursor-pointer"
        >
          <span>Тең мүмкіндіктер орталығына өту</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
