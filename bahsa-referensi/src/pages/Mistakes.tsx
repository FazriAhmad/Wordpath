import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Trash2, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary } from '../lib/data';
import type { SRSRating } from '../lib/types';
import { Flashcard } from '../components/study/Flashcard';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useToast } from '../components/ui/Toast';

export function Mistakes() {
  const { mistakesQueue, clearMistake, clearAllMistakes, reviewCard, recordSession, getProgress } = useApp();
  const { toast } = useToast();
  const [reviewing, setReviewing] = useState(false);
  const [index, setIndex] = useState(0);
  const [stats, setStats] = useState({ correct: 0, xp: 0 });

  const vocab = useMemo(() => getVocabulary(), []);
  const mistakeCards = useMemo(
    () => mistakesQueue.map((id) => vocab.find((v) => v.id === id)).filter(Boolean) as typeof vocab,
    [mistakesQueue, vocab]
  );

  const startReview = () => {
    if (mistakeCards.length === 0) return;
    setReviewing(true);
    setIndex(0);
    setStats({ correct: 0, xp: 0 });
  };

  const handleRate = (rating: SRSRating) => {
    const card = mistakeCards[index];
    if (!card) return;
    reviewCard(card.id, rating);
    const ok = rating !== 'again';
    if (ok) clearMistake(card.id);
    const xp = ok ? 12 : 2;
    const newStats = { correct: stats.correct + (ok ? 1 : 0), xp: stats.xp + xp };
    setStats(newStats);

    if (index + 1 >= mistakeCards.length) {
      recordSession({
        cards: mistakeCards.length,
        correct: newStats.correct,
        incorrect: mistakeCards.length - newStats.correct,
        xp: newStats.xp,
        minutes: 1,
      });
      setReviewing(false);
      toast({ type: 'success', title: 'Mistakes reviewed!', message: `+${newStats.xp} XP` });
    } else {
      setIndex((i) => i + 1);
    }
  };

  if (reviewing && mistakeCards[index]) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm text-ink-500">
            <span>
              Reviewing {index + 1}/{mistakeCards.length}
            </span>
            <span className="text-rose-600 font-medium">Mistakes Review</span>
          </div>
          <ProgressBar value={index} max={mistakeCards.length} color="bg-rose-500" />
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={mistakeCards[index].id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <Flashcard card={mistakeCards[index]} onRate={handleRate} />
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-3xl border border-ink-100 bg-white p-6 card-shadow-lg">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-ink-900">Review Mistakes</h2>
              <p className="text-sm text-ink-500">{mistakeCards.length} cards need extra practice</p>
            </div>
          </div>
          <div className="flex gap-2">
            {mistakeCards.length > 0 && (
              <>
                <Button variant="outline" size="sm" onClick={() => { clearAllMistakes(); toast({ type: 'info', title: 'Queue cleared' }); }}>
                  <Trash2 className="h-4 w-4" /> Clear
                </Button>
                <Button size="sm" onClick={startReview}>
                  Review All
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {mistakeCards.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-200 bg-white py-16 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
          <p className="mt-3 font-semibold text-ink-800">No mistakes to review!</p>
          <p className="mt-1 text-sm text-ink-400">Keep studying — missed cards will appear here</p>
        </div>
      ) : (
        <div className="space-y-2">
          {mistakeCards.map((card, i) => {
            const p = getProgress(card.id);
            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-4 rounded-2xl border border-ink-100 bg-white p-4 card-shadow"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50">
                  <span className="kanji-display text-xl">{card.word}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink-800">{card.word} <span className="font-normal text-ink-400">{card.reading}</span></p>
                  <p className="truncate text-sm text-ink-500">{card.meaning}</p>
                </div>
                <div className="text-right text-xs text-ink-400">
                  <p className="text-rose-500 font-medium">{p.incorrectCount} misses</p>
                  <p>{card.jlpt}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => clearMistake(card.id)}
                  className="text-ink-400 hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
