import type { CardProgress, MasteryLevel, SRSRating } from './types';

const MS_DAY = 24 * 60 * 60 * 1000;

export function createDefaultProgress(cardId: string): CardProgress {
  return {
    cardId,
    mastery: 0,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: Date.now(),
    lastReview: 0,
    correctCount: 0,
    incorrectCount: 0,
    isFavorite: false,
    mistakeHistory: [],
  };
}

export function isDue(progress: CardProgress): boolean {
  return progress.nextReview <= Date.now();
}

export function rateCard(progress: CardProgress, rating: SRSRating): CardProgress {
  const now = Date.now();
  let { easeFactor, interval, repetitions, mastery, correctCount, incorrectCount, mistakeHistory } = progress;

  if (rating === 'again') {
    repetitions = 0;
    interval = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    mastery = Math.max(0, mastery - 1) as MasteryLevel;
    incorrectCount += 1;
    mistakeHistory = [...mistakeHistory.slice(-19), now];
  } else {
    correctCount += 1;
    if (repetitions === 0) {
      interval = rating === 'easy' ? 4 : rating === 'good' ? 1 : 0.5;
    } else if (repetitions === 1) {
      interval = rating === 'easy' ? 7 : rating === 'good' ? 3 : 1.5;
    } else {
      const mult = rating === 'easy' ? easeFactor * 1.3 : rating === 'good' ? easeFactor : easeFactor * 0.85;
      interval = Math.round(interval * mult * 10) / 10;
    }
    repetitions += 1;

    if (rating === 'easy') {
      easeFactor = Math.min(3.0, easeFactor + 0.15);
      mastery = Math.min(5, mastery + 1) as MasteryLevel;
    } else if (rating === 'good') {
      easeFactor = Math.min(3.0, easeFactor + 0.05);
      if (repetitions >= 2) mastery = Math.min(5, mastery + 1) as MasteryLevel;
    } else if (rating === 'hard') {
      easeFactor = Math.max(1.3, easeFactor - 0.15);
    }
  }

  const nextReview = now + interval * MS_DAY;

  return {
    ...progress,
    easeFactor,
    interval,
    repetitions,
    mastery,
    correctCount,
    incorrectCount,
    mistakeHistory,
    lastReview: now,
    nextReview,
  };
}

export function getDueCards(allIds: string[], progressMap: Record<string, CardProgress>): string[] {
  return allIds.filter((id) => {
    const p = progressMap[id];
    if (!p) return true;
    return isDue(p);
  });
}

export function getMasteryStats(progressMap: Record<string, CardProgress>) {
  const counts = [0, 0, 0, 0, 0, 0];
  Object.values(progressMap).forEach((p) => {
    counts[p.mastery] = (counts[p.mastery] || 0) + 1;
  });
  return counts;
}
