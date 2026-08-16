import type { AppState, UserProfile, CardProgress, CustomDeck } from './types';

const STORAGE_KEY = 'nihongo-master-v1';

export function defaultProfile(): UserProfile {
  return {
    name: 'Learner',
    level: 1,
    xp: 0,
    totalXp: 0,
    streak: 0,
    longestStreak: 0,
    lastStudyDate: null,
    jlptGoal: 'N5',
    dailyGoal: 20,
    reminderEnabled: false,
    reminderTime: '19:00',
    preferredMode: 'balanced',
    studyHistory: [],
    unlockedAchievements: [],
    totalCardsStudied: 0,
    totalCorrect: 0,
    totalIncorrect: 0,
    createdAt: Date.now(),
  };
}

export function defaultState(): AppState {
  return {
    profile: defaultProfile(),
    cardProgress: {},
    customDecks: [],
    mistakesQueue: [],
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as AppState;
    return {
      ...defaultState(),
      ...parsed,
      profile: { ...defaultProfile(), ...parsed.profile },
      cardProgress: parsed.cardProgress || {},
      customDecks: parsed.customDecks || [],
      mistakesQueue: parsed.mistakesQueue || [],
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export type { UserProfile, CardProgress, CustomDeck };
