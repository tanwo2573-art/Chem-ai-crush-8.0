import {topicPacks} from './topicPacks.mjs';
export const missions=[
 {id:'welcome',title:'Шаттық шеңбері',icon:'☀',min:3,scene:'Біздің зерттеу сапарымыз басталды'},
 {id:'teams',title:'Команда құру',icon:'✦',min:3,scene:'Зерттеушілер командасы'},
 {id:'recall',title:'Құпия код',icon:'🔐',min:5,scene:'Білім қақпасын аш'},
 {id:'theory',title:'Жаңа әлем',icon:'✧',min:7,scene:'Химияның құпиясын аш'},
 {id:'groups',title:'Кинолента',icon:'🎬',min:7,scene:'Үш зерттеу тобы'},
 {id:'lab',title:'Зерттеу миссиясы',icon:'⚗',min:5,scene:'Зерттеу станциясы'},
 {id:'pairs',title:'Жұптық пазл',icon:'🧩',min:4,scene:'Байланыстарды тап'},
 {id:'pisa',title:'Өмірдегі химия',icon:'🌍',min:4,scene:'Білімді өмірде қолдан'},
 {id:'individual',title:'Жеке сынақ',icon:'⭐',min:5,scene:'Өз біліміңді тексер'},
 {id:'reflection',title:'Финал',icon:'🏆',min:2,scene:'Бүгінгі жетістігің'}
];
export function missionMinutes(total){if(!Number.isInteger(total)||total<30||total>120)throw Error('duration');const result=missions.map(s=>Math.floor(s.min*total/45));const order=missions.map((s,i)=>({i,r:s.min*total/45-result[i]})).sort((a,b)=>b.r-a.r||a.i-b.i);const remainder=total-result.reduce((a,b)=>a+b,0);for(let n=0;n<remainder;n++)result[order[n].i]++;return result;}
export function scoreRows(rows){return rows.map(r=>({...r,total:[r.lab,r.pisa,r.individual].every(Number.isFinite)?r.lab+r.pisa+r.individual:null}));}
export function namedTeams(names,groups,random=Math.random){const list=names.map((name,i)=>({name:name.trim(),seat:i+1})).filter(x=>x.name);if(list.length<groups||groups<2||groups>8||list.length>40)throw Error('groups');for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}const out=Array.from({length:groups},()=>[]);list.forEach((x,i)=>out[i%groups].push(x));return out;}
export function assessmentCsv(rows){const cell=x=>{let s=x===null||x===undefined?'':String(x);if(/^[\s]*[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};return '\ufeff'+[['Оқушы','Зерттеу /3','PISA /2','Жеке /5','Жалпы /10'],...scoreRows(rows).map(r=>[r.name,r.lab,r.pisa,r.individual,r.total])].map(row=>row.map(cell).join(',')).join('\r\n');}
export const calcium={
 id:'q2-g9-general-25',name:'CALCIUM QUEST',subtitle:'II топ металдарының құпиясы',story:'CHEMI зерттеу қаласына кальций қосылыстары туралы үш құпия хабар келді. Әр миссияда олардың қасиеті мен қолданылуын дәлелдеп, білім кристалдарын жинаймыз.',
 frames:[
 ['01 · Металдар отбасы','II топтың сыртқы электрондық қабатында 2 электрон бар. Mg және Ca қосылыстарында +2 тотығу дәрежесін көрсетеді.','Mg → Mg²⁺ + 2e⁻; Ca → Ca²⁺ + 2e⁻'],
 ['02 · Белсенділік','Топ бойынша төмен қарай атом радиусы ұлғаяды, сыртқы электрондарды беру жеңілдейді. Кальций магнийге қарағанда сумен белсендірек әрекеттеседі.','Ca + 2H₂O → Ca(OH)₂ + H₂↑'],
 ['03 · Ақ ұнтақтың сыры','Кальций оксиді негіздік оксид. Сумен қосылып кальций гидроксидін түзеді. Қышқылмен тұз және су түзіледі.','CaO + H₂O → Ca(OH)₂; CaO + 2HCl → CaCl₂ + H₂O'],
 ['04 · Әк суы','Кальций гидроксиді негіздік қасиет көрсетеді. Көмірқышқыл газымен әрекеттескенде кальций карбонатының ақ тұнбасы түзіледі.','Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O'],
 ['05 · Химия өмірде','CaCO₃ — әктас пен мәрмәрдің негізгі құрамдасы. CaO және Ca(OH)₂ құрылыс пен қышқыл ортаны бейтараптандыруда қолданылады.','Ca(OH)₂ + 2HCl → CaCl₂ + 2H₂O']
 ],
 groups:[
 ['MAGNESIUM','Жалпы сипаттама','Mg мен Ca-дың сыртқы электрондарын, тотығу дәрежесін және белсенділігін салыстыр.','1-кадр: Mg және Ca; 2-кадр: екі электрон; 3-кадр: салыстыру қорытындысы.','Екеуінде 2 валенттік электрон, +2; Ca сумен Mg-ге қарағанда белсендірек әрекеттеседі.'],
 ['CALCIUM','Химиялық қасиет','Ca, CaO және Ca(OH)₂ қатысатын үш теңдеуді құрып, өнімдерін түсіндір.','1-кадр: Ca + H₂O; 2-кадр: CaO + H₂O; 3-кадр: Ca(OH)₂ + HCl.','Ca + 2H₂O → Ca(OH)₂ + H₂; CaO + H₂O → Ca(OH)₂; Ca(OH)₂ + 2HCl → CaCl₂ + 2H₂O.'],
 ['CARBONATE','Қолданылуы','CaCO₃, CaO, Ca(OH)₂ үшін бір қолданылу мысалын және қасиетпен байланысын айт.','1-кадр: әктас; 2-кадр: әк; 3-кадр: бейтараптандыру.','CaCO₃ — құрылыс шикізаты; CaO — әк өндіру; Ca(OH)₂ — қышқыл ортаны бейтараптандыру.']
 ],
 lab:[
 ['Модельде әк суына CO₂ әсер еткенде қандай белгі байқалады?',['Ақ лайлану','Көк тұнба','Металл бөлінеді','Ешқандай өзгеріс жоқ'],0,'CaCO₃ ақ тұнбасы пайда болады.'],
 ['Лайланудың себебі қандай?',['CaCl₂ түзіледі','CaCO₃ түзіледі','Mg бөлінеді','H₂ түзіледі'],1,'Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O.'],
 ['Бұл реакциядан қандай қорытынды шығады?',['CO₂ негіздік оксид','Ca(OH)₂ қышқыл','Ca(OH)₂ қышқылдық оксидпен әрекеттеседі','CaCO₃ — металл'],2,'CO₂ қышқылдық оксид, Ca(OH)₂ негіз.']
 ],
 pisa:{context:'Құрылысқа жеткізілген 250 г әктастың массасының 80%-ы CaCO₃. Қалғаны — есепте инертті қоспа. Ar(Ca)=40, Ar(C)=12, Ar(O)=16.',questions:[['Таза CaCO₃ массасы қанша?',['50 г','200 г','250 г','312,5 г'],1,'250 × 0,80 = 200 г.'],['Таза CaCO₃ құрамында қанша кальций бар?',['40 г','50 г','80 г','100 г'],2,'M(CaCO₃)=100 г/моль; 200 × 40/100 = 80 г.']]},
 individual:[
 ['II топ металдарының сыртқы қабатындағы электрон саны?',['1','2','3','8'],1,'II топ элементтерінің валенттік конфигурациясы ns².'],
 ['Қай зат негіздік оксид?',['CO₂','SO₂','CaO','HCl'],2,'CaO — кальцийдің негіздік оксиді.'],
 ['CaO сумен әрекеттескендегі өнім?',['Ca(OH)₂','CaCO₃','CaCl₂','CaH₂'],0,'CaO + H₂O → Ca(OH)₂.'],
 ['Ca(OH)₂ мен HCl реакциясының өнімдері?',['CaO және H₂','Ca және H₂O','CaCO₃ және H₂','CaCl₂ және H₂O'],3,'Ca(OH)₂ + 2HCl → CaCl₂ + 2H₂O.'],
 ['100 г таза CaCO₃ құрамында қанша Ca бар? Ar(Ca)=40, Ar(C)=12, Ar(O)=16.',['20 г','40 г','60 г','80 г'],1,'40/100 × 100 = 40 г.']
 ]
};
export function packLesson(lesson,previous){
 const q=(x)=>[x.promptKk,x.optionsKk,x.correctIndex,x.explanationKk];
 const base={id:lesson.id,name:'CHEM MISSION',subtitle:lesson.titleKk,story:'CHEMI зерттеу орталығында '+lesson.titleKk+' тақырыбы бойынша білім картасын ашамыз. Әр кезеңде ғылыми дәлел жинап, қорытынды жасаймыз.',frames:lesson.theorySectionsKk.map((s,i)=>[String(i+1).padStart(2,'0')+' · '+s.headingKk,s.bodyKk,'']),groups:Array.from({length:3},(_,i)=>{const group=lesson.theorySectionsKk.filter((_,j)=>j%3===i);return ['ЗЕРТТЕУШІ '+(i+1),'Зерттеу және түсіндіру','Берілген ұғымдарды талдап, мысал мен қорытынды ұсыныңдар: '+group.map(x=>x.headingKk).join('; '),'1-кадр: ұғым; 2-кадр: түсіндіру немесе мысал; 3-кадр: қорытынды.',group.map(x=>x.headingKk+' — '+x.bodyKk).join('\n')];}),lab:lesson.questions.slice(0,3).map(q),pisa:{context:lesson.workedExampleKk.problemKk||lesson.everydayApplicationKk||'',questions:[]},individual:lesson.questions.slice(5,10).map(q),custom:false};
 const authored=topicPacks.find(p=>p.id===lesson.id);
 const selected=lesson.id===calcium.id?{...base,...calcium,theme:'calcium',custom:true}:authored?{...base,...authored,custom:true}:base;
 return {...selected,recall:(previous?.questions||lesson.questions).slice(0,3).map(q),recallTitle:previous?.titleKk||'Бастапқы білімді анықтау',pairs:lesson.matchPairs||[]};
}
