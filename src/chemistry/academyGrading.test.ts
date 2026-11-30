/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import assert from 'node:assert/strict';
import test from 'node:test';
import { gradeAcademyQuiz, summarizeProgress, type QuizQuestion } from './academyGrading.ts';

const SAMPLE_QUESTIONS: QuizQuestion[] = Array.from({ length: 10 }, (_, idx) => ({
  id: `q-${idx + 1}`,
  promptKk: `Сұрақ ${idx + 1}`,
  optionsKk: ['A', 'B', 'C', 'D'],
  correctIndex: (idx % 4) as 0 | 1 | 2 | 3,
  explanationKk: `Түсіндірме ${idx + 1}`,
}));

test('grades 10-question quiz accurately and marks 7/10 as passed', () => {
  const answers: Record<string, number> = {};
  for (let i = 0; i < 10; i++) {
    answers[`q-${i + 1}`] = i < 7 ? i % 4 : (i + 1) % 4;
  }

  const res = gradeAcademyQuiz(SAMPLE_QUESTIONS, answers);
  assert.equal(res.score, 7);
  assert.equal(res.total, 10);
  assert.equal(res.percentage, 70);
  assert.equal(res.passed, true);
  assert.equal(res.feedback[7].isCorrect, false);
  assert.equal(res.feedback[7].explanationKk, 'Түсіндірме 8');
});

test('marks below 7/10 as not passed and summarizes completion percentage', () => {
  const answers: Record<string, number> = { 'q-1': 0, 'q-2': 1 };
  const res = gradeAcademyQuiz(SAMPLE_QUESTIONS, answers);
  assert.equal(res.score, 2);
  assert.equal(res.passed, false);

  const summary = summarizeProgress(
    {
      l1: {
        lessonId: 'l1',
        bestScore: 9,
        totalQuestions: 10,
        completed: true,
        updatedAt: '2026-11-20T00:00:00Z',
      },
      l2: {
        lessonId: 'l2',
        bestScore: 5,
        totalQuestions: 10,
        completed: false,
        updatedAt: '2026-11-20T00:00:00Z',
      },
    },
    10,
  );
  assert.equal(summary.completedCount, 1);
  assert.equal(summary.averageScore, 7);
  assert.equal(summary.completionPct, 10);
});
