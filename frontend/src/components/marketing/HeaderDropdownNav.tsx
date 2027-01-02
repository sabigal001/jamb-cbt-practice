'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Bot,
  Building2,
  ChevronDown,
  Flame,
  FlaskConical,
  GraduationCap,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Timer,
  Trophy,
  Users,
} from 'lucide-react';

type MenuKey = 'features' | 'pricing' | 'partners' | null;

const FEATURE_CARDS = [
  { href: '/mock-exam', title: 'CBT Exams', desc: 'Timed 180-question mocks', icon: Timer, accent: 'text-indigo-400' },
  { href: '/drills', title: '100k+ Bank', desc: 'Randomized & LaTeX ready', icon: BookOpen, accent: 'text-sky-400' },
  { href: '/lab', title: 'Virtual Labs', desc: 'Physics, Chem & Biology', icon: FlaskConical, accent: 'text-cyan-400' },
  { href: '/ai-assistant', title: 'AI Tutor', desc: 'Step-by-step study help', icon: Bot, accent: 'text-violet-400' },
  { href: '/dashboard', title: 'Daily Streaks', desc: 'Haptic flames & reminders', icon: Flame, accent: 'text-amber-400' },
  { href: '/messages', title: 'Peer Messaging', desc: 'Study chats, replies & emojis', icon: MessageSquare, accent: 'text-emerald-400' },
  { href: '/legacy', title: 'Mistake Vault', desc: 'Auto-saved weak spots', icon: Trophy, accent: 'text-rose-400' },
];

const PRICING_CARDS = [
  { href: '/pricing', title: 'Free', price: '₦0', desc: '3 CBT exams & 1 AI/day', badge: 'Start' },
  { href: '/pricing', title: 'Basic', price: '₦1,500/yr', desc: '20 mocks & 80 AI/mo', badge: 'Value' },
  { href: '/pricing', title: 'Pro', price: '₦3,000/yr', desc: 'Unlimited mocks & 500 AI', badge: 'Popular' },
];

const PARTNER_CARDS = [
  {
    href: '/partner',
    title: 'Student Partners',
    desc: 'Share with friends & earn ₦500 per paid signup.',
    icon: Users,
    accent: 'text-sky-400',
  },
  {
    href: '/signup',
    title: 'Private Tutors',
    desc: 'Dedicated tutor dashboard with ₦500 referral tracking.',
    icon: GraduationCap,
    accent: 'text-indigo-400',
  },
  {
    href: '/signup',
    title: 'Tutorial Centres',
    desc: 'Cohort enrolments & automated ₦500 centre payouts.',
    icon: Building2,
    accent: 'text-emerald-400',
  },
];

export function HeaderDropdownNav() {
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);

  return (
    <nav
      className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700 dark:text-zinc-300 relative"
      onMouseLeave={() => setOpenMenu(null)}
    >
      {/* Features Dropdown */}
      <div
        className="relative py-2"
        onMouseEnter={() => setOpenMenu('features')}
      >
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'features' ? null : 'features'))}
          className="inline-flex items-center gap-1 hover:text-brand-600 dark:hover:text-white transition-colors"
        >
          Features
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'features' ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {openMenu === 'features' && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[540px] z-50"
            >
              <div className="rounded-3xl border border-slate-200/80 dark:border-white/15 bg-white/95 dark:bg-[#0d0e16]/95 backdrop-blur-2xl p-4 shadow-2xl shadow-black/40">
                <div className="grid grid-cols-3 gap-2.5">
                  {FEATURE_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                      <Link
                        key={card.title}
                        href={card.href}
                        onClick={() => setOpenMenu(null)}
                        className="aspect-square rounded-2xl border border-slate-200/70 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] hover:bg-brand-50/80 dark:hover:bg-white/[0.09] hover:border-brand-400/50 p-3.5 flex flex-col justify-between transition-all"
                      >
                        <Icon className={`w-5 h-5 ${card.accent}`} />
                        <div>
                          <p className="font-display font-bold text-xs text-slate-900 dark:text-white">
                            {card.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug mt-0.5">
                            {card.desc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Pricing Dropdown */}
      <div
        className="relative py-2"
        onMouseEnter={() => setOpenMenu('pricing')}
      >
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'pricing' ? null : 'pricing'))}
          className="inline-flex items-center gap-1 hover:text-brand-600 dark:hover:text-white transition-colors"
        >
          Pricing
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'pricing' ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {openMenu === 'pricing' && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[480px] z-50"
            >
              <div className="rounded-3xl border border-slate-200/80 dark:border-white/15 bg-white/95 dark:bg-[#0d0e16]/95 backdrop-blur-2xl p-4 shadow-2xl shadow-black/40 space-y-3">
                <div className="grid grid-cols-3 gap-2.5">
                  {PRICING_CARDS.map((card) => (
                    <Link
                      key={card.title}
                      href={card.href}
                      onClick={() => setOpenMenu(null)}
                      className="aspect-square rounded-2xl border border-slate-200/70 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] hover:border-brand-400/60 p-3.5 flex flex-col justify-between transition-all"
                    >
                      <span className="inline-flex w-fit text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-600/15 text-brand-600 dark:text-brand-300">
                        {card.badge}
                      </span>
                      <div>
                        <p className="font-display font-bold text-xs text-slate-900 dark:text-white">
                          {card.title}
                        </p>
                        <p className="font-display font-extrabold text-sm text-brand-600 dark:text-indigo-300 mt-0.5">
                          {card.price}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-snug mt-1">
                          {card.desc}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400 px-1">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Direct PalmPay transfer supported
                  </span>
                  <Link href="/pricing" onClick={() => setOpenMenu(null)} className="font-semibold text-brand-600 dark:text-indigo-300 hover:underline">
                    See details →
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Partners Dropdown */}
      <div
        className="relative py-2"
        onMouseEnter={() => setOpenMenu('partners')}
      >
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'partners' ? null : 'partners'))}
          className="inline-flex items-center gap-1 hover:text-brand-600 dark:hover:text-white transition-colors"
        >
          Partners
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'partners' ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {openMenu === 'partners' && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[500px] z-50"
            >
              <div className="rounded-3xl border border-slate-200/80 dark:border-white/15 bg-white/95 dark:bg-[#0d0e16]/95 backdrop-blur-2xl p-4 shadow-2xl shadow-black/40 space-y-2.5">
                <div className="grid grid-cols-3 gap-2.5">
                  {PARTNER_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                      <Link
                        key={card.title}
                        href={card.href}
                        onClick={() => setOpenMenu(null)}
                        className="aspect-square rounded-2xl border border-slate-200/70 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] hover:border-brand-400/60 p-3.5 flex flex-col justify-between transition-all"
                      >
                        <Icon className={`w-5 h-5 ${card.accent}`} />
                        <div>
                          <p className="font-display font-bold text-xs text-slate-900 dark:text-white">
                            {card.title}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-snug mt-1">
                            {card.desc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
                <p className="text-[11px] text-center text-slate-500 dark:text-zinc-400 flex items-center justify-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  Earn <strong className="text-emerald-500">₦500</strong> for every referred paid student
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <a href="#exams" className="py-2 hover:text-brand-600 dark:hover:text-white transition-colors">
        Exams
      </a>
    </nav>
  );
}
