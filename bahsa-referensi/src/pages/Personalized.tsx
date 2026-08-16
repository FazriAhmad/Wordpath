import { useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Brain, Target, TrendingDown, Clock, Play, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary } from '../lib/data';
import type { SRSRating, VocabCard } from '../lib/types';
import { isDue } from '../lib/srs';
import { Flashcard } from '../components/study/Flashcard';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useToast } from '../components/ui/Toast';

export function Personalized() {
  const { profile, cardProgress, getProgress, reviewCard, recordSession, mistakesQueue } = useApp();
  const { toast } = useToast();
  const [session, setSession] = useState<VocabCard[] | null>(null);
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [stats, setStats] = useState({ correct: 0, xp: 0 });
  const startRef = useRef(Date.now());

  const vocab = useMemo(() => getVocabulary(), []);

  const recommendations = useMemo(() => {
    const goalLevel = profile.jlptGoal;
    const preferred = profile.preferredMode;

    // Score each card for personalized priority
    const scored = vocab.map((card) => {
      let score = 0;
      const p = cardProgress[card.id];

      // Prefer goal JLPT level
      if (card.jlpt === goalLevel) score += 30;
      else {
        const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
        const diff = Math.abs(levels.indexOf(card.jlpt) - levels.indexOf(goalLevel));
        score += Math.max(0, 20 - diff * 8);
      }

      // Prefer mode
      if (preferred === 'kanji' && card.type === 'kanji') score += 25;
      if (preferred === 'vocab' && card.type === 'vocab') score += 20;

      // Due cards
      if (!p || isDue(p)) score += 40;

      // Low mastery
      if (p) {
        score += (5 - p.mastery) * 8;
        // Recent mistakes
        if (p.incorrectCount > p.correctCount) score += 20;
        if (mistakesQueue.includes(card.id)) score += 35;
      } else {
        score += 15; // new cards
      }

      // Weak tags based on mistakes
      return { card, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 15).map((s) => s.card);
  }, [vocab, profile, cardProgress, mistakesQueue]);

  const weakAreas = useMemo(() => {
    const tagMisses: Record<string, number> = {};
    vocab.forEach((c) => {
      const p = cardProgress[c.id];
      if (p && p.incorrectCount > 0) {
        c.tags.forEach((t) => {
          tagMisses[t] = (tagMisses[t] || 0) + p.incorrectCount;
        });
      }
    });
    return Object.entries(tagMisses)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [vocab, cardProgress]);

  const insights = [
    {
      icon: Target,
      title: 'Your Goal',
      text: `Focusing on JLPT ${profile.jlptGoal} with ${profile.dailyGoal} cards/day goal`,
      color: 'bg-primary-50 text-primary-600',
    },
    {
      icon: Brain,
      title: 'Preferred Mode',
      text: `Personalized for ${profile.preferredMode} learning style`,
      color: 'bg-violet-50 text-violet-600',
    },
    {
      icon: Clock,
      title: 'Due Today',
      text: `${recommendations.filter((c) => {
        const p = cardProgress[c.id];
        return !p || isDue(p);
      }).length} high-priority cards ready`,
      color: 'bg-sky-50 text-sky-600',
    },
    {
      icon: TrendingDown,
      title: 'Weak Areas',
      text: weakAreas.length > 0 ? weakAreas.map(([t]) => t).join(', ') : 'Not enough data yet — keep studying!',
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  const startSession = () => {
    const cards = recommendations.slice(0, 10);
    if (cards.length === 0) return;
    setSession(cards);
    setIndex(0);
    setFinished(false);
    setStats({ correct: 0, xp: 0 });
    startRef.current = Date.now();
  };

  const handleRate = (rating: SRSRating) => {
    if (!session) return;
    const card = session[index];
    reviewCard(card.id, rating);
    const ok = rating !== 'again';
    const xp = rating === 'easy' ? 16 : rating === 'good' ? 12 : rating === 'hard' ? 6 : 2;
    const newStats = { correct: stats.correct + (ok ? 1 : 0), xp: stats.xp + xp };
    setStats(newStats);

    if (index + 1 >= session.length) {
      const minutes = Math.max(1, Math.round((Date.now() - startRef.current) / 60000));
      recordSession({
        cards: session.length,
        correct: newStats.correct,
        incorrect: session.length - newStats.correct,
        xp: newStats.xp,
        minutes,
      });
      setFinished(true);
      toast({ type: 'success', title: 'Personalized session done!', message: `+${newStats.xp} XP` });
    } else {
      setIndex((i) => i + 1);
    }
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-fuchsia-100">
            <CheckCircle2 className="h-10 w-10 text-fuchsia-600" />
          </div>
          <h2 className="text-2xl font-bold">Session Complete!</h2>
          <p className="mt-2 text-ink-500">
            {stats.correct}/{session?.length} · +{stats.xp} XP
          </p>
          <div className="mt-6 flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setSession(null)}>
              Back
            </Button>
            <Button className="flex-1" onClick={startSession}>
              Again
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (session && session[index]) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-medium text-fuchsia-600">Personalized Path</span>
            <span className="text-ink-400">
              {index + 1}/{session.length} · +{stats.xp} XP
            </span>
          </div>
          <ProgressBar value={index} max={session.length} color="bg-fuchsia-500" />
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={session[index].id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <Flashcard card={session[index]} onRate={handleRate} />
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-fuchsia-500 via-pink-500 to-rose-500 p-6 text-white shadow-xl sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
            <Sparkles className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Personalized Learning</h2>
            <p className="mt-1 max-w-lg text-sm text-white/80">
              AI-style path built from your JLPT goal, preferred mode, weak spots, due cards, and mistake history.
            </p>
          </div>
        </div>
        <Button
          className="mt-6 !bg-white !text-fuchsia-700 hover:!bg-fuchsia-50"
          size="lg"
          onClick={startSession}
        >
          <Play className="h-5 w-5" /> Start Personalized Session
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {insights.map((ins, i) => (
          <motion.div
            key={ins.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-start gap-3 rounded-2xl border border-ink-100 bg-white p-4 card-shadow"
          >
            <div className={`rounded-xl p-2.5 ${ins.color}`}>
              <ins.icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink-800">{ins.title}</p>
              <p className="mt-0.5 text-xs text-ink-500">{ins.text}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="rounded-3xl border border-ink-100 bg-white p-5 card-shadow">
        <h3 className="mb-4 font-semibold text-ink-900">Recommended Cards for You</h3>
        <div className="space-y-2">
          {recommendations.slice(0, 8).map((card, i) => {
            const p = getProgress(card.id);
            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 rounded-xl bg-ink-50 px-3 py-2.5"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fuchsia-100 text-xs font-bold text-fuchsia-700">
                  {i + 1}
                </span>
                <span className="kanji-display w-12 text-lg">{card.word}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-800">{card.meaning}</p>
                  <p className="text-[10px] text-ink-400">
                    {card.jlpt} · {card.type} · mastery {p.mastery}
                  </p>
                </div>
                {mistakesQueue.includes(card.id) && (
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                    weak
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
