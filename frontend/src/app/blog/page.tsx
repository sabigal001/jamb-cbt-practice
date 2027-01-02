import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Building2, FlaskConical, MessageSquare, Sparkles } from 'lucide-react';
import { LambdaLogo, ThemePillToggle } from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: 'Blog & Updates',
  description:
    'Product announcements, study guides, and updates from Lambda — including Tutorial Centre & Private Tutor partner support.',
};

const POSTS = [
  {
    slug: 'tutorial-centres-and-private-tutors',
    date: 'Jan 2, 2027',
    tag: 'Announcement',
    title: 'Lambda now supports Tutorial Centres and Private Tutors',
    excerpt:
      'Tutorial centres and private tutors can now register directly with dedicated dashboards, unique referral links, and automated ₦500 commissions for every referred student who upgrades to a paid plan.',
    highlights: [
      'Distinct 3-step onboarding flows for Students, Private Tutors, and Tutorial Centres.',
      'Dedicated Tutor and Centre dashboards with minimal, clutter-free sidebars.',
      'Automated ₦500 payout tracking per paid conversion via your unique ?ref= link.',
    ],
    icon: Building2,
    accent: 'text-emerald-500',
    cta: { href: '/signup', label: 'Register as a Partner' },
  },
  {
    slug: '100k-randomized-questions-latex',
    date: 'Jan 1, 2027',
    tag: 'Platform Update',
    title: '100,000+ randomized questions with crisp KaTeX equations',
    excerpt:
      'Every CBT mock and drill now pulls freshly randomized questions across 20 subjects with textbook-quality Maths, Physics, and Chemistry notation — and zero broken comprehension passages.',
    highlights: [
      'Full 180-question JAMB simulation (60 Use of English + 40 × 3 core subjects).',
      'Instant KaTeX rendering for fractions, exponents, roots, and SI units.',
      'Free tier includes 3 full CBT exams and 1 AI question every day.',
    ],
    icon: Sparkles,
    accent: 'text-brand-500',
    cta: { href: '/mock-exam', label: 'Try Live CBT' },
  },
  {
    slug: 'peer-messaging-and-virtual-labs',
    date: 'Dec 30, 2026',
    tag: 'Features',
    title: 'Peer Messaging & Interactive Virtual Science Labs',
    excerpt:
      'Study smarter together with WhatsApp-style peer messaging (swipe to reply, emoji reactions, live sync) and hands-on Physics, Chemistry, and Biology virtual practicals.',
    highlights: [
      'Direct peer messaging to share notes, checklists, and exam strategies.',
      'Interactive Ohm’s Law circuit, titration lab, and cell structure explorer.',
      'Duolingo-style daily streaks with haptic feedback and browser reminders.',
    ],
    icon: MessageSquare,
    accent: 'text-cyan-500',
    cta: { href: '/lab', label: 'Open Virtual Lab' },
  },
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#07070d] text-slate-900 dark:text-zinc-100">
      <div className="sticky top-3 z-40 px-3 sm:px-6">
        <header className="max-w-5xl mx-auto h-16 px-4 sm:px-5 rounded-full hyperglass flex items-center justify-between gap-3">
          <LambdaLogo />
          <div className="flex items-center gap-3">
            <ThemePillToggle />
            <Link
              href="/signup"
              className="px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold"
            >
              Get started
            </Link>
          </div>
        </header>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight">
            Lambda Blog & Updates
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-2xl">
            Product announcements, partner program news, and exam preparation updates from the Lambda team.
          </p>
        </div>

        <div className="space-y-8">
          {POSTS.map((post) => {
            const Icon = post.icon;
            return (
              <article
                key={post.slug}
                className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#10111a] p-6 sm:p-8 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                    <Icon className={`w-4 h-4 ${post.accent}`} />
                    {post.tag}
                  </span>
                  <span className="text-slate-500 dark:text-zinc-400">{post.date}</span>
                </div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-white">
                  {post.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {post.excerpt}
                </p>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-zinc-300 list-disc pl-5">
                  {post.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <div className="pt-2">
                  <Link
                    href={post.cta.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    {post.cta.label} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#10111a] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FlaskConical className="w-5 h-5 text-cyan-500 shrink-0" />
            <p className="text-sm text-slate-700 dark:text-zinc-300">
              Ready to try the new CBT engine and virtual science labs?
            </p>
          </div>
          <Link
            href="/signup"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shrink-0"
          >
            Create Free Account
          </Link>
        </div>
      </main>
    </div>
  );
}
