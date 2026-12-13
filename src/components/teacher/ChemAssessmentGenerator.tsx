/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useAuth } from '../../auth/AuthContext';
import React, { useState } from 'react';
import { Award, BookOpen, CheckCircle2, Download, FileSpreadsheet, FileText, Printer, Sparkles, Wand2 } from 'lucide-react';
import { assessment, lessonTopics } from '../../data/lessonMaterials';
import { printMaterial, wordBlob } from './materialExport';

interface AssessmentGeneratorProps {
  token: string | null;
}

export function ChemAssessmentGenerator({ token }: AssessmentGeneratorProps) {
  // Teacher Settings
  const { user } = useAuth();
  const [schoolName, setSchoolName] = useState<string>('');
  const [teacherName, setTeacherName] = useState<string>(user?.fullName || '');
  const [lessonDate, setLessonDate] = useState<string>(()=>new Date().toLocaleDateString('sv-SE'));
  const [selectedGrade, setSelectedGrade] = useState<number>(8);
  const [selectedTrack, setSelectedTrack] = useState<'zhmb' | 'qgb' | 'general'>('general');
  const [selectedQuarter, setSelectedQuarter] = useState<number>(1);
  const [lessonDuration, setLessonDuration] = useState<number>(45);
  const [lessonType, setLessonType] = useState<string>('Аралас сабақ (Жаңа тақырыпты меңгеру)');
  const [methodology, setMethodology] = useState<string>('5E модель (Engage - Explore - Explain - Elaborate - Evaluate)');
  const [monthlyValue, setMonthlyValue] = useState<string>('Ұлттық сана және жаһандық азаматтық');
  const [weeklyQuote, setWeeklyQuote] = useState<string>('«Ғылым — сарқылмас қазына, білім — тозбас тон»');

  // Curriculum selection
  const [kind,setKind] = useState('ҚМЖ');
  const [answers,setAnswers] = useState(false);
  const track = selectedGrade < 10 ? 'general' : selectedTrack==='qgb' ? 'qgb' : 'jmb';
  const availableTopics = lessonTopics.filter(t=>t.lesson.grade===selectedGrade &&
    t.lesson.track===track && t.quarter===selectedQuarter);
  const [activeTopicId,setActiveTopicId] = useState('');
  const currentTopic = availableTopics.find(t=>t.id===activeTopicId) || availableTopics[0];
  const {lesson} = currentTopic;
  const quarterExam = kind==='ТЖБ';
  const questions = assessment(quarterExam ? availableTopics.map(t=>t.lesson) : [lesson],
    quarterExam ? 20 : kind==='БЖБ' ? 10 : 5, answers);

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

  const material = `${kind} · ${selectedGrade}-сынып · ${selectedQuarter}-тоқсан · ${lesson.trackLabelKk}
Мектеп: ${schoolName}
Педагог: ${teacherName} · ${lessonDate}
${quarterExam ? availableTopics.map(t=>t.topicTitle+' — '+t.learningObjectiveText).join('\n') :
  currentTopic.topicTitle+' — '+currentTopic.learningObjectiveCode+' '+currentTopic.learningObjectiveText}

${kind==='ҚМЖ' ? `Ұйымдастыру (${timings.org} мин) — ${weeklyQuote}
Қайталау (${timings.homework} мин) — ${lesson.titleKk} туралы не білесіз?
Қызығушылық (${timings.engage} мин) — ${lesson.everydayApplicationKk}
Зерттеу (${timings.explore} мин) — ${lesson.workedExampleKk.problemKk}
Түсіндіру (${timings.explain} мин) — ${lesson.summaryKk}
${lesson.workedExampleKk.solutionStepsKk.join('\n')}
${lesson.workedExampleKk.answerKk}
Қолдану (${timings.elaborate} мин) — Жауабыңызды мысалмен негіздеңіз.
Бағалау (${timings.evaluate} мин)
${questions}
Рефлексия (${timings.reflection} мин) — Қандай ұғымды нақтылағыңыз келеді?` : questions}

© 2026 CHEM AI CRUSH 8.0 — Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған.`;
  const handleExportDocx = async () => {
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(await wordBlob(material));
      a.download = `${kind}-${selectedGrade}-${selectedQuarter}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href), 30000);
    } catch { alert('Word құжатын жасау мүмкін болмады.'); }
  };
  const handleExportPdf = () => {
    try { printMaterial(material); } catch(error) { alert(String(error)); }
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
              setActiveTopicId('');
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
            value={currentTopic.id} disabled={quarterExam}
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

      <div className="flex flex-wrap gap-4 text-sm text-[#4C1D95]">
        {selectedGrade>=10 && <label>Бағыт <select value={track} onChange={e=>setSelectedTrack(e.target.value==='qgb'?'qgb':'zhmb')}>
          <option value="jmb">ЖМБ</option><option value="qgb">ҚГБ</option>
        </select></label>}
        <label>Құжат <select value={kind} onChange={e=>setKind(e.target.value)}>
          {['ҚМЖ','БЖБ','ТЖБ','Жұмыс парағы'].map(k=><option key={k}>{k}</option>)}
        </select></label>
        <label><input type="checkbox" checked={answers} onChange={e=>setAnswers(e.target.checked)}/> Жауап кілтін қосу</label>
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

      {kind==='ҚМЖ' && (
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
                type="number" min={0}
                value={val}
                onChange={(e) => setTimings({ ...timings, [key]: Math.max(0, Math.floor(Number(e.target.value))) })}
                className="w-full text-center font-mono text-xs font-bold py-1 bg-white border border-[#DDD6FE] rounded-lg"
              />
            </div>
          ))}
        </div>
      </div>)}

      <button
        type="button"
        disabled={isGenerating}
        onClick={handleGeneratePlan}
        className="w-full py-3.5 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B1578] cursor-pointer shadow-md flex items-center justify-center gap-2"
      >
        <Sparkles className="w-4 h-4 text-cyan-300" />
        <span>{isGenerating ? 'Дайындалуда...' : 'Құжат құрастыру'}</span>
      </button>

      {/* Generated Lesson Plan Preview (Table 1 & Table 2) */}
      {isGenerated && (
        <div className="space-y-6 pt-6 border-t border-[#F1ECF9]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-mono font-bold text-[#0891B2]">
              {kind} · Алдын ала қарау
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
                <span>Басып шығару / PDF сақтау</span>
              </button>
            </div>
          </div>

          {kind!=='ҚМЖ' ? <pre className="whitespace-pre-wrap break-words text-sm">{material}</pre> : <>
          {/* TABLE 1: Metadata */}
          <div className="border border-[#170F2B] rounded-xl overflow-x-auto shadow-sm">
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
                  <td className="px-4 py-2.5 text-[#170F2B]">{currentTopic.learningObjectiveText}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* TABLE 2: 5E Lesson Stages */}
          <div className="border border-[#170F2B] rounded-xl overflow-x-auto shadow-sm">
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
                    {lesson.titleKk} туралы не білесіз?
                  </td>
                  <td className="px-3.5 py-3 text-[#5B4D7A] border-r border-[#E5DDF7]">
                    Сұрақтарға жеке жауап беріп, өзара тексеріс жасайды.
                  </td>
                  <td className="px-3.5 py-3 text-[#6B5B8D] border-r border-[#E5DDF7]">Өзара бағалау</td>
                  <td className="px-3.5 py-3 text-[#0891B2]">Карточкалар</td>
                </tr>
                <tr>
                  <td className="px-3 py-3 font-mono font-bold text-[#2E1065] border-r border-[#E5DDF7]">
                    Engage<br/>({timings.engage} мин)
                  </td>
                  <td className="px-3.5 py-3 text-[#170F2B] border-r border-[#E5DDF7]">
                    {lesson.everydayApplicationKk}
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
                    {lesson.workedExampleKk.problemKk}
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
                    {lesson.summaryKk}
                  </td>
                  <td className="px-3.5 py-3 text-[#5B4D7A] border-r border-[#E5DDF7]">
                    Шешу жолын түсіндіреді.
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
                  <td className="px-3.5 py-3 text-[#6B5B8D] border-r border-[#E5DDF7]">Жиынтық балл (5 балл)</td>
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
          <pre className="whitespace-pre-wrap break-words text-sm">{questions}</pre>
          </>}
        </div>
      )}
    </div>
  );
}
