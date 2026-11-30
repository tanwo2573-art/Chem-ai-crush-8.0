/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import assert from 'node:assert/strict';
import test from 'node:test';
import { UNT_QUESTION_BANK } from '../data/untBank';
import { PLATFORM_SYSTEMS } from '../data/platformSystems';
import {
  analyzeUntExam,
  generateFullUntVariant,
  getPlatformStats,
  gradeUntQuestion,
  isUntQuestionAnswered,
  parseKazakhNumericInput,
} from './untExamEngine';

test('UNT_QUESTION_BANK contains >= 120 distinct real questions with unique IDs and prompts', () => {
  assert.ok(
    UNT_QUESTION_BANK.length >= 120,
    `Expected >= 120 questions, got ${UNT_QUESTION_BANK.length}`,
  );
  const idSet = new Set(UNT_QUESTION_BANK.map((q) => q.id));
  const promptSet = new Set(UNT_QUESTION_BANK.map((q) => q.promptKk.trim()));
  assert.equal(idSet.size, UNT_QUESTION_BANK.length, 'Question IDs must be unique');
  assert.equal(promptSet.size, UNT_QUESTION_BANK.length, 'Question prompts must not be duplicated');
});

test('UNT_QUESTION_BANK includes single, multi, numeric formats and all 3 difficulty tiers', () => {
  const formats = new Set(UNT_QUESTION_BANK.map((q) => q.format ?? 'single'));
  const diffs = new Set(UNT_QUESTION_BANK.map((q) => q.difficulty ?? 'medium'));
  assert.ok(formats.has('single'));
  assert.ok(formats.has('multi'));
  assert.ok(formats.has('numeric'));
  assert.ok(diffs.has('easy'));
  assert.ok(diffs.has('medium'));
  assert.ok(diffs.has('hard'));
});

test('generateFullUntVariant builds 120 unique balanced questions across all 6 topics', () => {
  const v1 = generateFullUntVariant(UNT_QUESTION_BANK, 120, 202601);
  const v2 = generateFullUntVariant(UNT_QUESTION_BANK, 120, 202602);
  assert.equal(v1.length, 120);
  assert.equal(new Set(v1.map((q) => q.id)).size, 120);

  const topicsCovered = new Set(v1.map((q) => q.topic));
  assert.equal(topicsCovered.size, 6);

  // Shuffled variants with different seeds differ in question order
  const order1 = v1.map((q) => q.id).join(',');
  const order2 = v2.map((q) => q.id).join(',');
  assert.notEqual(order1, order2);
});

test('gradeUntQuestion accurately grades single, multi, and numeric Kazakh answers', () => {
  const singleQ = UNT_QUESTION_BANK.find((q) => (q.format ?? 'single') === 'single')!;
  assert.equal(gradeUntQuestion(singleQ, singleQ.correctIndex).isCorrect, true);
  assert.equal(gradeUntQuestion(singleQ, ((singleQ.correctIndex ?? 0) + 1) % 4).isCorrect, false);

  const multiQ = UNT_QUESTION_BANK.find((q) => q.format === 'multi')!;
  const reversedCorrect = [...(multiQ.correctIndices ?? [])].reverse();
  assert.equal(gradeUntQuestion(multiQ, reversedCorrect).isCorrect, true);
  assert.equal(gradeUntQuestion(multiQ, [multiQ.correctIndices![0]]).isCorrect, false);

  const numQ = UNT_QUESTION_BANK.find((q) => q.id === 'unt-st-19')!; // numericAnswer = 11.2
  assert.equal(parseKazakhNumericInput('11,2'), 11.2);
  assert.equal(gradeUntQuestion(numQ, '11,2').isCorrect, true);
  assert.equal(gradeUntQuestion(numQ, '11.20').isCorrect, true);
  assert.equal(gradeUntQuestion(numQ, '9.5').isCorrect, false);

  assert.equal(isUntQuestionAnswered(numQ, ''), false);
  assert.equal(isUntQuestionAnswered(numQ, '11.2'), true);
});

test('analyzeUntExam computes topic & difficulty breakdowns and weakest topic', () => {
  const sample = UNT_QUESTION_BANK.slice(0, 6);
  const answers: Record<string, number> = {
    [sample[0].id]: sample[0].correctIndex!,
    [sample[5].id]: (sample[5].correctIndex! + 1) % 4,
  };
  const result = analyzeUntExam(sample, answers);
  assert.equal(result.totalQuestions, 6);
  assert.equal(result.totalCorrect, 1);
  assert.ok(result.topicBreakdown.length >= 2);
  assert.ok(result.weakestTopicKk !== null);
});

test('getPlatformStats dynamically computes active modules vs total modules honestly', () => {
  const stats = getPlatformStats(PLATFORM_SYSTEMS);
  assert.equal(stats.totalCount, 8);
  assert.equal(stats.activeCount, 6);
  assert.equal(stats.inDevCount, 2);
  assert.equal(stats.activeRatioLabel, '6 / 8 жүйе');
});
