import { useState } from 'react';
export type MatchPair = { term: string; definition: string };
export function LessonMatchGame({ pairs }: { pairs: MatchPair[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState('Ұғымды таңда, содан кейін оған сәйкес сипаттаманы тап.');
  const order = pairs.map((_, i) => (i * 3 + 2) % pairs.length);
  function choose(i: number) {
    if (selected === null || matched.includes(i)) return;
    setAttempts(n => n + 1);
    if (selected === i) { setMatched(m => [...m, i]); setFeedback('Дұрыс! +1 ұпай'); setSelected(null); }
    else setFeedback('Сәйкес емес. Қайта байқап көр.');
  }
  return <section className="rounded-2xl border border-[#DDD6FE] bg-[#F4F1FC] p-5 space-y-4" id="academy-game">
    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-display text-xl font-bold text-[#2E1065]">Химиялық миссия: жұбын тап</h3><span className="font-bold text-[#0891B2]">{matched.length} / {pairs.length} ұпай</span></div>
    <div className="h-2 rounded-full bg-white overflow-hidden"><div className="h-full bg-[#0891B2] transition-all" style={{width:`${100*matched.length/pairs.length}%`}} /></div>
    <p aria-live="polite" className="text-sm text-[#4C3D70]">{matched.length === pairs.length ? `Миссия аяқталды! ${attempts} әрекет.` : feedback}</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="space-y-2">{pairs.map((p,i)=><button type="button" key={i} aria-pressed={selected===i} disabled={matched.includes(i)} onClick={()=>{setSelected(i);setFeedback('Енді сәйкес сипаттаманы таңда.')}} className={`block w-full rounded-xl border p-3 text-left text-sm font-bold ${matched.includes(i)?'bg-emerald-100 text-emerald-900':selected===i?'bg-[#4C1D95] text-white':'bg-white text-[#2E1065]'}`}>{p.term}</button>)}</div>
      <div className="space-y-2">{order.map(i=><button type="button" key={i} disabled={matched.includes(i)||selected===null} onClick={()=>choose(i)} className={`block w-full rounded-xl border p-3 text-left text-sm ${matched.includes(i)?'bg-emerald-100 text-emerald-900':'bg-white text-[#2E1065]'}`}>{pairs[i].definition}</button>)}</div>
    </div>
    <button type="button" className="rounded-xl bg-[#4C1D95] text-white px-4 py-2 text-sm font-semibold" onClick={()=>{setSelected(null);setMatched([]);setAttempts(0);setFeedback('Ұғымды таңда, содан кейін оған сәйкес сипаттаманы тап.')}}>Қайта бастау</button>
  </section>;
}
