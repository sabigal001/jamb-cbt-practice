'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, BellOff, Flame, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MILESTONES = [3, 7, 14, 30, 60, 100];

export function StreakWidget() {
  const { user, notify } = useApp();
  const streak = user?.streakDays || 0;
  const lastPractice = user?.lastPracticeDate || null;
  const todayStr = new Date().toISOString().slice(0, 10);
  const completedToday = lastPractice === todayStr;

  const [reminderOn, setReminderOn] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setReminderOn(window.localStorage.getItem('lambda_streak_reminder') === '1');
    }
  }, []);

  const triggerHaptic = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([25, 40, 25]);
    }
  };

  const toggleReminder = async () => {
    triggerHaptic();
    if (reminderOn) {
      window.localStorage.setItem('lambda_streak_reminder', '0');
      setReminderOn(false);
      notify('Daily streak reminder paused.', 'info');
      return;
    }

    if (typeof window !== 'undefined' && 'Notification' in window) {
      const permission =
        Notification.permission === 'granted'
          ? 'granted'
          : await Notification.requestPermission().catch(() => 'denied');
      if (permission === 'granted') {
        new Notification('Lambda Streak Active 🔥', {
          body: `Keep your ${streak || 1}-day streak alive! Complete 1 quick drill today.`,
        });
      }
    }
    window.localStorage.setItem('lambda_streak_reminder', '1');
    setReminderOn(true);
    notify('Daily streak reminder enabled!', 'success');
  };

  const nextMilestone = MILESTONES.find((m) => m > streak) || streak + 30;
  const pct = Math.min(100, Math.round((streak / nextMilestone) * 100));

  // Highlight last `min(7, streak)` days ending today (0=Mon .. 6=Sun)
  const jsDay = new Date().getDay();
  const todayIdx = jsDay === 0 ? 6 : jsDay - 1;
  const activeSet = new Set<number>();
  const litCount = Math.min(7, Math.max(completedToday ? 1 : 0, streak));
  for (let i = 0; i < litCount; i += 1) {
    activeSet.add((todayIdx - i + 7) % 7);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="rounded-2xl border border-amber-200/80 dark:border-amber-500/25 bg-gradient-to-br from-amber-50 via-orange-50/60 to-white dark:from-[#1b1510] dark:via-[#171312] dark:to-[#121216] p-4 sm:p-5 space-y-4 overflow-hidden"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          onClick={triggerHaptic}
          className="flex items-center gap-3 cursor-pointer select-none min-w-0"
        >
          <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/25 shrink-0">
            <Flame className="w-7 h-7 text-white fill-white/90 animate-flame" />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white leading-none">
                {streak}
              </span>
              <span className="text-sm font-bold text-orange-600 dark:text-orange-400">
                day{streak === 1 ? '' : 's'} streak
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 truncate">
              {completedToday
                ? 'Locked in today. Come back tomorrow to level up!'
                : 'Complete 1 CBT drill today to keep your flame lit.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleReminder}
          title={reminderOn ? 'Disable daily reminder' : 'Enable daily reminder'}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
            reminderOn
              ? 'bg-orange-500 text-white border-orange-500'
              : 'bg-white/80 dark:bg-zinc-900 border-amber-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300'
          }`}
        >
          {reminderOn ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{reminderOn ? 'Reminder ON' : 'Remind me'}</span>
        </button>
      </div>

      {/* 7-day flame strip */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {DAYS.map((day, idx) => {
          const lit = activeSet.has(idx);
          const isToday = idx === todayIdx;
          return (
            <button
              key={idx}
              type="button"
              onClick={triggerHaptic}
              className={`flex flex-col items-center justify-center py-2 rounded-xl border text-[11px] font-bold transition-transform active:scale-95 ${
                lit
                  ? 'bg-gradient-to-b from-orange-500 to-amber-500 text-white border-orange-400 shadow-sm shadow-orange-500/20'
                  : isToday
                  ? 'bg-white dark:bg-zinc-900 border-dashed border-orange-400 text-orange-600 dark:text-orange-400'
                  : 'bg-white/70 dark:bg-zinc-900/60 border-slate-200/80 dark:border-zinc-800 text-slate-400'
              }`}
            >
              <Flame className={`w-3.5 h-3.5 mb-0.5 ${lit ? 'fill-white' : 'opacity-30'}`} />
              <span>{day}</span>
            </button>
          );
        })}
      </div>

      {/* Milestone progress & quick CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500" />
              Next milestone: {nextMilestone} days
            </span>
            <span>{pct}%</span>
          </div>
          <div className="h-2 rounded-full bg-amber-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        {!completedToday && (
          <Link
            href="/mock-exam"
            onClick={triggerHaptic}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-sm transition-colors shrink-0"
          >
            Extend Streak
          </Link>
        )}
      </div>
    </motion.section>
  );
}
