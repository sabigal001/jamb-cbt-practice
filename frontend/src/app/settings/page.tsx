'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bot, Camera, LogOut, Moon, Save, Shield, Sun } from 'lucide-react';
import { AppShell, UserAvatar } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { ALL_SUBJECTS, EXAM_CONFIGS } from '@/core/tokens';
import type { ExamType } from '@/core/types';

export default function SettingsPage() {
  const router = useRouter();
  const { user, theme, setTheme, updateUser, logout, bookmarks, revisionList, attempts, notify } = useApp();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [school, setSchool] = useState(user?.school || '');
  const [state, setState] = useState(user?.state || '');
  const [examType, setExamType] = useState<ExamType>(user?.examType || 'JAMB');
  const [targetScore, setTargetScore] = useState(String(user?.targetScore || 300));
  const [dailyReminder, setDailyReminder] = useState(user?.notifications.dailyReminder ?? true);
  const [leaderboardUpdates, setLeaderboardUpdates] = useState(user?.notifications.leaderboardUpdates ?? true);
  const [studyTips, setStudyTips] = useState(user?.notifications.studyTips ?? true);

  // AI Assistant preferences (persisted locally and consumed by /ai-assistant)
  const [aiStyle, setAiStyle] = useState<'concise' | 'step-by-step' | 'detailed'>('step-by-step');
  const [aiDefaultSubject, setAiDefaultSubject] = useState('Physics');
  const [aiIncludeFormulas, setAiIncludeFormulas] = useState(true);
  const [aiFollowUps, setAiFollowUps] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem('lambda_ai_prefs');
      if (raw) {
        const p = JSON.parse(raw);
        if (p.style) setAiStyle(p.style);
        if (p.defaultSubject) setAiDefaultSubject(p.defaultSubject);
        if (typeof p.includeFormulas === 'boolean') setAiIncludeFormulas(p.includeFormulas);
        if (typeof p.autoFollowUps === 'boolean') setAiFollowUps(p.autoFollowUps);
      }
    } catch {
      // ignore invalid JSON
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setAvatarUrl(user.avatarUrl || '');
    setSchool(user.school || '');
    setState(user.state || '');
    setExamType(user.examType);
    setTargetScore(String(user.targetScore || ''));
    setDailyReminder(user.notifications.dailyReminder);
    setLeaderboardUpdates(user.notifications.leaderboardUpdates);
    setStudyTips(user.notifications.studyTips);
  }, [user]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUser({
      fullName: fullName.trim() || 'Lambda Scholar',
      avatarUrl,
      school: school.trim(),
      state: state.trim(),
      examType,
      targetScore: Number(targetScore) || undefined,
      notifications: { dailyReminder, leaderboardUpdates, studyTips },
    });
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        'lambda_ai_prefs',
        JSON.stringify({
          style: aiStyle,
          defaultSubject: aiDefaultSubject,
          includeFormulas: aiIncludeFormulas,
          autoFollowUps: aiFollowUps,
        })
      );
    }
    notify('Profile & AI preferences saved!', 'success');
  };

  return (
    <AppShell title="Profile & Settings" subtitle="Manage your profile photo, exam preferences, and theme">
      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-zinc-800">
            <div className="flex items-center gap-4">
              <UserAvatar
                initials={user?.avatarInitials || 'LS'}
                avatarUrl={avatarUrl}
                size="lg"
              />
              <div>
                <h2 className="font-display font-bold text-lg">{fullName || 'Student Profile'}</h2>
                <p className="text-xs text-slate-500">{user?.email || 'Not signed in'}</p>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-900">
              <Camera className="w-4 h-4 text-brand-600" />
              Change Photo
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="text-xs font-semibold">Full name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-semibold">Email</span>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50 text-sm text-slate-500"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-semibold">School</span>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-semibold">State</span>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-semibold">Primary Examination</span>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value as ExamType)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              >
                {EXAM_CONFIGS.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-semibold">Target Score</span>
              <input
                type="number"
                value={targetScore}
                onChange={(e) => setTargetScore(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-3">
            <h3 className="font-display font-bold text-sm flex items-center gap-2">
              <Bot className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              AI Study Assistant Preferences
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-semibold">Response Style</span>
                <select
                  value={aiStyle}
                  onChange={(e) => setAiStyle(e.target.value as 'concise' | 'step-by-step' | 'detailed')}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                >
                  <option value="concise">Concise (Exam-ready)</option>
                  <option value="step-by-step">Step-by-Step Guide</option>
                  <option value="detailed">Detailed Tutor</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold">Default AI Subject</span>
                <select
                  value={aiDefaultSubject}
                  onChange={(e) => setAiDefaultSubject(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                >
                  {ALL_SUBJECTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="flex items-center justify-between text-sm">
              <span>Include formulas &amp; key laws</span>
              <input
                type="checkbox"
                checked={aiIncludeFormulas}
                onChange={(e) => setAiIncludeFormulas(e.target.checked)}
                className="w-4 h-4 accent-brand-600"
              />
            </label>
            <label className="flex items-center justify-between text-sm">
              <span>Auto-suggest follow-up questions</span>
              <input
                type="checkbox"
                checked={aiFollowUps}
                onChange={(e) => setAiFollowUps(e.target.checked)}
                className="w-4 h-4 accent-brand-600"
              />
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-3">
            <h3 className="font-display font-bold text-sm">Notification Preferences</h3>
            {[
              { label: 'Daily study reminders', checked: dailyReminder, set: setDailyReminder },
              { label: 'Leaderboard updates', checked: leaderboardUpdates, set: setLeaderboardUpdates },
              { label: 'Weekly study tips', checked: studyTips, set: setStudyTips },
            ].map((item) => (
              <label key={item.label} className="flex items-center justify-between text-sm">
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.set(e.target.checked)}
                  className="w-4 h-4 accent-brand-600"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </div>
        </form>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3">
            <h3 className="font-display font-bold text-base">Appearance</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setTheme('light')}
                className={`py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  theme === 'light'
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-slate-200 dark:border-zinc-700'
                }`}
              >
                <Sun className="w-4 h-4" /> Light
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  theme === 'dark'
                    ? 'border-brand-600 bg-brand-500/15 text-brand-300'
                    : 'border-slate-200 dark:border-zinc-700'
                }`}
              >
                <Moon className="w-4 h-4" /> Dark
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3 text-sm">
            <h3 className="font-display font-bold text-base">Account Summary</h3>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Current plan</span>
              <span className="font-bold uppercase">{user?.planId || 'free'}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">AI prompts used</span>
              <span className="font-semibold">
                {user?.aiCreditsUsed || 0} / {user?.aiCreditsLimit || 10}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Bookmarks / Revision</span>
              <span className="font-semibold">
                {bookmarks.length} / {revisionList.length}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Mock exams taken</span>
              <span className="font-semibold">{attempts.length}</span>
            </div>
            <Link
              href="/pricing"
              className="block w-full text-center py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-zinc-900 mt-2"
            >
              Manage Subscription
            </Link>
          </div>

          {user?.role === 'admin' && (
            <Link
              href="/lamba/admin"
              className="w-full py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Shield className="w-4 h-4" /> Open Admin Portal
            </Link>
          )}

          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="w-full py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm font-semibold flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Log out
          </button>
        </aside>
      </div>
    </AppShell>
  );
}
