import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Flame, Target, Clock, TrendingUp, BookOpen, Zap, Award } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getVocabulary, MASTERY_COLORS, MASTERY_LABELS, JLPT_LEVELS } from '../lib/data';
import { getMasteryStats } from '../lib/srs';
import { ProgressBar } from '../components/ui/ProgressBar';

export function Stats() {
  const { profile, cardProgress, masteredCount, dueCount, todayStudied } = useApp();
  const vocab = useMemo(() => getVocabulary(), []);
  const mastery = getMasteryStats(cardProgress);

  const accuracy =
    profile.totalCorrect + profile.totalIncorrect > 0
      ? Math.round((profile.totalCorrect / (profile.totalCorrect + profile.totalIncorrect)) * 100)
      : 0;

  const totalMinutes = profile.studyHistory.reduce((s, h) => s + h.minutesStudied, 0);
  const totalXpHistory = profile.studyHistory.reduce((s, h) => s + h.xpEarned, 0);

  const last14 = useMemo(() => {
    return Array.from({ length: 14 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      const key = d.toISOString().slice(0, 10);
      const session = profile.studyHistory.find((s) => s.date === key);
      return {
        date: key,
        label: d.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
        cards: session?.cardsStudied || 0,
        xp: session?.xpEarned || 0,
        minutes: session?.minutesStudied || 0,
      };
    });
  }, [profile.studyHistory]);

  const maxCards = Math.max(...last14.map((d) => d.cards), 1);

  const jlptBreakdown = JLPT_LEVELS.map((level) => {
    const cards = vocab.filter((c) => c.jlpt === level);
    const studied = cards.filter((c) => cardProgress[c.id] && cardProgress[c.id].correctCount + cardProgress[c.id].incorrectCount > 0);
    const mastered = cards.filter((c) => cardProgress[c.id]?.mastery >= 5);
    return { level, total: cards.length, studied: studied.length, mastered: mastered.length };
  });

  const stats = [
    { icon: BookOpen, label: 'Cards Studied', value: profile.totalCardsStudied, color: 'bg-sky-50 text-sky-600' },
    { icon: Target, label: 'Accuracy', value: `${accuracy}%`, color: 'bg-emerald-50 text-emerald-600' },
    { icon: Flame, label: 'Current Streak', value: `${profile.streak}d`, color: 'bg-orange-50 text-orange-600' },
    { icon: Award, label: 'Longest Streak', value: `${profile.longestStreak}d`, color: 'bg-amber-50 text-amber-600' },
    { icon: Zap, label: 'Total XP', value: profile.totalXp, color: 'bg-yellow-50 text-yellow-600' },
    { icon: TrendingUp, label: 'Level', value: profile.level, color: 'bg-violet-50 text-violet-600' },
    { icon: Clock, label: 'Study Minutes', value: totalMinutes, color: 'bg-rose-50 text-rose-600' },
    { icon: BarChart3, label: 'Mastered', value: masteredCount, color: 'bg-teal-50 text-teal-600' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
          <BarChart3 className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Study Statistics</h2>
          <p className="text-sm text-ink-500">Track your learning progress over time</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="rounded-2xl border border-ink-100 bg-white p-4 card-shadow"
          >
            <div className={`inline-flex rounded-xl p-2 ${s.color}`}>
              <s.icon className="h-4 w-4" />
            </div>
            <p className="mt-3 text-2xl font-bold text-ink-900">{s.value}</p>
            <p className="text-xs text-ink-400">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Activity chart */}
        <div className="rounded-3xl border border-ink-100 bg-white p-5 card-shadow">
          <h3 className="mb-4 font-semibold text-ink-900">14-Day Activity</h3>
          <div className="flex h-44 items-end gap-1.5">
            {last14.map((d, i) => (
              <div key={d.date} className="group relative flex flex-1 flex-col items-center">
                <div className="pointer-events-none absolute -top-8 hidden rounded bg-ink-800 px-1.5 py-0.5 text-[10px] text-white group-hover:block">
                  {d.cards} cards
                </div>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: d.cards === 0 ? 4 : Math.max(8, (d.cards / maxCards) * 140) }}
                  transition={{ delay: i * 0.03 }}
                  className={`w-full rounded-t-md ${d.cards > 0 ? 'bg-gradient-to-t from-primary-600 to-primary-400' : 'bg-ink-100'}`}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-ink-400">
            <span>{last14[0]?.label}</span>
            <span>{last14[last14.length - 1]?.label}</span>
          </div>
        </div>

        {/* Mastery */}
        <div className="rounded-3xl border border-ink-100 bg-white p-5 card-shadow">
          <h3 className="mb-4 font-semibold text-ink-900">Mastery Distribution</h3>
          <div className="space-y-3">
            {MASTERY_LABELS.map((label, i) => {
              const val =
                i === 0
                  ? vocab.filter((c) => !cardProgress[c.id] || cardProgress[c.id].mastery === 0).length
                  : mastery[i] || 0;
              return (
                <div key={label}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-ink-600">{label}</span>
                    <span className="font-medium text-ink-800">{val}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-ink-100">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: MASTERY_COLORS[i] }}
                      initial={{ width: 0 }}
                      animate={{ width: `${(val / Math.max(vocab.length, 1)) * 100}%` }}
                      transition={{ delay: 0.05 * i, duration: 0.5 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* JLPT breakdown */}
        <div className="rounded-3xl border border-ink-100 bg-white p-5 card-shadow">
          <h3 className="mb-4 font-semibold text-ink-900">JLPT Progress</h3>
          <div className="space-y-4">
            {jlptBreakdown.map((j) => (
              <div key={j.level}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink-700">{j.level}</span>
                  <span className="text-xs text-ink-400">
                    {j.studied}/{j.total} studied · {j.mastered} mastered
                  </span>
                </div>
                <ProgressBar
                  value={j.studied}
                  max={Math.max(j.total, 1)}
                  color="bg-primary-500"
                  height="h-2"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Today + XP */}
        <div className="space-y-4">
          <div className="rounded-3xl border border-ink-100 bg-white p-5 card-shadow">
            <h3 className="mb-3 font-semibold text-ink-900">Today's Goal</h3>
            <div className="flex items-end justify-between">
              <p className="text-3xl font-bold text-ink-900">
                {todayStudied}
                <span className="text-lg font-normal text-ink-400">/{profile.dailyGoal}</span>
              </p>
              <p className="text-sm text-ink-400">{Math.min(100, Math.round((todayStudied / profile.dailyGoal) * 100))}%</p>
            </div>
            <ProgressBar value={todayStudied} max={profile.dailyGoal} className="mt-3" color="gradient-xp" height="h-3" />
          </div>

          <div className="rounded-3xl border border-ink-100 bg-white p-5 card-shadow">
            <h3 className="mb-3 font-semibold text-ink-900">XP Overview</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-amber-50 p-3">
                <p className="text-xs text-amber-600">Session XP</p>
                <p className="text-xl font-bold text-amber-700">{totalXpHistory}</p>
              </div>
              <div className="rounded-xl bg-primary-50 p-3">
                <p className="text-xs text-primary-600">Cards Due</p>
                <p className="text-xl font-bold text-primary-700">{dueCount}</p>
              </div>
            </div>
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-xs text-ink-500">
                <span>Level {profile.level}</span>
                <span>
                  {profile.xp}/{profile.level * 200}
                </span>
              </div>
              <ProgressBar value={profile.xp} max={profile.level * 200} color="gradient-xp" />
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl card-shadow">
            <img src="/images/study-desk.jpg" alt="Study" className="h-32 w-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  );
}
