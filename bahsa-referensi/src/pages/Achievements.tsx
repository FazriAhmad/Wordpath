import { motion } from 'framer-motion';
import { Trophy, Lock, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACHIEVEMENTS } from '../lib/data';

export function Achievements() {
  const { profile } = useApp();
  const unlocked = new Set(profile.unlockedAchievements);
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlocked.has(a.id)).length;
  const totalXpFromAch = ACHIEVEMENTS.filter((a) => unlocked.has(a.id)).reduce((s, a) => s + a.xpReward, 0);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-3xl gradient-hero p-6 text-white shadow-xl shadow-primary-200 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <Trophy className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Achievements</h2>
              <p className="text-sm text-white/75">Unlock badges as you learn</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="rounded-2xl bg-white/15 px-4 py-2 text-center backdrop-blur">
              <p className="text-2xl font-bold">
                {unlockedCount}/{ACHIEVEMENTS.length}
              </p>
              <p className="text-xs text-white/70">Unlocked</p>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-2 text-center backdrop-blur">
              <p className="text-2xl font-bold">{totalXpFromAch}</p>
              <p className="text-xs text-white/70">Bonus XP</p>
            </div>
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
          <motion.div
            className="h-full rounded-full bg-white"
            initial={{ width: 0 }}
            animate={{ width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {ACHIEVEMENTS.map((ach, i) => {
          const isUnlocked = unlocked.has(ach.id);
          return (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`relative overflow-hidden rounded-2xl border p-4 transition card-shadow ${
                isUnlocked
                  ? 'border-amber-200 bg-gradient-to-br from-amber-50 to-white'
                  : 'border-ink-100 bg-white opacity-75'
              }`}
            >
              {isUnlocked && (
                <div className="absolute right-3 top-3">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                </div>
              )}
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                    isUnlocked ? 'bg-white shadow-md' : 'bg-ink-100'
                  }`}
                >
                  {isUnlocked ? (
                    <img src={ach.icon} alt="" className="h-8 w-8 object-contain" />
                  ) : (
                    <Lock className="h-5 w-5 text-ink-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className={`font-semibold ${isUnlocked ? 'text-ink-900' : 'text-ink-500'}`}>{ach.title}</h3>
                  <p className="mt-0.5 text-xs text-ink-400">{ach.description}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isUnlocked ? 'bg-amber-100 text-amber-700' : 'bg-ink-100 text-ink-500'
                      }`}
                    >
                      +{ach.xpReward} XP
                    </span>
                    {isUnlocked && (
                      <span className="text-[10px] font-medium text-emerald-600">Unlocked</span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
