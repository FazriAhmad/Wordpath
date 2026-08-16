import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  Brain,
  Headphones,
  PenTool,
  Mic,
  Languages,
  Layers,
  Heart,
  Search,
  Trophy,
  BarChart3,
  AlertCircle,
  Settings,
  Flame,
  X,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProgressBar } from '../ui/ProgressBar';

const nav = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/study', icon: Brain, label: 'Spaced Repetition' },
  { to: '/kanji', icon: Languages, label: 'Kanji Learning' },
  { to: '/listening', icon: Headphones, label: 'Listening Quiz' },
  { to: '/writing', icon: PenTool, label: 'Writing Quiz' },
  { to: '/speaking', icon: Mic, label: 'Speaking' },
  { to: '/mistakes', icon: AlertCircle, label: 'Review Mistakes' },
  { to: '/vocabulary', icon: Search, label: 'Vocabulary' },
  { to: '/decks', icon: Layers, label: 'Custom Decks' },
  { to: '/favorites', icon: Heart, label: 'Favorites' },
  { to: '/stats', icon: BarChart3, label: 'Statistics' },
  { to: '/achievements', icon: Trophy, label: 'Achievements' },
  { to: '/personalized', icon: Sparkles, label: 'Personalized' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { profile, dueCount, mistakesQueue } = useApp();
  const location = useLocation();

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-ink-100 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl gradient-hero shadow-lg shadow-primary-200">
          <BookOpen className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-bold text-ink-900">NihongoMaster</h1>
          <p className="text-xs text-ink-400">JLPT Learning Platform</p>
        </div>
        <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 lg:hidden">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mx-4 mt-4 rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50 to-white p-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-ink-500">Level {profile.level}</p>
            <p className="text-sm font-semibold text-ink-800">{profile.name}</p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-orange-600">
            <Flame className="h-3.5 w-3.5" />
            <span className="text-xs font-bold">{profile.streak}</span>
          </div>
        </div>
        <div className="mt-2">
          <ProgressBar value={profile.xp} max={profile.level * 200 || 200} height="h-1.5" color="gradient-xp" />
          <p className="mt-1 text-[10px] text-ink-400">
            {profile.xp} / {profile.level * 200} XP
          </p>
        </div>
      </div>

      <nav className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {nav.map((item) => {
          const active = item.end ? location.pathname === '/' : location.pathname.startsWith(item.to);
          const badge =
            item.to === '/study'
              ? dueCount
              : item.to === '/mistakes'
                ? mistakesQueue.length
                : 0;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-ink-500 hover:bg-ink-50 hover:text-ink-800'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl bg-primary-50"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              <item.icon className={`relative z-10 h-4.5 w-4.5 shrink-0 ${active ? 'text-primary-600' : ''}`} />
              <span className="relative z-10 flex-1">{item.label}</span>
              {badge > 0 && (
                <span className="relative z-10 rounded-full bg-primary-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-ink-100 bg-white lg:block">{content}</aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-ink-900/40 backdrop-blur-sm lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 350, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl lg:hidden"
            >
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
