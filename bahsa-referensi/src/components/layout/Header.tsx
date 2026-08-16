import { Menu, Bell, Flame, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { motion } from 'framer-motion';

interface HeaderProps {
  onMenu: () => void;
  title?: string;
}

export function Header({ onMenu, title }: HeaderProps) {
  const { profile, todayStudied } = useApp();
  const goalPct = Math.min(100, (todayStudied / profile.dailyGoal) * 100);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-ink-100 bg-white/80 px-4 py-3 backdrop-blur-lg sm:px-6">
      <button
        type="button"
        onClick={onMenu}
        className="rounded-xl p-2 text-ink-600 transition hover:bg-ink-100 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1">
        {title && <h2 className="truncate text-lg font-semibold text-ink-900">{title}</h2>}
      </div>

      <div className="hidden items-center gap-3 sm:flex">
        <div className="flex items-center gap-2 rounded-full bg-ink-50 px-3 py-1.5">
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-ink-200">
            <motion.div
              className="h-full rounded-full bg-emerald-500"
              animate={{ width: `${goalPct}%` }}
            />
          </div>
          <span className="text-xs font-medium text-ink-600">
            {todayStudied}/{profile.dailyGoal}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1.5 text-amber-700">
        <Zap className="h-3.5 w-3.5" />
        <span className="text-xs font-bold">{profile.totalXp} XP</span>
      </div>

      <div className="flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1.5 text-orange-600">
        <Flame className="h-3.5 w-3.5" />
        <span className="text-xs font-bold">{profile.streak}</span>
      </div>

      {profile.reminderEnabled && (
        <div className="hidden rounded-full bg-sky-50 p-2 text-sky-600 sm:block" title={`Reminder at ${profile.reminderTime}`}>
          <Bell className="h-4 w-4" />
        </div>
      )}
    </header>
  );
}
