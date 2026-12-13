export const worlds=[
  {
    "kk": "Атомдар қаласы",
    "ru": "Город атомов",
    "icon": "⚛️",
    "ids": [
      "q2-g7-general-13",
      "q1-g8-general-02",
      "q1-g10-jmb-02"
    ]
  },
  {
    "kk": "Элементтер патшалығы",
    "ru": "Королевство элементов",
    "icon": "🧩",
    "ids": [
      "q3-g7-general-22",
      "q3-g8-general-29",
      "q1-g10-qgb-06"
    ]
  },
  {
    "kk": "Молекулалар орманы",
    "ru": "Лес молекул",
    "icon": "🌳",
    "ids": [
      "q3-g8-general-34",
      "q1-g10-jmb-07",
      "q1-g10-jmb-10"
    ]
  },
  {
    "kk": "Реакциялар аралы",
    "ru": "Остров реакций",
    "icon": "🏝️",
    "ids": [
      "q1-g8-general-07",
      "q1-g8-general-08",
      "q2-g10-qgb-16"
    ]
  },
  {
    "kk": "Моль тауы",
    "ru": "Гора молей",
    "icon": "⛰️",
    "ids": [
      "q2-g8-general-16",
      "q2-g8-general-18",
      "q1-g10-jmb-17"
    ]
  },
  {
    "kk": "Электролиттер мұхиты",
    "ru": "Океан электролитов",
    "icon": "🌊",
    "ids": [
      "q1-g9-general-02",
      "q1-g9-general-03",
      "q1-g9-general-06"
    ]
  },
  {
    "kk": "Металдар патшалығы",
    "ru": "Королевство металлов",
    "icon": "🏰",
    "ids": [
      "q2-g9-general-20",
      "q2-g9-general-22",
      "q2-g9-general-25"
    ]
  },
  {
    "kk": "Энергия жанартауы",
    "ru": "Вулкан энергии",
    "icon": "🌋",
    "ids": [
      "q2-g8-general-21",
      "q2-g10-jmb-21",
      "q2-g10-jmb-23"
    ]
  },
  {
    "kk": "Кинетика галактикасы",
    "ru": "Галактика кинетики",
    "icon": "🌌",
    "ids": [
      "q1-g9-general-13",
      "q2-g10-jmb-25",
      "q2-g10-qgb-21"
    ]
  },
  {
    "kk": "Тепе-теңдік станциясы",
    "ru": "Станция равновесия",
    "icon": "🛰️",
    "ids": [
      "q1-g9-general-15",
      "q2-g10-jmb-29",
      "q2-g10-qgb-23"
    ]
  },
  {
    "kk": "Органикалық ғалам",
    "ru": "Органический мир",
    "icon": "🧬",
    "ids": [
      "q4-g9-general-48",
      "q3-g10-jmb-49",
      "q1-g11-qgb-02"
    ]
  },
  {
    "kk": "Экохимия планетасы",
    "ru": "Планета экохимии",
    "icon": "🌍",
    "ids": [
      "q4-g7-general-30",
      "q4-g10-qgb-52",
      "q4-g11-jmb-136"
    ]
  }
];
export function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

export function scoreQuiz(q,a){return q.reduce((n,x)=>n+(Object.hasOwn(a,x.id)&&a[x.id]===x.correctIndex?1:0),0);}

export function timings(total){if(!Number.isInteger(total)||total<30||total>120)throw Error("duration");let rest=total;return [3,5,8,10,9,7,3].map((x,i)=>{const n=i===6?rest:Math.round(total*x/45);rest-=n;return n;});}

export function offlineHtml(l){
 const e=escapeHtml;
 const quiz=l.questions.map((q,i)=>`<fieldset data-answer="${Number(q.correctIndex)}"><legend>${i+1}. ${e(q.promptKk)}</legend>${q.optionsKk.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> ${e(o)}</label>`).join("")}<p hidden class="feedback">${e(q.explanationKk)}</p></fieldset>`).join("");
 return `<!doctype html><html lang="kk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'"><title>${e(l.titleKk)}</title><style>body{font:16px/1.5 system-ui,sans-serif;color:#29134f;background:#f5f1ff;max-width:840px;margin:auto;padding:16px;overflow-wrap:anywhere}main,fieldset{background:white;border:1px solid #ddd0f9;border-radius:14px;padding:14px;margin:14px 0;min-width:0}label{display:block;padding:6px}button{background:#4c1d95;color:white;border:0;border-radius:9px;padding:12px;font:inherit}legend{font-weight:bold}</style></head><body><main><h1>${e(l.titleKk)}</h1><p>${e(l.trackLabelKk)} · ${e(l.quarter)} тоқсан</p><p>Оқу мақсаты: ${e(l.learningObjectiveKk||"Мұғалім нақтылайды")}</p><p>${e(l.summaryKk)}</p>${l.theorySectionsKk.map(s=>`<h2>${e(s.headingKk)}</h2><p>${e(s.bodyKk)}</p>`).join("")}${(l.keyFormulas||[]).map(f=>`<p>${e(f)}</p>`).join("")}${l.workedExampleKk?.problemKk?`<h2>Есеп үлгісі</h2><p>${e(l.workedExampleKk.problemKk)}</p>${l.workedExampleKk.solutionStepsKk.map(x=>`<p>${e(x)}</p>`).join("")}<p>${e(l.workedExampleKk.answerKk)}</p>`:""}<h2>Өзіндік тест</h2><p>Бұл ашық жаттығу; нәтиже серверге жіберілмейді.</p><form id="quiz">${quiz}<button type="submit">Тексеру</button> <button type="reset">Қайта бастау</button><p id="result" role="status"></p></form><p>© CHEM AI CRUSH — Нұрахмет Таңшолпан Серікқызы</p></main><script>const f=document.getElementById("quiz"),r=document.getElementById("result");f.addEventListener("submit",event=>{event.preventDefault();const fields=[...f.querySelectorAll("fieldset")];if(fields.some(x=>!x.querySelector("input:checked"))){r.textContent="Барлық сұраққа жауап беріңіз.";return;}let n=0;fields.forEach(x=>{const ok=x.querySelector("input:checked").value===x.dataset.answer;if(ok)n++;x.querySelector(".feedback").hidden=false;});r.textContent="Нәтиже: "+n+"/"+fields.length;});f.addEventListener("reset",()=>{r.textContent="";f.querySelectorAll(".feedback").forEach(p=>p.hidden=true);});</script></body></html>`;
}
