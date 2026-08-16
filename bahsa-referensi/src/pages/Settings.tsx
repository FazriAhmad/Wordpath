import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Bell, User, Target, RotateCcw, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { JLPT_LEVELS, JLPT_INFO } from '../lib/data';
import type { JLPTLevel } from '../lib/types';
import { Dropdown } from '../components/ui/Dropdown';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import { Modal } from '../components/ui/Modal';

export function Settings() {
  const { profile, updateProfile, resetAll } = useApp();
  const { toast } = useToast();
  const [name, setName] = useState(profile.name);
  const [dailyGoal, setDailyGoal] = useState(profile.dailyGoal);
  const [reminderTime, setReminderTime] = useState(profile.reminderTime);
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setDailyGoal(profile.dailyGoal);
    setReminderTime(profile.reminderTime);
  }, [profile]);

  // Simple reminder check while app is open
  useEffect(() => {
    if (!profile.reminderEnabled) return;
    const interval = setInterval(() => {
      const now = new Date();
      const [h, m] = profile.reminderTime.split(':').map(Number);
      if (now.getHours() === h && now.getMinutes() === m && now.getSeconds() < 5) {
        toast({
          type: 'info',
          title: 'Study Reminder! 📚',
          message: `Time to practice Japanese — ${profile.dailyGoal} cards today!`,
          duration: 6000,
        });
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('NihongoMaster Reminder', {
            body: `Time to study! Goal: ${profile.dailyGoal} cards`,
          });
        }
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [profile.reminderEnabled, profile.reminderTime, profile.dailyGoal, toast]);

  const saveProfile = () => {
    updateProfile({
      name: name.trim() || 'Learner',
      dailyGoal: Math.max(5, Math.min(100, dailyGoal)),
      reminderTime,
    });
    toast({ type: 'success', title: 'Settings saved' });
  };

  const toggleReminder = async () => {
    const next = !profile.reminderEnabled;
    if (next && 'Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    updateProfile({ reminderEnabled: next });
    toast({
      type: 'info',
      title: next ? 'Reminders enabled' : 'Reminders disabled',
      message: next ? `You'll be reminded at ${profile.reminderTime}` : undefined,
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-100 text-ink-600">
          <SettingsIcon className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Settings</h2>
          <p className="text-sm text-ink-500">Profile, goals & study reminders</p>
        </div>
      </div>

      {/* Profile */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-ink-100 bg-white p-5 card-shadow"
      >
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-800">
          <User className="h-4 w-4 text-primary-500" /> Profile
        </div>
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-500">Display Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-ink-200 px-4 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-ink-50 p-3">
              <p className="text-xs text-ink-400">Level</p>
              <p className="text-xl font-bold text-ink-800">{profile.level}</p>
            </div>
            <div className="rounded-xl bg-ink-50 p-3">
              <p className="text-xs text-ink-400">Total XP</p>
              <p className="text-xl font-bold text-ink-800">{profile.totalXp}</p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Goals */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-3xl border border-ink-100 bg-white p-5 card-shadow"
      >
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-800">
          <Target className="h-4 w-4 text-primary-500" /> Learning Goals
        </div>
        <div className="space-y-4">
          <Dropdown
            label="JLPT Goal"
            value={profile.jlptGoal}
            onChange={(v) => updateProfile({ jlptGoal: v as JLPTLevel })}
            options={JLPT_LEVELS.map((l) => ({
              value: l,
              label: JLPT_INFO[l].name,
              description: JLPT_INFO[l].description,
            }))}
          />
          <Dropdown
            label="Preferred Study Mode"
            value={profile.preferredMode}
            onChange={(v) =>
              updateProfile({
                preferredMode: v as typeof profile.preferredMode,
              })
            }
            options={[
              { value: 'balanced', label: 'Balanced', description: 'Mix of all modes' },
              { value: 'vocab', label: 'Vocabulary Focus' },
              { value: 'kanji', label: 'Kanji Focus' },
              { value: 'listening', label: 'Listening Focus' },
              { value: 'writing', label: 'Writing Focus' },
            ]}
          />
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-500">Daily Card Goal</label>
            <input
              type="number"
              min={5}
              max={100}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full rounded-xl border border-ink-200 px-4 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>
        </div>
      </motion.section>

      {/* Reminders */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-3xl border border-ink-100 bg-white p-5 card-shadow"
      >
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-800">
          <Bell className="h-4 w-4 text-primary-500" /> Study Reminder
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-ink-50 p-4">
          <div className="flex items-center gap-3">
            <div className={`rounded-xl p-2 ${profile.reminderEnabled ? 'bg-sky-100 text-sky-600' : 'bg-ink-200 text-ink-500'}`}>
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-ink-800">Daily reminder</p>
              <p className="text-xs text-ink-400">
                {profile.reminderEnabled ? `Active at ${profile.reminderTime}` : 'Currently off'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleReminder}
            className={`relative h-7 w-12 rounded-full transition ${
              profile.reminderEnabled ? 'bg-primary-500' : 'bg-ink-300'
            }`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${
                profile.reminderEnabled ? 'left-5.5 translate-x-0 left-[22px]' : 'left-0.5'
              }`}
            />
          </button>
        </div>
        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-medium text-ink-500">Reminder Time</label>
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="w-full rounded-xl border border-ink-200 px-4 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
        </div>
      </motion.section>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button className="flex-1" onClick={saveProfile}>
          Save Settings
        </Button>
        <Button variant="outline" className="flex-1 !text-rose-600 !border-rose-200 hover:!bg-rose-50" onClick={() => setShowReset(true)}>
          <RotateCcw className="h-4 w-4" /> Reset All Progress
        </Button>
      </div>

      <Modal open={showReset} onClose={() => setShowReset(false)} title="Reset Progress?" size="sm">
        <p className="text-sm text-ink-600">
          This will permanently delete all your study progress, XP, streaks, decks, and achievements. This cannot be undone.
        </p>
        <div className="mt-5 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => setShowReset(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              resetAll();
              setShowReset(false);
            }}
          >
            Reset Everything
          </Button>
        </div>
      </Modal>
    </div>
  );
}
