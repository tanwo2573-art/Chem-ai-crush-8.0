export const modes=[
 ['detective','Химиялық детектив','Дәлелдерді ашып, құпия ұғымды анықта','🔎'],
 ['escape','Escape Room','Ұғымды тауып, әріптерден құлып кодын құрастыр','🔐'],
 ['millionaire','Білім миллионы','Сұрақтар сатысы және 50/50 көмегі','🏆'],
 ['monopoly','Химиялық монополия','Ғылыми нысандарды сатып ал, қорды басқар','🏙️'],
 ['matching','Сәйкестендіру','Ұғым мен анықтаманы жұпта','🧩'],
 ['maze','Формула лабиринті','Дұрыс ғылыми қақпадан өт','🌀'],
 ['space','Ғарыштық миссия','Дұрыс жүк жинап, ғарыш кемесін ұшыр','🚀'],
 ['battle','Химиялық шайқас','Екі ойыншы кезекпен жарысады','⚔️'],
 ['wheel','Айналмалы дөңгелек','Қалған тапсырмалардың бірін кездейсоқ айналдырып таңда','🎡'],
 ['treasure','Қазына іздеу','Жасырын ұғым мен анықтаманы есте сақтап тап','💎'],
 ['quest3d','3D зерттеу бөлмесі','Кеңістіктегі ғылыми текшелерді бұрып, қажетті ұғымды тап','🧊'],
 ['random','Кездейсоқ ойын','Осы 11 режимнің бірін кездейсоқ таңда','🎲']
];
export function shuffle(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function lessonBank(lesson){const pairs=(lesson.matchPairs||[]).filter(p=>p.term?.trim()&&p.definition?.trim());const seen=new Set();const unique=pairs.filter(p=>{if(seen.has(p.term)||seen.has('definition:'+p.definition))return false;seen.add(p.term);seen.add('definition:'+p.definition);return true;});const prompts=new Set();const questions=lesson.questions.filter(q=>{if(!q.optionsKk[q.correctIndex]||prompts.has(q.promptKk))return false;prompts.add(q.promptKk);return true;});return {pairs:unique,questions};}
export function pickMode(mode,random=Math.random){return mode==='random'?modes[Math.floor(random()*11)][0]:modes.some(m=>m[0]===mode)?mode:'matching';}
export function choices(pairs,index,random=Math.random){return shuffle([index,...shuffle(pairs.map((_,i)=>i).filter(i=>i!==index),random).slice(0,3)],random);}
export function letterTiles(term,random=Math.random){return shuffle(Array.from(term).map((c,i)=>({c,i})),random);}
export function codeCorrect(term,tiles){return tiles.map(t=>t.c).join('')===term;}
export function memoryDeck(pairs,random=Math.random){return shuffle(pairs.flatMap((p,i)=>[{id:'t'+i,pair:i,text:p.term,kind:'term'},{id:'d'+i,pair:i,text:p.definition,kind:'definition'}]),random);}
export function isMatch(a,b){return !!a&&!!b&&a.id!==b.id&&a.pair===b.pair&&a.kind!==b.kind;}
export function rotateChoice(ids,offset){return ids.map((_,i)=>ids[(i+((offset%ids.length)+ids.length)%ids.length)%ids.length]);}
export function marketStep(balance,owned,index,correct){if(owned.includes(index)||balance<20)return {balance,owned};return correct?{balance:balance-20+35,owned:[...owned,index]}:{balance:Math.max(0,balance-5),owned};}
export function mazeBoard(correct,others,random=Math.random){return shuffle([correct,...others.filter(x=>x!==correct).slice(0,2)],random);}
export function nextWheel(remaining,random=Math.random){return remaining.length?remaining[Math.floor(random()*remaining.length)]:null;}
export function answerPoints(correct){return correct?10:0;}
