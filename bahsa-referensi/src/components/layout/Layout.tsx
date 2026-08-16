import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { motion } from 'framer-motion';

const titles: Record<string, string> = {
  '/': 'Learning Dashboard',
  '/study': 'Spaced Repetition',
  '/kanji': 'Kanji Learning',
  '/listening': 'Listening Quiz',
  '/writing': 'Writing Quiz',
  '/speaking': 'Speaking Practice',
  '/mistakes': 'Review Mistakes',
  '/vocabulary': 'Vocabulary Search',
  '/decks': 'Custom Decks',
  '/favorites': 'Favorites',
  '/stats': 'Study Statistics',
  '/achievements': 'Achievements',
  '/personalized': 'Personalized Learning',
  '/settings': 'Settings & Reminders',
};

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title = titles[location.pathname] || 'NihongoMaster';

  return (
    <div className="flex min-h-screen bg-ink-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenu={() => setSidebarOpen(true)} title={title} />
        <main className="flex-1 overflow-auto p-4 sm:p-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
