import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain,
  Flame,
  Target,
  Trophy,
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  Languages,
  AlertCircle,
  Sparkles,
  TrendingUp,
  Zap,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary, JLPT_INFO, MASTERY_COLORS, MASTERY_LABELS } from '../lib/data';
import { getMasteryStats } from '../lib/srs';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';

const quickActions = [
  { to: '/study', icon: Brain, label: 'Study SRS', color: 'from-rose-500 to-pink-600', desc: 'Spaced repetition' },
  { to: '/listening', icon: Headphones, label: 'Listening', color: 'from-violet-500 to-purple-600', desc: 'Audio quiz' },
  { to: '/writing', icon: PenTool, label: 'Writing', color: 'from-sky-500 to-blue-600', desc: 'Type readings' },
  { to: '/speaking', icon: Mic, label: 'Speaking', color: 'from-amber-500 to-orange-600', desc: 'Pronunciation' },
  { to: '/kanji', icon: Languages, label: 'Kanji', color: 'from-emerald-500 to-teal-600', desc: 'Learn characters' },
  { to: '/personalized', icon: Sparkles, label: 'For You', color: 'from-fuchsia-500 to-pink-600', desc: 'Personalized' },
];

export function Dashboard() {
  const { profile, cardProgress, dueCount, masteredCount, mistakesQueue, todayStudied, favoriteIds } = useApp();
  const vocab = getVocabulary();
  const mastery = getMasteryStats(cardProgress);
  const accuracy =
    profile.totalCorrect + profile.totalIncorrect > 0
      ? Math.round((profile.totalCorrect / (profile.totalCorrect + profile.totalIncorrect)) * 100)
      : 0;

  const goalPct = Math.min(100, (todayStudied / profile.dailyGoal) * 100);
  const jlptInfo = JLPT_INFO[profile.jlptGoal];

  const recentHistory = [...profile.studyHistory].slice(-7);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl gradient-hero p-6 text-white shadow-xl shadow-primary-200 sm:p-8"
      >
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute -bottom-12 right-20 h-32 w-32 rounded-full bg-white/10" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-white/80">こんにちは, {profile.name}! 👋</p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Ready to level up your Japanese?</h2>
            <p className="mt-2 max-w-md text-sm text-white/75">
              Goal: {jlptInfo.name} · {dueCount} cards due · Keep your {profile.streak}-day streak alive!
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/study">
                <Button className="!bg-white !text-primary-700 hover:!bg-primary-50">
                  Start Studying <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/mistakes">
                <Button variant="outline" className="!border-white/40 !bg-white/10 !text-white hover:!bg-white/20">
                  Review Mistakes ({mistakesQueue.length})
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            {[
              { icon: Flame, label: 'Streak', value: `${profile.streak}d` },
              { icon: Zap, label: 'Level', value: profile.level },
              { icon: Target, label: 'Today', value: `${todayStudied}/${profile.dailyGoal}` },
              { icon: Trophy, label: 'Mastered', value: masteredCount },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">
                <s.icon className="h-4 w-4 text-white/80" />
                <p className="mt-1 text-xl font-bold">{s.value}</p>
                <p className="text-xs text-white/70">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-6">
          <div className="mb-1 flex justify-between text-xs text-white/80">
            <span>Daily goal progress</span>
            <span>{Math.round(goalPct)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/20">
            <motion.div
              className="h-full rounded-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: `${goalPct}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>
        </div>
      </motion.section>

      {/* Quick actions */}
      <section>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-400">Quick Start</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {quickActions.map((a, i) => (
            <motion.div
              key={a.to}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={a.to}
                className="group flex flex-col items-center rounded-2xl border border-ink-100 bg-white p-4 text-center transition hover:border-primary-200 hover:shadow-lg card-shadow"
              >
                <div className={`mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${a.color} text-white shadow-md transition group-hover:scale-110`}>
                  <a.icon className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold text-ink-800">{a.label}</p>
                <p className="text-[11px] text-ink-400">{a.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Stats cards */}
        <section className="space-y-4 lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                label: 'Total Studied',
                value: profile.totalCardsStudied,
                icon: BookOpen,
                color: 'text-sky-600 bg-sky-50',
              },
              {
                label: 'Accuracy',
                value: `${accuracy}%`,
                icon: TrendingUp,
                color: 'text-emerald-600 bg-emerald-50',
              },
              {
                label: 'Favorites',
                value: favoriteIds.length,
                icon: Trophy,
                color: 'text-amber-600 bg-amber-50',
              },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-ink-100 bg-white p-4 card-shadow">
                <div className={`inline-flex rounded-xl p-2 ${s.color}`}>
                  <s.icon className="h-4 w-4" />
                </div>
                <p className="mt-3 text-2xl font-bold text-ink-900">{s.value}</p>
                <p className="text-xs text-ink-400">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Mastery breakdown */}
          <div className="rounded-2xl border border-ink-100 bg-white p-5 card-shadow">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-ink-900">Mastery per Card</h3>
              <span className="text-xs text-ink-400">{vocab.length} total cards</span>
            </div>
            <div className="space-y-2.5">
              {MASTERY_LABELS.map((label, i) => {
                const count = mastery[i] || 0;
                const unstudied = i === 0 ? vocab.length - Object.keys(cardProgress).length + count : count;
                const display = i === 0 ? Math.max(count, vocab.length - Object.keys(cardProgress).length + (mastery[0] || 0)) : count;
                // simpler: new = cards without progress + mastery 0
                const val =
                  i === 0
                    ? vocab.filter((c) => !cardProgress[c.id] || cardProgress[c.id].mastery === 0).length
                    : count;
                void unstudied;
                void display;
                return (
                  <div key={label} className="flex items-center gap-3">
                    <span className="w-20 text-xs text-ink-500">{label}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink-100">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: MASTERY_COLORS[i] }}
                        initial={{ width: 0 }}
                        animate={{ width: `${(val / vocab.length) * 100}%` }}
                        transition={{ delay: 0.1 * i, duration: 0.5 }}
                      />
                    </div>
                    <span className="w-8 text-right text-xs font-medium text-ink-600">{val}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly chart */}
          <div className="rounded-2xl border border-ink-100 bg-white p-5 card-shadow">
            <h3 className="mb-4 font-semibold text-ink-900">Last 7 Days Activity</h3>
            {recentHistory.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-400">Start studying to see your activity chart</p>
            ) : (
              <div className="flex h-36 items-end gap-2">
                {Array.from({ length: 7 }).map((_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (6 - i));
                  const key = d.toISOString().slice(0, 10);
                  const session = recentHistory.find((s) => s.date === key);
                  const cards = session?.cardsStudied || 0;
                  const max = Math.max(...recentHistory.map((s) => s.cardsStudied), 1);
                  const h = cards === 0 ? 4 : Math.max(12, (cards / max) * 120);
                  return (
                    <div key={key} className="flex flex-1 flex-col items-center gap-1">
                      <span className="text-[10px] font-medium text-ink-500">{cards || ''}</span>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: h }}
                        transition={{ delay: i * 0.05 }}
                        className="w-full rounded-t-lg bg-gradient-to-t from-primary-600 to-primary-400"
                      />
                      <span className="text-[10px] text-ink-400">
                        {d.toLocaleDateString('en', { weekday: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Side panel */}
        <section className="space-y-4">
          <div className="rounded-2xl border border-ink-100 bg-white p-5 card-shadow">
            <h3 className="mb-3 font-semibold text-ink-900">XP Progress</h3>
            <div className="mb-2 flex items-end justify-between">
              <span className="text-3xl font-bold text-ink-900">Lv.{profile.level}</span>
              <span className="text-xs text-ink-400">{profile.totalXp} total XP</span>
            </div>
            <ProgressBar value={profile.xp} max={profile.level * 200} color="gradient-xp" height="h-3" />
            <p className="mt-2 text-xs text-ink-400">
              {profile.level * 200 - profile.xp} XP to level {profile.level + 1}
            </p>
          </div>

          <div className="rounded-2xl border border-ink-100 bg-white p-5 card-shadow">
            <h3 className="mb-3 font-semibold text-ink-900">JLPT Goal</h3>
            <div
              className="rounded-2xl p-4 text-white"
              style={{ background: `linear-gradient(135deg, ${jlptInfo.color}, ${jlptInfo.color}cc)` }}
            >
              <p className="text-lg font-bold">{jlptInfo.name}</p>
              <p className="mt-1 text-xs text-white/80">{jlptInfo.description}</p>
              <p className="mt-2 text-xs font-medium">{jlptInfo.words}</p>
            </div>
            <Link to="/settings" className="mt-3 block text-center text-xs font-medium text-primary-600 hover:underline">
              Change goal in settings
            </Link>
          </div>

          <div className="rounded-2xl border border-ink-100 bg-white p-5 card-shadow">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-ink-900">Needs Review</h3>
              <AlertCircle className="h-4 w-4 text-rose-400" />
            </div>
            {mistakesQueue.length === 0 ? (
              <p className="text-sm text-ink-400">No mistakes to review. Great job! 🎉</p>
            ) : (
              <>
                <p className="text-3xl font-bold text-rose-600">{mistakesQueue.length}</p>
                <p className="text-xs text-ink-400">cards with recent mistakes</p>
                <Link to="/mistakes">
                  <Button size="sm" variant="outline" className="mt-3 w-full">
                    Review Now
                  </Button>
                </Link>
              </>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl card-shadow">
            <img src="/images/hero-japan.jpg" alt="Japan" className="h-36 w-full object-cover" />
            <div className="bg-white p-4">
              <p className="text-sm font-semibold text-ink-800">Continue your journey</p>
              <p className="mt-0.5 text-xs text-ink-400">Consistency beats intensity. Study a little every day.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
