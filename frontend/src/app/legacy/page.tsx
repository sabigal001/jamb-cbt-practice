'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Copy,
  Flame,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { AppShell, UserAvatar } from '@/components/layout/AppShell';
import { FormattedText } from '@/components/shared/FormattedText';
import { useApp } from '@/context/AppContext';

export default function ScholarLegacyPage() {
  const { user, attempts, questions, bookmarks, notify } = useApp();

  const avgAccuracy = useMemo(() => {
    if (!user || user.questionsAttempted === 0) return 0;
    return Math.round((user.correctAnswers / user.questionsAttempted) * 100);
  }, [user]);

  const readinessBand = useMemo(() => {
    if (attempts.length === 0) return 'Building Baseline';
    if (avgAccuracy >= 85) return 'Distinction Ready';
    if (avgAccuracy >= 70) return 'Strong Contender';
    if (avgAccuracy >= 50) return 'Steady Climber';
    return 'Foundation Stage';
  }, [attempts.length, avgAccuracy]);

  // Per-subject mastery computed from real completed attempts
  const subjectMastery = useMemo(() => {
    const map: Record<string, { total: number; correct: number }> = {};
    for (const att of attempts) {
      for (const s of att.subjectBreakdown) {
        if (!map[s.subject]) map[s.subject] = { total: 0, correct: 0 };
        map[s.subject].total += s.total;
        map[s.subject].correct += s.correct;
      }
    }
    return Object.entries(map).map(([subject, stat]) => ({
      subject,
      total: stat.total,
      correct: stat.correct,
      pct: Math.round((stat.correct / Math.max(1, stat.total)) * 100),
    }));
  }, [attempts]);

  // Mistake Vault: extract missed questions from past CBT attempts
  const missedQuestions = useMemo(() => {
    const qMap = new Map(questions.map((q) => [q.id, q]));
    const items: {
      id: string;
      subject: string;
      topic: string;
      question: string;
      picked: string;
      correctAnswer: string;
      explanation: string;
    }[] = [];
    const seen = new Set<string>();

    for (const att of attempts) {
      for (const qId of att.questionIds) {
        if (seen.has(qId)) continue;
        const q = qMap.get(qId);
        if (!q) continue;
        const picked = att.answers[qId];
        if (picked && picked !== q.correctAnswer) {
          seen.add(qId);
          items.push({
            id: q.id,
            subject: q.subject,
            topic: q.topic,
            question: q.question,
            picked,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
          });
        }
      }
    }
    return items;
  }, [attempts, questions]);

  const honors = [
    {
      title: 'First Simulation',
      desc: 'Completed your first timed CBT exam',
      earned: attempts.length >= 1,
    },
    {
      title: 'Centurion',
      desc: 'Earned 1,000+ total XP on Lambda',
      earned: (user?.points || 0) >= 1000,
    },
    {
      title: 'Streak Keeper',
      desc: 'Maintained a 5+ day study streak',
      earned: (user?.streakDays || 0) >= 5,
    },
    {
      title: 'Precision Ace',
      desc: 'Achieved 75%+ overall accuracy',
      earned: avgAccuracy >= 75,
    },
    {
      title: 'Curator',
      desc: 'Bookmarked 3+ high-yield questions',
      earned: bookmarks.length >= 3,
    },
  ];

  const copyTranscript = async () => {
    const text = [
      `Lambda Scholar Legacy — ${user?.fullName || 'Scholar'}`,
      `Exam: ${user?.examType || 'JAMB'} ${user?.examYear || 2027}`,
      `Readiness: ${readinessBand} (${avgAccuracy}% avg accuracy)`,
      `Streak: ${user?.streakDays || 0} days | XP: ${user?.points || 0} | Mocks: ${attempts.length}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      notify('Scholar Legacy summary copied to clipboard!', 'success');
    } catch {
      notify('Unable to copy summary.', 'error');
    }
  };

  return (
    <AppShell
      title="Scholar Legacy"
      subtitle="Your permanent mastery transcript, earned honors, and mistake vault"
    >
      <div className="space-y-6">
        {/* Shareable Scholar Legacy Card */}
        <section className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-gradient-to-br from-slate-900 via-indigo-950 to-brand-900 text-white p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <UserAvatar
                initials={user?.avatarInitials || 'LS'}
                avatarUrl={user?.avatarUrl}
                size="lg"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                  <Sparkles className="w-3.5 h-3.5" /> {readinessBand}
                </span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl mt-0.5">
                  {user?.fullName || 'Lambda Scholar'}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  {user?.school || 'Lambda Academy'} · {user?.examType || 'JAMB'}{' '}
                  {user?.examYear || 2027}
                </p>
              </div>
            </div>

            <button
              onClick={() => void copyTranscript()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold backdrop-blur transition-colors self-start md:self-center"
            >
              <Copy className="w-4 h-4" />
              Copy Scholar Card
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
            {[
              { label: 'Total XP', value: (user?.points || 0).toLocaleString(), icon: ShieldCheck },
              { label: 'Study Streak', value: `${user?.streakDays || 0} days`, icon: Flame },
              { label: 'Overall Accuracy', value: `${avgAccuracy}%`, icon: Target },
              { label: 'Mocks Completed', value: String(attempts.length), icon: TrendingUp },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-indigo-200">
                    <span className="text-[11px]">{stat.label}</span>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <p className="font-display font-bold text-xl mt-1">{stat.value}</p>
                </div>
              );
            })}
          </div>
        </section>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Subject Mastery Transcript */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 space-y-4">
            <h3 className="font-display font-bold text-lg">Subject Mastery Transcript</h3>
            {subjectMastery.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 text-center space-y-2">
                <p className="text-sm font-medium">No subject metrics recorded yet</p>
                <p className="text-xs text-slate-500">
                  Complete one CBT mock exam to populate your per-subject mastery transcript.
                </p>
                <Link
                  href="/mock-exam"
                  className="inline-block mt-1 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
                >
                  Start CBT Mock
                </Link>
              </div>
            ) : (
              <div className="space-y-3.5">
                {subjectMastery.map((item) => (
                  <div key={item.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{item.subject}</span>
                      <span className="text-slate-500">
                        {item.correct}/{item.total} ({item.pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          item.pct >= 75
                            ? 'bg-emerald-500'
                            : item.pct >= 50
                            ? 'bg-brand-600'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Earned Honors */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 space-y-4">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Earned Honors
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {honors.map((h) => (
                <div
                  key={h.title}
                  className={`p-4 rounded-xl border space-y-1 ${
                    h.earned
                      ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                      : 'border-slate-200 dark:border-zinc-800 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{h.title}</p>
                    {h.earned && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400">{h.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Mistake Vault */}
        <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-lg">Mistake Vault</h3>
              <p className="text-xs text-slate-500">
                Questions you missed in previous CBT mocks — review them to close weak spots.
              </p>
            </div>
            <Link
              href="/drills"
              className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
            >
              Open Question Reader
            </Link>
          </div>

          {missedQuestions.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              No missed questions recorded yet. Any incorrect CBT answers will automatically appear here with full explanations.
            </p>
          ) : (
            <div className="space-y-3">
              {missedQuestions.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-brand-600 dark:text-brand-400">
                      {m.subject} · {m.topic}
                    </span>
                    <span className="inline-flex items-center gap-1 text-rose-500 font-semibold">
                      <XCircle className="w-3.5 h-3.5" /> Picked {m.picked} · Correct {m.correctAnswer}
                    </span>
                  </div>
                  <p className="text-sm font-medium">
                    <FormattedText text={m.question} />
                  </p>
                  <p className="text-xs text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-zinc-900 p-3 rounded-lg">
                    <FormattedText text={m.explanation} />
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
