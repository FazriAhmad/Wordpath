import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Volume2 } from 'lucide-react';
import type { VocabCard } from '../../lib/types';
import { speakJapanese } from '../../lib/audio';
import { Button } from '../ui/Button';

interface MultipleChoiceProps {
  card: VocabCard;
  options: string[];
  onAnswer: (correct: boolean) => void;
  mode?: 'meaning' | 'reading';
}

export function MultipleChoice({ card, options, onAnswer, mode = 'meaning' }: MultipleChoiceProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const correct = mode === 'meaning' ? card.meaning : card.reading;

  const handleSelect = (opt: string) => {
    if (selected) return;
    setSelected(opt);
    setTimeout(() => onAnswer(opt === correct), 700);
  };

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="rounded-3xl border border-ink-100 bg-white p-8 text-center card-shadow-lg">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-400">{card.jlpt} · What does this mean?</p>
        <p className="kanji-display mt-4 text-5xl text-ink-900 sm:text-6xl">{card.word}</p>
        {mode === 'meaning' && <p className="mt-2 text-ink-400">{card.reading}</p>}
        <button
          type="button"
          onClick={() => speakJapanese(card.audioText || card.reading)}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-600"
        >
          <Volume2 className="h-3.5 w-3.5" /> Play audio
        </button>
      </div>

      <div className="mt-4 grid gap-2">
        {options.map((opt) => {
          let style = 'border-ink-200 bg-white hover:border-primary-300 hover:bg-primary-50';
          if (selected) {
            if (opt === correct) style = 'border-emerald-400 bg-emerald-50 text-emerald-800';
            else if (opt === selected) style = 'border-rose-400 bg-rose-50 text-rose-800';
            else style = 'border-ink-100 bg-ink-50 opacity-50';
          }
          return (
            <motion.button
              key={opt}
              type="button"
              whileTap={{ scale: selected ? 1 : 0.98 }}
              onClick={() => handleSelect(opt)}
              className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-medium transition ${style}`}
            >
              <span>{opt}</span>
              {selected && opt === correct && <Check className="h-4 w-4 text-emerald-600" />}
              {selected && opt === selected && opt !== correct && <X className="h-4 w-4 text-rose-600" />}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

interface WritingQuizProps {
  card: VocabCard;
  onAnswer: (correct: boolean, input: string) => void;
}

export function WritingQuizCard({ card, onAnswer }: WritingQuizProps) {
  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, '');

  const check = () => {
    if (submitted || !input.trim()) return;
    const n = normalize(input);
    const ok =
      n === normalize(card.reading) ||
      n === normalize(card.word) ||
      n === normalize(card.meaning) ||
      card.reading.split('/').some((r) => normalize(r) === n) ||
      card.reading.split('、').some((r) => normalize(r) === n);
    setIsCorrect(ok);
    setSubmitted(true);
    setTimeout(() => onAnswer(ok, input), 900);
  };

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="rounded-3xl border border-ink-100 bg-white p-8 text-center card-shadow-lg">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-400">Write the reading (hiragana)</p>
        <p className="kanji-display mt-4 text-5xl text-ink-900 sm:text-6xl">{card.word}</p>
        <p className="mt-3 text-lg font-medium text-primary-600">{card.meaning}</p>
        <p className="text-sm text-ink-400">{card.meaningId}</p>
      </div>

      <div className="mt-4 space-y-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && check()}
          disabled={submitted}
          placeholder="Type reading in hiragana..."
          className={`w-full rounded-2xl border-2 bg-white px-4 py-3.5 text-center text-lg outline-none transition focus:ring-4 ${
            submitted
              ? isCorrect
                ? 'border-emerald-400 bg-emerald-50 focus:ring-emerald-100'
                : 'border-rose-400 bg-rose-50 focus:ring-rose-100'
              : 'border-ink-200 focus:border-primary-400 focus:ring-primary-100'
          }`}
          autoFocus
        />
        {!submitted && (
          <Button onClick={check} className="w-full" disabled={!input.trim()}>
            Check Answer
          </Button>
        )}
        {submitted && !isCorrect && (
          <p className="text-center text-sm text-rose-600">
            Correct: <span className="font-semibold">{card.reading}</span>
          </p>
        )}
      </div>
    </div>
  );
}

interface ListeningQuizProps {
  card: VocabCard;
  options: string[];
  onAnswer: (correct: boolean) => void;
}

export function ListeningQuizCard({ card, options, onAnswer }: ListeningQuizProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [played, setPlayed] = useState(false);

  const play = async () => {
    setPlayed(true);
    await speakJapanese(card.audioText || card.reading || card.word, 0.8);
  };

  const handleSelect = (opt: string) => {
    if (selected) return;
    setSelected(opt);
    setTimeout(() => onAnswer(opt === card.meaning), 700);
  };

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="rounded-3xl border border-ink-100 bg-white p-8 text-center card-shadow-lg">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-400">Listening Quiz · {card.jlpt}</p>
        <p className="mt-2 text-sm text-ink-500">Listen and choose the correct meaning</p>

        <button
          type="button"
          onClick={play}
          className="mx-auto mt-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-xl shadow-primary-200 transition hover:scale-105"
        >
          <Volume2 className="h-10 w-10" />
        </button>

        {played && (
          <div className="mt-4 flex justify-center gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="wave-bar w-1 rounded-full bg-primary-400"
                style={{ animationDelay: `${i * 0.1}s`, height: 12 }}
              />
            ))}
          </div>
        )}

        <button type="button" onClick={play} className="mt-4 text-xs font-medium text-primary-600 hover:underline">
          Replay audio
        </button>
      </div>

      <div className="mt-4 grid gap-2">
        {options.map((opt) => {
          let style = 'border-ink-200 bg-white hover:border-primary-300';
          if (selected) {
            if (opt === card.meaning) style = 'border-emerald-400 bg-emerald-50';
            else if (opt === selected) style = 'border-rose-400 bg-rose-50';
            else style = 'opacity-50';
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleSelect(opt)}
              disabled={!played}
              className={`rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${style}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function useQuizOptions(card: VocabCard, pool: VocabCard[], count = 4): string[] {
  return useMemo(() => {
    const others = pool
      .filter((c) => c.id !== card.id && c.meaning !== card.meaning)
      .sort(() => Math.random() - 0.5)
      .slice(0, count - 1)
      .map((c) => c.meaning);
    return [...others, card.meaning].sort(() => Math.random() - 0.5);
  }, [card, pool, count]);
}
