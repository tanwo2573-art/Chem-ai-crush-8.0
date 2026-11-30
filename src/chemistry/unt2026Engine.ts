/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import {
  UNT_2026_DIFFICULTY_META,
  UNT_2026_MAX_SCORE,
  UNT_2026_QUESTIONS_PER_VARIANT,
  UNT_2026_SECTIONS,
  UNT_2026_TOPICS,
  type Unt2026Difficulty,
  type Unt2026Question,
  type Unt2026SectionId,
} from '../data/unt2026/specification';

/**
 * Student answer formats:
 * - single / context_single: number (0..3)
 * - matching: [number | null, number | null] (selected right index 0..3 for left item 0 & 1)
 * - multi: number[] (selected option indices 0..5)
 */
export type Unt2026AnswerValue = number | [number | null, number | null] | number[];

export function isUnt2026QuestionAnswered(
  q: Unt2026Question,
  ans: Unt2026AnswerValue | undefined,
): boolean {
  if (ans === undefined || ans === null) return false;
  if (q.questionType === 'single' || q.questionType === 'context_single') {
    return typeof ans === 'number' && Number.isInteger(ans) && ans >= 0;
  }
  if (q.questionType === 'matching') {
    return Array.isArray(ans) && ans.length === 2 && (ans[0] !== null || ans[1] !== null);
  }
  if (q.questionType === 'multi') {
    return Array.isArray(ans) && ans.length > 0;
  }
  return false;
}

export interface Unt2026QuestionGrade {
  questionId: string;
  questionNumber: number;
  earnedPoints: number;
  maxPoints: 1 | 2;
  isFullCorrect: boolean;
  isPartial: boolean;
}

/**
 * Grades a single UNT 2026 question following official Kazakhstan NTC rules:
 * - Q1–Q30 (single, context_single): 1 point exact, 0 otherwise
 * - Q31–Q35 (matching, 2 pairs): 2/2 => 2 pts, 1/2 => 1 pt, 0/2 => 0 pts
 * - Q36–Q40 (multi, up to 3 right from 6 options):
 *     exact match (0 wrong, 0 missed) => 2 pts
 *     symmetric diff == 1 (1 missed OR 1 extra wrong) => 1 pt
 *     symmetric diff >= 2 or empty => 0 pts
 */
export function gradeUnt2026Question(
  q: Unt2026Question,
  ans: Unt2026AnswerValue | undefined,
): Unt2026QuestionGrade {
  const base = {
    questionId: q.id,
    questionNumber: q.questionNumber,
    maxPoints: q.maxPoints,
  };

  if (q.questionType === 'single' || q.questionType === 'context_single') {
    const ok = typeof ans === 'number' && ans === (q.correctIndex ?? -1);
    return {
      ...base,
      earnedPoints: ok ? 1 : 0,
      isFullCorrect: ok,
      isPartial: false,
    };
  }

  if (q.questionType === 'matching') {
    const expected = q.matching?.correctRightIndices;
    if (!expected || !Array.isArray(ans) || ans.length !== 2) {
      return { ...base, earnedPoints: 0, isFullCorrect: false, isPartial: false };
    }
    let hits = 0;
    if (ans[0] === expected[0]) hits += 1;
    if (ans[1] === expected[1]) hits += 1;
    return {
      ...base,
      earnedPoints: hits,
      isFullCorrect: hits === 2,
      isPartial: hits === 1,
    };
  }

  // multi
  const expectedSet = new Set(q.correctIndices ?? []);
  const chosenArr: number[] = Array.isArray(ans)
    ? [
        ...new Set(
          (ans as ReadonlyArray<number | null>).filter((v): v is number => typeof v === 'number'),
        ),
      ]
    : [];

  if (chosenArr.length === 0 || expectedSet.size === 0) {
    return { ...base, earnedPoints: 0, isFullCorrect: false, isPartial: false };
  }

  const chosenSet = new Set(chosenArr);
  let symmetricDiff = 0;
  for (const exp of expectedSet) {
    if (!chosenSet.has(exp)) symmetricDiff += 1;
  }
  for (const ch of chosenSet) {
    if (!expectedSet.has(ch)) symmetricDiff += 1;
  }

  if (symmetricDiff === 0) {
    return { ...base, earnedPoints: 2, isFullCorrect: true, isPartial: false };
  }
  if (symmetricDiff === 1) {
    return { ...base, earnedPoints: 1, isFullCorrect: false, isPartial: true };
  }
  return { ...base, earnedPoints: 0, isFullCorrect: false, isPartial: false };
}

export interface Unt2026SectionStat {
  sectionId: Unt2026SectionId;
  titleKk: string;
  earnedPoints: number;
  maxPoints: number;
  pct: number;
}

export interface Unt2026TopicStat {
  topicId: string;
  titleKk: string;
  earnedPoints: number;
  maxPoints: number;
  pct: number;
  hasMistake: boolean;
}

export interface Unt2026DifficultyStat {
  difficulty: Unt2026Difficulty;
  labelKk: string;
  earnedPoints: number;
  maxPoints: number;
  questionCount: number;
  pct: number;
}

export interface Unt2026ExamAnalysis {
  totalPoints: number;
  maxPoints: number;
  pct: number;
  fullCorrectCount: number;
  partialCount: number;
  wrongCount: number;
  gradesById: Record<string, Unt2026QuestionGrade>;
  sectionBreakdown: Unt2026SectionStat[];
  topicBreakdown: Unt2026TopicStat[];
  difficultyBreakdown: Unt2026DifficultyStat[];
  weakestTopics: Unt2026TopicStat[];
}

export function analyzeUnt2026Exam(
  questions: readonly Unt2026Question[],
  answers: Record<string, Unt2026AnswerValue>,
): Unt2026ExamAnalysis {
  let totalPoints = 0;
  let maxPoints = 0;
  let fullCorrectCount = 0;
  let partialCount = 0;
  let wrongCount = 0;

  const gradesById: Record<string, Unt2026QuestionGrade> = {};
  const secMap = new Map<Unt2026SectionId, { earned: number; max: number }>();
  const topicMap = new Map<string, { earned: number; max: number }>();
  const diffMap: Record<Unt2026Difficulty, { earned: number; max: number; qCount: number }> = {
    A: { earned: 0, max: 0, qCount: 0 },
    B: { earned: 0, max: 0, qCount: 0 },
    C: { earned: 0, max: 0, qCount: 0 },
  };

  for (const q of questions) {
    const g = gradeUnt2026Question(q, answers[q.id]);
    gradesById[q.id] = g;
    totalPoints += g.earnedPoints;
    maxPoints += g.maxPoints;

    if (g.isFullCorrect) fullCorrectCount += 1;
    else if (g.isPartial) partialCount += 1;
    else wrongCount += 1;

    const sCur = secMap.get(q.sectionId) ?? { earned: 0, max: 0 };
    sCur.earned += g.earnedPoints;
    sCur.max += g.maxPoints;
    secMap.set(q.sectionId, sCur);

    const tCur = topicMap.get(q.topicId) ?? { earned: 0, max: 0 };
    tCur.earned += g.earnedPoints;
    tCur.max += g.maxPoints;
    topicMap.set(q.topicId, tCur);

    diffMap[q.difficulty].earned += g.earnedPoints;
    diffMap[q.difficulty].max += g.maxPoints;
    diffMap[q.difficulty].qCount += 1;
  }

  const sectionBreakdown: Unt2026SectionStat[] = UNT_2026_SECTIONS.filter((s) =>
    secMap.has(s.id),
  ).map((s) => {
    const entry = secMap.get(s.id)!;
    return {
      sectionId: s.id,
      titleKk: s.titleKk,
      earnedPoints: entry.earned,
      maxPoints: entry.max,
      pct: entry.max > 0 ? Math.round((entry.earned / entry.max) * 100) : 0,
    };
  });

  const topicBreakdown: Unt2026TopicStat[] = UNT_2026_TOPICS.filter((t) =>
    topicMap.has(t.id),
  ).map((t) => {
    const entry = topicMap.get(t.id)!;
    return {
      topicId: t.id,
      titleKk: t.titleKk,
      earnedPoints: entry.earned,
      maxPoints: entry.max,
      pct: entry.max > 0 ? Math.round((entry.earned / entry.max) * 100) : 0,
      hasMistake: entry.earned < entry.max,
    };
  });

  const difficultyBreakdown: Unt2026DifficultyStat[] = (['A', 'B', 'C'] as Unt2026Difficulty[]).map(
    (d) => ({
      difficulty: d,
      labelKk: UNT_2026_DIFFICULTY_META[d].labelKk,
      earnedPoints: diffMap[d].earned,
      maxPoints: diffMap[d].max,
      questionCount: diffMap[d].qCount,
      pct: diffMap[d].max > 0 ? Math.round((diffMap[d].earned / diffMap[d].max) * 100) : 0,
    }),
  );

  const weakestTopics = [...topicBreakdown]
    .filter((t) => t.hasMistake)
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 5);

  const pct = maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0;

  return {
    totalPoints,
    maxPoints,
    pct,
    fullCorrectCount,
    partialCount,
    wrongCount,
    gradesById,
    sectionBreakdown,
    topicBreakdown,
    difficultyBreakdown,
    weakestTopics,
  };
}

export interface VariantValidationReport {
  valid: boolean;
  errors: string[];
}

/**
 * Validates that a 2026 chemistry UNT variant strictly complies with:
 * - 40 questions numbered 1..40
 * - Q1-25 single (1 pt), Q26-30 shared-context (1 pt), Q31-35 matching (2 pts), Q36-40 multi (2 pts)
 * - Max score === 50
 * - Difficulty distribution === 20 A (50%), 12 B (30%), 8 C (20%)
 * - Unique question IDs and unique prompts
 */
export function validateUnt2026Variant(
  variantId: string,
  questions: readonly Unt2026Question[],
): VariantValidationReport {
  const errors: string[] = [];

  if (questions.length !== UNT_2026_QUESTIONS_PER_VARIANT) {
    errors.push(`${variantId}: Expected 40 questions, got ${questions.length}`);
  }

  let totalMax = 0;
  const diffCounts: Record<Unt2026Difficulty, number> = { A: 0, B: 0, C: 0 };
  const ids = new Set<string>();
  const prompts = new Set<string>();
  const contextIds = new Set<string>();

  questions.forEach((q, idx) => {
    const expectedNum = idx + 1;
    if (q.questionNumber !== expectedNum) {
      errors.push(`${variantId} Q${expectedNum}: questionNumber mismatch (${q.questionNumber})`);
    }
    if (q.variantId !== variantId) {
      errors.push(`${variantId} Q${expectedNum}: variantId mismatch (${q.variantId})`);
    }
    if (ids.has(q.id)) {
      errors.push(`${variantId}: duplicate id ${q.id}`);
    }
    ids.add(q.id);

    const cleanPrompt = q.promptKk.trim();
    if (!cleanPrompt || prompts.has(cleanPrompt)) {
      errors.push(`${variantId} Q${expectedNum}: empty or duplicate prompt`);
    }
    prompts.add(cleanPrompt);

    totalMax += q.maxPoints;
    diffCounts[q.difficulty] += 1;

    if (expectedNum <= 25) {
      if (q.questionType !== 'single' || q.maxPoints !== 1) {
        errors.push(`${variantId} Q${expectedNum}: must be single (1 pt)`);
      }
      if (!q.optionsKk || q.optionsKk.length !== 4 || typeof q.correctIndex !== 'number') {
        errors.push(`${variantId} Q${expectedNum}: invalid single options/correctIndex`);
      }
    } else if (expectedNum <= 30) {
      if (q.questionType !== 'context_single' || q.maxPoints !== 1) {
        errors.push(`${variantId} Q${expectedNum}: must be context_single (1 pt)`);
      }
      if (!q.contextId || !q.contextTextKk) {
        errors.push(`${variantId} Q${expectedNum}: missing contextId/contextTextKk`);
      } else {
        contextIds.add(q.contextId);
      }
      if (!q.optionsKk || q.optionsKk.length !== 4 || typeof q.correctIndex !== 'number') {
        errors.push(`${variantId} Q${expectedNum}: invalid context_single options/correctIndex`);
      }
    } else if (expectedNum <= 35) {
      if (q.questionType !== 'matching' || q.maxPoints !== 2) {
        errors.push(`${variantId} Q${expectedNum}: must be matching (2 pts)`);
      }
      if (
        !q.matching ||
        q.matching.leftItemsKk.length !== 2 ||
        q.matching.rightOptionsKk.length !== 4 ||
        q.matching.correctRightIndices.length !== 2
      ) {
        errors.push(`${variantId} Q${expectedNum}: invalid matching pairs`);
      }
    } else {
      if (q.questionType !== 'multi' || q.maxPoints !== 2) {
        errors.push(`${variantId} Q${expectedNum}: must be multi (2 pts)`);
      }
      if (
        !q.optionsKk ||
        q.optionsKk.length !== 6 ||
        !q.correctIndices ||
        q.correctIndices.length < 1 ||
        q.correctIndices.length > 4
      ) {
        errors.push(`${variantId} Q${expectedNum}: invalid multi options/correctIndices`);
      }
    }
  });

  if (contextIds.size !== 1) {
    errors.push(`${variantId}: Q26–30 must share ONE contextId (found ${contextIds.size})`);
  }
  if (totalMax !== UNT_2026_MAX_SCORE) {
    errors.push(`${variantId}: Expected max score 50, got ${totalMax}`);
  }
  if (diffCounts.A !== 20 || diffCounts.B !== 12 || diffCounts.C !== 8) {
    errors.push(
      `${variantId}: Difficulty split must be A:20/B:12/C:8, got A:${diffCounts.A}/B:${diffCounts.B}/C:${diffCounts.C}`,
    );
  }

  return { valid: errors.length === 0, errors };
}
