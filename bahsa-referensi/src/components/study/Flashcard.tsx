import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Heart, RotateCcw, BookOpen } from 'lucide-react';
import type { VocabCard, SRSRating } from '../../lib/types';
import { MASTERY_COLORS, MASTERY_LABELS } from '../../lib/data';
import { speakJapanese } from '../../lib/audio';
import { Button } from '../ui/Button';
import { MasteryDots } from '../ui/ProgressBar';
import { useApp } from '../../context/AppContext';

interface FlashcardProps {
  card: VocabCard;
  onRate: (rating: SRSRating) => void;
  showActions?: boolean;
}

export function Flashcard({ card, onRate, showActions = true }: FlashcardProps) {
  const [flipped, setFlipped] = useState(false);
  const [showExample, setShowExample] = useState(0);
  const { getProgress, toggleFavorite } = useApp();
  const progress = getProgress(card.id);

  const handleFlip = () => setFlipped((f) => !f);

  const handleRate = (rating: SRSRating) => {
    onRate(rating);
    setFlipped(false);
    setShowExample(0);
  };

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
            style={{ background: MASTERY_COLORS[progress.mastery] }}
          >
            {card.jlpt}
          </span>
          <span className="text-xs text-ink-400">{MASTERY_LABELS[progress.mastery]}</span>
          <MasteryDots level={progress.mastery} />
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => speakJapanese(card.audioText || card.reading || card.word)}
            className="rounded-xl p-2 text-ink-500 transition hover:bg-primary-50 hover:text-primary-600"
          >
            <Volume2 className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(card.id)}
            className={`rounded-xl p-2 transition ${
              progress.isFavorite ? 'text-rose-500 hover:bg-rose-50' : 'text-ink-400 hover:bg-ink-100'
            }`}
          >
            <Heart className={`h-5 w-5 ${progress.isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="perspective-1000 relative cursor-pointer" style={{ perspective: 1000 }} onClick={handleFlip}>
        <motion.div
          className="relative min-h-[280px] w-full"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.45, ease: [0.4, 0.0, 0.2, 1] }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-primary-100 bg-white p-8 card-shadow-lg"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-400">
              {card.type === 'kanji' ? 'Kanji' : 'Vocabulary'}
            </p>
            <p className="kanji-display text-6xl text-ink-900 sm:text-7xl">{card.word}</p>
            <p className="mt-4 text-lg text-ink-500">{card.reading}</p>
            <p className="mt-6 flex items-center gap-1.5 text-xs text-ink-400">
              <RotateCcw className="h-3.5 w-3.5" /> Tap to reveal
            </p>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-primary-100 bg-gradient-to-br from-white to-primary-50 p-6 card-shadow-lg"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <p className="kanji-display text-4xl text-ink-900">{card.word}</p>
            <p className="mt-1 text-base text-ink-500">{card.reading}</p>
            <p className="mt-3 text-xl font-semibold text-primary-700">{card.meaning}</p>
            <p className="mt-1 text-sm text-ink-400">{card.meaningId}</p>

            {card.type === 'kanji' && (
              <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs">
                {card.onyomi && (
                  <span className="rounded-lg bg-white px-2 py-1 text-ink-600 shadow-sm">音: {card.onyomi}</span>
                )}
                {card.kunyomi && (
                  <span className="rounded-lg bg-white px-2 py-1 text-ink-600 shadow-sm">訓: {card.kunyomi}</span>
                )}
                {card.strokeCount && (
                  <span className="rounded-lg bg-white px-2 py-1 text-ink-600 shadow-sm">{card.strokeCount} strokes</span>
                )}
              </div>
            )}

            {card.examples.length > 0 && (
              <div className="mt-4 w-full rounded-2xl bg-white/80 p-3 text-left">
                <div className="mb-1 flex items-center gap-1 text-xs font-medium text-primary-600">
                  <BookOpen className="h-3.5 w-3.5" /> Example Sentence
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={showExample}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <p className="text-sm font-medium text-ink-800">{card.examples[showExample].jp}</p>
                    <p className="text-xs text-ink-400">{card.examples[showExample].reading}</p>
                    <p className="mt-1 text-xs text-ink-600">{card.examples[showExample].en}</p>
                  </motion.div>
                </AnimatePresence>
                {card.examples.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowExample((i) => (i + 1) % card.examples.length);
                    }}
                    className="mt-2 text-xs font-medium text-primary-600 hover:underline"
                  >
                    Next example →
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {showActions && flipped && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 grid grid-cols-4 gap-2"
        >
          <Button variant="danger" size="sm" onClick={() => handleRate('again')} className="flex-col !gap-0.5 py-3">
            <span className="text-xs">Again</span>
            <span className="text-[10px] opacity-70">&lt;1d</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleRate('hard')}
            className="flex-col !gap-0.5 border-amber-200 py-3 text-amber-700 hover:bg-amber-50"
          >
            <span className="text-xs">Hard</span>
            <span className="text-[10px] opacity-70">1.5d</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleRate('good')}
            className="flex-col !gap-0.5 border-sky-200 py-3 text-sky-700 hover:bg-sky-50"
          >
            <span className="text-xs">Good</span>
            <span className="text-[10px] opacity-70">3d</span>
          </Button>
          <Button variant="success" size="sm" onClick={() => handleRate('easy')} className="flex-col !gap-0.5 py-3">
            <span className="text-xs">Easy</span>
            <span className="text-[10px] opacity-70">7d+</span>
          </Button>
        </motion.div>
      )}
    </div>
  );
}
