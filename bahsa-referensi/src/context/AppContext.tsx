import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppState,
  CardProgress,
  CustomDeck,
  CustomDeck as Deck,
  JLPTLevel,
  SRSRating,
  UserProfile,
} from '../lib/types';
import { ACHIEVEMENTS, getVocabulary, levelFromXp } from '../lib/data';
import { createDefaultProgress, rateCard } from '../lib/srs';
import { defaultState, loadState, saveState, todayKey, yesterdayKey } from '../lib/storage';
import { useToast } from '../components/ui/Toast';

interface AppContextValue {
  state: AppState;
  profile: UserProfile;
  cardProgress: Record<string, CardProgress>;
  customDecks: CustomDeck[];
  mistakesQueue: string[];
  getProgress: (cardId: string) => CardProgress;
  reviewCard: (cardId: string, rating: SRSRating) => void;
  toggleFavorite: (cardId: string) => void;
  addXp: (amount: number, reason?: string) => void;
  recordSession: (data: { cards: number; correct: number; incorrect: number; xp: number; minutes: number }) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  createDeck: (deck: Omit<Deck, 'id' | 'createdAt'>) => void;
  updateDeck: (id: string, partial: Partial<Deck>) => void;
  deleteDeck: (id: string) => void;
  addToMistakes: (cardId: string) => void;
  clearMistake: (cardId: string) => void;
  clearAllMistakes: () => void;
  unlockAchievement: (id: string) => void;
  checkAchievements: (extra?: Record<string, number>) => void;
  dueCount: number;
  masteredCount: number;
  favoriteIds: string[];
  todayStudied: number;
  resetAll: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const { toast } = useToast();

  useEffect(() => {
    saveState(state);
  }, [state]);

  const getProgress = useCallback(
    (cardId: string): CardProgress => {
      return state.cardProgress[cardId] || createDefaultProgress(cardId);
    },
    [state.cardProgress]
  );

  const unlockAchievement = useCallback(
    (id: string) => {
      setState((prev) => {
        if (prev.profile.unlockedAchievements.includes(id)) return prev;
        const ach = ACHIEVEMENTS.find((a) => a.id === id);
        if (!ach) return prev;

        const totalXp = prev.profile.totalXp + ach.xpReward;
        const { level, xp } = levelFromXp(totalXp);

        setTimeout(() => {
          toast({
            type: 'success',
            title: 'Achievement Unlocked!',
            message: `${ach.title} (+${ach.xpReward} XP)`,
          });
        }, 0);

        return {
          ...prev,
          profile: {
            ...prev.profile,
            unlockedAchievements: [...prev.profile.unlockedAchievements, id],
            totalXp,
            level,
            xp,
          },
        };
      });
    },
    [toast]
  );

  const checkAchievements = useCallback(
    (extra: Record<string, number> = {}) => {
      const p = state.profile;
      const progress = Object.values(state.cardProgress);
      const mastered = progress.filter((c) => c.mastery >= 5).length;
      const favorites = progress.filter((c) => c.isFavorite).length;
      const kanjiStudied = progress.filter((c) => {
        const card = getVocabulary().find((v) => v.id === c.cardId);
        return card?.type === 'kanji' && c.correctCount + c.incorrectCount > 0;
      }).length;

      const checks: [string, boolean][] = [
        ['ach-first', p.totalCardsStudied >= 1],
        ['ach-streak-3', p.streak >= 3],
        ['ach-streak-7', p.streak >= 7],
        ['ach-streak-30', p.streak >= 30],
        ['ach-cards-10', p.totalCardsStudied >= 10],
        ['ach-cards-50', p.totalCardsStudied >= 50],
        ['ach-cards-100', p.totalCardsStudied >= 100],
        ['ach-mastery-5', mastered >= 5],
        ['ach-mastery-20', mastered >= 20],
        ['ach-level-5', p.level >= 5],
        ['ach-level-10', p.level >= 10],
        ['ach-listening', (extra.listening || 0) >= 5 || p.studyHistory.filter((s) => s.cardsStudied > 0).length >= 5],
        ['ach-writing', (extra.writing || 0) >= 5],
        ['ach-speaking', (extra.speaking || 0) >= 5],
        ['ach-kanji-10', kanjiStudied >= 10],
        ['ach-perfect', (extra.perfect || 0) >= 1],
        ['ach-deck', state.customDecks.length >= 1],
        ['ach-favorite', favorites >= 10],
      ];

      checks.forEach(([id, ok]) => {
        if (ok && !p.unlockedAchievements.includes(id)) {
          unlockAchievement(id);
        }
      });
    },
    [state, unlockAchievement]
  );

  const addXp = useCallback(
    (amount: number, reason?: string) => {
      setState((prev) => {
        const totalXp = prev.profile.totalXp + amount;
        const { level, xp } = levelFromXp(totalXp);
        const leveledUp = level > prev.profile.level;

        if (leveledUp) {
          setTimeout(() => {
            toast({
              type: 'success',
              title: `Level Up! Lv.${level}`,
              message: reason || `You earned ${amount} XP`,
            });
          }, 100);
        }

        return {
          ...prev,
          profile: { ...prev.profile, totalXp, level, xp },
        };
      });
    },
    [toast]
  );

  const updateStreak = useCallback((profile: UserProfile): UserProfile => {
    const today = todayKey();
    const yesterday = yesterdayKey();
    if (profile.lastStudyDate === today) return profile;

    let streak = profile.streak;
    if (profile.lastStudyDate === yesterday) {
      streak += 1;
    } else if (profile.lastStudyDate !== today) {
      streak = 1;
    }

    return {
      ...profile,
      streak,
      longestStreak: Math.max(profile.longestStreak, streak),
      lastStudyDate: today,
    };
  }, []);

  const reviewCard = useCallback(
    (cardId: string, rating: SRSRating) => {
      setState((prev) => {
        const current = prev.cardProgress[cardId] || createDefaultProgress(cardId);
        const updated = rateCard(current, rating);
        const isCorrect = rating !== 'again';

        let mistakesQueue = [...prev.mistakesQueue];
        if (!isCorrect) {
          if (!mistakesQueue.includes(cardId)) mistakesQueue.push(cardId);
        } else {
          mistakesQueue = mistakesQueue.filter((id) => id !== cardId);
        }

        const profile = updateStreak({
          ...prev.profile,
          totalCardsStudied: prev.profile.totalCardsStudied + 1,
          totalCorrect: prev.profile.totalCorrect + (isCorrect ? 1 : 0),
          totalIncorrect: prev.profile.totalIncorrect + (isCorrect ? 0 : 1),
        });

        return {
          ...prev,
          profile,
          cardProgress: { ...prev.cardProgress, [cardId]: updated },
          mistakesQueue,
        };
      });
    },
    [updateStreak]
  );

  const toggleFavorite = useCallback((cardId: string) => {
    setState((prev) => {
      const current = prev.cardProgress[cardId] || createDefaultProgress(cardId);
      return {
        ...prev,
        cardProgress: {
          ...prev.cardProgress,
          [cardId]: { ...current, isFavorite: !current.isFavorite },
        },
      };
    });
  }, []);

  const recordSession = useCallback(
    (data: { cards: number; correct: number; incorrect: number; xp: number; minutes: number }) => {
      setState((prev) => {
        const today = todayKey();
        const history = [...prev.profile.studyHistory];
        const idx = history.findIndex((s) => s.date === today);
        if (idx >= 0) {
          history[idx] = {
            ...history[idx],
            cardsStudied: history[idx].cardsStudied + data.cards,
            correct: history[idx].correct + data.correct,
            incorrect: history[idx].incorrect + data.incorrect,
            xpEarned: history[idx].xpEarned + data.xp,
            minutesStudied: history[idx].minutesStudied + data.minutes,
          };
        } else {
          history.push({
            date: today,
            cardsStudied: data.cards,
            correct: data.correct,
            incorrect: data.incorrect,
            xpEarned: data.xp,
            minutesStudied: data.minutes,
          });
        }

        const totalXp = prev.profile.totalXp + data.xp;
        const { level, xp } = levelFromXp(totalXp);
        const profile = updateStreak({
          ...prev.profile,
          studyHistory: history.slice(-90),
          totalXp,
          level,
          xp,
        });

        return { ...prev, profile };
      });

      setTimeout(() => checkAchievements(), 200);
    },
    [updateStreak, checkAchievements]
  );

  const updateProfile = useCallback((partial: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...partial },
    }));
  }, []);

  const createDeck = useCallback(
    (deck: Omit<Deck, 'id' | 'createdAt'>) => {
      setState((prev) => ({
        ...prev,
        customDecks: [
          ...prev.customDecks,
          { ...deck, id: `deck-${Date.now()}`, createdAt: Date.now() },
        ],
      }));
      setTimeout(() => checkAchievements(), 100);
      toast({ type: 'success', title: 'Deck created', message: deck.name });
    },
    [checkAchievements, toast]
  );

  const updateDeck = useCallback((id: string, partial: Partial<Deck>) => {
    setState((prev) => ({
      ...prev,
      customDecks: prev.customDecks.map((d) => (d.id === id ? { ...d, ...partial } : d)),
    }));
  }, []);

  const deleteDeck = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        customDecks: prev.customDecks.filter((d) => d.id !== id),
      }));
      toast({ type: 'info', title: 'Deck deleted' });
    },
    [toast]
  );

  const addToMistakes = useCallback((cardId: string) => {
    setState((prev) => ({
      ...prev,
      mistakesQueue: prev.mistakesQueue.includes(cardId)
        ? prev.mistakesQueue
        : [...prev.mistakesQueue, cardId],
    }));
  }, []);

  const clearMistake = useCallback((cardId: string) => {
    setState((prev) => ({
      ...prev,
      mistakesQueue: prev.mistakesQueue.filter((id) => id !== cardId),
    }));
  }, []);

  const clearAllMistakes = useCallback(() => {
    setState((prev) => ({ ...prev, mistakesQueue: [] }));
  }, []);

  const resetAll = useCallback(() => {
    setState(defaultState());
    toast({ type: 'info', title: 'Progress reset', message: 'All data cleared' });
  }, [toast]);

  const dueCount = useMemo(() => {
    const all = getVocabulary();
    return all.filter((c) => {
      const p = state.cardProgress[c.id];
      if (!p) return true;
      return p.nextReview <= Date.now();
    }).length;
  }, [state.cardProgress]);

  const masteredCount = useMemo(
    () => Object.values(state.cardProgress).filter((p) => p.mastery >= 5).length,
    [state.cardProgress]
  );

  const favoriteIds = useMemo(
    () =>
      Object.values(state.cardProgress)
        .filter((p) => p.isFavorite)
        .map((p) => p.cardId),
    [state.cardProgress]
  );

  const todayStudied = useMemo(() => {
    const today = todayKey();
    const session = state.profile.studyHistory.find((s) => s.date === today);
    return session?.cardsStudied || 0;
  }, [state.profile.studyHistory]);

  const value: AppContextValue = {
    state,
    profile: state.profile,
    cardProgress: state.cardProgress,
    customDecks: state.customDecks,
    mistakesQueue: state.mistakesQueue,
    getProgress,
    reviewCard,
    toggleFavorite,
    addXp,
    recordSession,
    updateProfile,
    createDeck,
    updateDeck,
    deleteDeck,
    addToMistakes,
    clearMistake,
    clearAllMistakes,
    unlockAchievement,
    checkAchievements,
    dueCount,
    masteredCount,
    favoriteIds,
    todayStudied,
    resetAll,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export type { JLPTLevel };
