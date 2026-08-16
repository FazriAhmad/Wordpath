import { useMemo, useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Volume2, CheckCircle2, RotateCcw, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary, JLPT_LEVELS } from '../lib/data';
import type { JLPTLevel, VocabCard } from '../lib/types';
import { speakJapanese, startSpeechRecognition } from '../lib/audio';
import { Dropdown } from '../components/ui/Dropdown';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useToast } from '../components/ui/Toast';

function normalizeJp(s: string) {
  return s.replace(/\s+/g, '').toLowerCase().replace(/[。、！？]/g, '');
}

function similarity(a: string, b: string): number {
  const na = normalizeJp(a);
  const nb = normalizeJp(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.85;
  // simple char overlap
  const setA = new Set(na.split(''));
  const setB = new Set(nb.split(''));
  let overlap = 0;
  setA.forEach((c) => {
    if (setB.has(c)) overlap++;
  });
  return overlap / Math.max(setA.size, setB.size);
}

export function Speaking() {
  const { reviewCard, recordSession, profile, checkAchievements } = useApp();
  const { toast } = useToast();
  const [level, setLevel] = useState<JLPTLevel | 'ALL'>(profile.jlptGoal);
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [xp, setXp] = useState(0);
  const [supported, setSupported] = useState(true);
  const stopRef = useRef<(() => void) | null>(null);
  const speakCount = useRef(0);
  const startRef = useRef(Date.now());

  useEffect(() => {
    const SR =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    setSupported(!!SR);
  }, []);

  const pool = useMemo(() => {
    const all = getVocabulary();
    return level === 'ALL' ? all : all.filter((c) => c.jlpt === level);
  }, [level]);

  const start = () => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 6);
    setCards(shuffled);
    setIndex(0);
    setStarted(true);
    setFinished(false);
    setCorrect(0);
    setXp(0);
    setTranscript('');
    setScore(null);
    startRef.current = Date.now();
  };

  const card = cards[index];

  const playModel = () => {
    if (card) speakJapanese(card.audioText || card.reading || card.word, 0.75);
  };

  const startListening = async () => {
    if (!card || listening) return;
    setTranscript('');
    setScore(null);
    setListening(true);

    const stop = await startSpeechRecognition(
      (text, confidence) => {
        setTranscript(text);
        setListening(false);
        const targets = [card.word, card.reading, card.audioText || ''].filter(Boolean);
        let best = 0;
        targets.forEach((t) => {
          best = Math.max(best, similarity(text, t));
        });
        // blend with confidence
        const final = Math.min(1, best * 0.7 + confidence * 0.3 + (best > 0.5 ? 0.15 : 0));
        setScore(final);
      },
      (err) => {
        setListening(false);
        toast({ type: 'error', title: 'Mic error', message: err });
      }
    );
    stopRef.current = stop;
  };

  const stopListening = () => {
    stopRef.current?.();
    setListening(false);
  };

  const nextCard = () => {
    if (!card || score === null) return;
    const isCorrect = score >= 0.55;
    reviewCard(card.id, isCorrect ? 'good' : 'again');
    const gained = isCorrect ? Math.round(10 + score * 10) : 3;
    const newCorrect = correct + (isCorrect ? 1 : 0);
    const newXp = xp + gained;
    setCorrect(newCorrect);
    setXp(newXp);
    setTranscript('');
    setScore(null);

    if (index + 1 >= cards.length) {
      speakCount.current += 1;
      const minutes = Math.max(1, Math.round((Date.now() - startRef.current) / 60000));
      recordSession({
        cards: cards.length,
        correct: newCorrect,
        incorrect: cards.length - newCorrect,
        xp: newXp,
        minutes,
      });
      checkAchievements({ speaking: speakCount.current });
      setFinished(true);
      toast({ type: 'success', title: 'Speaking practice done!', message: `+${newXp} XP` });
    } else {
      setIndex((i) => i + 1);
    }
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
            <CheckCircle2 className="h-10 w-10 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold">Speaking Complete!</h2>
          <p className="mt-2 text-ink-500">
            {correct}/{cards.length} passed · +{xp} XP
          </p>
          <div className="mt-6 flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setStarted(false)}>
              <RotateCcw className="h-4 w-4" /> Back
            </Button>
            <Button className="flex-1" onClick={start}>
              Practice Again
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (started && card) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm text-ink-500">
            <span>
              {index + 1}/{cards.length}
            </span>
            <span className="font-medium text-amber-600">+{xp} XP</span>
          </div>
          <ProgressBar value={index} max={cards.length} color="bg-amber-500" />
        </div>

        <div className="rounded-3xl border border-ink-100 bg-white p-8 text-center card-shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-400">Pronounce this word</p>
          <p className="kanji-display mt-4 text-6xl text-ink-900">{card.word}</p>
          <p className="mt-2 text-lg text-ink-500">{card.reading}</p>
          <p className="mt-1 text-sm text-primary-600">{card.meaning}</p>

          <button
            type="button"
            onClick={playModel}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink-50 px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-100"
          >
            <Volume2 className="h-3.5 w-3.5" /> Hear model pronunciation
          </button>

          <div className="mt-8 flex flex-col items-center">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={listening ? stopListening : startListening}
              className={`flex h-24 w-24 items-center justify-center rounded-full text-white shadow-xl transition ${
                listening
                  ? 'animate-pulse bg-rose-500 shadow-rose-200'
                  : 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-200'
              }`}
            >
              {listening ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
            </motion.button>
            <p className="mt-3 text-sm text-ink-500">{listening ? 'Listening... speak now' : 'Tap mic to speak'}</p>
          </div>

          {transcript && (
            <div className="mt-4 rounded-2xl bg-ink-50 p-3">
              <p className="text-xs text-ink-400">You said</p>
              <p className="font-medium text-ink-800">{transcript}</p>
            </div>
          )}

          {score !== null && (
            <div className="mt-4">
              <p className={`text-3xl font-bold ${score >= 0.55 ? 'text-emerald-600' : 'text-rose-500'}`}>
                {Math.round(score * 100)}%
              </p>
              <p className="text-sm text-ink-500">{score >= 0.55 ? 'Good pronunciation!' : 'Try again or continue'}</p>
              <div className="mt-3 flex gap-2">
                {score < 0.55 && (
                  <Button variant="outline" className="flex-1" onClick={() => { setScore(null); setTranscript(''); }}>
                    Retry
                  </Button>
                )}
                <Button className="flex-1" onClick={nextCard}>
                  {index + 1 >= cards.length ? 'Finish' : 'Next'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-ink-100 bg-white p-6 card-shadow-lg sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg">
            <Mic className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Speaking / Pronunciation</h2>
            <p className="mt-1 text-sm text-ink-500">
              Practice saying Japanese words out loud. Uses your browser's speech recognition (Chrome recommended).
            </p>
          </div>
        </div>

        {!supported && (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            Speech recognition is not supported in this browser. Try Chrome or Edge for full functionality.
          </div>
        )}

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
        <Button className="mt-6 w-full" size="lg" onClick={start} disabled={!supported}>
          Start Speaking Practice
        </Button>
      </div>
    </div>
  );
}
