import { useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Headphones, CheckCircle2, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary, JLPT_LEVELS } from '../lib/data';
import type { JLPTLevel, VocabCard } from '../lib/types';
import { ListeningQuizCard, useQuizOptions } from '../components/study/QuizCard';
import { Dropdown } from '../components/ui/Dropdown';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useToast } from '../components/ui/Toast';

function ListeningItem({ card, pool, onAnswer }: { card: VocabCard; pool: VocabCard[]; onAnswer: (c: boolean) => void }) {
  const options = useQuizOptions(card, pool);
  return <ListeningQuizCard card={card} options={options} onAnswer={onAnswer} />;
}

export function Listening() {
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
  const listenCount = useRef(0);

  const allVocab = useMemo(() => getVocabulary().filter((c) => c.type === 'vocab'), []);
  const pool = useMemo(
    () => (level === 'ALL' ? allVocab : allVocab.filter((c) => c.jlpt === level)),
    [allVocab, level]
  );

  const start = () => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 8);
    if (shuffled.length < 4) {
      toast({ type: 'warning', title: 'Not enough cards', message: 'Try another level' });
      return;
    }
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
    const gained = isCorrect ? 12 : 3;
    const newCorrect = correct + (isCorrect ? 1 : 0);
    const newXp = xp + gained;
    setCorrect(newCorrect);
    setXp(newXp);

    if (index + 1 >= cards.length) {
      listenCount.current += 1;
      const minutes = Math.max(1, Math.round((Date.now() - startRef.current) / 60000));
      recordSession({
        cards: cards.length,
        correct: newCorrect,
        incorrect: cards.length - newCorrect,
        xp: newXp,
        minutes,
      });
      if (newCorrect === cards.length) checkAchievements({ perfect: 1, listening: listenCount.current });
      else checkAchievements({ listening: listenCount.current });
      setFinished(true);
      toast({ type: 'success', title: 'Listening complete!', message: `+${newXp} XP` });
    } else {
      setIndex((i) => i + 1);
    }
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-violet-100">
            <CheckCircle2 className="h-10 w-10 text-violet-600" />
          </div>
          <h2 className="text-2xl font-bold">Listening Complete!</h2>
          <p className="mt-2 text-ink-500">
            {correct}/{cards.length} correct · +{xp} XP
          </p>
          <ProgressBar value={correct} max={cards.length} className="mt-4" color="bg-violet-500" />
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
              Question {index + 1}/{cards.length}
            </span>
            <span className="text-violet-600 font-medium">+{xp} XP</span>
          </div>
          <ProgressBar value={index} max={cards.length} color="bg-violet-500" />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={cards[index].id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <ListeningItem card={cards[index]} pool={pool} onAnswer={handleAnswer} />
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-ink-100 bg-white p-6 card-shadow-lg sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg">
            <Headphones className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-ink-900">Listening Quiz</h2>
            <p className="mt-1 text-sm text-ink-500">
              Listen to Japanese pronunciation and choose the correct meaning. Uses your browser's speech synthesis.
            </p>
          </div>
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
          Start Listening Quiz (8 questions)
        </Button>
      </div>
    </div>
  );
}
