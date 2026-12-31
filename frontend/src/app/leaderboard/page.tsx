'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Award, Flame, Trophy, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { INITIAL_ACHIEVEMENTS } from '@/core/mock-data';
import { LeaderboardService } from '@/core/services';
import { apiRequest } from '@/core/services/backendClient';
import type { LeaderboardEntry } from '@/core/types';

const SCOPES: { id: 'global' | 'weekly' | 'monthly' | 'school' | 'friends'; label: string }[] = [
  { id: 'global', label: 'Global' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'school', label: 'School' },
  { id: 'friends', label: 'Friends' },
];

export default function LeaderboardPage() {
  const { user, attempts, bookmarks } = useApp();
  const [scope, setScope] = useState<'global' | 'weekly' | 'monthly' | 'school' | 'friends'>('weekly');
  const [selected, setSelected] = useState<LeaderboardEntry | null>(null);
  const [liveEntries, setLiveEntries] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    void apiRequest<{ entries: LeaderboardEntry[] }>('/api/v2/leaderboard/').then((res) => {
      if (res?.entries && res.entries.length > 0) {
        setLiveEntries(res.entries);
      }
    });
  }, []);

  const entries = useMemo(() => {
    if (liveEntries && liveEntries.length > 0) return liveEntries;
    return LeaderboardService.getEntries(scope, user);
  }, [liveEntries, scope, user]);

  const achievements = useMemo(() => {
    const bestScore = attempts.reduce((max, a) => Math.max(max, a.percentage), 0);
    return INITIAL_ACHIEVEMENTS.map((ach) => {
      if (ach.id === 'ach_first_mock') {
        return { ...ach, progress: Math.min(1, attempts.length), unlocked: attempts.length >= 1 };
      }
      if (ach.id === 'ach_streak_7') {
        const p = user?.streakDays || 1;
        return { ...ach, progress: Math.min(7, p), unlocked: p >= 7 };
      }
      if (ach.id === 'ach_accuracy_80') {
        return { ...ach, progress: bestScore, unlocked: bestScore >= 80 };
      }
      if (ach.id === 'ach_reader_5') {
        return { ...ach, progress: Math.min(5, bookmarks.length), unlocked: bookmarks.length >= 5 };
      }
      return ach;
    });
  }, [attempts, user, bookmarks]);

  return (
    <AppShell
      title="Leaderboard & Achievements"
      subtitle="Track student rankings, streaks, and milestone badges"
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap gap-2">
            {SCOPES.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setScope(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  scope === tab.id
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white dark:bg-[#121216] border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] overflow-hidden">
            {entries.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">No learners available</p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  Rankings will appear here as real scholars complete CBT exams and drills.
                </p>
              </div>
            ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {entries.map((entry, idx) => (
                <button
                  key={entry.id}
                  onClick={() => setSelected(entry)}
                  className={`w-full p-4 flex items-center gap-3 sm:gap-4 text-left hover:bg-slate-50 dark:hover:bg-zinc-900/70 transition-colors ${
                    entry.isCurrentUser ? 'bg-brand-50/70 dark:bg-brand-500/10' : ''
                  }`}
                >
                  <span className="w-7 text-sm font-display font-bold text-slate-400">
                    #{idx + 1}
                  </span>
                  <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-zinc-800 text-sm font-bold flex items-center justify-center shrink-0">
                    {entry.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate">{entry.name}</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                      {entry.school} · {entry.examType}
                    </p>
                  </div>
                  <div className="hidden sm:flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                    <Flame className="w-3.5 h-3.5" />
                    {entry.streakDays}d
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-display font-bold text-brand-600 dark:text-brand-400">
                      {entry.points.toLocaleString()} pts
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                      {entry.avgScore}% avg
                    </p>
                  </div>
                </button>
              ))}
            </div>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Rankings update as you complete CBT mocks and daily drills.
          </p>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
            <h3 className="font-display font-bold text-base flex items-center gap-2">
              <Award className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              Achievements
            </h3>
            <div className="space-y-3">
              {achievements.map((ach) => {
                const pct = Math.min(100, Math.round((ach.progress / ach.target) * 100));
                return (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-xl border space-y-2 ${
                      ach.unlocked
                        ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                        : 'border-slate-200 dark:border-zinc-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{ach.title}</p>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {ach.unlocked ? 'Unlocked' : `${pct}%`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400">{ach.description}</p>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className={`h-full ${ach.unlocked ? 'bg-emerald-500' : 'bg-brand-600'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#121216] border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center">
                  {selected.initials}
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg">{selected.name}</h3>
                  <p className="text-xs text-slate-500">{selected.school} · {selected.state}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900">
                <p className="text-[11px] text-slate-500">Points</p>
                <p className="font-bold text-sm mt-0.5">{selected.points}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900">
                <p className="text-[11px] text-slate-500">Streak</p>
                <p className="font-bold text-sm mt-0.5">{selected.streakDays}d</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900">
                <p className="text-[11px] text-slate-500">Avg</p>
                <p className="font-bold text-sm mt-0.5">{selected.avgScore}%</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selected.badges.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                >
                  <Trophy className="w-3 h-3" /> {b}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
