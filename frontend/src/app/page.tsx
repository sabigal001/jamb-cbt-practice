'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  Library,
  MessageSquare,
  Moon,
  Sun,
  Timer,
  Trophy,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { EXAM_CONFIGS, PRICING_PLANS } from '@/core/tokens';
import { LambdaLogo } from '@/components/layout/AppShell';

const FEATURES = [
  {
    icon: Timer,
    title: 'Multi-Exam CBT Engine',
    desc: 'Timed exam simulations for JAMB, WAEC, NECO, IJMB, and Post-UTME with question grid, flags, and corrections.',
  },
  {
    icon: BookOpen,
    title: 'Structured Question Reader',
    desc: 'Browse sample questions by exam, subject, topic, or year with instant explanations, bookmarks, and revision lists.',
  },
  {
    icon: Bot,
    title: 'AI Study Assistant',
    desc: 'Step-by-step explanations, formula breakdowns, revision notes, and practice checks built behind a clean AIService.',
  },
  {
    icon: FlaskConical,
    title: 'Virtual Science Lab',
    desc: 'Interactive Physics circuit builder, Chemistry titration demo, and Biology cell structure explorer.',
  },
  {
    icon: Trophy,
    title: 'Leaderboards & Streaks',
    desc: 'Compete across global, weekly, monthly, school, and friends boards with daily streaks and badges.',
  },
  {
    icon: GraduationCap,
    title: 'Tutors & Resource Library',
    desc: 'Curated sample study guides, revision sheets, direct messaging UI, and tutor discovery marketplace.',
  },
];

export default function WelcomePage() {
  const { theme, toggleTheme, ensureDemoSession } = useApp();

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0c] text-slate-900 dark:text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-[#0a0a0c]/85 backdrop-blur">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <LambdaLogo />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-zinc-400">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Features
            </a>
            <a href="#exams" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Exams
            </a>
            <a href="#pricing" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-zinc-800/80">
        <div className="absolute inset-0 lambda-grid pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Frontend Demo · Built for Nigerian Students
            </div>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[54px] tracking-tight leading-[1.08] text-slate-900 dark:text-white">
              One focused workspace to master every exam.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
              Lambda brings CBT mock exams, a structured question reader, interactive science labs, AI study help, leaderboards, and revision guides into a fast, daily preparation portal.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard"
                onClick={() => ensureDemoSession()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                Open Student Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/mock-exam"
                onClick={() => ensureDemoSession()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
              >
                Launch CBT Practice
              </Link>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-500">
              Note: This frontend build uses sample demonstration questions, local mock auth, and simulated checkout — ready to connect to a real backend later.
            </p>
          </div>

          {/* Crisp preview card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                    Active Preparation
                  </p>
                  <p className="font-display font-bold text-lg text-slate-900 dark:text-white">
                    JAMB UTME 2027
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                  5-Day Streak
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Target', value: '310/400' },
                  { label: 'Accuracy', value: '74%' },
                  { label: 'Sample Qs', value: '27' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-slate-50 dark:bg-zinc-900/90 border border-slate-100 dark:border-zinc-800 p-3"
                  >
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">{stat.label}</p>
                    <p className="font-display font-bold text-base text-slate-900 dark:text-white mt-0.5">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="space-y-2 pt-1">
                {[
                  { icon: Library, label: 'Resource Library & Study Guides', href: '/library' },
                  { icon: FlaskConical, label: 'Interactive Virtual Science Lab', href: '/lab' },
                  { icon: MessageSquare, label: 'Peer Community & Messages', href: '/messages' },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <Link
                      key={row.href}
                      href={row.href}
                      onClick={() => ensureDemoSession()}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
                    >
                      <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-zinc-200">
                        <Icon className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                        {row.label}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Exams */}
      <section id="exams" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Multi-Exam Architecture
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-1">
              Built for Nigerian examinations
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md">
            Configurable subject count, timing, and scoring rules — not hardcoded to one test format.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {EXAM_CONFIGS.map((exam) => (
            <Link
              key={exam.id}
              href="/mock-exam"
              onClick={() => ensureDemoSession()}
              className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 hover:border-brand-400 dark:hover:border-brand-500 transition-colors"
            >
              <p className="font-display font-bold text-base text-slate-900 dark:text-white">
                {exam.shortName}
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                {exam.defaultSubjectsCount} subjects · {exam.defaultDurationMinutes} min default
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#0d0d10]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="max-w-xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Everything Connected
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-1">
              A daily study system, not just a quiz bank
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-[#f8fafc] dark:bg-[#121216] p-5 space-y-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    {f.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing preview */}
      <section id="pricing" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Proposed Demo Pricing
          </p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl mt-1">
            Simple annual student plans
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-2">
            Configurable demo prices — no real payments are processed in this frontend build.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl p-6 border flex flex-col ${
                plan.highlighted
                  ? 'border-brand-500 bg-white dark:bg-[#141420] shadow-soft'
                  : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216]'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg">{plan.name}</h3>
                {plan.highlighted && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-600 text-white">
                    Popular
                  </span>
                )}
              </div>
              <p className="font-display font-bold text-3xl mt-3">{plan.priceLabel}</p>
              <p className="text-sm text-slate-600 dark:text-zinc-400 mt-2">{plan.description}</p>
              <ul className="mt-5 space-y-2.5 flex-1">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2 text-sm text-slate-700 dark:text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/pricing"
                onClick={() => ensureDemoSession()}
                className={`mt-6 w-full py-2.5 rounded-xl text-center text-sm font-semibold transition-colors ${
                  plan.highlighted
                    ? 'bg-brand-600 hover:bg-brand-700 text-white'
                    : 'border border-slate-300 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800'
                }`}
              >
                Preview {plan.name} Plan
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-zinc-800 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-zinc-400">
          <div className="flex items-center gap-3">
            <LambdaLogo />
            <span>· Exam Preparation Platform (Frontend Demo)</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="hover:text-slate-900 dark:hover:text-white">
              Dashboard
            </Link>
            <Link href="/mock-exam" className="hover:text-slate-900 dark:hover:text-white">
              CBT Engine
            </Link>
            <Link href="/pricing" className="hover:text-slate-900 dark:hover:text-white">
              Plans
            </Link>
            <Link href="/login" className="hover:text-slate-900 dark:hover:text-white">
              Log in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
