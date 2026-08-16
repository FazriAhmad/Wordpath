export type JLPTLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export type CardType = 'vocab' | 'kanji' | 'grammar';

export type MasteryLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface ExampleSentence {
  jp: string;
  reading: string;
  en: string;
}

export interface VocabCard {
  id: string;
  type: CardType;
  word: string;
  reading: string;
  meaning: string;
  meaningId: string;
  jlpt: JLPTLevel;
  examples: ExampleSentence[];
  audioText?: string;
  tags: string[];
  radical?: string;
  strokeCount?: number;
  onyomi?: string;
  kunyomi?: string;
}

export interface CardProgress {
  cardId: string;
  mastery: MasteryLevel;
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReview: number;
  lastReview: number;
  correctCount: number;
  incorrectCount: number;
  isFavorite: boolean;
  mistakeHistory: number[];
}

export interface CustomDeck {
  id: string;
  name: string;
  description: string;
  cardIds: string[];
  color: string;
  createdAt: number;
  icon: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  condition: string;
  unlockedAt?: number;
}

export interface StudySession {
  date: string;
  cardsStudied: number;
  correct: number;
  incorrect: number;
  xpEarned: number;
  minutesStudied: number;
}

export interface UserProfile {
  name: string;
  level: number;
  xp: number;
  totalXp: number;
  streak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  jlptGoal: JLPTLevel;
  dailyGoal: number;
  reminderEnabled: boolean;
  reminderTime: string;
  preferredMode: 'balanced' | 'vocab' | 'kanji' | 'listening' | 'writing';
  studyHistory: StudySession[];
  unlockedAchievements: string[];
  totalCardsStudied: number;
  totalCorrect: number;
  totalIncorrect: number;
  createdAt: number;
}

export interface AppState {
  profile: UserProfile;
  cardProgress: Record<string, CardProgress>;
  customDecks: CustomDeck[];
  mistakesQueue: string[];
}

export type QuizMode = 'flashcard' | 'listening' | 'writing' | 'speaking' | 'multiple';

export type SRSRating = 'again' | 'hard' | 'good' | 'easy';
