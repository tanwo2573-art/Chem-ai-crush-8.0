/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import {
  UNT_DIFFICULTY_LABELS,
  UNT_TOPICS,
  type UntDifficulty,
  type UntQuestion,
  type UntQuestionFormat,
  type UntTopicId,
} from '../data/untBank';
import type { PlatformSystem } from '../data/platformSystems';

export type UntAnswerValue = number | number[] | string;

export function getQuestionFormat(q: UntQuestion): UntQuestionFormat {
  return q.format ?? 'single';
}

export function getQuestionDifficulty(q: UntQuestion): UntDifficulty {
  return q.difficulty ?? 'medium';
}

export function isUntQuestionAnswered(q: UntQuestion, val: UntAnswerValue | undefined): boolean {
  if (val === undefined || val === null) return false;
  const format = getQuestionFormat(q);
  if (format === 'single') {
    return typeof val === 'number' && Number.isInteger(val) && val >= 0;
  }
  if (format === 'multi') {
    return Array.isArray(val) && val.length > 0;
  }
  if (format === 'numeric') {
    return typeof val === 'string' && val.trim().length > 0;
  }
  return false;
}

export function parseKazakhNumericInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function gradeUntQuestion(
  q: UntQuestion,
  val: UntAnswerValue | undefined,
): { isCorrect: boolean; earnedPoints: number; maxPoints: number } {
  const format = getQuestionFormat(q);

  if (format === 'single') {
    const ok = typeof val === 'number' && val === (q.correctIndex ?? -1);
    return { isCorrect: ok, earnedPoints: ok ? 1 : 0, maxPoints: 1 };
  }

  if (format === 'multi') {
    const expected = [...(q.correctIndices ?? [])].sort((a, b) => a - b);
    const chosen = Array.isArray(val) ? [...new Set(val)].sort((a, b) => a - b) : [];
    const ok =
      expected.length > 0 &&
      chosen.length === expected.length &&
      expected.every((v, idx) => v === chosen[idx]);
    return { isCorrect: ok, earnedPoints: ok ? 1 : 0, maxPoints: 1 };
  }

  // numeric
  if (typeof val !== 'string') {
    return { isCorrect: false, earnedPoints: 0, maxPoints: 1 };
  }
  const parsed = parseKazakhNumericInput(val);
  if (parsed === null || typeof q.numericAnswer !== 'number') {
    return { isCorrect: false, earnedPoints: 0, maxPoints: 1 };
  }
  const tol = q.numericTolerance ?? 0.05;
  const ok = Math.abs(parsed - q.numericAnswer) <= tol;
  return { isCorrect: ok, earnedPoints: ok ? 1 : 0, maxPoints: 1 };
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a randomized, topic-balanced mock exam variant (default 120 unique questions)
 * while keeping multi-question context blocks sequential inside their topic segment.
 */
export function generateFullUntVariant(
  bank: readonly UntQuestion[],
  targetCount = 120,
  seed = Date.now(),
): UntQuestion[] {
  const rng = mulberry32(seed);
  const topics: UntTopicId[] = [
    'atom_periodic',
    'bonding',
    'stoichiometry',
    'kinetics',
    'inorganic',
    'organic',
  ];

  const perTopicTarget = Math.floor(targetCount / topics.length);
  const selected: UntQuestion[] = [];
  const usedIds = new Set<string>();

  for (const topic of topics) {
    const topicQuestions = bank.filter((q) => q.topic === topic);
    const contextGroups = new Map<string, UntQuestion[]>();
    const standalone: UntQuestion[] = [];

    for (const q of topicQuestions) {
      if (q.contextTextKk) {
        const key = q.contextTextKk;
        const list = contextGroups.get(key) ?? [];
        list.push(q);
        contextGroups.set(key, list);
      } else {
        standalone.push(q);
      }
    }

    const shuffledStandalone = shuffleWithRng(standalone, rng);
    const topicPicked: UntQuestion[] = [];

    // Include complete context blocks first so students always get full 5-part context blocks
    for (const group of contextGroups.values()) {
      if (topicPicked.length + group.length <= perTopicTarget) {
        for (const item of group) {
          topicPicked.push(item);
          usedIds.add(item.id);
        }
      }
    }

    for (const item of shuffledStandalone) {
      if (topicPicked.length >= perTopicTarget) break;
      topicPicked.push(item);
      usedIds.add(item.id);
    }

    selected.push(...topicPicked);
  }

  // Top up remainder if targetCount not divisible by 6 or any topic had fewer items
  if (selected.length < targetCount) {
    const remaining = shuffleWithRng(
      bank.filter((q) => !usedIds.has(q.id)),
      rng,
    );
    for (const item of remaining) {
      if (selected.length >= targetCount) break;
      selected.push(item);
      usedIds.add(item.id);
    }
  }

  return selected.slice(0, Math.min(targetCount, bank.length));
}

export interface UntTopicAnalysis {
  id: UntTopicId;
  topicKk: string;
  correct: number;
  total: number;
  pct: number;
}

export interface UntDifficultyAnalysis {
  difficulty: UntDifficulty;
  labelKk: string;
  correct: number;
  total: number;
  pct: number;
}

export interface UntExamAnalysis {
  totalCorrect: number;
  totalQuestions: number;
  pct: number;
  topicBreakdown: UntTopicAnalysis[];
  difficultyBreakdown: UntDifficultyAnalysis[];
  weakestTopicKk: string | null;
}

export function analyzeUntExam(
  questions: readonly UntQuestion[],
  answers: Record<string, UntAnswerValue>,
): UntExamAnalysis {
  const byTopic = new Map<UntTopicId, { correct: number; total: number }>();
  const byDifficulty: Record<UntDifficulty, { correct: number; total: number }> = {
    easy: { correct: 0, total: 0 },
    medium: { correct: 0, total: 0 },
    hard: { correct: 0, total: 0 },
  };

  let totalCorrect = 0;

  for (const q of questions) {
    const { isCorrect } = gradeUntQuestion(q, answers[q.id]);
    if (isCorrect) totalCorrect += 1;

    const tEntry = byTopic.get(q.topic) ?? { correct: 0, total: 0 };
    tEntry.total += 1;
    if (isCorrect) tEntry.correct += 1;
    byTopic.set(q.topic, tEntry);

    const diff = getQuestionDifficulty(q);
    byDifficulty[diff].total += 1;
    if (isCorrect) byDifficulty[diff].correct += 1;
  }

  const topicBreakdown: UntTopicAnalysis[] = Array.from(byTopic.entries()).map(([id, item]) => ({
    id,
    topicKk: UNT_TOPICS[id],
    correct: item.correct,
    total: item.total,
    pct: item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0,
  }));

  const difficultyBreakdown: UntDifficultyAnalysis[] = (['easy', 'medium', 'hard'] as UntDifficulty[])
    .filter((d) => byDifficulty[d].total > 0)
    .map((d) => ({
      difficulty: d,
      labelKk: UNT_DIFFICULTY_LABELS[d],
      correct: byDifficulty[d].correct,
      total: byDifficulty[d].total,
      pct: Math.round((byDifficulty[d].correct / byDifficulty[d].total) * 100),
    }));

  const weakest = [...topicBreakdown].sort((a, b) => a.pct - b.pct)[0];
  const pct = questions.length > 0 ? Math.round((totalCorrect / questions.length) * 100) : 0;

  return {
    totalCorrect,
    totalQuestions: questions.length,
    pct,
    topicBreakdown,
    difficultyBreakdown,
    weakestTopicKk: weakest && weakest.pct < 100 ? weakest.topicKk : null,
  };
}

export interface PlatformStats {
  activeCount: number;
  inDevCount: number;
  totalCount: number;
  activeRatioLabel: string;
}

export function getPlatformStats(systems: readonly PlatformSystem[]): PlatformStats {
  const totalCount = systems.length;
  const activeCount = systems.filter((s) => s.status === 'active').length;
  const inDevCount = totalCount - activeCount;
  return {
    activeCount,
    inDevCount,
    totalCount,
    activeRatioLabel: `${activeCount} / ${totalCount} жүйе`,
  };
}
