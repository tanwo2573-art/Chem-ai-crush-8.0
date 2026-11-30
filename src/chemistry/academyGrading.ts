/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

export interface QuizQuestion {
  id: string;
  promptKk: string;
  optionsKk: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationKk: string;
}

export interface QuizQuestionFeedback {
  questionId: string;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanationKk: string;
}

export interface QuizAttemptResult {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  feedback: QuizQuestionFeedback[];
}

export function gradeAcademyQuiz(
  questions: QuizQuestion[],
  answers: Record<string, number>,
): QuizAttemptResult {
  let score = 0;
  const feedback: QuizQuestionFeedback[] = questions.map((q) => {
    const selected = typeof answers[q.id] === 'number' ? answers[q.id] : null;
    const isCorrect = selected === q.correctIndex;
    if (isCorrect) {
      score += 1;
    }
    return {
      questionId: q.id,
      selectedIndex: selected,
      correctIndex: q.correctIndex,
      isCorrect,
      explanationKk: q.explanationKk,
    };
  });

  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  return {
    score,
    total,
    percentage,
    passed: total > 0 && score >= Math.ceil(total * 0.7),
    feedback,
  };
}

export interface LessonProgressEntry {
  lessonId: string;
  bestScore: number;
  totalQuestions: number;
  completed: boolean;
  updatedAt: string;
}

export function summarizeProgress(
  entries: Record<string, LessonProgressEntry>,
  totalLessons: number,
): { completedCount: number; averageScore: number; completionPct: number } {
  const vals = Object.values(entries);
  const completedCount = vals.filter((e) => e.completed).length;
  const sumScores = vals.reduce((acc, e) => acc + e.bestScore, 0);
  const averageScore = vals.length > 0 ? Number((sumScores / vals.length).toFixed(1)) : 0;
  const completionPct =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return {
    completedCount,
    averageScore,
    completionPct,
  };
}
