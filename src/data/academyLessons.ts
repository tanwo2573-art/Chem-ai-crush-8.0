/* CHEM AI CRUSH · Химия академиясы · Нұрахмет Таңшолпан Серікқызы */
import type { QuizQuestion } from '../chemistry/academyGrading';
import { suggestedObjectives } from './suggestedObjectives';
import { YEAR_LESSONS } from './yearLessons';
export type CurriculumTrack = 'general' | 'jmb' | 'qgb';
export interface AcademyLesson {
  id: string;
  grade: 7 | 8 | 9 | 10 | 11;
  quarter: 'I' | 'II' | 'III' | 'IV';
  track: CurriculumTrack;
  trackLabelKk: string;
  titleKk: string;
  curriculumNoticeKk: string;
  durationMin: number;
  linkedAtomZ?: number;
  summaryKk: string;
  theorySectionsKk: Array<{ headingKk: string; bodyKk: string }>;
  keyFormulas: string[];
  workedExampleKk: { problemKk: string; solutionStepsKk: string[]; answerKk: string };
  everydayApplicationKk: string;
  visualDiagram: { titleKk: string; captionKk: string; type: 'states' | 'atom' | 'mole' | 'bond' | 'electrolyte' | 'equilibrium' | 'electrochem' | 'organic' };
  questions: QuizQuestion[];
  learningObjectiveKk?: string;
  sourceTopicKk?: string;
  sourceHours?: number;
  sourceRows?: number[];
  matchPairs?: { term: string; definition: string }[];
}
export const ACADEMY_LESSONS: AcademyLesson[] = YEAR_LESSONS.map(lesson =>
  lesson.learningObjectiveKk || !suggestedObjectives[lesson.id] ? lesson : {
    ...lesson, learningObjectiveKk: 'Ұсыныс: ' + suggestedObjectives[lesson.id],
  });
