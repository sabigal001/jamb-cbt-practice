'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, GraduationCap, Link2, Share2, Users, Wallet } from 'lucide-react';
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
        // user cancelled share
      }
    }
    void copyLink();
  };

  return (
    <AppShell
      title="Tutor & Tutorial Partner Portal"
      subtitle="Earn ₦1,500 for every referred student who upgrades to a paid plan"
    >
      <div className="space-y-6">
        {/* Referral Link Card */}
        <section className="rounded-2xl border border-brand-200 dark:border-brand-500/30 bg-gradient-to-br from-brand-50/90 via-white to-white dark:from-[#151428] dark:via-[#121216] dark:to-[#121216] p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Your Unique Referral Link
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-0.5">
                Share this link with your students or tutorial centre. Whenever someone signs up and activates Basic or Pro, you automatically earn{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">₦1,500</strong>.
              </p>
            </div>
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
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold transition-colors"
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

        {/* Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: 'Total Referred', value: String(stats?.totalReferred ?? 0), icon: Users },
            { label: 'Paid Conversions', value: String(stats?.paidConversions ?? 0), icon: Check },
            {
              label: 'Total Earned',
              value: `₦${(stats?.totalEarnedNaira ?? 0).toLocaleString()}`,
              icon: Wallet,
            },
            {
              label: 'Pending Payout',
              value: `₦${(stats?.pendingPayoutNaira ?? 0).toLocaleString()}`,
              icon: GraduationCap,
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
                  <Icon className="w-4 h-4 text-brand-500 shrink-0" />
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
          <h3 className="font-display font-bold text-base">Referred Students</h3>
          {!stats || stats.referrals.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-zinc-400 border border-dashed border-slate-200 dark:border-zinc-800 rounded-xl">
              No referrals yet. Share your link to start earning ₦1,500 per paid student.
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
