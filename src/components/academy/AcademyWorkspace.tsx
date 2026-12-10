/* CHEM AI CRUSH · Year academy · Нұрахмет Таңшолпан Серікқызы */
import { useEffect, useMemo, useState } from 'react';
import { ACADEMY_LESSONS, type AcademyLesson, type CurriculumTrack } from '../../data/academyLessons';
import { gradeAcademyQuiz, summarizeProgress, type LessonProgressEntry, type QuizAttemptResult } from '../../chemistry/academyGrading';
import { LessonMatchGame } from './LessonMatchGame';
interface AcademyWorkspaceProps { onOpenConstructor: (presetZ: number) => void; authToken: string | null; }
const GRADES = [7,8,9,10,11] as const;
const QUARTERS = ['I','II','III','IV'] as const;
const GUEST_KEY = 'chem_ai_crush_academy_progress_v1';
const panel = 'bg-white border border-[#E5DDF7] rounded-2xl p-4 sm:p-6';
const primary = 'rounded-xl bg-[#4C1D95] text-white px-4 py-2 text-sm font-semibold disabled:opacity-40';
const field = 'w-full rounded-xl border border-[#DDD6FE] bg-[#FAF9FE] px-3 py-2 text-sm text-[#2E1065]';
function readGuest(): Record<string,LessonProgressEntry> { try {return JSON.parse(localStorage.getItem(GUEST_KEY)||'{}')||{};}catch{return {};}}
export function AcademyWorkspace({onOpenConstructor,authToken}:AcademyWorkspaceProps){
  const [grade,setGrade]=useState<7|8|9|10|11>(7);
  const [quarter,setQuarter]=useState<'I'|'II'|'III'|'IV'>('I');
  const [track,setTrack]=useState<CurriculumTrack>('jmb');
  const [query,setQuery]=useState('');
  const [lessonId,setLessonId]=useState('');
  const [progress,setProgress]=useState<Record<string,LessonProgressEntry>>(()=>authToken?{}:readGuest());
  const [loadNotice,setLoadNotice]=useState('');
  useEffect(()=>{
    let live=true;setLoadNotice('');
    if(!authToken){setProgress(readGuest());return;}
    setProgress({});
    fetch('/api/progress',{headers:{Authorization:`Bearer ${authToken}`}}).then(async r=>{if(!r.ok)throw Error('sync');return r.json()}).then(data=>{if(live)setProgress(prev=>({...data.academy,...prev}));}).catch(()=>{if(live)setLoadNotice('Серверлік прогресті жүктеу мүмкін болмады.');});
    return ()=>{live=false;};
  },[authToken]);
  const filtered=useMemo(()=>ACADEMY_LESSONS.filter(l=>l.grade===grade&&l.quarter===quarter&&(grade<10||l.track===track)&&(!query.trim()||`${l.titleKk} ${l.sourceTopicKk||''}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))),[grade,quarter,track,query]);
  const active=filtered.find(l=>l.id===lessonId)||filtered[0];
  const summary=useMemo(()=>summarizeProgress(Object.fromEntries(ACADEMY_LESSONS.filter(l=>progress[l.id]).map(l=>[l.id,progress[l.id]])),ACADEMY_LESSONS.length),[progress]);
  function remember(lesson:AcademyLesson,result:QuizAttemptResult){
    setProgress(prev=>{const best=Math.max(prev[lesson.id]?.bestScore||0,result.score);const next={...prev,[lesson.id]:{lessonId:lesson.id,bestScore:best,totalQuestions:result.total,completed:best>=Math.ceil(result.total*.7),updatedAt:new Date().toISOString()}};if(!authToken){try{localStorage.setItem(GUEST_KEY,JSON.stringify(next))}catch{}}return next;});
  }
  return <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 space-y-5 text-[#170F2B]">
    <header className={panel+' flex flex-wrap justify-between gap-4 items-center'}>
      <div><p className="text-xs font-bold tracking-widest text-[#0891B2]">CHEM ACADEMY · 7–11 СЫНЫП</p><h1 className="font-display font-extrabold text-2xl sm:text-3xl">Химия әлемі · 4 тоқсан</h1><p className="text-sm text-[#5B4D7A] mt-2">{ACADEMY_LESSONS.length} тақырыптық модуль · конспект · ойын · 10 тест</p></div>
      <div className="bg-[#F4F1FC] rounded-xl px-4 py-3"><p className="text-xs text-[#5B4D7A]">Аяқталған модульдер</p><p className="text-xl font-bold text-[#4C1D95]">{summary.completedCount} / {ACADEMY_LESSONS.length}</p><p className="text-xs">Орташа балл: {summary.averageScore}/10</p></div>
      <div className="w-full h-2 rounded-full bg-[#EDE9FE] overflow-hidden"><div className="bg-[#0891B2] h-full" style={{width:`${Math.min(100,summary.completionPct)}%`}}/></div>
      {loadNotice&&<p className="text-sm text-amber-800">{loadNotice}</p>}
    </header>
    <div className={panel+' space-y-3'}>
      <div className="flex flex-wrap gap-2">{GRADES.map(g=><button key={g} onClick={()=>{setGrade(g);setLessonId('');setQuery('')}} className={`rounded-xl px-4 py-2 text-sm font-bold ${grade===g?'bg-[#4C1D95] text-white':'bg-[#F4F1FC] text-[#4C1D95]'}`}>{g}-сынып</button>)}</div>
      <div className="flex flex-wrap gap-2">{QUARTERS.map(q=><button key={q} onClick={()=>{setQuarter(q);setLessonId('');setQuery('')}} className={`rounded-lg px-3 py-2 text-sm font-bold ${quarter===q?'bg-[#0891B2] text-white':'bg-[#ECFEFF] text-[#155E75]'}`}>{q} тоқсан</button>)}</div>
      {grade>=10&&<div className="flex flex-wrap gap-2">{(['jmb','qgb'] as const).map(t=><button key={t} onClick={()=>{setTrack(t);setLessonId('');setQuery('')}} className={`rounded-lg px-3 py-2 text-sm font-semibold ${track===t?'bg-[#4C1D95] text-white':'bg-[#F4F1FC] text-[#4C1D95]'}`}>{t==='jmb'?'Жаратылыстану-математикалық':'Қоғамдық-гуманитарлық'}</button>)}</div>}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <aside className={panel+' lg:col-span-4 self-start space-y-3'}><h2 className="font-display font-bold text-lg">Сабақтар · {filtered.length}</h2><input className={field} placeholder="Тақырыпты іздеу…" aria-label="Тақырыпты іздеу" value={query} onChange={e=>setQuery(e.target.value)}/>
        <nav className="space-y-2 max-h-[360px] lg:max-h-[75vh] overflow-y-auto">{filtered.map((l,i)=><button key={l.id} onClick={()=>setLessonId(l.id)} className={`w-full text-left rounded-xl p-3 text-sm border ${active?.id===l.id?'bg-[#4C1D95] text-white border-[#4C1D95]':'bg-[#FAF9FE] border-[#E5DDF7] text-[#2E1065]'}`}><span className="font-semibold">{i+1}. {l.titleKk}</span><span className="block text-xs mt-1 opacity-80">{progress[l.id]?.completed?'✓ Аяқталды':progress[l.id]?`${progress[l.id].bestScore}/10`:'Бастау'} · {l.sourceHours||'—'} сағ.</span></button>)}</nav>
      </aside>
      <div className="lg:col-span-8">{active?<LessonContent key={`${active.id}:${authToken?'account':'guest'}`} lesson={active} authToken={authToken} onOpenConstructor={onOpenConstructor} onResult={remember}/>:<div className={panel}>Тақырып табылмады. Басқа іздеу сөзін таңдаңыз.</div>}</div>
    </div>
  </div>;
}
function LessonContent({lesson:l,authToken,onOpenConstructor,onResult}:{lesson:AcademyLesson;authToken:string|null;onOpenConstructor:(z:number)=>void;onResult:(l:AcademyLesson,r:QuizAttemptResult)=>void}){
  const [answers,setAnswers]=useState<Record<string,number>>({});const [result,setResult]=useState<QuizAttemptResult|null>(null);const [notice,setNotice]=useState('');const [saving,setSaving]=useState(false);
  const answered=l.questions.filter(q=>typeof answers[q.id]==='number').length;
  async function submit(){if(answered!==l.questions.length||result||saving)return;const r=gradeAcademyQuiz(l.questions,answers);setResult(r);onResult(l,r);if(!authToken){setNotice('Қонақ режимі: нәтиже браузер жадына жазылды.');return;}setSaving(true);setNotice('Серверге жіберілуде…');try{const res=await fetch('/api/progress/academy',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${authToken}`},body:JSON.stringify({lessonId:l.id,score:r.score,totalQuestions:r.total})});if(!res.ok)throw Error('sync');setNotice('Нәтиже серверге сақталды.');}catch{setNotice('Серверге сақтау сәтсіз. Нәтиже осы ашық бетте ғана көрсетіледі.');}finally{setSaving(false);}}
  return <div className="space-y-5"><article className={panel+' space-y-4'}><div className="text-xs font-semibold text-[#0891B2]">{l.trackLabelKk} · {l.quarter} тоқсан</div><h2 className="font-display font-extrabold text-2xl">{l.titleKk}</h2><p className="text-sm text-[#4C3D70]">{l.summaryKk}</p><details className="rounded-xl bg-[#F4F1FC] p-4 text-sm"><summary className="font-bold cursor-pointer">КТЖ тақырыбы және оқу мақсаты</summary><p className="whitespace-pre-line mt-3">{l.sourceTopicKk}</p><p className="whitespace-pre-line mt-3">{l.learningObjectiveKk||'Бастапқы КТЖ кестесінде оқу мақсаты коды берілмеген.'}</p><p className="text-xs mt-3 text-[#5B4D7A]">{l.curriculumNoticeKk}</p></details><h3 className="font-bold text-lg text-[#2E1065]">Қысқаша конспект</h3>{l.theorySectionsKk.map((s,i)=><section key={i} className="border-l-4 border-[#0891B2] bg-[#F5FBFC] p-3 rounded-r-xl"><h4 className="font-bold text-[#2E1065]">{s.headingKk}</h4><p className="text-sm mt-1 leading-relaxed">{s.bodyKk}</p></section>)}{l.keyFormulas.length>0&&<div className="bg-[#F4F1FC] p-4 rounded-xl">{l.keyFormulas.map((f,i)=><p key={i}>{f}</p>)}</div>}{l.workedExampleKk.problemKk&&<section className="bg-[#ECFEFF] border border-[#A5F3FC] rounded-xl p-4 space-y-2"><h3 className="font-bold">Шығарылған есеп үлгісі</h3><p>{l.workedExampleKk.problemKk}</p>{l.workedExampleKk.solutionStepsKk.map((s,i)=><p key={i} className="text-sm">{i+1}. {s}</p>)}<p className="font-semibold">Жауабы: {l.workedExampleKk.answerKk}</p></section>}{l.everydayApplicationKk&&<p>{l.everydayApplicationKk}</p>}{l.linkedAtomZ&&<button className={primary} onClick={()=>onOpenConstructor(l.linkedAtomZ!)}>3D атом моделін ашу</button>}</article>
  {l.matchPairs?.length===5&&<LessonMatchGame pairs={l.matchPairs}/>}
  <section className={panel+' space-y-4'}><h3 className="font-display text-xl font-bold">Білімді бекіту · {l.questions.length} тест</h3><p className="text-sm text-[#5B4D7A]">Белгіленді: {answered}/{l.questions.length} · Өту шегі: 7/10</p>{result&&<div role="status" className={`rounded-xl p-4 ${result.passed?'bg-emerald-50 text-emerald-900':'bg-amber-50 text-amber-900'}`}><strong>Нәтиже: {result.score}/{result.total} · {result.percentage}%</strong><p className="text-sm">{notice}</p></div>}{l.questions.map((q,i)=><div key={q.id} className="space-y-2 border-b border-[#E5DDF7] pb-4"><p className="font-semibold">{i+1}. {q.promptKk}</p>{q.optionsKk.map((o,j)=><button key={j} disabled={!!result} aria-pressed={answers[q.id]===j} onClick={()=>setAnswers(prev=>({...prev,[q.id]:j}))} className={`block w-full text-left border rounded-xl px-3 py-2 text-sm ${result&&j===q.correctIndex?'bg-emerald-100 text-emerald-900 border-emerald-300':result&&answers[q.id]===j?'bg-red-100 text-red-900 border-red-200':answers[q.id]===j?'bg-[#4C1D95] text-white border-[#4C1D95]':'bg-white border-[#DDD6FE] text-[#2E1065]'}`}>{String.fromCharCode(65+j)}. {o}</button>)}{result&&<p className="text-sm text-[#4C3D70]">{q.explanationKk}</p>}</div>)}<button className={primary} disabled={saving||(!result&&answered!==l.questions.length)} onClick={()=>{if(result){setAnswers({});setResult(null);setNotice('')}else void submit()}}>{saving?'Сақталуда…':result?'Қайта тапсыру':'Жауапты тексеру'}</button></section></div>;
}
