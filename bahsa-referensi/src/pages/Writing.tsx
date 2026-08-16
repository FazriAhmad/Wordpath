import { useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PenTool, CheckCircle2, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary, JLPT_LEVELS } from '../lib/data';
import type { JLPTLevel, VocabCard } from '../lib/types';
import { WritingQuizCard } from '../components/study/QuizCard';
import { Dropdown } from '../components/ui/Dropdown';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useToast } from '../components/ui/Toast';

export function Writing() {
  const { reviewCard, recordSession, profile, checkAchievements } = useApp();
  const { toast } = useToast();
  const [level, setLevel] = useState<JLPTLevel | 'ALL'>(profile.jlptGoal);
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [xp, setXp] = useState(0);
  const startRef = useRef(Date.now());
  const writeCount = useRef(0);

  const pool = useMemo(() => {
    const all = getVocabulary();
    return level === 'ALL' ? all : all.filter((c) => c.jlpt === level);
  }, [level]);

  const start = () => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 8);
    if (shuffled.length === 0) return;
    setCards(shuffled);
    setIndex(0);
    setStarted(true);
    setFinished(false);
    setCorrect(0);
    setXp(0);
    startRef.current = Date.now();
  };

  const handleAnswer = (isCorrect: boolean) => {
    const card = cards[index];
    reviewCard(card.id, isCorrect ? 'good' : 'again');
    const gained = isCorrect ? 14 : 3;
    const newCorrect = correct + (isCorrect ? 1 : 0);
    const newXp = xp + gained;
    setCorrect(newCorrect);
    setXp(newXp);

    if (index + 1 >= cards.length) {
      writeCount.current += 1;
      const minutes = Math.max(1, Math.round((Date.now() - startRef.current) / 60000));
      recordSession({
        cards: cards.length,
        correct: newCorrect,
        incorrect: cards.length - newCorrect,
        xp: newXp,
        minutes,
      });
      checkAchievements({ writing: writeCount.current, perfect: newCorrect === cards.length ? 1 : 0 });
      setFinished(true);
      toast({ type: 'success', title: 'Writing complete!', message: `+${newXp} XP` });
    } else {
      setIndex((i) => i + 1);
    }
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-sky-100">
            <CheckCircle2 className="h-10 w-10 text-sky-600" />
          </div>
          <h2 className="text-2xl font-bold">Writing Complete!</h2>
          <p className="mt-2 text-ink-500">
            {correct}/{cards.length} correct · +{xp} XP
          </p>
          <div className="mt-6 flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setStarted(false)}>
              <RotateCcw className="h-4 w-4" /> Back
            </Button>
            <Button className="flex-1" onClick={start}>
              Again
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (started && cards[index]) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm text-ink-500">
            <span>
              {index + 1}/{cards.length}
            </span>
            <span className="font-medium text-sky-600">+{xp} XP</span>
          </div>
          <ProgressBar value={index} max={cards.length} color="bg-sky-500" />
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={cards[index].id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <WritingQuizCard card={cards[index]} onAnswer={handleAnswer} />
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-ink-100 bg-white p-6 card-shadow-lg sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg">
            <PenTool className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Writing Quiz</h2>
            <p className="mt-1 text-sm text-ink-500">
              See the word and meaning, then type the correct reading in hiragana. Strengthens active recall.
            </p>
          </div>
        </div>
        <div className="mt-6 overflow-hidden rounded-2xl">
          <img src="/images/kanji-study.jpg" alt="Writing practice" className="h-40 w-full object-cover" />
        </div>
        <div className="mt-6">
          <Dropdown
            label="JLPT Level"
            value={level}
            onChange={(v) => setLevel(v as JLPTLevel | 'ALL')}
            options={[
              { value: 'ALL', label: 'All Levels' },
              ...JLPT_LEVELS.map((l) => ({ value: l, label: `JLPT ${l}` })),
            ]}
          />
        </div>
        <Button className="mt-6 w-full" size="lg" onClick={start}>
          Start Writing Quiz
        </Button>
      </div>
    </div>
  );
}
