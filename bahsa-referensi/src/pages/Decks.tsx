import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, Plus, Trash2, BookOpen, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary, DECK_COLORS, JLPT_LEVELS } from '../lib/data';
import type { JLPTLevel, SRSRating } from '../lib/types';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Dropdown } from '../components/ui/Dropdown';
import { Flashcard } from '../components/study/Flashcard';
import { useToast } from '../components/ui/Toast';
import { ProgressBar } from '../components/ui/ProgressBar';

export function Decks() {
  const { customDecks, createDeck, deleteDeck, reviewCard, recordSession } = useApp();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(DECK_COLORS[0]);
  const [filterLevel, setFilterLevel] = useState<JLPTLevel | 'ALL'>('N5');
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [studyDeckId, setStudyDeckId] = useState<string | null>(null);
  const [studyIndex, setStudyIndex] = useState(0);
  const [stats, setStats] = useState({ correct: 0, xp: 0 });

  const vocab = useMemo(() => getVocabulary(), []);
  const available = useMemo(() => {
    return filterLevel === 'ALL' ? vocab : vocab.filter((c) => c.jlpt === filterLevel);
  }, [vocab, filterLevel]);

  const studyingDeck = customDecks.find((d) => d.id === studyDeckId);
  const studyCards = useMemo(() => {
    if (!studyingDeck) return [];
    return studyingDeck.cardIds.map((id) => vocab.find((v) => v.id === id)).filter(Boolean) as typeof vocab;
  }, [studyingDeck, vocab]);

  const handleCreate = () => {
    if (!name.trim()) {
      toast({ type: 'warning', title: 'Name required' });
      return;
    }
    if (selectedCards.length === 0) {
      toast({ type: 'warning', title: 'Select at least one card' });
      return;
    }
    createDeck({
      name: name.trim(),
      description: description.trim() || 'Custom study deck',
      cardIds: selectedCards,
      color,
      icon: '📚',
    });
    setShowCreate(false);
    setName('');
    setDescription('');
    setSelectedCards([]);
  };

  const toggleCard = (id: string) => {
    setSelectedCards((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleRate = (rating: SRSRating) => {
    const card = studyCards[studyIndex];
    if (!card) return;
    reviewCard(card.id, rating);
    const ok = rating !== 'again';
    const xp = ok ? 10 : 2;
    const newStats = { correct: stats.correct + (ok ? 1 : 0), xp: stats.xp + xp };
    setStats(newStats);
    if (studyIndex + 1 >= studyCards.length) {
      recordSession({
        cards: studyCards.length,
        correct: newStats.correct,
        incorrect: studyCards.length - newStats.correct,
        xp: newStats.xp,
        minutes: 1,
      });
      setStudyDeckId(null);
      toast({ type: 'success', title: 'Deck complete!', message: `+${newStats.xp} XP` });
    } else {
      setStudyIndex((i) => i + 1);
    }
  };

  if (studyDeckId && studyCards[studyIndex]) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => setStudyDeckId(null)}>
            Exit
          </Button>
          <span className="text-sm text-ink-500">
            {studyIndex + 1}/{studyCards.length}
          </span>
        </div>
        <ProgressBar value={studyIndex} max={studyCards.length} className="mb-6" color="bg-primary-500" />
        <Flashcard card={studyCards[studyIndex]} onRate={handleRate} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Custom Decks</h2>
            <p className="text-sm text-ink-500">Build your own study sets</p>
          </div>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" /> New Deck
        </Button>
      </div>

      {customDecks.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-200 bg-white py-16 text-center">
          <Layers className="mx-auto h-10 w-10 text-ink-300" />
          <p className="mt-3 font-semibold text-ink-700">No custom decks yet</p>
          <p className="mt-1 text-sm text-ink-400">Create a deck to group cards for focused study</p>
          <Button className="mt-4" onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" /> Create Deck
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {customDecks.map((deck, i) => (
            <motion.div
              key={deck.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="overflow-hidden rounded-3xl border border-ink-100 bg-white card-shadow"
            >
              <div className="h-2" style={{ background: deck.color }} />
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-2xl">{deck.icon}</p>
                    <h3 className="mt-1 font-bold text-ink-900">{deck.name}</h3>
                    <p className="mt-0.5 text-sm text-ink-400">{deck.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteDeck(deck.id)}
                    className="rounded-lg p-2 text-ink-400 hover:bg-rose-50 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs text-ink-500">
                  <BookOpen className="h-3.5 w-3.5" />
                  {deck.cardIds.length} cards
                </div>
                <Button
                  className="mt-4 w-full"
                  size="sm"
                  disabled={deck.cardIds.length === 0}
                  onClick={() => {
                    setStudyDeckId(deck.id);
                    setStudyIndex(0);
                    setStats({ correct: 0, xp: 0 });
                  }}
                >
                  <Play className="h-4 w-4" /> Study Deck
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Custom Deck" size="lg">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-500">Deck Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Food Vocabulary"
              className="w-full rounded-xl border border-ink-200 px-4 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-500">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              className="w-full rounded-xl border border-ink-200 px-4 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-500">Color</label>
            <div className="flex flex-wrap gap-2">
              {DECK_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-8 w-8 rounded-full transition ${color === c ? 'ring-2 ring-offset-2 ring-ink-400' : ''}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-medium text-ink-500">Select Cards ({selectedCards.length})</label>
              <Dropdown
                value={filterLevel}
                onChange={(v) => setFilterLevel(v as JLPTLevel | 'ALL')}
                options={[
                  { value: 'ALL', label: 'All' },
                  ...JLPT_LEVELS.map((l) => ({ value: l, label: l })),
                ]}
                className="w-28"
                size="sm"
              />
            </div>
            <div className="max-h-56 space-y-1 overflow-auto rounded-xl border border-ink-100 p-2">
              {available.map((c) => (
                <label
                  key={c.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm transition hover:bg-ink-50 ${
                    selectedCards.includes(c.id) ? 'bg-primary-50' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedCards.includes(c.id)}
                    onChange={() => toggleCard(c.id)}
                    className="rounded border-ink-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="kanji-display w-10 text-base">{c.word}</span>
                  <span className="flex-1 truncate text-ink-600">{c.meaning}</span>
                  <span className="text-xs text-ink-400">{c.jlpt}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleCreate}>
              Create Deck
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
