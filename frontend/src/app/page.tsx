'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { PRICING_PLANS } from '@/core/tokens';
import { LambdaLogo, ThemePillToggle } from '@/components/layout/AppShell';

const HERO_QUESTIONS = [
  {
    tag: 'JAMB · Physics',
    prompt: 'A 12 V battery is connected across a 4 Ω resistor. What current flows through the resistor?',
    options: [
      { id: 'A', text: '0.33 A' },
      { id: 'B', text: '3 A' },
      { id: 'C', text: '8 A' },
      { id: 'D', text: '48 A' },
    ],
    answer: 'B',
    explanation: 'I = V / R = 12 V / 4 Ω = 3 A.',
  },
  {
    tag: 'JAMB · Chemistry',
    prompt: 'What is the IUPAC name of CH₃–CH(CH₃)–CH₂–OH?',
    options: [
      { id: 'A', text: '2-methylpropan-1-ol' },
      { id: 'B', text: '1-methylpropan-2-ol' },
      { id: 'C', text: 'butan-2-ol' },
      { id: 'D', text: '3-methylpropan-1-ol' },
    ],
    answer: 'A',
    explanation: '3-carbon parent chain (propan-1-ol) with a methyl branch at C-2.',
  },
  {
    tag: 'WAEC · Biology',
    prompt: 'Which organelle is primarily responsible for producing ATP during aerobic respiration?',
    options: [
      { id: 'A', text: 'Ribosome' },
      { id: 'B', text: 'Mitochondrion' },
      { id: 'C', text: 'Golgi apparatus' },
      { id: 'D', text: 'Vacuole' },
    ],
    answer: 'B',
    explanation: 'Mitochondria generate most cellular ATP during aerobic respiration.',
  },
];

const HIGHLIGHTS = [
  {
    num: '01',
    title: '100,000+ Randomized Questions',
    desc: 'Every session pulls fresh questions across JAMB, WAEC, NECO, IJMB, and Post-UTME with textbook LaTeX equations.',
  },
  {
    num: '02',
    title: 'Focused Timed CBT Engine',
    desc: 'Subject tabs, instant 400-point scoring, flag-for-review, and zero distractions built to feel smooth on any phone.',
  },
  {
    num: '03',
    title: 'AI Tutor & Daily Streaks',
    desc: 'Step-by-step explanations when you get stuck, paired with haptic daily streaks that keep your momentum alive.',
  },
  {
    num: '04',
    title: 'Earn ₦1,500 Per Referral',
    desc: 'Tutors and tutorial centres get a dedicated partner link and earn on every paid student upgrade.',
  },
];

export default function WelcomePage() {
  const { startGuestSession } = useApp();
  const [heroIdx, setHeroIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const heroQ = HERO_QUESTIONS[heroIdx];

  const nextHeroQ = () => {
    setPicked(null);
    setHeroIdx((i) => (i + 1) % HERO_QUESTIONS.length);
  };

  return (
    <div id="top" className="min-h-screen bg-[#f8fafc] dark:bg-[#09090d] text-slate-900 dark:text-zinc-100 overflow-x-hidden">
      {/* Subtle full-page ambient glow that sits safely behind content and never blocks the header */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full opacity-35 dark:opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 50% 40%, rgba(99,102,241,0.45), rgba(139,92,246,0.18) 45%, transparent 72%)',
          }}
        />
        <div className="absolute inset-0 lambda-grid opacity-60" />
      </div>

      {/* Floating Hyperglass Header */}
      <div className="sticky top-3 z-40 px-3 sm:px-6">
        <header className="max-w-5xl mx-auto h-16 px-4 sm:px-5 rounded-full hyperglass flex items-center justify-between gap-3">
          <LambdaLogo />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-zinc-400">
            <a href="#features" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Features
            </a>
            <a href="#pricing" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Pricing
            </a>
            <Link href="/partner" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Partners
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemePillToggle />
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3 py-2 text-sm font-medium text-slate-700 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
            >
              Get started
            </Link>
          </div>
        </header>
      </div>

      {/* Minimal Editorial Hero */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-20 sm:pb-24">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
              JAMB · WAEC · NECO · IJMB · Post-UTME
            </p>

            <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.03em] leading-[1.06] text-slate-900 dark:text-white">
              Exam prep, stripped of the noise.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-400 leading-relaxed max-w-md">
              Practice from 100,000+ randomized questions with crisp LaTeX equations, timed CBT mocks, and focused AI help—right from your phone.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-md shadow-brand-600/20 transition-all"
              >
                Start Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/mock-exam"
                onClick={() => startGuestSession()}
                className="inline-flex items-center px-5 py-3 rounded-full border border-slate-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 text-sm font-semibold hover:bg-white dark:hover:bg-zinc-900 transition-colors"
              >
                Try Live CBT
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-4 text-xs text-slate-500 dark:text-zinc-400 border-t border-slate-200/80 dark:border-zinc-800/80">
              <span><strong className="text-slate-900 dark:text-white font-semibold">100k+</strong> questions</span>
              <span><strong className="text-slate-900 dark:text-white font-semibold">20</strong> subjects</span>
              <span><strong className="text-slate-900 dark:text-white font-semibold">Free</strong> 3 mocks to start</span>
            </div>
          </motion.div>

          {/* Interactive Sample Question */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-white/90 dark:bg-[#111116]/90 backdrop-blur-md p-5 sm:p-6 shadow-xl shadow-slate-900/5 dark:shadow-black/40 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-brand-600 dark:text-brand-400">{heroQ.tag}</span>
                <span className="text-slate-400">
                  {heroIdx + 1} / {HERO_QUESTIONS.length}
                </span>
              </div>

              <p className="font-medium text-sm sm:text-base leading-relaxed text-slate-900 dark:text-white">
                {heroQ.prompt}
              </p>

              <div className="grid grid-cols-1 gap-2">
                {heroQ.options.map((opt) => {
                  const chosen = picked === opt.id;
                  const correct = opt.id === heroQ.answer;
                  let tone =
                    'border-slate-200 dark:border-zinc-800 hover:border-brand-400 dark:hover:border-brand-500';
                  if (picked) {
                    if (correct) {
                      tone = 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                    } else if (chosen) {
                      tone = 'border-rose-500 bg-rose-50/70 dark:bg-rose-500/10 text-rose-900 dark:text-rose-200';
                    }
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(picked)}
                      onClick={() => setPicked(opt.id)}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-sm flex items-center justify-between gap-3 transition-colors ${tone}`}
                    >
                      <span>
                        <strong className="mr-2 font-mono text-xs text-slate-400">{opt.id}.</strong>
                        {opt.text}
                      </span>
                      {picked && correct && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                      {picked && chosen && !correct && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-zinc-800">
                  <p className="text-xs text-slate-600 dark:text-zinc-400">{heroQ.explanation}</p>
                  <button
                    type="button"
                    onClick={nextHeroQ}
                    className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline shrink-0"
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Clean Minimal Features List (NO cluttered card grid) */}
      <section id="features" className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20 border-t border-slate-200/80 dark:border-zinc-800/80">
        <div className="max-w-xl mb-12 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
            Built for results
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
            Everything you need. Nothing in the way.
          </h2>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-zinc-800/80">
          {HIGHLIGHTS.map((item) => (
            <div
              key={item.num}
              className="py-6 sm:py-8 grid sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
            >
              <span className="sm:col-span-1 font-mono text-xs text-slate-400">{item.num}</span>
              <h3 className="sm:col-span-4 font-display font-semibold text-lg sm:text-xl text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="sm:col-span-7 text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Minimal Pricing Strip */}
      <section id="pricing" className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20 border-t border-slate-200/80 dark:border-zinc-800/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">
              Simple annual pricing
            </p>
            <h2 className="font-display font-bold text-3xl tracking-tight">
              Start free. Upgrade when ready.
            </h2>
          </div>
          <Link
            href="/pricing"
            className="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline"
          >
            View transfer details →
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl p-6 border flex flex-col gap-4 ${
                plan.highlighted
                  ? 'border-brand-500 bg-white dark:bg-[#131320]'
                  : 'border-slate-200 dark:border-zinc-800 bg-white/70 dark:bg-[#101014]'
              }`}
            >
              <div>
                <p className="font-display font-bold text-base">{plan.name}</p>
                <p className="font-display font-bold text-2xl mt-1">{plan.priceLabel}</p>
                <p className="text-xs text-slate-500 mt-1">{plan.examLimitLabel}</p>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 flex-1">
                {plan.description}
              </p>
              <Link
                href="/pricing"
                className={`w-full py-2.5 rounded-full text-center text-xs sm:text-sm font-semibold transition-colors ${
                  plan.highlighted
                    ? 'bg-brand-600 hover:bg-brand-700 text-white'
                    : 'border border-slate-300 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-900'
                }`}
              >
                {plan.id === 'free' ? 'Start Free' : `Choose ${plan.name}`}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="max-w-5xl mx-auto px-4 sm:px-6 py-10 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-zinc-400">
        <div className="flex items-center gap-3">
          <LambdaLogo compact />
          <span>Lambda Exam OS · Built for Nigerian students.</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/mock-exam" className="hover:text-slate-900 dark:hover:text-white">CBT</Link>
          <Link href="/partner" className="hover:text-slate-900 dark:hover:text-white">Partners</Link>
          <Link href="/pricing" className="hover:text-slate-900 dark:hover:text-white">Pricing</Link>
          <Link href="/login" className="hover:text-slate-900 dark:hover:text-white">Sign in</Link>
        </div>
      </footer>
    </div>
  );
}
