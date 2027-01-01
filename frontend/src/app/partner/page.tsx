'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Check,
  Copy,
  GraduationCap,
  Link2,
  Share2,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { apiRequest, getStoredAccessToken } from '@/core/services/backendClient';

interface ReferralRow {
  id: string;
  name: string;
  planId: string;
  joinedAt: string;
  paid: boolean;
  commissionNaira: number;
  payoutStatus: string;
}

interface PartnerStats {
  referralCode: string;
  referralLink: string;
  commissionPerStudent: number;
  totalReferred: number;
  paidConversions: number;
  totalEarnedNaira: number;
  pendingPayoutNaira: number;
  referrals: ReferralRow[];
}

export default function PartnerDashboardPage() {
  const { user, notify } = useApp();
  const [stats, setStats] = useState<PartnerStats | null>(null);
  const [copied, setCopied] = useState(false);

  const role = user?.role || 'student';
  const isTutor = role === 'tutor';
  const isCentre = role === 'centre';
  const isPartner = isTutor || isCentre;

  const fallbackCode = user?.referralCode || 'LMB-PARTNER';
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://lambda-wheat.vercel.app';
  const referralLink = stats?.referralLink || `${origin}/signup?ref=${fallbackCode}`;

  useEffect(() => {
    if (!getStoredAccessToken()) return;
    void apiRequest<PartnerStats>('/api/v2/partner/dashboard/').then((res) => {
      if (res) setStats(res);
    });
  }, [user?.id]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      notify('Referral link copied!', 'success');
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(20);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Could not copy automatically. Please copy the link manually.', 'info');
    }
  };

  const shareLink = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Join Lambda Exam OS',
          text: 'Prepare for JAMB, WAEC & NECO with 100k+ randomized questions and AI help:',
          url: referralLink,
        });
        return;
      } catch {
        // cancelled
      }
    }
    void copyLink();
  };

  const shellTitle = isCentre
    ? 'Tutorial Centre Dashboard'
    : isTutor
    ? 'Tutor Partner Dashboard'
    : 'Partner & Referral Program';

  const shellSubtitle = isCentre
    ? `${user?.school || user?.fullName || 'Your Centre'} — Cohort enrolments & ₦500 commissions`
    : isTutor
    ? `${user?.fullName || 'Tutor'} — Track your students & ₦500 commissions`
    : 'Share Lambda with friends or register as a Tutor / Tutorial Centre to earn ₦500 per paid student';

  const heroGradient = isCentre
    ? 'from-emerald-50 via-teal-50/60 to-white dark:from-[#0e1e1a] dark:via-[#101818] dark:to-[#121216] border-emerald-200 dark:border-emerald-500/30'
    : isTutor
    ? 'from-indigo-50 via-violet-50/60 to-white dark:from-[#16142a] dark:via-[#13131d] dark:to-[#121216] border-indigo-200 dark:border-indigo-500/30'
    : 'from-brand-50/90 via-white to-white dark:from-[#151428] dark:via-[#121216] dark:to-[#121216] border-brand-200 dark:border-brand-500/30';

  const iconBg = isCentre ? 'bg-emerald-600' : isTutor ? 'bg-indigo-600' : 'bg-brand-600';
  const IconComp = isCentre ? Building2 : isTutor ? GraduationCap : Sparkles;

  return (
    <AppShell title={shellTitle} subtitle={shellSubtitle}>
      <div className="space-y-6">
        {/* Role-Distinct Hero Banner */}
        <section className={`rounded-2xl border bg-gradient-to-br p-5 space-y-4 ${heroGradient}`}>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className={`w-11 h-11 rounded-xl text-white flex items-center justify-center shrink-0 ${iconBg}`}>
                <IconComp className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/80 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 mb-1">
                  {isCentre ? 'Tutorial Centre' : isTutor ? 'Verified Tutor Track' : 'Student View'}
                </span>
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  {isCentre
                    ? 'Centre Enrolment & Referral Link'
                    : isTutor
                    ? 'Your Tutor Referral Link'
                    : 'Earn ₦500 Per Paid Referral'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-0.5">
                  Whenever someone signs up with your link and upgrades to Basic or Pro, you automatically earn{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">₦500</strong>.
                </p>
              </div>
            </div>

            {!isPartner && (
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold shrink-0 hover:opacity-90"
              >
                Register as Partner <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 min-w-0">
              <Link2 className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-xs sm:text-sm font-mono truncate text-slate-800 dark:text-zinc-200">
                {referralLink}
              </span>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={copyLink}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold transition-colors ${
                  isCentre
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-brand-600 hover:bg-brand-700'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy Link'}
              </button>
              <button
                type="button"
                onClick={shareLink}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:text-sm font-semibold hover:bg-slate-50 dark:hover:bg-zinc-800"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            Referral Code: <strong className="font-mono">{stats?.referralCode || fallbackCode}</strong>
          </p>
        </section>

        {/* Distinct Role Modules */}
        {isTutor && (
          <section className="rounded-2xl border border-indigo-200/70 dark:border-indigo-500/20 bg-white dark:bg-[#121216] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display font-bold text-sm text-indigo-700 dark:text-indigo-300">
                Tutor Teaching Profile
              </h3>
              <p className="text-xs text-slate-600 dark:text-zinc-400">
                Specialties: {(user?.subjects || ['Mathematics', 'Physics']).join(', ')} · Location: {user?.state || 'Nigeria'}
              </p>
            </div>
            <Link
              href="/settings"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              Update subjects →
            </Link>
          </section>
        )}

        {isCentre && (
          <section className="grid sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-emerald-200/70 dark:border-emerald-500/20 bg-white dark:bg-[#121216] p-4">
              <p className="text-xs text-slate-500">Centre Name</p>
              <p className="font-display font-bold text-base mt-1 truncate">{user?.school || user?.fullName}</p>
            </div>
            <div className="rounded-2xl border border-emerald-200/70 dark:border-emerald-500/20 bg-white dark:bg-[#121216] p-4">
              <p className="text-xs text-slate-500">Campus Location</p>
              <p className="font-display font-bold text-base mt-1 truncate">{user?.state || 'Nigeria'}</p>
            </div>
            <div className="rounded-2xl border border-emerald-200/70 dark:border-emerald-500/20 bg-white dark:bg-[#121216] p-4">
              <p className="text-xs text-slate-500">Cohort Commission Rate</p>
              <p className="font-display font-bold text-base text-emerald-600 dark:text-emerald-400 mt-1">
                ₦500 / Paid Student
              </p>
            </div>
          </section>
        )}

        {/* Earnings & Referral KPIs */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: isCentre ? 'Enrolled via Link' : 'Total Referred',
              value: String(stats?.totalReferred ?? 0),
              icon: Users,
            },
            { label: 'Paid Conversions', value: String(stats?.paidConversions ?? 0), icon: Check },
            {
              label: 'Total Earned',
              value: `₦${(stats?.totalEarnedNaira ?? 0).toLocaleString()}`,
              icon: Wallet,
            },
            {
              label: 'Pending Payout',
              value: `₦${(stats?.pendingPayoutNaira ?? 0).toLocaleString()}`,
              icon: isCentre ? Building2 : GraduationCap,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4"
              >
                <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400">
                  <span className="text-xs font-medium">{item.label}</span>
                  <Icon className={`w-4 h-4 shrink-0 ${isCentre ? 'text-emerald-500' : 'text-brand-500'}`} />
                </div>
                <p className="font-display font-bold text-xl sm:text-2xl mt-2 text-slate-900 dark:text-white">
                  {item.value}
                </p>
              </div>
            );
          })}
        </section>

        {/* Referred Students Table */}
        <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
          <h3 className="font-display font-bold text-base">
            {isCentre ? 'Centre Student Enrolments' : 'Referred Students'}
          </h3>
          {!stats || stats.referrals.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-zinc-400 border border-dashed border-slate-200 dark:border-zinc-800 rounded-xl">
              No referrals yet. Share your link to start earning ₦500 per paid student.
            </div>
          ) : (
            <div className="overflow-x-auto -mx-5 px-5">
              <table className="w-full text-sm text-left min-w-[480px]">
                <thead className="text-xs uppercase text-slate-400 border-b border-slate-100 dark:border-zinc-800">
                  <tr>
                    <th className="py-2 pr-4">Student</th>
                    <th className="py-2 pr-4">Joined</th>
                    <th className="py-2 pr-4">Plan</th>
                    <th className="py-2 pr-4">Commission</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                  {stats.referrals.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 pr-4 font-medium">{row.name}</td>
                      <td className="py-3 pr-4 text-slate-500 text-xs">{row.joinedAt}</td>
                      <td className="py-3 pr-4 uppercase text-xs font-bold">{row.planId}</td>
                      <td className="py-3 pr-4 font-semibold text-emerald-600 dark:text-emerald-400">
                        ₦{row.commissionNaira.toLocaleString()}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            row.paid
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                          }`}
                        >
                          {row.payoutStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
