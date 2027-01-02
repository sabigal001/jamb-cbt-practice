'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { EXAM_CONFIGS, PRICING_PLANS } from '@/core/tokens';
import { LambdaLogo, ThemePillToggle } from '@/components/layout/AppShell';
import { PhysicsLabPreview } from '@/components/marketing/PhysicsLabPreview';
import { HeaderDropdownNav } from '@/components/marketing/HeaderDropdownNav';

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Diagnose',
    desc: 'Pick your target exam and subject combination to benchmark your exact readiness score in minutes.',
  },
  {
    num: '02',
    title: 'Drill',
    desc: 'Practice across 100,000+ randomized, self-contained questions with textbook KaTeX equations and step-by-step rationales.',
  },
  {
    num: '03',
    title: 'Simulate',
    desc: 'Run timed CBT mocks with subject tabs, built-in calculator, flag-for-review, and instant JAMB 400-point scoring.',
  },
  {
    num: '04',
    title: 'Master',
    desc: 'Build unstoppable daily streaks with haptic reminders, explore virtual science labs, and sharpen weak spots with AI.',
  },
];

const WORKSPACE_ROWS = [
  {
    num: '01',
    title: '100,000+ Randomized Questions',
    desc: 'Every session pulls fresh questions across 20 subjects with zero orphan passages and crisp LaTeX math/physics notation.',
    href: '/drills',
    cta: 'Open Reader',
  },
  {
    num: '02',
    title: 'Interactive Science Virtual Labs',
    desc: 'Manipulate live Physics circuits, run virtual Chemistry titrations, and inspect Biology cell structures directly in your browser.',
    href: '/lab',
    cta: 'Launch Lab',
  },
  {
    num: '03',
    title: 'Real-Time CBT & Mistake Vault',
    desc: 'Timed exam simulations save your missed questions automatically so you can revisit weak topics without repeating mistakes.',
    href: '/mock-exam',
    cta: 'Try CBT',
  },
  {
    num: '04',
    title: 'Peer Messaging & Study Chats',
    desc: 'Message fellow candidates with swipe-to-reply, emoji reactions, and live sync to share checklists and solve tough questions together.',
    href: '/messages',
    cta: 'Open Chat',
  },
  {
    num: '05',
    title: 'AI Study Tutor & Daily Streaks',
    desc: 'Step-by-step homework breakdowns paired with an animated daily streak widget, milestones, and browser reminders.',
    href: '/ai-assistant',
    cta: 'Ask AI',
  },
];

export default function WelcomePage() {
  const { startGuestSession } = useApp();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeExamId, setActiveExamId] = useState(EXAM_CONFIGS[0].id);
  const activeExam = EXAM_CONFIGS.find((e) => e.id === activeExamId) || EXAM_CONFIGS[0];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    // Smooth scrolling via Lenis synced cleanly with ScrollTrigger
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray<HTMLElement>('.scroll-section').forEach((section) => {
        gsap.from(section.querySelectorAll('.scroll-item'), {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true,
          },
        });
      });

      gsap.to('.hero-bg-img', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-band',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      id="top"
      className="min-h-screen bg-[#f8fafc] dark:bg-[#07070d] text-slate-900 dark:text-zinc-100 overflow-x-hidden"
    >
      {/* Top Announcement Bar + Floating Hyperglass Header */}
      <div className="fixed top-2.5 inset-x-0 z-50 px-3 sm:px-6 flex flex-col items-center gap-2 pointer-events-none">
        <Link
          href="/blog"
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-semibold bg-white/85 dark:bg-white/10 border border-slate-200/80 dark:border-white/15 backdrop-blur-md text-slate-700 dark:text-zinc-200 hover:border-brand-500 hover:text-brand-600 dark:hover:text-white transition-colors shadow-xs"
        >
          <span>Lambda now supports Tutorial Centres and Private Tutors</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-brand-600 dark:text-cyan-300 shrink-0" />
        </Link>

        <header className="pointer-events-auto w-full max-w-6xl h-16 px-4 sm:px-5 rounded-full hyperglass flex items-center justify-between gap-3">
          <LambdaLogo />

          <HeaderDropdownNav />

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemePillToggle />
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3 py-2 text-sm font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-950 dark:hover:text-white"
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

      {/* Hero Section with Atmospheric Background Image (supports BOTH Light & Dark modes) */}
      <section className="hero-band relative overflow-hidden bg-[#f4f6fb] dark:bg-[#07070d] text-slate-900 dark:text-white pt-36 sm:pt-44 pb-20 sm:pb-28 transition-colors">
        {/* Dual theme hero background images — clearly visible in both Light & Dark mode */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/hero-bg-light.jpg"
            alt=""
            className="hero-bg-img block dark:hidden w-full h-[115%] object-cover object-center -top-[5%] absolute"
          />
          <div className="hero-light-grid block dark:hidden absolute inset-0" />
          <img
            src="/hero-bg.jpg"
            alt=""
            className="hero-bg-img hidden dark:block w-full h-[115%] object-cover object-center -top-[5%] absolute"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-[#f8fafc] dark:from-[#07070d]/35 dark:via-transparent dark:to-[#07070d]" />
          <div className="absolute inset-0 bg-gradient-to-r from-white/25 via-transparent to-transparent dark:from-[#07070d]/55 dark:via-[#07070d]/15 dark:to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="hero-reveal inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/80 dark:bg-white/10 border border-slate-200 dark:border-white/15 text-brand-700 dark:text-indigo-200 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-brand-500 dark:text-cyan-300" />
              Precision CBT & Virtual Science Labs for Nigeria
            </div>

            <h1 className="hero-reveal font-display font-bold text-4xl sm:text-5xl lg:text-[56px] tracking-[-0.03em] leading-[1.05] text-slate-900 dark:text-white">
              Stop guessing. Train like the exam is tomorrow.
            </h1>

            <p className="hero-reveal text-base sm:text-lg text-slate-600 dark:text-zinc-300 leading-relaxed max-w-xl">
              Master JAMB, WAEC, NECO, IJMB, and Post-UTME with 100,000+ randomized questions, crisp LaTeX equations, live virtual labs, peer messaging, daily streaks, and focused AI help.
            </p>

            <div className="hero-reveal flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold shadow-lg shadow-brand-600/30 transition-all"
              >
                Create Free Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/mock-exam"
                onClick={() => startGuestSession()}
                className="inline-flex items-center px-6 py-3 rounded-full border border-slate-300 dark:border-white/20 bg-white/80 dark:bg-white/10 hover:bg-white dark:hover:bg-white/15 backdrop-blur-md text-slate-900 dark:text-white text-sm font-semibold transition-colors"
              >
                Try Live CBT
              </Link>
            </div>

            <div className="hero-reveal flex flex-wrap items-center gap-6 pt-5 text-xs text-slate-600 dark:text-zinc-300 border-t border-slate-300/60 dark:border-white/15">
              <span><strong className="text-slate-900 dark:text-white font-semibold">100,000+</strong> questions</span>
              <span><strong className="text-slate-900 dark:text-white font-semibold">20</strong> subjects</span>
              <span><strong className="text-slate-900 dark:text-white font-semibold">3 free</strong> CBT mocks</span>
              <span><strong className="text-slate-900 dark:text-white font-semibold">Live</strong> Physics, Chem & Bio labs</span>
            </div>
          </div>

          {/* Interactive Physics Virtual Lab replacing the old 3-question card */}
          <div className="hero-reveal lg:col-span-6">
            <PhysicsLabPreview />
          </div>
        </div>
      </section>

      {/* Section 2: Learning Method */}
      <section
        id="workflow"
        className="scroll-section max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28"
      >
        <div className="scroll-item max-w-2xl mb-14 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">
            The Lambda Method
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight">
            Four clear steps from revision to high score.
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.num}
              className="scroll-item pt-6 border-t-2 border-slate-200 dark:border-zinc-800 hover:border-brand-500 transition-colors space-y-3"
            >
              <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                {step.num}
              </span>
              <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Supported Exam Systems */}
      <section
        id="exams"
        className="scroll-section border-y border-slate-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#0c0d14] py-20 sm:py-24"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="scroll-item flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">
                Examination Systems
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Built around every major Nigerian exam format.
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {EXAM_CONFIGS.map((exam) => (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => setActiveExamId(exam.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                    activeExamId === exam.id
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:border-brand-400'
                  }`}
                >
                  {exam.shortName}
                </button>
              ))}
            </div>
          </div>

          <div className="scroll-item rounded-3xl border border-slate-200 dark:border-zinc-800 bg-[#f8fafc] dark:bg-[#11121a] p-6 sm:p-10 grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-4">
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
                {activeExam.name}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
                {activeExam.description}
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {activeExam.scoringNote}
              </p>
              <div className="pt-2">
                <Link
                  href="/mock-exam"
                  onClick={() => startGuestSession()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
                >
                  Launch {activeExam.shortName} Mock
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="md:col-span-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white dark:bg-[#161722] border border-slate-200 dark:border-zinc-800 p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Max Score</p>
                <p className="font-display font-bold text-2xl mt-1">{activeExam.maxScore}</p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#161722] border border-slate-200 dark:border-zinc-800 p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Duration</p>
                <p className="font-display font-bold text-2xl mt-1">{activeExam.defaultDurationMinutes}m</p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#161722] border border-slate-200 dark:border-zinc-800 p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Subjects</p>
                <p className="font-display font-bold text-2xl mt-1">{activeExam.defaultSubjectsCount}</p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#161722] border border-slate-200 dark:border-zinc-800 p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Mode</p>
                <p className="font-display font-bold text-2xl mt-1">CBT</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Editorial Workspace Overview (Minimal, no clutter) */}
      <section
        id="workspace"
        className="scroll-section max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28"
      >
        <div className="scroll-item max-w-xl mb-12 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">
            Inside Lambda
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
            Focused tools designed to work together.
          </h2>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-zinc-800/80">
          {WORKSPACE_ROWS.map((row) => (
            <div
              key={row.num}
              className="scroll-item py-7 sm:py-9 grid sm:grid-cols-12 gap-4 items-center"
            >
              <span className="sm:col-span-1 font-mono text-xs text-slate-400">{row.num}</span>
              <h3 className="sm:col-span-4 font-display font-semibold text-lg sm:text-xl text-slate-900 dark:text-white">
                {row.title}
              </h3>
              <p className="sm:col-span-5 text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
                {row.desc}
              </p>
              <div className="sm:col-span-2 sm:text-right">
                <Link
                  href={row.href}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                >
                  {row.cta} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Tutor & Tutorial Centre Referral Banner (₦500 per paid student) */}
      <section className="scroll-section max-w-6xl mx-auto px-4 sm:px-6 pb-20 sm:pb-24">
        <div className="scroll-item rounded-3xl bg-gradient-to-br from-[#121327] via-[#171936] to-[#0d1424] border border-white/10 p-8 sm:p-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <GraduationCap className="w-4 h-4" /> Partner Program
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight">
              Run a tutorial centre or teach privately? Earn ₦500 per paid student.
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Get a dedicated partner dashboard with your unique referral link. Track every signup, paid conversion, and pending payout automatically.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/partner"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-slate-950 text-sm font-bold hover:bg-zinc-100 transition-colors"
            >
              Open Partner Portal
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 6: Annual Pricing */}
      <section
        id="pricing"
        className="scroll-section border-t border-slate-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#0c0d14] py-20 sm:py-24"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="scroll-item flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">
                Simple Annual Pricing
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                Start free. Upgrade via PalmPay when ready.
              </h2>
            </div>
            <Link
              href="/pricing"
              className="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline"
            >
              View bank transfer details →
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`scroll-item rounded-2xl p-6 sm:p-7 border flex flex-col gap-5 ${
                  plan.highlighted
                    ? 'border-brand-500 bg-[#f8f9ff] dark:bg-[#141527] shadow-lg shadow-brand-600/10'
                    : 'border-slate-200 dark:border-zinc-800 bg-[#f8fafc] dark:bg-[#101118]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-lg">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand-600 text-white">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="font-display font-bold text-3xl mt-2">{plan.priceLabel}</p>
                  <p className="text-xs text-slate-500 mt-1">{plan.examLimitLabel}</p>
                </div>
                <ul className="space-y-2.5 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-700 dark:text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/pricing"
                  className={`w-full py-3 rounded-full text-center text-sm font-semibold transition-colors ${
                    plan.highlighted
                      ? 'bg-brand-600 hover:bg-brand-700 text-white'
                      : 'border border-slate-300 dark:border-zinc-700 hover:bg-white dark:hover:bg-zinc-900'
                  }`}
                >
                  {plan.id === 'free' ? 'Start Free' : `Select ${plan.name}`}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full Structured Footer */}
      <footer className="border-t border-slate-200/80 dark:border-zinc-800/80 bg-[#f8fafc] dark:bg-[#07070d]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 grid sm:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <LambdaLogo />
            <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-sm leading-relaxed">
              Modern Nigerian examination preparation unifying timed CBT mock exams, 100,000+ randomized questions, interactive science labs, and AI study guidance.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <FlaskConical className="w-3.5 h-3.5" />
              Built for JAMB, WAEC, NECO, IJMB & Post-UTME
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-white">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-zinc-400">
              <li><Link href="/mock-exam" className="hover:text-brand-600 dark:hover:text-white">CBT Mock Exams</Link></li>
              <li><Link href="/drills" className="hover:text-brand-600 dark:hover:text-white">Question Reader</Link></li>
              <li><Link href="/lab" className="hover:text-brand-600 dark:hover:text-white">Virtual Science Lab</Link></li>
              <li><Link href="/ai-assistant" className="hover:text-brand-600 dark:hover:text-white">AI Study Assistant</Link></li>
              <li><Link href="/legacy" className="hover:text-brand-600 dark:hover:text-white">Scholar Legacy</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-white">
              Community
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-zinc-400">
              <li><Link href="/leaderboard" className="hover:text-brand-600 dark:hover:text-white">Leaderboard</Link></li>
              <li><Link href="/messages" className="hover:text-brand-600 dark:hover:text-white">Peer Messaging</Link></li>
              <li><Link href="/tutors" className="hover:text-brand-600 dark:hover:text-white">Find Tutors</Link></li>
              <li><Link href="/partner" className="hover:text-brand-600 dark:hover:text-white">Partner Program (₦500)</Link></li>
              <li><Link href="/library" className="hover:text-brand-600 dark:hover:text-white">Resource Library</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-white">
              Account
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-zinc-400">
              <li><Link href="/blog" className="hover:text-brand-600 dark:hover:text-white">Blog & Updates</Link></li>
              <li><Link href="/signup" className="hover:text-brand-600 dark:hover:text-white">Create Account</Link></li>
              <li><Link href="/login" className="hover:text-brand-600 dark:hover:text-white">Sign In</Link></li>
              <li><Link href="/pricing" className="hover:text-brand-600 dark:hover:text-white">Pricing & PalmPay</Link></li>
              <li><Link href="/dashboard" className="hover:text-brand-600 dark:hover:text-white">Student Dashboard</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200/80 dark:border-zinc-800/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-zinc-400">
            <p>© {new Date().getFullYear()} Lambda Exam OS. All rights reserved.</p>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-zinc-300 hover:text-brand-600 dark:hover:text-white"
            >
              Back to top <ArrowUp className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
