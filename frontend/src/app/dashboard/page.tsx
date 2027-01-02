'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Bookmark,
  Bot,
  CheckCircle2,
  Flame,
  FlaskConical,
  Library,
  Sparkles,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StreakWidget } from '@/components/shared/StreakWidget';
import { InviteFriendsCard } from '@/components/shared/InviteFriendsCard';
import { useApp } from '@/context/AppContext';
import { LeaderboardService } from '@/core/services';

export default function DashboardPage() {
  const router = useRouter();
  const { user, ready, startGuestSession, attempts, bookmarks, revisionList } = useApp();

  useEffect(() => {
    if (ready && !user) {
      startGuestSession();
    } else if (ready && user && (user.role === 'tutor' || user.role === 'centre')) {
      router.replace('/partner');
    }
  }, [ready, user, startGuestSession, router]);

  const activeUser = user;
  const avgScore =
    activeUser && activeUser.questionsAttempted > 0
      ? Math.round((activeUser.correctAnswers / activeUser.questionsAttempted) * 100)
      : 0;
  const topLeaders = LeaderboardService.getEntries('weekly', activeUser).slice(0, 4);
  const [greeting, setGreeting] = useState('Welcome back');
  const [dateLabel, setDateLabel] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hour = now.getHours();
      if (hour >= 5 && hour < 12) setGreeting('Good morning');
      else if (hour >= 12 && hour < 17) setGreeting('Good afternoon');
      else if (hour >= 17 && hour < 22) setGreeting('Good evening');
      else setGreeting('Late night study');
      setDateLabel(
        now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 60_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <AppShell
      title="Dashboard"
      subtitle={`${activeUser?.examType || 'JAMB'} ${activeUser?.examYear || 2027} preparation overview`}
    >
      <div className="space-y-6">
        {/* Top Welcome Banner */}
        <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              {dateLabel ? `${dateLabel} · ` : ''}{activeUser?.examType || 'JAMB'} · {activeUser?.planId?.toUpperCase() || 'FREE'} Plan
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
              {greeting}, {activeUser?.fullName?.split(' ')[0] || 'Scholar'}.
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              {activeUser?.targetScore
                ? `Target score: ${activeUser.targetScore}. Keep building momentum with one timed session today.`
                : 'Ready to practice? Pick a CBT mock exam or jump back into your question reader.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/mock-exam"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
            >
              <Timer className="w-4 h-4" />
              Start CBT Mock
            </Link>
            <Link
              href="/ai-assistant"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
            >
              <Bot className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              Ask AI Tutor
            </Link>
          </div>
        </section>

        {/* Duolingo-style Streak Widget */}
        <StreakWidget />

        {/* Key Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Daily Streak',
              value: `${activeUser?.streakDays || 0} days`,
              hint: 'Keep going!',
              icon: Flame,
              accent: 'text-amber-500',
            },
            {
              label: 'Questions Attempted',
              value: String(activeUser?.questionsAttempted || 0),
              hint: `${attempts.length} mock exams`,
              icon: Target,
              accent: 'text-brand-600 dark:text-brand-400',
            },
            {
              label: 'Average Accuracy',
              value: `${avgScore}%`,
              hint: avgScore >= 75 ? 'On track' : 'Room to grow',
              icon: CheckCircle2,
              accent: 'text-emerald-500',
            },
            {
              label: 'Saved for Revision',
              value: String(bookmarks.length + revisionList.length),
              hint: `${bookmarks.length} bookmarked`,
              icon: Bookmark,
              accent: 'text-sky-500',
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                    {stat.label}
                  </span>
                  <Icon className={`w-4 h-4 ${stat.accent}`} />
                </div>
                <p className="font-display font-bold text-2xl text-slate-900 dark:text-white mt-2">
                  {stat.value}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-500 mt-1">{stat.hint}</p>
              </div>
            );
          })}
        </section>

        {/* Main 2-column grid */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left: Recommended & Recent */}
          <div className="lg:col-span-8 space-y-6">
            <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base">Recommended Next Steps</h3>
                <Link
                  href="/drills"
                  className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                >
                  Open reader
                </Link>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  {
                    href: '/drills',
                    icon: Sparkles,
                    title: 'Quick Topic Drill',
                    desc: 'Review curated questions with instant explanations.',
                  },
                  {
                    href: '/lab',
                    icon: FlaskConical,
                    title: 'Virtual Lab',
                    desc: 'Try Ohm’s law circuit or titration simulation.',
                  },
                  {
                    href: '/library',
                    icon: Library,
                    title: 'Revision Sheets',
                    desc: 'Resume your Physics formula sheet (60%).',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="rounded-xl border border-slate-200 dark:border-zinc-800 p-4 hover:border-brand-400 dark:hover:border-brand-500 transition-colors space-y-2"
                    >
                      <Icon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Recent Exam Results */}
            <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base">Recent Examination Results</h3>
                <Link
                  href="/mock-exam"
                  className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                >
                  New exam
                </Link>
              </div>
              {attempts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 p-6 text-center space-y-2">
                  <p className="text-sm font-medium text-slate-700 dark:text-zinc-300">
                    No completed exams yet
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Take your first timed CBT practice session to see scores and subject breakdowns here.
                  </p>
                  <Link
                    href="/mock-exam"
                    className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-xs font-semibold"
                  >
                    Start CBT Exam <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                  {attempts.slice(0, 5).map((attempt) => (
                    <div
                      key={attempt.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {attempt.examType} Mock · {attempt.subjects.join(', ')}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                          {new Date(attempt.completedAt).toLocaleDateString()} ·{' '}
                          {attempt.correctCount}/{attempt.totalQuestions} correct
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                          attempt.percentage >= 70
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                        }`}
                      >
                        {attempt.score}/{attempt.maxScore}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right: Subjects + Invite + Leaderboard Preview */}
          <div className="lg:col-span-4 space-y-6">
            <InviteFriendsCard />

            <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base">Your Subjects</h3>
                <Link
                  href="/onboarding"
                  className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline"
                >
                  Edit
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {(activeUser?.subjects || ['Use of English', 'Mathematics']).map((sub) => (
                  <span
                    key={sub}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  Weekly Leaders
                </h3>
                <Link
                  href="/leaderboard"
                  className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="space-y-3">
                {topLeaders.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className={`flex items-center gap-3 p-2 rounded-xl ${
                      entry.isCurrentUser ? 'bg-brand-50 dark:bg-brand-500/10' : ''
                    }`}
                  >
                    <span className="w-5 text-xs font-bold text-slate-400">#{idx + 1}</span>
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-zinc-800 text-xs font-semibold flex items-center justify-center">
                      {entry.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate">{entry.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                        {entry.school}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
                      {entry.points}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
