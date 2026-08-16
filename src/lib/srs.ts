export type SRSRating = "again" | "hard" | "good" | "easy";

const MS_DAY = 24 * 60 * 60 * 1000;

export interface SRSState {
  mastery: number; // 0..5
  easeFactor: number;
  interval: number; // hari
  repetitions: number;
  correctCount: number;
  incorrectCount: number;
}

export function createDefaultSRSState(): SRSState {
  return {
    mastery: 0,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    correctCount: 0,
    incorrectCount: 0,
  };
}

export function isDue(nextReview: Date, now = new Date()): boolean {
  return nextReview.getTime() <= now.getTime();
}

export function rateCard(
  state: SRSState,
  rating: SRSRating,
  now = new Date(),
): SRSState & { nextReview: Date; lastReview: Date } {
  let { easeFactor, interval, repetitions, mastery, correctCount, incorrectCount } = state;

  if (rating === "again") {
    repetitions = 0;
    interval = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    mastery = Math.max(0, mastery - 1);
    incorrectCount += 1;
  } else {
    correctCount += 1;
    if (repetitions === 0) {
      interval = rating === "easy" ? 4 : rating === "good" ? 1 : 0.5;
    } else if (repetitions === 1) {
      interval = rating === "easy" ? 7 : rating === "good" ? 3 : 1.5;
    } else {
      const mult = rating === "easy" ? easeFactor * 1.3 : rating === "good" ? easeFactor : easeFactor * 0.85;
      interval = Math.round(interval * mult * 10) / 10;
    }
    repetitions += 1;

    if (rating === "easy") {
      easeFactor = Math.min(3.0, easeFactor + 0.15);
      mastery = Math.min(5, mastery + 1);
    } else if (rating === "good") {
      easeFactor = Math.min(3.0, easeFactor + 0.05);
      if (repetitions >= 2) mastery = Math.min(5, mastery + 1);
    } else if (rating === "hard") {
      easeFactor = Math.max(1.3, easeFactor - 0.15);
    }
  }

  return {
    easeFactor,
    interval,
    repetitions,
    mastery,
    correctCount,
    incorrectCount,
    lastReview: now,
    nextReview: new Date(now.getTime() + interval * MS_DAY),
  };
}
