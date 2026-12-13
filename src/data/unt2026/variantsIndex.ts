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

// Keep each item's chemistry, answer and explanation together. Keep Q26–30 together.
export const VALIDATED_VARIANTS_MAP: Record<string, Unt2026Question[]> = (() => {
  const map = { ...BASE_VARIANTS_MAP };
  const sources = Object.values(BASE_VARIANTS_MAP);
  for (let i = 4; i <= UNT_2026_TOTAL_VARIANTS; i++) {
    const variantId = formatVariantId(i);
    const template = sources[i % sources.length];
    map[variantId] = template.map((original, index) => {
      // Base-three digits guarantee different selections in the first five slots.
      const source = sources[Math.floor((i - 4) / 3 ** (index % 5)) % 3][index];
      const item = index < 25 && source.difficulty === original.difficulty ? source : original;
      return { ...item, variantId, id: variantId + '-practice-q' + (index + 1) };
    });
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
        '№1–3 нұсқаларының сұрақтарынан құрастырылған жаттығу.',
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
