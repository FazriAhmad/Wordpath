import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Languages, Volume2, Heart, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary, JLPT_LEVELS, MASTERY_COLORS, MASTERY_LABELS } from '../lib/data';
import type { JLPTLevel } from '../lib/types';
import { speakJapanese } from '../lib/audio';
import { Dropdown } from '../components/ui/Dropdown';
import { Button } from '../components/ui/Button';
import { MasteryDots } from '../components/ui/ProgressBar';
import { Flashcard } from '../components/study/Flashcard';
import type { SRSRating } from '../lib/types';

export function Kanji() {
  const { getProgress, toggleFavorite, reviewCard, recordSession } = useApp();
  const [level, setLevel] = useState<JLPTLevel | 'ALL'>('N5');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [studyMode, setStudyMode] = useState(false);
  const [studyIndex, setStudyIndex] = useState(0);
  const [sessionStats, setSessionStats] = useState({ correct: 0, xp: 0 });

  const kanjiList = useMemo(() => {
    const all = getVocabulary().filter((c) => c.type === 'kanji');
    return level === 'ALL' ? all : all.filter((c) => c.jlpt === level);
  }, [level]);

  const selected = kanjiList.find((k) => k.id === selectedId) || null;

  const startStudy = () => {
    if (kanjiList.length === 0) return;
    setStudyMode(true);
    setStudyIndex(0);
    setSessionStats({ correct: 0, xp: 0 });
  };

  const handleRate = (rating: SRSRating) => {
    const card = kanjiList[studyIndex];
    if (!card) return;
    reviewCard(card.id, rating);
    const ok = rating !== 'again';
    const xp = rating === 'easy' ? 15 : rating === 'good' ? 12 : rating === 'hard' ? 6 : 2;
    const newStats = {
      correct: sessionStats.correct + (ok ? 1 : 0),
      xp: sessionStats.xp + xp,
    };
    setSessionStats(newStats);

    if (studyIndex + 1 >= kanjiList.length) {
      recordSession({
        cards: kanjiList.length,
        correct: newStats.correct,
        incorrect: kanjiList.length - newStats.correct,
        xp: newStats.xp,
        minutes: 1,
      });
      setStudyMode(false);
    } else {
      setStudyIndex((i) => i + 1);
    }
  };

  if (studyMode && kanjiList[studyIndex]) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => setStudyMode(false)}>
            <ChevronLeft className="h-4 w-4" /> Exit
          </Button>
          <span className="text-sm text-ink-500">
            {studyIndex + 1}/{kanjiList.length} · +{sessionStats.xp} XP
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={kanjiList[studyIndex].id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Flashcard card={kanjiList[studyIndex]} onRate={handleRate} />
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">
            <Languages className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-ink-900">Kanji Learning</h2>
            <p className="text-sm text-ink-500">{kanjiList.length} characters · stroke count, readings & examples</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Dropdown
            value={level}
            onChange={(v) => { setLevel(v as JLPTLevel | 'ALL'); setSelectedId(null); }}
            options={[
              { value: 'ALL', label: 'All Levels' },
              ...JLPT_LEVELS.map((l) => ({ value: l, label: l })),
            ]}
            className="w-36"
            size="sm"
          />
          <Button onClick={startStudy} disabled={kanjiList.length === 0}>
            Study All
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:col-span-3 lg:grid-cols-4">
          {kanjiList.map((k, i) => {
            const p = getProgress(k.id);
            return (
              <motion.button
                key={k.id}
                type="button"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => setSelectedId(k.id)}
                className={`rounded-2xl border-2 bg-white p-4 text-center transition card-shadow hover:shadow-lg ${
                  selectedId === k.id ? 'border-primary-400 ring-2 ring-primary-100' : 'border-ink-100'
                }`}
              >
                <p className="kanji-display text-3xl text-ink-900">{k.word}</p>
                <p className="mt-1 truncate text-[10px] text-ink-400">{k.meaning}</p>
                <div className="mt-2 flex justify-center">
                  <MasteryDots level={p.mastery} />
                </div>
                <span
                  className="mt-1 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold text-white"
                  style={{ background: MASTERY_COLORS[p.mastery] }}
                >
                  {k.jlpt}
                </span>
              </motion.button>
            );
          })}
          {kanjiList.length === 0 && (
            <p className="col-span-full py-12 text-center text-ink-400">No kanji for this level yet</p>
          )}
        </div>

        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="sticky top-20 rounded-3xl border border-ink-100 bg-white p-6 card-shadow-lg"
              >
                {(() => {
                  const p = getProgress(selected.id);
                  return (
                    <>
                      <div className="flex items-start justify-between">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          {selected.jlpt}
                        </span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => speakJapanese(selected.audioText || selected.kunyomi || selected.word)}
                            className="rounded-xl p-2 text-ink-500 hover:bg-ink-50"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(selected.id)}
                            className={`rounded-xl p-2 ${p.isFavorite ? 'text-rose-500' : 'text-ink-400'} hover:bg-ink-50`}
                          >
                            <Heart className={`h-4 w-4 ${p.isFavorite ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <p className="kanji-display mt-4 text-center text-7xl text-ink-900">{selected.word}</p>
                      <p className="mt-3 text-center text-lg font-semibold text-primary-700">{selected.meaning}</p>
                      <p className="text-center text-sm text-ink-400">{selected.meaningId}</p>

                      <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                        <div className="rounded-xl bg-ink-50 p-3">
                          <p className="text-[10px] uppercase text-ink-400">Onyomi</p>
                          <p className="font-medium text-ink-800">{selected.onyomi || '—'}</p>
                        </div>
                        <div className="rounded-xl bg-ink-50 p-3">
                          <p className="text-[10px] uppercase text-ink-400">Kunyomi</p>
                          <p className="font-medium text-ink-800">{selected.kunyomi || '—'}</p>
                        </div>
                        <div className="rounded-xl bg-ink-50 p-3">
                          <p className="text-[10px] uppercase text-ink-400">Radical</p>
                          <p className="font-medium text-ink-800">{selected.radical || '—'}</p>
                        </div>
                        <div className="rounded-xl bg-ink-50 p-3">
                          <p className="text-[10px] uppercase text-ink-400">Strokes</p>
                          <p className="font-medium text-ink-800">{selected.strokeCount || '—'}</p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between rounded-xl bg-ink-50 px-3 py-2">
                        <span className="text-xs text-ink-500">{MASTERY_LABELS[p.mastery]}</span>
                        <MasteryDots level={p.mastery} />
                      </div>

                      {selected.examples[0] && (
                        <div className="mt-4 rounded-2xl border border-primary-100 bg-primary-50/50 p-3">
                          <div className="mb-1 flex items-center gap-1 text-xs font-medium text-primary-600">
                            <BookOpen className="h-3.5 w-3.5" /> Example
                          </div>
                          <p className="text-sm font-medium text-ink-800">{selected.examples[0].jp}</p>
                          <p className="text-xs text-ink-400">{selected.examples[0].reading}</p>
                          <p className="mt-1 text-xs text-ink-600">{selected.examples[0].en}</p>
                        </div>
                      )}

                      <div className="mt-4 flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            const idx = kanjiList.findIndex((k) => k.id === selected.id);
                            if (idx > 0) setSelectedId(kanjiList[idx - 1].id);
                          }}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            const idx = kanjiList.findIndex((k) => k.id === selected.id);
                            setStudyMode(true);
                            setStudyIndex(idx);
                            setSessionStats({ correct: 0, xp: 0 });
                          }}
                        >
                          Study
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            const idx = kanjiList.findIndex((k) => k.id === selected.id);
                            if (idx < kanjiList.length - 1) setSelectedId(kanjiList[idx + 1].id);
                          }}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  );
                })()}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-ink-200 bg-white text-ink-400"
              >
                <Languages className="mb-2 h-8 w-8 opacity-40" />
                <p className="text-sm">Select a kanji to view details</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
