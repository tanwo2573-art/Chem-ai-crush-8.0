/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { ArrowLeft, BookOpenCheck, Lock, Scale, ShieldCheck } from 'lucide-react';

interface CopyrightPolicyPageProps {
  onBack: () => void;
}

const THIRD_PARTY_LICENSES = [
  {
    name: 'React & React DOM',
    license: 'MIT License',
    purposeKk: 'Интерфейс компоненттерін құру кітапханасы',
  },
  {
    name: 'Three.js',
    license: 'MIT License',
    purposeKk: 'Интерактивті 3D WebGL атом модельдеу қозғалтқышы',
  },
  {
    name: 'Tailwind CSS',
    license: 'MIT License',
    purposeKk: 'Адаптивті стильдер жүйесі',
  },
  {
    name: 'Express.js',
    license: 'MIT License',
    purposeKk: 'Серверлік API және деректерді өңдеу ортасы',
  },
  {
    name: 'Lucide Icons',
    license: 'ISC License',
    purposeKk: 'Векторлық интерфейс белгішелері',
  },
];

export function CopyrightPolicyPage({ onBack }: CopyrightPolicyPageProps) {
  return (
    <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DDF7] pb-6">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4C1D95] hover:text-[#2E1065] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Басты бетке оралу</span>
          </button>
          <p className="text-xs font-mono text-[#A16207] font-semibold tracking-wide">
            ЗИЯТКЕРЛІК МЕНШІКТІ ҚОРҒАУ ЖӘНЕ ПАЙДАЛАНУ ҚҰЖАТЫ
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#170F2B]">
            Авторлық құқық және пайдалану шарттары
          </h1>
        </div>
      </div>

      {/* Author Identity Card with White-Purple & Subtle Gold Accents */}
      <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="h-1 inset-x-0 top-0 absolute bg-gradient-to-r from-[#4C1D95] via-[#D97706] to-[#7C3AED]" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pt-2">
          <div className="md:col-span-8 space-y-3">
            <div className="text-xs font-mono font-semibold text-[#B45309]">
              ТҮПНҰСҚА АВТОРЛЫҚ ЖОБА
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2E1065]">
              CHEM AI CRUSH 8.0 — Авторлық цифрлық білім беру платформасы
            </h2>
            <p className="text-base font-semibold text-[#170F2B]">
              Идея авторы және жоба әзірлеушісі: Нұрахмет Таңшолпан Серікқызы
            </p>
            <p className="text-sm text-[#4C3D70] leading-relaxed">
              Платформаның бірегей білім беру сәулеті, қазақ тіліндегі оқу-әдістемелік мәтіндері,
              тапсырмалар банкі, тест жинақтары, есептеу алгоритмдерінің әдістемелік құрылымы және
              интерфейс шешімдері Қазақстан Республикасының «Авторлық құқық және сабақтас құқықтар
              туралы» Заңымен және халықаралық зияткерлік меншік нормаларымен қорғалады.
            </p>
          </div>
          <div className="md:col-span-4 bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-5 space-y-2">
            <div className="text-xs font-mono text-[#6B5B8D]">МӘРТЕБЕСІ</div>
            <div className="font-display font-bold text-[#2E1065]">
              © 2026 CHEM AI CRUSH 8.0
            </div>
            <div className="text-xs text-[#4C3D70]">
              Барлық құқықтар қорғалған. Лицензиясыз коммерциялық пайдалануға тыйым салынады.
            </div>
          </div>
        </div>
      </section>

      {/* Usage Rules & Restrictions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#2E1065]">
            <Scale className="w-5 h-5 text-[#B45309]" />
            <h2 className="font-display text-lg font-bold">
              1. Авторлық материалдарды пайдалану шектеулері
            </h2>
          </div>
          <ul className="space-y-3 text-sm text-[#4C3D70] leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-[#4C1D95] font-bold">·</span>
              <span>
                <strong>Рұқсатсыз көшіру және тарату:</strong> Автор Нұрахмет Таңшолпан Серікқызының
                алдын ала жазбаша келісімінсіз платформаның оқу мәтіндерін, ҰБТ/олимпиада
                тапсырмаларын, авторлық иллюстрацияларын және құрылымдық шешімдерін толық немесе
                ішінара көшіруге, қайта жариялауға тыйым салынады.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#4C1D95] font-bold">·</span>
              <span>
                <strong>Қайта сату және коммерциялық қолдану:</strong> Жүйе материалдарын ақылы
                курстарға, бөгде коммерциялық өнімдерге енгізуге, қайта сатуға немесе өз атынан
                ұсынуға заңмен тыйым салынады.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#4C1D95] font-bold">·</span>
              <span>
                <strong>Түпнұсқалықты өзгерту:</strong> Авторлық белгіні алып тастауға, автор
                есімін өшіруге немесе материал мазмұнын рұқсатсыз бұрмалап таратуға болмайды.
              </span>
            </li>
          </ul>
        </section>

        <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#2E1065]">
            <BookOpenCheck className="w-5 h-5 text-[#0891B2]" />
            <h2 className="font-display text-lg font-bold">
              2. Рұқсат етілген оқу мақсатындағы қолдану
            </h2>
          </div>
          <ul className="space-y-3 text-sm text-[#4C3D70] leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-[#0891B2] font-bold">·</span>
              <span>
                <strong>Оқушылар мен мұғалімдерге арналған қолжетімділік:</strong> Платформаны
                мектеп сабақтарында, зертханалық жұмыстарда, үй тапсырмаларын орындауда және ҰБТ мен
                олимпиадаға жеке дайындалуда пайдалануға рұқсат етіледі.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#0891B2] font-bold">·</span>
              <span>
                <strong>Дереккөзге сілтеме жасау:</strong> Ғылыми-әдістемелік шолуларда немесе
                мақалаларда қысқаша дәйексөз келтірген жағдайда CHEM AI CRUSH 8.0 және автор
                Нұрахмет Таңшолпан Серікқызы міндетті түрде көрсетілуі тиіс.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#0891B2] font-bold">·</span>
              <span>
                <strong>Бағдарламалық ескерту:</strong> Веб-қосымша ашық браузерлік стандарттар
                негізінде жұмыс істейтіндіктен, техникалық көшірудің алдын алу құралдары абсолютті
                емес, құқықтық қорғау қолданыстағы авторлық құқық заңнамасына сүйенеді.
              </span>
            </li>
          </ul>
        </section>

        <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#2E1065]">
            <Lock className="w-5 h-5 text-[#4C1D95]" />
            <h2 className="font-display text-lg font-bold">
              3. Мұғалім және оқушы деректерін қорғау
            </h2>
          </div>
          <ul className="space-y-3 text-sm text-[#4C3D70] leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-[#4C1D95] font-bold">·</span>
              <span>
                Құпиясөздер серверде криптографиялық тұздалған хэш түрінде сақталады және ашық
                мәтінде берілмейді.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#4C1D95] font-bold">·</span>
              <span>
                Мұғалім панелі мен сынып үлгерімі рөлдік бақылау (RBAC) арқылы оқшауланған:
                оқушылар өзге оқушылардың жеке бағаларына қол жеткізе алмайды.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#4C1D95] font-bold">·</span>
              <span>
                Қонақ режиміндегі оқу барысы тек пайдаланушының өз браузерінде сақталады және
                серверге жеке деректерсіз жіберілмейді.
              </span>
            </li>
          </ul>
        </section>

        <section className="bg-white border border-[#E5DDF7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#2E1065]">
            <ShieldCheck className="w-5 h-5 text-[#0891B2]" />
            <h2 className="font-display text-lg font-bold">
              4. Үшінші тарап ашық бастапқы лицензиялары
            </h2>
          </div>
          <p className="text-xs text-[#5B4D7A] leading-relaxed">
            Платформаны әзірлеуде келесі ашық бастапқы бағдарламалық кітапханалар заңды лицензиялық
            шарттары мен тиісті авторлық атрибуттарын сақтай отырып қолданылды:
          </p>
          <div className="divide-y divide-[#F1ECF9] border border-[#E5DDF7] rounded-xl overflow-hidden">
            {THIRD_PARTY_LICENSES.map((item) => (
              <div key={item.name} className="px-4 py-2.5 bg-[#FAF9FE] flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[#170F2B]">{item.name}</div>
                  <div className="text-xs text-[#5B4D7A]">{item.purposeKk}</div>
                </div>
                <span className="font-mono text-xs font-medium text-[#4C1D95] whitespace-nowrap">
                  {item.license}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
