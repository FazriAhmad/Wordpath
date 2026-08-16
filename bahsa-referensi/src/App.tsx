import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Study } from './pages/Study';
import { Listening } from './pages/Listening';
import { Writing } from './pages/Writing';
import { Speaking } from './pages/Speaking';
import { Kanji } from './pages/Kanji';
import { Mistakes } from './pages/Mistakes';
import { Vocabulary } from './pages/Vocabulary';
import { Decks } from './pages/Decks';
import { Favorites } from './pages/Favorites';
import { Stats } from './pages/Stats';
import { Achievements } from './pages/Achievements';
import { Personalized } from './pages/Personalized';
import { Settings } from './pages/Settings';
import { useEffect } from 'react';
import { preloadVoices } from './lib/audio';

function AppInner() {
  useEffect(() => {
    preloadVoices();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="study" element={<Study />} />
          <Route path="listening" element={<Listening />} />
          <Route path="writing" element={<Writing />} />
          <Route path="speaking" element={<Speaking />} />
          <Route path="kanji" element={<Kanji />} />
          <Route path="mistakes" element={<Mistakes />} />
          <Route path="vocabulary" element={<Vocabulary />} />
          <Route path="decks" element={<Decks />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="stats" element={<Stats />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="personalized" element={<Personalized />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <AppInner />
      </AppProvider>
    </ToastProvider>
  );
}
