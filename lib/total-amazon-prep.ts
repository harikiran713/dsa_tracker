import {
  LastMinPrepCategory,
  LastMinPrepProgress,
  LastMinPrepQuestion,
} from './last-min-prep';
import { getAllAmazonPrepQuestions } from './amazon-prep';
import { getAllAmazonTweakQuestions } from './amazon-tweak';

export type TotalAmazonPrepProgress = LastMinPrepProgress;

function mergedQuestions(): LastMinPrepQuestion[] {
  const source = [...getAllAmazonPrepQuestions(), ...getAllAmazonTweakQuestions()];

  const byId = new Map<number, LastMinPrepQuestion>();
  for (const question of source) {
    const existing = byId.get(question.leetcodeId);
    if (!existing) {
      byId.set(question.leetcodeId, { ...question, category: 'Total Amazon Questions' });
    } else if (question.important && !existing.important) {
      byId.set(question.leetcodeId, { ...existing, important: true });
    }
  }

  return [...byId.values()];
}

export const TOTAL_AMAZON_PREP_CATEGORIES: LastMinPrepCategory[] = [
  {
    id: 'total-amazon-questions',
    name: 'Total Amazon Questions',
    pattern: 'Amazon + Tweak Amazon, deduped',
    questions: mergedQuestions(),
  },
];

export function getTotalAmazonPrepQuestions(): LastMinPrepQuestion[] {
  return TOTAL_AMAZON_PREP_CATEGORIES.flatMap((c) => c.questions);
}

const STORAGE_PREFIX = 'total_amazon_prep_';

function storageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

export function loadTotalAmazonPrepProgress(userId: string): TotalAmazonPrepProgress[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) || '[]');
  } catch {
    return [];
  }
}

export function saveTotalAmazonPrepProgress(userId: string, rows: TotalAmazonPrepProgress[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(storageKey(userId), JSON.stringify(rows));
}
