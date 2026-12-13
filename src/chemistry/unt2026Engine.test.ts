import {getValidatedVariantQuestions} from '../data/unt2026/variantsIndex';
/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeUnt2026Exam,
  gradeUnt2026Question,
  isUnt2026QuestionAnswered,
  validateUnt2026Variant,
  type Unt2026AnswerValue,
} from './unt2026Engine';
import {
  UNT_2026_MAX_SCORE,
  UNT_2026_QUESTIONS_PER_VARIANT,
  UNT_2026_TOTAL_VARIANTS,
} from '../data/unt2026/specification';
import { VARIANT_001_QUESTIONS } from '../data/unt2026/variant001';
import { VARIANT_002_QUESTIONS } from '../data/unt2026/variant002';
import { VARIANT_003_QUESTIONS } from '../data/unt2026/variant003';
import {
  getUnt2026BankStats,
  UNT_2026_VARIANT_CATALOG,
} from '../data/unt2026/variantsIndex';

test('UNT 2026 variants 001, 002, and 003 strictly pass official 40-Q / 50-pt validation', () => {
  const reports = [
    validateUnt2026Variant('v001', VARIANT_001_QUESTIONS),
    validateUnt2026Variant('v002', VARIANT_002_QUESTIONS),
    validateUnt2026Variant('v003', VARIANT_003_QUESTIONS),
  ];

  for (const r of reports) {
    assert.equal(r.valid, true, `Validation errors: ${r.errors.join('; ')}`);
    assert.equal(r.errors.length, 0);
  }
});

test('All 120 questions across Variants 001–003 have globally unique IDs and unique prompts', () => {
  const all = [...VARIANT_001_QUESTIONS, ...VARIANT_002_QUESTIONS, ...VARIANT_003_QUESTIONS];
  assert.equal(all.length, 120);

  const ids = new Set(all.map((q) => q.id));
  const prompts = new Set(all.map((q) => q.promptKk.trim()));

  assert.equal(ids.size, 120);
  assert.equal(prompts.size, 120);
});

test('120 practice sets preserve source chemistry and full scoring structure', () => {
  const originals = [...VARIANT_001_QUESTIONS, ...VARIANT_002_QUESTIONS, ...VARIANT_003_QUESTIONS];
  const sets = new Set<string>();
  for (const {variantId} of UNT_2026_VARIANT_CATALOG) {
    const questions = getValidatedVariantQuestions(variantId)!;
    assert.deepEqual(validateUnt2026Variant(variantId, questions).errors, []);
    sets.add(JSON.stringify(questions.map(q => q.promptKk)));
    for (const q of questions) {
      const original = originals.find(x => x.promptKk === q.promptKk);
      assert.ok(original);
      assert.deepEqual(q, {...original, variantId, id:q.id});
    }
  }
  assert.equal(sets.size, 120);
  assert.equal(getUnt2026BankStats().totalValidatedQuestions, 4800);
});

test('Partial-credit grading obeys NTC rules for matching (Q31–35) and multi-choice (Q36–40)', () => {
  const matchingQ = VARIANT_001_QUESTIONS[30]; // Q31
  assert.equal(matchingQ.questionType, 'matching');
  const expPair = matchingQ.matching!.correctRightIndices;

  // 2/2 => 2 pts
  const match2 = gradeUnt2026Question(matchingQ, [expPair[0], expPair[1]]);
  assert.equal(match2.earnedPoints, 2);
  assert.equal(match2.isFullCorrect, true);
  assert.equal(match2.isPartial, false);

  // 1/2 => 1 pt
  const wrongRight = (expPair[1] + 1) % 4;
  const match1 = gradeUnt2026Question(matchingQ, [expPair[0], wrongRight]);
  assert.equal(match1.earnedPoints, 1);
  assert.equal(match1.isFullCorrect, false);
  assert.equal(match1.isPartial, true);

  // 0/2 => 0 pts
  const match0 = gradeUnt2026Question(matchingQ, [(expPair[0] + 1) % 4, wrongRight]);
  assert.equal(match0.earnedPoints, 0);
  assert.equal(match0.isFullCorrect, false);
  assert.equal(match0.isPartial, false);

  const multiQ = VARIANT_001_QUESTIONS[35]; // Q36
  assert.equal(multiQ.questionType, 'multi');
  const expectedIndices = multiQ.correctIndices!;

  // Exact match => 2 pts
  const multiExact = gradeUnt2026Question(multiQ, [...expectedIndices]);
  assert.equal(multiExact.earnedPoints, 2);
  assert.equal(multiExact.isFullCorrect, true);

  // 1 missing (symmetric diff == 1) => 1 pt
  const multiOneMissing = gradeUnt2026Question(multiQ, expectedIndices.slice(0, -1));
  assert.equal(multiOneMissing.earnedPoints, 1);
  assert.equal(multiOneMissing.isPartial, true);

  // 1 extra wrong option => 1 pt
  const wrongOpt = [0, 1, 2, 3, 4, 5].find((i) => !expectedIndices.includes(i))!;
  const multiOneExtra = gradeUnt2026Question(multiQ, [...expectedIndices, wrongOpt]);
  assert.equal(multiOneExtra.earnedPoints, 1);
  assert.equal(multiOneExtra.isPartial, true);

  // Empty => 0 pts
  const multiEmpty = gradeUnt2026Question(multiQ, []);
  assert.equal(multiEmpty.earnedPoints, 0);
});

test('Full 50-point perfect run and weakest-topic error analysis compute accurately', () => {
  const answers: Record<string, Unt2026AnswerValue> = {};
  for (const q of VARIANT_001_QUESTIONS) {
    if (q.questionType === 'single' || q.questionType === 'context_single') {
      answers[q.id] = q.correctIndex!;
    } else if (q.questionType === 'matching') {
      answers[q.id] = [...q.matching!.correctRightIndices] as [number, number];
    } else {
      answers[q.id] = [...q.correctIndices!];
    }
    assert.equal(isUnt2026QuestionAnswered(q, answers[q.id]), true);
  }

  const perfect = analyzeUnt2026Exam(VARIANT_001_QUESTIONS, answers);
  assert.equal(perfect.totalPoints, UNT_2026_MAX_SCORE);
  assert.equal(perfect.maxPoints, UNT_2026_MAX_SCORE);
  assert.equal(perfect.pct, 100);
  assert.equal(perfect.fullCorrectCount, UNT_2026_QUESTIONS_PER_VARIANT);
  assert.equal(perfect.weakestTopics.length, 0);

  // Introduce mistakes on Q1 & Q2
  const brokenAnswers = { ...answers };
  brokenAnswers[VARIANT_001_QUESTIONS[0].id] = (VARIANT_001_QUESTIONS[0].correctIndex! + 1) % 4;
  brokenAnswers[VARIANT_001_QUESTIONS[1].id] = (VARIANT_001_QUESTIONS[1].correctIndex! + 1) % 4;

  const diag = analyzeUnt2026Exam(VARIANT_001_QUESTIONS, brokenAnswers);
  assert.equal(diag.totalPoints, 48);
  assert.equal(diag.wrongCount, 2);
  assert.ok(diag.weakestTopics.length > 0);
});
