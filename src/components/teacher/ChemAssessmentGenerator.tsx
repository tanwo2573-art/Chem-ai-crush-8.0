/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import React, { useState } from 'react';
import { Award, BookOpen, CheckCircle2, Download, FileSpreadsheet, FileText, Printer, Sparkles, Wand2 } from 'lucide-react';
import { CHEMISTRY_CURRICULUM_DB, type CurriculumTopic } from '../../data/chemistryCurriculum';

interface AssessmentGeneratorProps {
  token: string | null;
}

export function ChemAssessmentGenerator({ token }: AssessmentGeneratorProps) {
  // Teacher Settings
  const [schoolName, setSchoolName] = useState<string>('№1специализированная гимназия');
  const [teacherName, setTeacherName] = useState<string>('Нұрахмет Таңшолпан Серікқызы');
  const [lessonDate, setLessonDate] = useState<string>('2026-11-24');
  const [selectedGrade, setSelectedGrade] = useState<number>(8);
  const [selectedTrack, setSelectedTrack] = useState<'zhmb' | 'qgb' | 'general'>('general');
  const [selectedQuarter, setSelectedQuarter] = useState<number>(1);
  const [lessonDuration, setLessonDuration] = useState<number>(45);
  const [lessonType, setLessonType] = useState<string>('Аралас сабақ (Жаңа тақырыпты меңгеру)');
  const [methodology, setMethodology] = useState<string>('5E модель (Engage - Explore - Explain - Elaborate - Evaluate)');
  const [monthlyValue, setMonthlyValue] = useState<string>('Ұлттық сана және жаһандық азаматтық');
  const [weeklyQuote, setWeeklyQuote] = useState<string>('«Ғылым — сарқылмас қазына, білім — тозбас тон»');

  // Curriculum selection
  const gradeData = CHEMISTRY_CURRICULUM_DB.find((g) => g.grade === selectedGrade);
  const availableTopics = gradeData?.topics.filter((t) => t.quarter === selectedQuarter) ?? [];
  const [activeTopicId, setActiveTopicId] = useState<string>(availableTopics[0]?.id || '');

  const currentTopic: CurriculumTopic = availableTopics.find((t) => t.id === activeTopicId) ||
    availableTopics[0] || {
      id: 'default',
      quarter: 1,
      unitTitle: '8.1А Стехиометрия және зат мөлшері',
      topicTitle: 'Зат мөлшері. Моль. Авогадро саны',
      learningObjectiveCode: '8.1.1.2',
      learningObjectiveText: 'Зат мөлшерінің өлшем бірлігі — моль және Авогадро тұрақтысын түсіну',
      keyConcepts: ['Зат мөлшері', 'Моль', 'Авогадро саны'],
    };

  // 5E Timings (Total 45 mins)
  const [timings, setTimings] = useState({
    org: 2,
    homework: 5,
    engage: 3,
    explore: 8,
    explain: 7,
    elaborate: 12,
    evaluate: 5,
    reflection: 3,
  });

  const totalTiming = Object.values(timings).reduce((a, b) => a + b, 0);

  // Generated Plan State
  const [isGenerated, setIsGenerated] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const handleGeneratePlan = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerated(true);
      setIsGenerating(false);
    }, 500);
  };

  const handleExportDocx = () => {
    const textContent = `
ҚАЗАҚСТАН РЕСПУБЛИКАСЫ БІЛІМ ЖӘНЕ ҒЫЛЫМ МИНИСТРЛІГІ
ҚЫСҚА МЕРЗІМДІ САБАҚ ЖОСПАРЫ (ҚМЖ)
(ҚР БҒМ №130 бұйрығы талаптарына сәйкес)

Мектеп: ${schoolName}
Педагогтің аты-жөні: ${teacherName}
Күні: ${lessonDate}
Сынып: ${selectedGrade}-сынып | Тоқсан: ${selectedQuarter}
Бөлім: ${currentTopic.unitTitle}
Сабақ тақырыбы: ${currentTopic.topicTitle}
Оқыту мақсаты: ${currentTopic.learningObjectiveCode} — ${currentTopic.learningObjectiveText}

І. ҰЙЫМДАСТЫРУ КЕЗЕҢІ (${timings.org} мин)
- Амандасу, түгелдеу, жағымды психологиялық ахуал туғызу. Апта дәйексөзі: "${weeklyQuote}".

II. ҮЙ ТАПСЫРМАСЫН ТЕКСЕРУ (${timings.homework} мин)
1. Зат мөлшері дегеніміз не? Өлшем бірлігі қандай?
2. Авогадро тұрақтысының сан мәнін атаңыз.
3. 1 моль кез келген газда қалыпты жағдайда қандай көлем алады?
4. Молярлық масса мен салыстырмалы молекулалық массаның айырмашылығы қандай?
5. Есеп: 2 моль судың (H₂O) массасын есептеңіз. (Жауабы: 36 г).

III. 5E САБАҚ КЕЗЕҢДЕРІ ТАБЛИЦАСЫ:
1. Engage (Қызығушылықты ояту) — ${timings.engage} мин:
Жағдаят: «Дүкеннен сатып алынған 1 стакан судың ішінде қанша су молекуласы бар екенін қалай есептеуге болады?»
2. Explore (Зерттеу) — ${timings.explore} мин:
Топтық жұмыс: 3 топқа үлгілер таратылып, әр топ масса арқылы бөлшек санын табуды зерттейді.
3. Explain (Түсіндіру) — ${timings.explain} мин:
Ғылыми түсіндірме: n = m / M және N = n · Na формулаларын қорытып шығару.
4. Elaborate (Кеңейту) — ${timings.elaborate} мин:
Деңгейлік есептер (A, B, C) және PISA функционалдық сауаттылық контексті.
5. Evaluate (Бағалау) — ${timings.evaluate} мин:
5 тест сұрағы және 10 балдық қалыптастырушы бағалау дескрипторлары.
6. Кері байланыс пен рефлексия — ${timings.reflection} мин:
«Химиялық термометр» кері байланыс әдісі.

© 2026 CHEM AI CRUSH 8.0 — Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған.
    `;
    const blob = new Blob([textContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QMZ-${selectedGrade}grade-${currentTopic.topicTitle.replace(/\s+/g, '_')}.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    handleExportDocx();
  };

  return (
    <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#F1ECF9] pb-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#4C1D95]">
            <Wand2 className="w-4 h-4 text-[#0891B2]" />
            <span>CHEM ASSESSMENT · ҚР БҒМ №130 БҰЙРЫҒЫ ЕСЕП ЖӘНЕ ҚМЖ ГЕНЕРАТОРЫ</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#170F2B]">
            Мұғалімге арналған нақты сабақ жоспары (ҚМЖ) генераторы
          </h2>
          <p className="text-xs sm:text-sm text-[#5B4D7A] max-w-3xl">
            Сынып, бөлім, тақырып және оқу мақсатын таңдаңыз. Жүйе автоматты түрде ресми 5E құрылымы мен толық тапсырмалар жиынтығын құрады.
          </p>
        </div>

        <div className="bg-[#FAF9FE] border border-[#DDD6FE] px-4 py-2.5 rounded-xl text-xs font-mono text-[#4C1D95] font-semibold">
          Авторы: Нұрахмет Таңшолпан Серікқызы
        </div>
      </div>

      {/* 1. Selection Workflow: Grade -> Quarter -> Topic -> Learning Objective */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-[#FAF9FE] p-5 rounded-2xl border border-[#E5DDF7]">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#4C3D70]">1. Сыныпты таңдаңыз:</label>
          <select
            value={selectedGrade}
            onChange={(e) => {
              const g = Number(e.target.value);
              setSelectedGrade(g);
              const gObj = CHEMISTRY_CURRICULUM_DB.find((x) => x.grade === g);
              const firstTop = gObj?.topics[0];
              if (firstTop) {
                setSelectedQuarter(firstTop.quarter);
                setActiveTopicId(firstTop.id);
              }
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-white text-xs font-bold text-[#170F2B]"
          >
            {[7, 8, 9, 10, 11].map((g) => (
              <option key={g} value={g}>{g}-сынып</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#4C3D70]">2. Тоқсан:</label>
          <select
            value={selectedQuarter}
            onChange={(e) => setSelectedQuarter(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-white text-xs font-bold text-[#170F2B]"
          >
            {[1, 2, 3, 4].map((q) => (
              <option key={q} value={q}>{q}-тоқсан</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-xs font-semibold text-[#4C3D70]">3. Сабақ тақырыбы мен бөлімі:</label>
          <select
            value={activeTopicId}
            onChange={(e) => setActiveTopicId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDD6FE] bg-white text-xs font-bold text-[#170F2B]"
          >
            {availableTopics.length === 0 ? (
              <option value="">Бұл тоқсанда тақырыптар жүктелмеген</option>
            ) : (
              availableTopics.map((top) => (
                <option key={top.id} value={top.id}>
                  {top.learningObjectiveCode} — {top.topicTitle}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Display automatic learning objective */}
      <div className="p-4 rounded-xl bg-[#F4F1FC] border border-[#DDD6FE] space-y-1.5">
        <div className="text-xs font-mono font-bold text-[#4C1D95]">
          АВТОМАТТЫ ТҮРДЕ АНЫҚТАЛҒАН ОҚУ МАҚСАТЫ (ОМ):
        </div>
        <div className="text-xs sm:text-sm font-semibold text-[#170F2B]">
          <span className="font-mono text-[#0891B2] mr-2">[{currentTopic.learningObjectiveCode}]</span>
          {currentTopic.learningObjectiveText}
        </div>
        <div className="text-xs text-[#5B4D7A] pt-1">
          <strong>Бөлім:</strong> {currentTopic.unitTitle}
        </div>
      </div>

      {/* 2. Teacher Settings Form */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#4C3D70]">Мектеп атауы:</label>
          <input
            type="text"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#4C3D70]">Педагогтің аты-жөні:</label>
          <input
            type="text"
            value={teacherName}
            onChange={(e) => setTeacherName(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#4C3D70]">Күні:</label>
          <input
            type="date"
            value={lessonDate}
            onChange={(e) => setLessonDate(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] text-xs"
          />
        </div>
      </div>

      {/* Timing adjustments */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono font-bold text-[#4C1D95]">
          <span>САБАҚ КЕЗЕҢДЕРІНІҢ УАҚЫТ БӨЛІНІСІ (БАРЛЫҒЫ: {totalTiming} МИНУТ)</span>
          {totalTiming !== 45 && <span className="text-amber-600">Ескерту: Стандартты сабақ 45 минут болуы тиіс</span>}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {Object.entries(timings).map(([key, val]) => (
            <div key={key} className="bg-[#FAF9FE] border border-[#DDD6FE] p-2 rounded-xl text-center space-y-1">
              <div className="text-[10px] font-mono uppercase text-[#6B5B8D]">{key}</div>
              <input
                type="number"
                value={val}
                onChange={(e) => setTimings({ ...timings, [key]: Number(e.target.value) })}
                className="w-full text-center font-mono text-xs font-bold py-1 bg-white border border-[#DDD6FE] rounded-lg"
              />
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={isGenerating}
        onClick={handleGeneratePlan}
        className="w-full py-3.5 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B1578] cursor-pointer shadow-md flex items-center justify-center gap-2"
      >
        <Sparkles className="w-4 h-4 text-cyan-300" />
        <span>{isGenerating ? 'ҚМЖ генерациялануда...' : 'ҚМЖ құрастыру және кестелерді жасау'}</span>
      </button>

      {/* Generated Lesson Plan Preview (Table 1 & Table 2) */}
      {isGenerated && (
        <div className="space-y-6 pt-6 border-t border-[#F1ECF9]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-mono font-bold text-[#0891B2]">
              ДАЙЫН ҚМЖ ПРЕВЬЮСІ (ҚР БҒМ №130 ТАЛАПТАРЫҒА СӘЙКЕС)
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportDocx}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0891B2] text-white text-xs font-semibold hover:bg-[#0e7490] cursor-pointer shadow-xs"
              >
                <FileText className="w-4 h-4" />
                <span>Word жүктеу (DOCX)</span>
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-[#3B1578] cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>PDF жүктеу</span>
              </button>
            </div>
          </div>

          {/* TABLE 1: Metadata */}
          <div className="border border-[#170F2B] rounded-xl overflow-hidden shadow-sm">
            <div className="bg-[#170F2B] text-white px-4 py-2.5 text-xs font-mono font-bold">
              І. САБАҚТЫҢ ЖАЛПЫ СИПАТТАМАСЫ ЖӘНЕ ОҚУ МАҚСАТТАРЫ
            </div>
            <table className="w-full text-xs text-left border-collapse">
              <tbody>
                <tr className="border-b border-[#E5DDF7]">
                  <td className="w-1/3 bg-[#FAF9FE] px-4 py-2.5 font-bold text-[#2E1065] border-r border-[#E5DDF7]">Мектеп:</td>
                  <td className="px-4 py-2.5 text-[#170F2B]">{schoolName}</td>
                </tr>
                <tr className="border-b border-[#E5DDF7]">
                  <td className="bg-[#FAF9FE] px-4 py-2.5 font-bold text-[#2E1065] border-r border-[#E5DDF7]">Педагогтің аты-жөні:</td>
                  <td className="px-4 py-2.5 text-[#170F2B]">{teacherName}</td>
                </tr>
                <tr className="border-b border-[#E5DDF7]">
                  <td className="bg-[#FAF9FE] px-4 py-2.5 font-bold text-[#2E1065] border-r border-[#E5DDF7]">Күні:</td>
                  <td className="px-4 py-2.5 text-[#170F2B]">{lessonDate}</td>
                </tr>
                <tr className="border-b border-[#E5DDF7]">
                  <td className="bg-[#FAF9FE] px-4 py-2.5 font-bold text-[#2E1065] border-r border-[#E5DDF7]">Сынып / Қатысқандар саны:</td>
                  <td className="px-4 py-2.5 text-[#170F2B]">{selectedGrade}-сынып | Қатысқандар: 25 / Қатыспағандар: 0</td>
                </tr>
                <tr className="border-b border-[#E5DDF7]">
                  <td className="bg-[#FAF9FE] px-4 py-2.5 font-bold text-[#2E1065] border-r border-[#E5DDF7]">Сабақтың тақырыбы:</td>
                  <td className="px-4 py-2.5 font-bold text-[#4C1D95]">{currentTopic.topicTitle}</td>
                </tr>
                <tr className="border-b border-[#E5DDF7]">
                  <td className="bg-[#FAF9FE] px-4 py-2.5 font-bold text-[#2E1065] border-r border-[#E5DDF7]">Оқу бағдарламасына сәйкес оқыту мақсаттары:</td>
                  <td className="px-4 py-2.5 font-mono text-[#0891B2] font-bold">[{currentTopic.learningObjectiveCode}] {currentTopic.learningObjectiveText}</td>
                </tr>
                <tr>
                  <td className="bg-[#FAF9FE] px-4 py-2.5 font-bold text-[#2E1065] border-r border-[#E5DDF7]">Сабақтың мақсаты:</td>
                  <td className="px-4 py-2.5 text-[#170F2B]">Барлық оқушылар: Зат мөлшері ұғымын біледі. Оқушылардың басым бөлігі: Молярлық масса арқылы есептер шығарады. Кейбір оқушылар: Күрделі стехиометриялық есептерді орындайды.</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* TABLE 2: 5E Lesson Stages */}
          <div className="border border-[#170F2B] rounded-xl overflow-hidden shadow-sm">
            <div className="bg-[#4C1D95] text-white px-4 py-2.5 text-xs font-mono font-bold">
              ІІ. САБАҚТЫҢ БАРЫСЫ (5E ҚҰРЫЛЫМЫ ЖӘНЕ БАСҚАУ ДЕСКРИПТОРЛАРЫ)
            </div>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9FE] border-b border-[#E5DDF7] font-mono text-[#4C1D95]">
                  <th className="px-3 py-2.5 border-r border-[#E5DDF7]">Сабақ кезеңі / уақыты</th>
                  <th className="px-3.5 py-2.5 border-r border-[#E5DDF7]">Педагогтің әрекеті</th>
                  <th className="px-3.5 py-2.5 border-r border-[#E5DDF7]">Оқушының әрекеті</th>
                  <th className="px-3.5 py-2.5 border-r border-[#E5DDF7]">Бағалау</th>
                  <th className="px-3.5 py-2.5">Ресурстар</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DDF7]">
                <tr>
                  <td className="px-3 py-3 font-mono font-bold text-[#2E1065] border-r border-[#E5DDF7]">
                    Ұйымдастыру<br/>({timings.org} мин)
                  </td>
                  <td className="px-3.5 py-3 text-[#170F2B] border-r border-[#E5DDF7]">
                    Сәлемдесу, түгелдеу. Жағымды ахуал. Дәйексөз: «{weeklyQuote}».
                  </td>
                  <td className="px-3.5 py-3 text-[#5B4D7A] border-r border-[#E5DDF7]">
                    Мұғаліммен амандасып, сабаққа назар аударады.
                  </td>
                  <td className="px-3.5 py-3 text-[#6B5B8D] border-r border-[#E5DDF7]">Мадақтау</td>
                  <td className="px-3.5 py-3 text-[#0891B2]">Интерактивті тақта</td>
                </tr>
                <tr>
                  <td className="px-3 py-3 font-mono font-bold text-[#2E1065] border-r border-[#E5DDF7]">
                    Үй тапсырмасы<br/>({timings.homework} мин)
                  </td>
                  <td className="px-3.5 py-3 text-[#170F2B] border-r border-[#E5DDF7]">
                    5 сұрақ арқылы өткен тақырыпты қайталау: 1) Зат мөлшері дегеніміз не? 2) Авогадро тұрақтысы...
                  </td>
                  <td className="px-3.5 py-3 text-[#5B4D7A] border-r border-[#E5DDF7]">
                    Сұрақтарға жеке жауап беріп, өзара тексеріс жасайды.
                  </td>
                  <td className="px-3.5 py-3 text-[#6B5B8D] border-r border-[#E5DDF7]">Өзара бағалау (10 балл)</td>
                  <td className="px-3.5 py-3 text-[#0891B2]">Карточкалар</td>
                </tr>
                <tr>
                  <td className="px-3 py-3 font-mono font-bold text-[#2E1065] border-r border-[#E5DDF7]">
                    Engage<br/>({timings.engage} мин)
                  </td>
                  <td className="px-3.5 py-3 text-[#170F2B] border-r border-[#E5DDF7]">
                    Өмірлік жағдаят: «1 литр суда қанша молекула бар?» Мәселе туындату.
                  </td>
                  <td className="px-3.5 py-3 text-[#5B4D7A] border-r border-[#E5DDF7]">
                    Ой қозғап, өз болжамдарын ортаға салады.
                  </td>
                  <td className="px-3.5 py-3 text-[#6B5B8D] border-r border-[#E5DDF7]">Формативті кері байланыс</td>
                  <td className="px-3.5 py-3 text-[#0891B2]">Стакан су, слайд</td>
                </tr>
                <tr>
                  <td className="px-3 py-3 font-mono font-bold text-[#2E1065] border-r border-[#E5DDF7]">
                    Explore<br/>({timings.explore} мин)
                  </td>
                  <td className="px-3.5 py-3 text-[#170F2B] border-r border-[#E5DDF7]">
                    Топтық зерттеу жұмысы: 3 топқа әртүрлі заттардың массасы беріліп, бөлшек санын есептеу тапсырылады.
                  </td>
                  <td className="px-3.5 py-3 text-[#5B4D7A] border-r border-[#E5DDF7]">
                    Топта есептеп, ортақ шешімді плакатқа түсіреді.
                  </td>
                  <td className="px-3.5 py-3 text-[#6B5B8D] border-r border-[#E5DDF7]">Дескриптор арқылы бағалау</td>
                  <td className="px-3.5 py-3 text-[#0891B2]">Тапсырма парақтары</td>
                </tr>
                <tr>
                  <td className="px-3 py-3 font-mono font-bold text-[#2E1065] border-r border-[#E5DDF7]">
                    Explain<br/>({timings.explain} мин)
                  </td>
                  <td className="px-3.5 py-3 text-[#170F2B] border-r border-[#E5DDF7]">
                    Ғылыми теорияны түсіндіру: n = m/M, N = n·Na формуларын жүйелеу.
                  </td>
                  <td className="px-3.5 py-3 text-[#5B4D7A] border-r border-[#E5DDF7]">
                    Дәптерге формулаларды жазып, түртіп алу.
                  </td>
                  <td className="px-3.5 py-3 text-[#6B5B8D] border-r border-[#E5DDF7]">Мұғалім бағалауы</td>
                  <td className="px-3.5 py-3 text-[#0891B2]">Презентация</td>
                </tr>
                <tr>
                  <td className="px-3 py-3 font-mono font-bold text-[#2E1065] border-r border-[#E5DDF7]">
                    Elaborate<br/>({timings.elaborate} мин)
                  </td>
                  <td className="px-3.5 py-3 text-[#170F2B] border-r border-[#E5DDF7]">
                    Сараланған есептер (A, B, C деңгейлері) және PISA функционалдық сауаттылық контексті.
                  </td>
                  <td className="px-3.5 py-3 text-[#5B4D7A] border-r border-[#E5DDF7]">
                    Жеке есептер шығарып, деңгейлік тапсырмаларды орындайды.
                  </td>
                  <td className="px-3.5 py-3 text-[#6B5B8D] border-r border-[#E5DDF7]">Өзін-өзі бағалау (Дескриптор)</td>
                  <td className="px-3.5 py-3 text-[#0891B2]">CHEM LAB 360° / Есептер жинағы</td>
                </tr>
                <tr>
                  <td className="px-3 py-3 font-mono font-bold text-[#2E1065] border-r border-[#E5DDF7]">
                    Evaluate<br/>({timings.evaluate} мин)
                  </td>
                  <td className="px-3.5 py-3 text-[#170F2B] border-r border-[#E5DDF7]">
                    Бекіту тест сұрақтарын (5 тест) ұсыну және қорытындылау.
                  </td>
                  <td className="px-3.5 py-3 text-[#5B4D7A] border-r border-[#E5DDF7]">
                    Тестті орындап, дұрыс жауаппен тексереді.
                  </td>
                  <td className="px-3.5 py-3 text-[#6B5B8D] border-r border-[#E5DDF7]">Жиынтық балл (10 балл)</td>
                  <td className="px-3.5 py-3 text-[#0891B2]">Тест карточкалары</td>
                </tr>
                <tr>
                  <td className="px-3 py-3 font-mono font-bold text-[#2E1065] border-r border-[#E5DDF7]">
                    Кері байланыс<br/>({timings.reflection} мин)
                  </td>
                  <td className="px-3.5 py-3 text-[#170F2B] border-r border-[#E5DDF7]">
                    «Химиялық термометр» рефлексиясы арқылы сабақты қорыту.
                  </td>
                  <td className="px-3.5 py-3 text-[#5B4D7A] border-r border-[#E5DDF7]">
                    Стикерлерге ойларын жазып жапсырады.
                  </td>
                  <td className="px-3.5 py-3 text-[#6B5B8D] border-r border-[#E5DDF7]">Мұғалім пікірі</td>
                  <td className="px-3.5 py-3 text-[#0891B2]">Стикерлер</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
