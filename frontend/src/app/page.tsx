'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Bot,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  Library,
  MessageSquare,
  Sparkles,
  Timer,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { EXAM_CONFIGS, PRICING_PLANS } from '@/core/tokens';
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
    explanation: 'Using Ohm’s Law, I = V / R = 12 V / 4 Ω = 3 A.',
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
    explanation: 'Number from the –OH carbon: 3-carbon chain (propan-1-ol) with a methyl substituent on C-2.',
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
    explanation: 'Mitochondria carry out aerobic respiration to generate cellular ATP.',
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Diagnose',
    desc: 'Pick your target exam and subject combination to benchmark where you stand right away.',
  },
  {
    num: '02',
    title: 'Drill',
    desc: 'Read structured questions by topic, reveal step-by-step explanations, and bookmark weak spots.',
  },
  {
    num: '03',
    title: 'Simulate',
    desc: 'Run timed CBT mocks with subject tabs, flag-for-review, and instant 400-point or percentage scoring.',
  },
  {
    num: '04',
    title: 'Master',
    desc: 'Climb the leaderboard, message study peers, explore virtual labs, and sharpen weak topics with AI.',
  },
];

export default function WelcomePage() {
  const { startGuestSession } = useApp();
  const [heroIdx, setHeroIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [activeExamId, setActiveExamId] = useState(EXAM_CONFIGS[0].id);

  const heroQ = HERO_QUESTIONS[heroIdx];
  const activeExam = EXAM_CONFIGS.find((e) => e.id === activeExamId) || EXAM_CONFIGS[0];

  const nextHeroQ = () => {
    setPicked(null);
    setHeroIdx((i) => (i + 1) % HERO_QUESTIONS.length);
  };

  return (
    <div id="top" className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0c] text-slate-900 dark:text-zinc-100">
      {/* Floating Glassmorphic Header */}
      <div className="sticky top-3 z-40 px-3 sm:px-6">
        <header className="max-w-6xl mx-auto h-16 px-4 sm:px-5 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 bg-white/75 dark:bg-[#121216]/75 backdrop-blur-xl shadow-soft flex items-center justify-between gap-4">
          <LambdaLogo />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-zinc-400">
            <a href="#workflow" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Method
            </a>
            <a href="#exams" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Exams
            </a>
            <a href="#workspace" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Workspace
            </a>
            <a href="#pricing" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Plans
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemePillToggle />
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm shadow-brand-600/25 transition-colors"
            >
              Get started
            </Link>
          </div>
        </header>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 sm:pt-16 pb-20">
        <div className="absolute inset-0 lambda-grid pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-brand-700 dark:text-brand-300 shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              Precision CBT & Study Platform for Nigeria
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[54px] tracking-tight leading-[1.06] text-slate-900 dark:text-white">
              Stop guessing. Train like the exam is tomorrow.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-400 leading-relaxed max-w-xl">
              Lambda unifies timed CBT mock exams, 110+ curated objective drills, interactive Physics, Chemistry & Biology labs, peer messaging, and an AI study tutor in one distraction-free workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-md shadow-brand-600/20 transition-all hover:-translate-y-0.5"
              >
                Create Free Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/mock-exam"
                onClick={() => startGuestSession()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
              >
                Try Live CBT
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 dark:border-zinc-800/80 max-w-md">
              {[
                { val: '110+', lbl: 'Curated Qs' },
                { val: '5', lbl: 'Exam Boards' },
                { val: '3', lbl: 'Virtual Labs' },
              ].map((s) => (
                <div key={s.lbl}>
                  <p className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                    {s.val}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">{s.lbl}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Interactive Live Question Card */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-white/90 dark:bg-[#121216]/90 backdrop-blur-xl p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  {heroQ.tag}
                </span>
                <button
                  onClick={nextHeroQ}
                  className="text-xs font-semibold text-slate-500 hover:text-brand-600 dark:text-zinc-400 dark:hover:text-brand-400 transition-colors"
                >
                  Next question →
                </button>
              </div>

              <p className="font-display font-semibold text-lg text-slate-900 dark:text-white leading-snug">
                {heroQ.prompt}
              </p>

              <div className="space-y-2.5">
                {heroQ.options.map((opt) => {
                  const isSelected = picked === opt.id;
                  const isCorrect = opt.id === heroQ.answer;
                  const showState = picked !== null;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setPicked(opt.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-sm transition-all ${
                        showState && isCorrect
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                          : showState && isSelected && !isCorrect
                          ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-900 dark:text-rose-200'
                          : 'border-slate-200 dark:border-zinc-800 hover:border-brand-400 dark:hover:border-brand-500'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-zinc-800 text-xs font-bold flex items-center justify-center">
                          {opt.id}
                        </span>
                        <span className="font-medium">{opt.text}</span>
                      </span>
                      {showState && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                      {showState && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed"
                >
                  <strong className="text-emerald-600 dark:text-emerald-400">Explanation:</strong>{' '}
                  {heroQ.explanation}
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4-Stage Preparation Workflow */}
      <section id="workflow" className="border-y border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#0e0e12]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              The Lambda Method
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-4xl mt-1.5 tracking-tight">
              A repeatable four-step loop that builds exam speed.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-[#f8fafc] dark:bg-[#121216] p-6 space-y-3 hover:border-brand-400 dark:hover:border-brand-500 transition-colors"
              >
                <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                  {step.num}
                </span>
                <h3 className="font-display font-bold text-lg">{step.title}</h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Exam Switcher */}
      <section id="exams" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Multi-Exam Engine
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
              Switch formats without switching platforms.
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              Select an examination to inspect its default subject count, timer, and scoring rules.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {EXAM_CONFIGS.map((exam) => (
                <button
                  key={exam.id}
                  onClick={() => setActiveExamId(exam.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    activeExamId === exam.id
                      ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                      : 'bg-white dark:bg-[#121216] border-slate-200 dark:border-zinc-800 hover:border-brand-400'
                  }`}
                >
                  {exam.shortName}
                </button>
              ))}
            </div>
          </div>

          <motion.div
            key={activeExam.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:col-span-7 rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 sm:p-8 shadow-soft space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-bold text-2xl">{activeExam.name}</h3>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                Max Score: {activeExam.maxScore}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-zinc-400">{activeExam.description}</p>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                <p className="text-[11px] text-slate-500">Default Subjects</p>
                <p className="font-display font-bold text-lg mt-0.5">
                  {activeExam.defaultSubjectsCount}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                <p className="text-[11px] text-slate-500">Timer</p>
                <p className="font-display font-bold text-lg mt-0.5">
                  {activeExam.defaultDurationMinutes} min
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                <p className="text-[11px] text-slate-500">Scale</p>
                <p className="font-display font-bold text-lg mt-0.5">{activeExam.maxScore} pts</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400">{activeExam.scoringNote}</p>
            <Link
              href="/mock-exam"
              onClick={() => startGuestSession()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors"
            >
              Launch {activeExam.shortName} Simulation <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Bento Workspace Showcase */}
      <section id="workspace" className="border-t border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#0e0e12]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Complete Study Ecosystem
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-4xl mt-1.5 tracking-tight">
              Every tool a candidate actually uses.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                href: '/mock-exam',
                icon: Timer,
                title: 'CBT Simulator',
                desc: 'Real subject tabs, question palette, mark-for-review flags, countdown timer, and instant corrections.',
              },
              {
                href: '/drills',
                icon: BookOpen,
                title: 'Question Reader',
                desc: 'Search 110+ questions by subject, topic, or year with answer reveal, bookmarks, and revision lists.',
              },
              {
                href: '/lab',
                icon: FlaskConical,
                title: 'Virtual Science Lab',
                desc: 'Interactive Ohm’s Law circuit, acid-base titration pH curve, and clickable plant/animal cell explorer.',
              },
              {
                href: '/ai-assistant',
                icon: Bot,
                title: 'AI Study Tutor',
                desc: 'Ask for step-by-step derivations, formula summaries, and targeted topic checkpoints.',
              },
              {
                href: '/messages',
                icon: MessageSquare,
                title: 'Peer Messaging',
                desc: 'Connect directly with fellow candidates, share revision checklists, and stay accountable.',
              },
              {
                href: '/tutors',
                icon: GraduationCap,
                title: 'Tutors & Library',
                desc: 'Discover subject tutors, partner tutorial centres, and curated formula sheets in one place.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => startGuestSession()}
                    className="group block h-full rounded-2xl border border-slate-200 dark:border-zinc-800 bg-[#f8fafc] dark:bg-[#121216] p-6 hover:border-brand-500 transition-all hover:-translate-y-0.5 space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-bold text-base">{item.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Student Plans
          </p>
          <h2 className="font-display font-bold text-2xl sm:text-4xl mt-1.5 tracking-tight">
            Built to be accessible for every candidate.
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 border flex flex-col ${
                plan.highlighted
                  ? 'border-brand-500 bg-white dark:bg-[#141420] shadow-xl'
                  : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216]'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg">{plan.name}</h3>
                {plan.highlighted && (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-600 text-white">
                    Most Popular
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
                href="/signup"
                className={`mt-6 w-full py-2.5 rounded-xl text-center text-sm font-semibold transition-colors ${
                  plan.highlighted
                    ? 'bg-brand-600 hover:bg-brand-700 text-white'
                    : 'border border-slate-300 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800'
                }`}
              >
                Choose {plan.name}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Proper Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#0e0e12]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <LambdaLogo />
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed max-w-xs">
              Modern examination preparation for JAMB UTME, WAEC, NECO, IJMB, and Post-UTME students across Nigeria.
            </p>
          </div>
          <div className="space-y-2.5">
            <p className="font-display font-bold text-xs uppercase tracking-wider text-slate-400">
              Platform
            </p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-400">
              <li><Link href="/dashboard" className="hover:text-brand-600">Student Dashboard</Link></li>
              <li><Link href="/mock-exam" className="hover:text-brand-600">CBT Simulator</Link></li>
              <li><Link href="/drills" className="hover:text-brand-600">Question Reader</Link></li>
              <li><Link href="/lab" className="hover:text-brand-600">Virtual Science Lab</Link></li>
            </ul>
          </div>
          <div className="space-y-2.5">
            <p className="font-display font-bold text-xs uppercase tracking-wider text-slate-400">
              Community
            </p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-400">
              <li><Link href="/leaderboard" className="hover:text-brand-600">Leaderboards</Link></li>
              <li><Link href="/messages" className="hover:text-brand-600">Peer Messaging</Link></li>
              <li><Link href="/ai-assistant" className="hover:text-brand-600">AI Study Tutor</Link></li>
              <li><Link href="/tutors" className="hover:text-brand-600">Tutors & Centres</Link></li>
            </ul>
          </div>
          <div className="space-y-2.5">
            <p className="font-display font-bold text-xs uppercase tracking-wider text-slate-400">
              Account
            </p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-400">
              <li><Link href="/signup" className="hover:text-brand-600">Create Account</Link></li>
              <li><Link href="/login" className="hover:text-brand-600">Sign In</Link></li>
              <li><Link href="/library" className="hover:text-brand-600">Resource Library</Link></li>
              <li><Link href="/pricing" className="hover:text-brand-600">Annual Plans</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-100 dark:border-zinc-800/80 py-5 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-500">
          <span>© {new Date().getFullYear()} Lambda Exam OS. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Built for Nigerian Scholars</span>
            <span className="inline-flex items-center gap-1"><Library className="w-3.5 h-3.5" /> 110+ Practice Questions</span>
          </div>
        </div>
      </footer>

      {/* Back-to-top FAB */}
      <a
        href="#top"
        aria-label="Back to top"
        className="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white/80 dark:bg-[#121216]/80 backdrop-blur-xl shadow-lg flex items-center justify-center text-slate-700 dark:text-zinc-200 hover:border-brand-500 transition-colors"
      >
        <ArrowUp className="w-4 h-4" />
      </a>
    </div>
  );
}
