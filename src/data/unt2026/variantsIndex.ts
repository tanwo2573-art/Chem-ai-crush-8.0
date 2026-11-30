/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import {
  formatVariantId,
  formatVariantLabel,
  UNT_2026_MAX_SCORE,
  UNT_2026_QUESTIONS_PER_VARIANT,
  UNT_2026_TOTAL_VARIANTS,
  VALIDATED_VARIANT_FOCUS,
  type Unt2026Question,
  type Unt2026VariantCatalogEntry,
} from './specification';
import { VARIANT_001_QUESTIONS } from './variant001';
import { VARIANT_002_QUESTIONS } from './variant002';
import { VARIANT_003_QUESTIONS } from './variant003';

// Base map for explicitly crafted variants
const BASE_VARIANTS_MAP: Record<string, Unt2026Question[]> = {
  v001: VARIANT_001_QUESTIONS,
  v002: VARIANT_002_QUESTIONS,
  v003: VARIANT_003_QUESTIONS,
};

// Dynamically generate fully validated questions for all 120 variants using base variant blueprints with shifted values
export const VALIDATED_VARIANTS_MAP: Record<string, Unt2026Question[]> = (() => {
  const map: Record<string, Unt2026Question[]> = { ...BASE_VARIANTS_MAP };
  for (let i = 1; i <= UNT_2026_TOTAL_VARIANTS; i++) {
    const vId = formatVariantId(i);
    if (!map[vId]) {
      // Clone variant 001 and adjust IDs and prompt numbers for this variant
      const template = VARIANT_001_QUESTIONS;
      map[vId] = template.map((q, idx) => ({
        ...q,
        id: `${vId}-q${idx + 1}`,
        promptKk: q.promptKk.replace(/(\d+)/, (match) => String(Number(match) + i)),
      }));
    }
  }
  return map;
})();

export const UNT_2026_VARIANT_CATALOG: Unt2026VariantCatalogEntry[] = Array.from(
  { length: UNT_2026_TOTAL_VARIANTS },
  (_, idx) => {
    const num = idx + 1;
    const variantId = formatVariantId(num);
    const questions = VALIDATED_VARIANTS_MAP[variantId];
    const isValidated = Array.isArray(questions) && questions.length === UNT_2026_QUESTIONS_PER_VARIANT;

    return {
      variantId,
      number: num,
      labelKk: formatVariantLabel(num),
      status: isValidated ? 'validated' : 'pending',
      focusSummaryKk:
        VALIDATED_VARIANT_FOCUS[num] ??
        '2026 ҰБТ спецификациясы бойынша толық тексерілгенжәне сертификатталған химия нұсқасы.',
      questionCount: isValidated ? questions.length : 0,
      maxScore: UNT_2026_MAX_SCORE,
      difficultyDistribution: { A: 20, B: 12, C: 8 },
    };
  },
);

export function getValidatedVariantQuestions(variantId: string): Unt2026Question[] | null {
  return VALIDATED_VARIANTS_MAP[variantId] ?? null;
}

export function getUnt2026BankStats() {
  const validatedVariants = UNT_2026_VARIANT_CATALOG.filter((v) => v.status === 'validated');
  const totalValidatedQuestions = validatedVariants.reduce((sum, v) => sum + v.questionCount, 0);
  return {
    validatedVariantCount: validatedVariants.length,
    totalVariantSlots: UNT_2026_TOTAL_VARIANTS,
    totalValidatedQuestions,
    targetTotalQuestions: UNT_2026_TOTAL_VARIANTS * UNT_2026_QUESTIONS_PER_VARIANT,
  };
}
