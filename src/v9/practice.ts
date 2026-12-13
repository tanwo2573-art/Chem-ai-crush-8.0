import {percentage,type Activity} from './contracts';

export const tasks = [
  {id:'water-1',lesson:'q1-g7-general-04',grade:7,unit:'г',answer:12-3,
    title:['Су сүзгісі','Фильтр воды'],
    context:['Суда 12 г қалқыма зат болды. Сүзгеннен кейін 3 г қалды. Сүзгі қанша зат ұстады?','В воде было 12 г взвеси. После фильтрации осталось 3 г. Сколько задержал фильтр?'],
    explanation:['12 − 3 = 9 г. Сүзу еріген тұздарды толық жоймайды.','12 − 3 = 9 г. Фильтрация не удаляет все растворённые соли.']},
  {id:'salt-1',lesson:'q3-g8-general-39',grade:8,unit:'%',answer:100*6/200,
    title:['Тұз ерітіндісі','Раствор соли'],
    context:['Тағам зертханасында 200 г ерітінді құрамында 6 г тұз бар. Тұздың массалық үлесін пайызбен табыңыз.','В 200 г раствора содержится 6 г соли. Найдите массовую долю соли в процентах.'],
    explanation:['6 / 200 × 100 = 3 %. Бөлімде ерітіндінің толық массасы тұрады.','6 / 200 × 100 = 3 %. В знаменателе масса всего раствора.']},
  {id:'yield-1',lesson:'q3-g9-general-35',grade:9,unit:'%',answer:100*68/80,
    title:['Өндірістегі шығым','Выход продукта'],
    context:['Зауыттың теориялық өнімі 80 т, нақты өнімі 68 т. Өнім шығымы неше пайыз?','Теоретический выход на заводе 80 т, фактический 68 т. Каков выход в процентах?'],
    explanation:['68 / 80 × 100 = 85 %. Нақты массаны теориялық массаға бөлеміз.','68 / 80 × 100 = 85 %. Делим фактическую массу на теоретическую.']},
  {id:'carbon-1',lesson:'q1-g10-jmb-17',grade:10,unit:'моль',answer:110/44,
    title:['Көміртек есебі','Учёт углерода'],
    context:['Датчик 110 г CO₂ шығарындысын тіркеді. M(CO₂) = 44 г/моль. Зат мөлшерін табыңыз.','Датчик зафиксировал выброс 110 г CO₂. M(CO₂) = 44 г/моль. Найдите количество вещества.'],
    explanation:['n = m / M = 110 / 44 = 2,5 моль.','n = m / M = 110 / 44 = 2,5 моль.']},
  {id:'recycle-1',lesson:'q4-g11-jmb-110',grade:11,unit:'кг',answer:500*(1-.76),
    title:['Қалдықтарды азайту','Сокращение отходов'],
    context:['Кәсіпорын 500 кг қалдықтың 76 %-ын қайта өңдеді. Өңделмеген қалдық массасы қанша?','Предприятие переработало 76 % от 500 кг отходов. Сколько осталось без переработки?'],
    explanation:['500 × (1 − 0,76) = 120 кг. Бұл массаға қатысты көрсеткіш.','500 × (1 − 0,76) = 120 кг. Это показатель по массе.']}
];
export function parseAnswer(raw:string){
  const value=raw.trim().replace(',','.');
  return /^\d{1,6}(\.\d{1,4})?$/.test(value)?Number(value):null;
}
export function fromRow(row:any):Activity {
  const r=row.result??{};
  return {studentId:row.student_id,source:row.module_type,activityId:row.activity_id,
    recordedAt:row.updated_at,origin:'practice',
    score:r.bestScore??r.score??Number(r.solved===true),max:r.totalQuestions??r.total??r.maxScore??1};
}
export function summary(data:Activity[]){
  const valid=data.map(percentage).filter((n):n is number=>n!==null);
  return {count:valid.length,average:valid.length?Math.round(valid.reduce((a,b)=>a+b,0)/valid.length):null,
    completed:data.filter(a=>a.source==='academy'&&(percentage(a)??0)>=70).length,
    xp:data.filter(a=>a.source==='pisa'&&a.origin==='server'&&percentage(a)===100)
      .reduce((set,a)=>set.add(a.activityId),new Set<string>()).size*10};
}
export function csv(rows:(string|number)[][]){
  return '\uFEFF'+rows.map(row=>row.map(v=>{
    const s=String(v);
    return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n');
}
