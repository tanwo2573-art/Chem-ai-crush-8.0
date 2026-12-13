import { suggestedObjectives } from './suggestedObjectives';
import { YEAR_LESSONS } from './yearLessons';
import type { AcademyLesson } from './academyLessons';

export const lessonTopics = YEAR_LESSONS.map(lesson => {
  const objective = lesson.learningObjectiveKk?.trim();
  const code = objective?.match(/^\d+\.\d+\.\d+\.\d+/)?.[0];
  return {
    lesson, id: lesson.id, topicTitle: lesson.titleKk,
    quarter: ['I','II','III','IV'].indexOf(lesson.quarter)+1,
    unitTitle: lesson.sourceTopicKk || lesson.titleKk,
    learningObjectiveCode: code || (objective ? 'КТЖ' : 'Ұсыныс'),
    learningObjectiveText: objective?.slice(code?.length || 0).replace(/^[-–\s]+/,'') || suggestedObjectives[lesson.id] ||
      '«'+lesson.titleKk+'» тақырыбын мысалмен түсіндіру және «'+lesson.workedExampleKk.problemKk+'» тапсырмасының шешімін негіздеу.',
  };
});

export function assessment(lessons: AcademyLesson[], count: number, answers: boolean) {
  const seen = new Set<string>();
  const tasks: string[] = [];
  const key: string[] = [];
  for (let round=0; round<Math.max(...lessons.map(l=>l.questions.length)); round++) {
    for (const lesson of lessons) {
      const q = lesson.questions[round];
      if (!q || seen.has(q.promptKk.trim())) continue;
      seen.add(q.promptKk.trim());
      const n = tasks.length+1;
      tasks.push([n+'. '+q.promptKk, ...q.optionsKk.map((o,i)=>'ABCD'[i]+') '+o), 'Жауап: __________'].join('\n'));
      key.push(n+'. '+'ABCD'[q.correctIndex]+') '+q.explanationKk);
      if (n===count) break;
    }
    if (tasks.length===count) break;
  }
  return ['Әр дұрыс жауапқа 1 балл. Барлығы '+tasks.length+' балл.', ...tasks,
    ...(answers ? ['Мұғалімге арналған жауаптар',...key] : [])].join('\n\n');
}
