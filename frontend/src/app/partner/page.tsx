'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Check,
  Copy,
  ExternalLink,
  GraduationCap,
  Link2,
  Share2,
  Sparkles,
  Unlink,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { apiRequest, apiRequestStrict, getStoredAccessToken } from '@/core/services/backendClient';

interface ReferralRow {
  id: string;
  name: string;
  planId: string;
  joinedAt: string;
  paid: boolean;
  commissionNaira: number;
  payoutStatus: string;
}

interface AffiliatedCentreInfo {
  id: string;
  name: string;
  state: string;
  code: string;
  status: string;
}

interface AffiliatedTutorRow {
  id: string;
  name: string;
  email: string;
  subjects: string[];
  specialty: string;
  status: string;
}

interface CentreDirectoryItem {
  id: string;
  name: string;
  state: string;
  code: string;
  subjects: string[];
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
  affiliatedCentre?: AffiliatedCentreInfo | null;
  affiliatedTutors?: AffiliatedTutorRow[];
  liveClass?: { url: string; title: string; schedule: string };
}

export default function PartnerDashboardPage() {
  const { user, notify } = useApp();
  const [stats, setStats] = useState<PartnerStats | null>(null);
  const [centres, setCentres] = useState<CentreDirectoryItem[]>([]);
  const [copied, setCopied] = useState(false);

  // Tutor <-> Centre linking state
  const [centreCode, setCentreCode] = useState('');
  const [selectedCentreId, setSelectedCentreId] = useState('');
  const [linking, setLinking] = useState(false);

  // Online / Hybrid Live Classroom state
  const [classTitle, setClassTitle] = useState('');
  const [classUrl, setClassUrl] = useState('');
  const [classSchedule, setClassSchedule] = useState('');
  const [savingClass, setSavingClass] = useState(false);

  const role = user?.role || 'student';
  const isTutor = role === 'tutor';
  const isCentre = role === 'centre';
  const isPartner = isTutor || isCentre;
  const teachesOnlineOrHybrid =
    isTutor &&
    (!user?.prepGoal ||
      user.prepGoal.toLowerCase().includes('online') ||
      user.prepGoal.toLowerCase().includes('hybrid'));

  const fallbackCode = user?.referralCode || 'LMB-PARTNER';
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://lambda-wheat.vercel.app';
  const referralLink = stats?.referralLink || `${origin}/signup?ref=${fallbackCode}`;

  const loadDashboard = async () => {
    if (!getStoredAccessToken()) return;
    const res = await apiRequest<PartnerStats>('/api/v2/partner/dashboard/');
    if (res) {
      setStats(res);
      if (res.liveClass) {
        setClassTitle(res.liveClass.title || '');
        setClassUrl(res.liveClass.url || '');
        setClassSchedule(res.liveClass.schedule || '');
      }
    }
    if (isTutor) {
      const cRes = await apiRequest<{ centres: CentreDirectoryItem[] }>('/api/v2/partner/centres/');
      if (cRes?.centres) setCentres(cRes.centres);
    }
  };

  useEffect(() => {
    void loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, role]);

  const copyText = async (val: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(true);
      notify(msg, 'success');
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(20);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Could not copy automatically.', 'info');
    }
  };

  const shareLink = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Join Lambda',
          text: 'Prepare for JAMB, WAEC & NECO with 100k+ randomized questions and AI help:',
          url: referralLink,
        });
        return;
      } catch {
        // cancelled
      }
    }
    void copyText(referralLink, 'Referral link copied!');
  };

  const saveLiveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingClass(true);
    try {
      const res = await apiRequestStrict<{ liveClass: { url: string; title: string; schedule: string } }>(
        '/api/v2/partner/live-class/',
        {
          method: 'PATCH',
          body: JSON.stringify({
            title: classTitle,
            url: classUrl,
            schedule: classSchedule,
          }),
        }
      );
      if (res.error) {
        notify(res.error, 'error');
        return;
      }
      if (res.data?.liveClass) {
        setClassUrl(res.data.liveClass.url);
        setClassTitle(res.data.liveClass.title);
        setClassSchedule(res.data.liveClass.schedule);
      }
      notify('Live classroom saved!', 'success');
    } finally {
      setSavingClass(false);
    }
  };

  const requestAffiliation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCentreId && !centreCode.trim()) {
      notify('Select a Tutorial Centre or enter its referral code.', 'error');
      return;
    }
    setLinking(true);
    try {
      const res = await apiRequestStrict<{ centre: AffiliatedCentreInfo }>(
        '/api/v2/partner/affiliate/',
        {
          method: 'POST',
          body: JSON.stringify({
            centreId: selectedCentreId || undefined,
            centreCode: centreCode.trim().toUpperCase() || undefined,
          }),
        }
      );
      if (res.error) {
        notify(res.error, 'error');
        return;
      }
      setCentreCode('');
      setSelectedCentreId('');
      await loadDashboard();
      notify('Affiliation request sent to the Tutorial Centre!', 'success');
    } finally {
      setLinking(false);
    }
  };

  const unlinkCentre = async () => {
    const res = await apiRequestStrict('/api/v2/partner/affiliate/', { method: 'DELETE' });
    if (res.error) {
      notify(res.error, 'error');
      return;
    }
    await loadDashboard();
    notify('Unlinked from Tutorial Centre.', 'info');
  };

  const manageTutor = async (tutorId: string, action: 'approve' | 'remove') => {
    const res = await apiRequestStrict(`/api/v2/partner/affiliates/${tutorId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    });
    if (res.error) {
      notify(res.error, 'error');
      return;
    }
    await loadDashboard();
    notify(action === 'approve' ? 'Tutor approved & linked!' : 'Tutor removed.', 'success');
  };

  const shellTitle = isCentre
    ? 'Tutorial Centre Dashboard'
    : isTutor
    ? 'Tutor Partner Dashboard'
    : 'Partner & Referral Program';

  const shellSubtitle = isCentre
    ? `${user?.school || user?.fullName || 'Your Centre'} — Cohorts, affiliated tutors & ₦500 commissions`
    : isTutor
    ? `${user?.fullName || 'Tutor'} — Online classroom, centre links & ₦500 commissions`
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
                  {isCentre ? 'Tutorial Centre' : isTutor ? 'Private Tutor' : 'Student View'}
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
                onClick={() => void copyText(referralLink, 'Referral link copied!')}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold transition-colors ${
                  isCentre ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-brand-600 hover:bg-brand-700'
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
            Partner Code (share with students or affiliated tutors):{' '}
            <strong className="font-mono">{stats?.referralCode || fallbackCode}</strong>
          </p>
        </section>

        {/* Online / Hybrid Classroom Panel (for Online or Hybrid Tutors) */}
        {teachesOnlineOrHybrid && (
          <section className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/25 bg-white dark:bg-[#121216] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                  <Video className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-base">Online / Hybrid Live Classroom</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Manage your Google Meet, Zoom, or Jitsi class link and schedule for online students.
                  </p>
                </div>
              </div>
              {classUrl && (
                <a
                  href={classUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0"
                >
                  Start Class <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <form onSubmit={(e) => void saveLiveClass(e)} className="grid sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={classTitle}
                onChange={(e) => setClassTitle(e.target.value)}
                placeholder="Class title (e.g. JAMB Physics Review)"
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={classUrl}
                onChange={(e) => setClassUrl(e.target.value)}
                placeholder="https://meet.google.com/..."
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={classSchedule}
                onChange={(e) => setClassSchedule(e.target.value)}
                placeholder="Schedule (e.g. Tue & Thu · 5:00 PM)"
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:text-sm"
              />
              <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500">
                  Mode: <strong>{user?.prepGoal || 'Online / Hybrid'}</strong>
                </span>
                <div className="flex gap-2">
                  {classUrl && (
                    <button
                      type="button"
                      onClick={() => void copyText(classUrl, 'Live class link copied!')}
                      className="px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-semibold"
                    >
                      Copy Class Link
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingClass}
                    className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold disabled:opacity-60"
                  >
                    {savingClass ? 'Saving...' : 'Save Classroom'}
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}

        {/* Tutor ↔ Tutorial Centre Affiliation Panel */}
        {isTutor && (
          <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <Building2 className="w-5 h-5 text-emerald-500" />
              <div>
                <h3 className="font-display font-bold text-base">Tutorial Centre Affiliation</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Teach at a registered Tutorial Centre on Lambda? Link your profile to them.
                </p>
              </div>
            </div>

            {stats?.affiliatedCentre ? (
              <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-sm">{stats.affiliatedCentre.name}</p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    {stats.affiliatedCentre.state} · Code: {stats.affiliatedCentre.code}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${
                      stats.affiliatedCentre.status === 'approved'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {stats.affiliatedCentre.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => void unlinkCentre()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold"
                  >
                    <Unlink className="w-3.5 h-3.5" /> Unlink
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => void requestAffiliation(e)} className="grid sm:grid-cols-3 gap-3">
                <select
                  value={selectedCentreId}
                  onChange={(e) => setSelectedCentreId(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:text-sm"
                >
                  <option value="">Pick a registered centre...</option>
                  {centres.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.state})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={centreCode}
                  onChange={(e) => setCentreCode(e.target.value.toUpperCase())}
                  placeholder="Or enter centre code (LMB-...)"
                  className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:text-sm font-mono uppercase"
                />
                <button
                  type="submit"
                  disabled={linking}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-60"
                >
                  {linking ? 'Linking...' : 'Request Affiliation'}
                </button>
              </form>
            )}
          </section>
        )}

        {/* Tutorial Centre: Affiliated Tutors Roster */}
        {isCentre && (
          <section className="rounded-2xl border border-emerald-200/70 dark:border-emerald-500/20 bg-white dark:bg-[#121216] p-5 space-y-4">
            <div>
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-emerald-500" />
                Affiliated Tutors ({stats?.affiliatedTutors?.length ?? 0})
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Share your code <strong className="font-mono">{stats?.referralCode || fallbackCode}</strong> with private tutors teaching at your centre so they can link here.
              </p>
            </div>

            {!stats?.affiliatedTutors || stats.affiliatedTutors.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-zinc-800 rounded-xl">
                No affiliated tutors yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {stats.affiliatedTutors.map((t) => (
                  <div key={t.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm">{t.name}</p>
                      <p className="text-xs text-slate-500">
                        {t.specialty} · {t.subjects.join(', ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {t.status === 'pending' ? (
                        <button
                          type="button"
                          onClick={() => void manageTutor(t.id, 'approve')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                        >
                          Approve
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                          Linked
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => void manageTutor(t.id, 'remove')}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
