import { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary, JLPT_LEVELS } from '../lib/data';
import { getDueCards } from '../lib/srs';
import type { JLPTLevel, SRSRating, VocabCard } from '../lib/types';
import { Flashcard } from '../components/study/Flashcard';
import { Dropdown } from '../components/ui/Dropdown';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useToast } from '../components/ui/Toast';

export function Study() {
  const { cardProgress, reviewCard, recordSession, profile } = useApp();
  const { toast } = useToast();
  const [level, setLevel] = useState<JLPTLevel | 'ALL'>(profile.jlptGoal);
  const [sessionCards, setSessionCards] = useState<VocabCard[]>([]);
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const startTime = useRef(Date.now());

  const allVocab = useMemo(() => getVocabulary(), []);

  const dueCards = useMemo(() => {
    const filtered = level === 'ALL' ? allVocab : allVocab.filter((c) => c.jlpt === level);
    const dueIds = getDueCards(
      filtered.map((c) => c.id),
      cardProgress
    );
    return filtered.filter((c) => dueIds.includes(c.id));
  }, [allVocab, level, cardProgress]);

  const startSession = (cards?: VocabCard[]) => {
    const pool = cards || dueCards;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(20, pool.length));
    if (shuffled.length === 0) {
      toast({ type: 'info', title: 'No cards due', message: 'Try another level or come back later' });
      return;
    }
    setSessionCards(shuffled);
    setIndex(0);
    setStarted(true);
    setFinished(false);
    setCorrect(0);
    setIncorrect(0);
    setXpEarned(0);
    startTime.current = Date.now();
  };

  const handleRate = (rating: SRSRating) => {
    const card = sessionCards[index];
    if (!card) return;
    reviewCard(card.id, rating);

    const isCorrect = rating !== 'again';
    const xp = rating === 'easy' ? 15 : rating === 'good' ? 10 : rating === 'hard' ? 5 : 2;

    if (isCorrect) setCorrect((c) => c + 1);
    else setIncorrect((c) => c + 1);
    setXpEarned((x) => x + xp);

    if (index + 1 >= sessionCards.length) {
      const minutes = Math.max(1, Math.round((Date.now() - startTime.current) / 60000));
      const totalXp = xpEarned + xp;
      const totalCorrect = correct + (isCorrect ? 1 : 0);
      const totalIncorrect = incorrect + (isCorrect ? 0 : 1);
      recordSession({
        cards: sessionCards.length,
        correct: totalCorrect,
        incorrect: totalIncorrect,
        xp: totalXp,
        minutes,
      });
      setFinished(true);
      toast({ type: 'success', title: 'Session complete!', message: `+${totalXp} XP earned` });
    } else {
      setIndex((i) => i + 1);
    }
  };

  useEffect(() => {
    // refresh due when level changes and not in session
    if (!started) return;
  }, [started]);

  if (finished) {
    const accuracy = Math.round((correct / sessionCards.length) * 100);
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-ink-900">Session Complete!</h2>
          <p className="mt-2 text-ink-500">Great work on your spaced repetition practice</p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white p-4 card-shadow">
              <p className="text-2xl font-bold text-emerald-600">{correct}</p>
              <p className="text-xs text-ink-400">Correct</p>
            </div>
            <div className="rounded-2xl bg-white p-4 card-shadow">
              <p className="text-2xl font-bold text-rose-500">{incorrect}</p>
              <p className="text-xs text-ink-400">Missed</p>
            </div>
            <div className="rounded-2xl bg-white p-4 card-shadow">
              <p className="text-2xl font-bold text-amber-500">+{xpEarned}</p>
              <p className="text-xs text-ink-400">XP</p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white p-4 card-shadow">
            <p className="text-sm text-ink-500">Accuracy</p>
            <p className="text-3xl font-bold text-ink-900">{accuracy}%</p>
            <ProgressBar value={accuracy} className="mt-2" color="bg-emerald-500" />
          </div>

          <div className="mt-6 flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => { setStarted(false); setFinished(false); }}>
              <RotateCcw className="h-4 w-4" /> Back
            </Button>
            <Button className="flex-1" onClick={() => startSession()}>
              Study More
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (started && sessionCards[index]) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-ink-600">
              Card {index + 1} of {sessionCards.length}
            </span>
            <span className="text-ink-400">
              <span className="text-emerald-600">{correct}</span>
              {' / '}
              <span className="text-rose-500">{incorrect}</span>
              {' · '}
              <span className="text-amber-600">+{xpEarned} XP</span>
            </span>
          </div>
          <ProgressBar value={index} max={sessionCards.length} color="bg-primary-500" height="h-2" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={sessionCards[index].id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25 }}
          >
            <Flashcard card={sessionCards[index]} onRate={handleRate} />
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-ink-100 bg-white p-6 card-shadow-lg sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg">
            <Brain className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-ink-900">Spaced Repetition</h2>
            <p className="mt-1 text-sm text-ink-500">
              Review cards using SM-2 algorithm. Rate each card to optimize your memory schedule.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Dropdown
            label="JLPT Level"
            value={level}
            onChange={(v) => setLevel(v as JLPTLevel | 'ALL')}
            options={[
              { value: 'ALL', label: 'All Levels' },
              ...JLPT_LEVELS.map((l) => ({ value: l, label: `JLPT ${l}` })),
            ]}
          />
          <div className="flex flex-col justify-end">
            <div className="rounded-xl border border-ink-100 bg-ink-50 px-4 py-2.5">
              <p className="text-xs text-ink-400">Cards due</p>
              <p className="text-2xl font-bold text-primary-600">{dueCards.length}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Again', desc: 'Forgot', color: 'bg-rose-50 text-rose-600' },
            { label: 'Hard', desc: 'Difficult', color: 'bg-amber-50 text-amber-600' },
            { label: 'Good', desc: 'Remembered', color: 'bg-sky-50 text-sky-600' },
            { label: 'Easy', desc: 'Too easy', color: 'bg-emerald-50 text-emerald-600' },
          ].map((r) => (
            <div key={r.label} className={`rounded-xl p-3 text-center ${r.color}`}>
              <p className="text-sm font-semibold">{r.label}</p>
              <p className="text-[10px] opacity-70">{r.desc}</p>
            </div>
          ))}
        </div>

        <Button className="mt-6 w-full" size="lg" onClick={() => startSession()} disabled={dueCards.length === 0}>
          Start Session ({Math.min(20, dueCards.length)} cards)
        </Button>

        {dueCards.length === 0 && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            All caught up for this level! Try another level or check back later.
          </div>
        )}

        {dueCards.length === 0 && (
          <Button
            variant="outline"
            className="mt-3 w-full"
            onClick={() => {
              const filtered = level === 'ALL' ? allVocab : allVocab.filter((c) => c.jlpt === level);
              startSession(filtered);
            }}
          >
            <XCircle className="h-4 w-4" /> Practice anyway (all cards)
          </Button>
        )}
      </div>
    </div>
  );
}
