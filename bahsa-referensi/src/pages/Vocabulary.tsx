import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Volume2, Heart, BookOpen, X, Filter } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary, JLPT_LEVELS, MASTERY_LABELS, MASTERY_COLORS } from '../lib/data';
import type { JLPTLevel, CardType } from '../lib/types';
import { speakJapanese } from '../lib/audio';
import { Dropdown } from '../components/ui/Dropdown';
import { MasteryDots } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';

export function Vocabulary() {
  const { getProgress, toggleFavorite } = useApp();
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<JLPTLevel | 'ALL'>('ALL');
  const [type, setType] = useState<CardType | 'ALL'>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const all = useMemo(() => getVocabulary(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((c) => {
      if (level !== 'ALL' && c.jlpt !== level) return false;
      if (type !== 'ALL' && c.type !== type) return false;
      if (!q) return true;
      return (
        c.word.includes(q) ||
        c.reading.includes(q) ||
        c.meaning.toLowerCase().includes(q) ||
        c.meaningId.toLowerCase().includes(q) ||
        c.tags.some((t) => t.includes(q))
      );
    });
  }, [all, query, level, type]);

  const selected = all.find((c) => c.id === selectedId) || null;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="rounded-3xl border border-ink-100 bg-white p-4 card-shadow sm:p-5">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vocabulary, reading, meaning..."
            className="w-full rounded-2xl border border-ink-200 bg-ink-50 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-400 hover:bg-ink-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 text-ink-400" />
          <Dropdown
            value={level}
            onChange={(v) => setLevel(v as JLPTLevel | 'ALL')}
            options={[
              { value: 'ALL', label: 'All JLPT' },
              ...JLPT_LEVELS.map((l) => ({ value: l, label: l })),
            ]}
            className="w-32"
            size="sm"
          />
          <Dropdown
            value={type}
            onChange={(v) => setType(v as CardType | 'ALL')}
            options={[
              { value: 'ALL', label: 'All Types' },
              { value: 'vocab', label: 'Vocabulary' },
              { value: 'kanji', label: 'Kanji' },
            ]}
            className="w-36"
            size="sm"
          />
          <span className="ml-auto text-xs text-ink-400">{filtered.length} results</span>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {filtered.map((card, i) => {
          const p = getProgress(card.id);
          return (
            <motion.button
              key={card.id}
              type="button"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.02, 0.3) }}
              onClick={() => setSelectedId(card.id)}
              className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-3.5 text-left transition hover:border-primary-200 hover:shadow-md card-shadow"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50">
                <span className="kanji-display text-xl text-ink-900">{card.word.slice(0, 2)}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-semibold text-ink-800">{card.word}</p>
                  <span className="shrink-0 rounded-full bg-ink-100 px-1.5 py-0.5 text-[10px] font-bold text-ink-500">
                    {card.jlpt}
                  </span>
                </div>
                <p className="truncate text-xs text-ink-400">{card.reading} · {card.meaning}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <MasteryDots level={p.mastery} />
                {p.isFavorite && <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />}
              </div>
            </motion.button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center text-ink-400">
          <Search className="mx-auto mb-2 h-8 w-8 opacity-40" />
          <p>No vocabulary found</p>
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelectedId(null)} title="Card Details" size="md">
        {selected && (() => {
          const p = getProgress(selected.id);
          return (
            <div className="space-y-4">
              <div className="text-center">
                <div className="mb-2 flex justify-center gap-2">
                  <span className="rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-bold text-primary-700">
                    {selected.jlpt}
                  </span>
                  <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-xs font-medium text-ink-600">
                    {selected.type}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                    style={{ background: MASTERY_COLORS[p.mastery] }}
                  >
                    {MASTERY_LABELS[p.mastery]}
                  </span>
                </div>
                <p className="kanji-display text-5xl text-ink-900">{selected.word}</p>
                <p className="mt-2 text-ink-500">{selected.reading}</p>
                <p className="mt-2 text-xl font-semibold text-primary-700">{selected.meaning}</p>
                <p className="text-sm text-ink-400">{selected.meaningId}</p>
              </div>

              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => speakJapanese(selected.audioText || selected.reading)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-ink-50 px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-100"
                >
                  <Volume2 className="h-4 w-4" /> Audio
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(selected.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium ${
                    p.isFavorite ? 'bg-rose-50 text-rose-600' : 'bg-ink-50 text-ink-700 hover:bg-ink-100'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${p.isFavorite ? 'fill-current' : ''}`} />
                  {p.isFavorite ? 'Favorited' : 'Favorite'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {selected.tags.map((t) => (
                  <span key={t} className="rounded-lg bg-ink-100 px-2 py-0.5 text-xs text-ink-600">
                    #{t}
                  </span>
                ))}
              </div>

              {selected.examples.map((ex, i) => (
                <div key={i} className="rounded-2xl border border-primary-100 bg-primary-50/40 p-3">
                  <div className="mb-1 flex items-center gap-1 text-xs font-medium text-primary-600">
                    <BookOpen className="h-3.5 w-3.5" /> Example {i + 1}
                  </div>
                  <p className="font-medium text-ink-800">{ex.jp}</p>
                  <p className="text-xs text-ink-400">{ex.reading}</p>
                  <p className="mt-1 text-sm text-ink-600">{ex.en}</p>
                </div>
              ))}

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-ink-50 p-2">
                  <p className="text-ink-400">Correct</p>
                  <p className="text-lg font-bold text-emerald-600">{p.correctCount}</p>
                </div>
                <div className="rounded-xl bg-ink-50 p-2">
                  <p className="text-ink-400">Wrong</p>
                  <p className="text-lg font-bold text-rose-500">{p.incorrectCount}</p>
                </div>
                <div className="rounded-xl bg-ink-50 p-2">
                  <p className="text-ink-400">Reviews</p>
                  <p className="text-lg font-bold text-ink-700">{p.repetitions}</p>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
