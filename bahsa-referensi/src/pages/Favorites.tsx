import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Volume2, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary, MASTERY_LABELS } from '../lib/data';
import { speakJapanese } from '../lib/audio';
import { MasteryDots } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';

export function Favorites() {
  const { favoriteIds, getProgress, toggleFavorite } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const vocab = useMemo(() => getVocabulary(), []);

  const favorites = useMemo(
    () => favoriteIds.map((id) => vocab.find((v) => v.id === id)).filter(Boolean) as typeof vocab,
    [favoriteIds, vocab]
  );

  const selected = vocab.find((v) => v.id === selectedId) || null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
          <Heart className="h-6 w-6 fill-current" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Favorites</h2>
          <p className="text-sm text-ink-500">{favorites.length} saved cards</p>
        </div>
      </div>

      {favorites.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-200 bg-white py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-ink-300" />
          <p className="mt-3 font-semibold text-ink-700">No favorites yet</p>
          <p className="mt-1 text-sm text-ink-400">Tap the heart icon on any card to save it here</p>
          <Link to="/vocabulary">
            <Button className="mt-4" variant="outline">
              Browse Vocabulary
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {favorites.map((card, i) => {
            const p = getProgress(card.id);
            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4 transition hover:border-rose-200 card-shadow"
                onClick={() => setSelectedId(card.id)}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50">
                  <span className="kanji-display text-2xl">{card.word.slice(0, 2)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink-800">{card.word}</p>
                  <p className="truncate text-sm text-ink-400">{card.reading} · {card.meaning}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <MasteryDots level={p.mastery} />
                    <span className="text-[10px] text-ink-400">{MASTERY_LABELS[p.mastery]}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(card.id);
                  }}
                  className="rounded-xl p-2 text-rose-500 hover:bg-rose-50"
                >
                  <Heart className="h-5 w-5 fill-current" />
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelectedId(null)} title="Favorite Card">
        {selected && (
          <div className="space-y-4 text-center">
            <p className="kanji-display text-5xl">{selected.word}</p>
            <p className="text-ink-500">{selected.reading}</p>
            <p className="text-xl font-semibold text-primary-700">{selected.meaning}</p>
            <div className="flex justify-center gap-2">
              <Button variant="outline" size="sm" onClick={() => speakJapanese(selected.audioText || selected.reading)}>
                <Volume2 className="h-4 w-4" /> Audio
              </Button>
              <Button variant="outline" size="sm" onClick={() => toggleFavorite(selected.id)}>
                <Heart className="h-4 w-4 fill-rose-500 text-rose-500" /> Unfavorite
              </Button>
            </div>
            {selected.examples[0] && (
              <div className="rounded-2xl bg-primary-50 p-3 text-left">
                <div className="mb-1 flex items-center gap-1 text-xs font-medium text-primary-600">
                  <BookOpen className="h-3.5 w-3.5" /> Example
                </div>
                <p className="text-sm font-medium">{selected.examples[0].jp}</p>
                <p className="text-xs text-ink-400">{selected.examples[0].reading}</p>
                <p className="mt-1 text-xs text-ink-600">{selected.examples[0].en}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
