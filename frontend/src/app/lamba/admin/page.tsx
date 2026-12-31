'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bug,
  CheckCircle2,
  CreditCard,
  Download,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import { LambdaLogo, ThemePillToggle } from '@/components/layout/AppShell';
import { AdminLineChart } from '@/components/admin/AdminLineChart';
import { useApp } from '@/context/AppContext';
import { AdminService, QuestionService } from '@/core/services';
import { apiRequest, apiRequestStrict, getStoredAccessToken } from '@/core/services/backendClient';
import { ALL_SUBJECTS, EXAM_CONFIGS } from '@/core/tokens';
import type { ExamType, Question } from '@/core/types';

interface DailyGrowthPoint {
  date: string;
  label: string;
  newUsers: number;
  totalUsers: number;
  activeUsers: number;
  revenue: number;
}

interface AdminOverview {
  totalQuestions: number;
  publishedQuestions: number;
  totalStudents: number;
  totalAdmins: number;
  totalAttempts: number;
  mockRevenueNaira: number;
  dau: number;
  wau: number;
  mau: number;
  newUsersToday: number;
  newUsersWeek: number;
  newUsersMonth: number;
  paidSubscribers: number;
  conversionRate: number;
  openReports: number;
  totalReports: number;
  dailyGrowth: DailyGrowthPoint[];
  planBreakdown: { free: number; basic: number; pro: number };
}

interface AdminStudentRow {
  id: string;
  name: string;
  email: string;
  examType: string;
  planId: string;
  attempts: number;
  avgScore: number;
  streakDays?: number;
  verified?: boolean;
  joinedAt?: string;
  status: string;
}

interface BugReportRow {
  id: string;
  questionId: string;
  questionSubject: string;
  questionText: string;
  reporter: string;
  reason: string;
  resolved: boolean;
  createdAt: string;
}

export default function LambdaAdminPage() {
  const { user, questions, login, logout, refreshQuestions, notify } = useApp();
  const [adminQuestions, setAdminQuestions] = useState<Question[]>(questions);
  const [students, setStudents] = useState<AdminStudentRow[]>([]);
  const [reports, setReports] = useState<BugReportRow[]>([]);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<'analytics' | 'questions' | 'students' | 'reports'>('analytics');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  // Admin inline login state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Create Question state
  const [qExam, setQExam] = useState<ExamType>('JAMB');
  const [qSubject, setQSubject] = useState('Physics');
  const [qTopic, setQTopic] = useState('Mechanics');
  const [qYear, setQYear] = useState(2026);
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correct, setCorrect] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [explanation, setExplanation] = useState('');
  const [qStatus, setQStatus] = useState<'published' | 'draft'>('published');

  const loadAdminData = async () => {
    if (!getStoredAccessToken()) {
      setAdminQuestions(questions);
      return;
    }
    const [ovRes, stRes, qRes, repRes] = await Promise.all([
      apiRequest<AdminOverview>('/api/v2/admin/overview/'),
      apiRequest<{ students: AdminStudentRow[] }>('/api/v2/admin/students/'),
      apiRequest<{ questions: Question[] }>('/api/v2/questions/?includeDrafts=true'),
      apiRequest<{ reports: BugReportRow[] }>('/api/v2/admin/reports/'),
    ]);
    if (ovRes) setOverview(ovRes);
    if (stRes?.students) setStudents(stRes.students);
    if (qRes?.questions) setAdminQuestions(qRes.questions);
    if (repRes?.reports) setReports(repRes.reports);
  };

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    void loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const filteredQuestions = useMemo(() => {
    if (!search.trim()) return adminQuestions;
    const needle = search.toLowerCase();
    return adminQuestions.filter((q) =>
      `${q.question} ${q.subject} ${q.topic} ${q.examType}`.toLowerCase().includes(needle)
    );
  }, [adminQuestions, search]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!identifier.trim() || !password) {
      setLoginError('Enter your admin username/email and password.');
      return;
    }
    setLoginLoading(true);
    try {
      const signedIn = await login(identifier.trim(), password);
      if (signedIn.role !== 'admin') {
        setLoginError('This account does not have administrator privileges.');
        return;
      }
      notify(`Signed in to Admin Console as ${signedIn.fullName}`, 'success');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6 bg-[#f8fafc] dark:bg-[#0a0a0c]">
        <div className="max-w-md w-full mx-auto flex items-center justify-between pt-2">
          <LambdaLogo />
          <ThemePillToggle />
        </div>

        <div className="w-full max-w-md mx-auto rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 sm:p-8 shadow-xl space-y-6 my-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                Lambda Admin Console
              </h1>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Administrator-only access. Sign in with your staff or superuser account.
              </p>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300">
                {loginError}
              </div>
            )}

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Username or Email
              </span>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin username or email"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Password
              </span>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loginLoading ? 'Verifying...' : 'Sign in to Admin'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-400">Lambda Exam OS · Admin Console</p>
      </div>
    );
  }

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim() || !optA.trim() || !optB.trim()) {
      notify('Enter the question and at least options A & B.', 'error');
      return;
    }

    const payload = {
      examType: qExam,
      year: qYear,
      subject: qSubject,
      topic: qTopic.trim() || 'General',
      question: qText.trim(),
      options: [
        { id: 'A' as const, text: optA.trim() },
        { id: 'B' as const, text: optB.trim() },
        { id: 'C' as const, text: optC.trim() || 'Option C' },
        { id: 'D' as const, text: optD.trim() || 'Option D' },
      ],
      correctAnswer: correct,
      explanation: explanation.trim() || 'Explanation added via Admin Console.',
      difficulty: 'medium' as const,
      status: qStatus,
      isSample: false,
    };

    setSaving(true);
    try {
      if (getStoredAccessToken()) {
        const res = await apiRequestStrict<{ question: Question }>('/api/v2/questions/', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        if (res.error || !res.data?.question) {
          notify(res.error || 'Failed to save question to backend.', 'error');
          return;
        }
        setAdminQuestions((prev) => [res.data!.question, ...prev]);
        refreshQuestions();
        notify(`Published to live database (${qStatus})!`, 'success');
      } else {
        const localQ: Question = { id: `q_admin_${Date.now()}`, ...payload };
        QuestionService.add(localQ);
        setAdminQuestions((prev) => [localQ, ...prev]);
        refreshQuestions();
        notify(`Question saved as ${qStatus}!`, 'success');
      }
      setQText('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setExplanation('');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (q: Question) => {
    const nextStatus = q.status === 'draft' ? 'published' : 'draft';
    if (getStoredAccessToken() && /^\d+$/.test(q.id)) {
      const res = await apiRequestStrict<{ question: Question }>(`/api/v2/questions/${q.id}/`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.error || !res.data?.question) {
        notify(res.error || 'Could not update question status.', 'error');
        return;
      }
      setAdminQuestions((prev) => prev.map((x) => (x.id === q.id ? res.data!.question : x)));
      refreshQuestions();
      notify(`Question marked as ${nextStatus}.`, 'success');
      return;
    }
    QuestionService.update(q.id, { status: nextStatus });
    setAdminQuestions((prev) => prev.map((x) => (x.id === q.id ? { ...x, status: nextStatus } : x)));
    refreshQuestions();
  };

  const handleDelete = async (id: string) => {
    if (getStoredAccessToken() && /^\d+$/.test(id)) {
      const res = await apiRequestStrict(`/api/v2/questions/${id}/`, { method: 'DELETE' });
      if (res.error) {
        notify(res.error || 'Failed to delete question.', 'error');
        return;
      }
      setAdminQuestions((prev) => prev.filter((q) => q.id !== id));
      refreshQuestions();
      notify('Question deleted from live database.', 'info');
      return;
    }
    QuestionService.remove(id);
    setAdminQuestions((prev) => prev.filter((q) => q.id !== id));
    refreshQuestions();
    notify('Question deleted.', 'info');
  };

  const handleToggleReport = async (rep: BugReportRow) => {
    const res = await apiRequestStrict<{ id: string; resolved: boolean }>(
      `/api/v2/admin/reports/${rep.id}/`,
      {
        method: 'PATCH',
        body: JSON.stringify({ resolved: !rep.resolved }),
      }
    );
    if (res.error || !res.data) {
      notify(res.error || 'Failed to update report.', 'error');
      return;
    }
    setReports((prev) => prev.map((r) => (r.id === rep.id ? { ...r, resolved: res.data!.resolved } : r)));
    notify(res.data.resolved ? 'Marked report as resolved.' : 'Report reopened.', 'success');
  };

  const handleExportCsv = () => {
    const csv = AdminService.exportQuestionsCsv(adminQuestions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lambda-questions.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported questions CSV.', 'success');
  };

  const growthSeries = overview?.dailyGrowth ?? [];
  const totalPlans = Math.max(
    1,
    (overview?.planBreakdown.free ?? 0) +
      (overview?.planBreakdown.basic ?? 0) +
      (overview?.planBreakdown.pro ?? 0)
  );
  const stickiness =
    overview && overview.mau > 0 ? Math.round((overview.dau / overview.mau) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0c] text-slate-900 dark:text-zinc-100">
      {/* Dedicated Admin Header (isolated from student navigation) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-[#101014]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LambdaLogo />
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
              <Shield className="w-3 h-3" /> Admin Console
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:block text-right">
              <p className="text-xs font-bold leading-tight">{user.fullName}</p>
              <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold uppercase">
                Administrator
              </p>
            </div>
            <ThemePillToggle />
            <button
              onClick={() => void loadAdminData()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] text-xs font-semibold hover:border-brand-500"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-500/10"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
              Operations & Growth
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
              Isolated admin workspace — excludes administrator accounts from all student counts, growth charts, and rankings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
              { id: 'questions' as const, label: `Questions (${adminQuestions.length})`, icon: Plus },
              { id: 'students' as const, label: `Students (${overview?.totalStudents ?? students.length})`, icon: Users },
              { id: 'reports' as const, label: `Bug Reports (${overview?.openReports ?? reports.filter((r) => !r.resolved).length})`, icon: Bug },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    tab === item.id
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white dark:bg-[#121216] border-slate-200 dark:border-zinc-800 hover:border-brand-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── ANALYTICS TAB ─────────────────────────────────────────────────── */}
        {tab === 'analytics' && (
          <div className="space-y-6">
            {/* Primary KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-1">
                <p className="text-xs text-slate-500 flex items-center justify-between">
                  DAU (Daily Active) <Activity className="w-4 h-4 text-brand-500" />
                </p>
                <p className="font-display font-bold text-2xl">{overview?.dau ?? 0}</p>
                <p className="text-[11px] text-slate-400">
                  WAU: {overview?.wau ?? 0} · Stickiness: {stickiness}%
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-1">
                <p className="text-xs text-slate-500 flex items-center justify-between">
                  MAU (Monthly Active) <TrendingUp className="w-4 h-4 text-indigo-500" />
                </p>
                <p className="font-display font-bold text-2xl">{overview?.mau ?? 0}</p>
                <p className="text-[11px] text-slate-400">
                  Last 30 days active students
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-1">
                <p className="text-xs text-slate-500 flex items-center justify-between">
                  Registered Students <Users className="w-4 h-4 text-sky-500" />
                </p>
                <p className="font-display font-bold text-2xl">{overview?.totalStudents ?? 0}</p>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  +{overview?.newUsersToday ?? 0} today · +{overview?.newUsersWeek ?? 0} this week · +{overview?.newUsersMonth ?? 0} 30d
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-1">
                <p className="text-xs text-slate-500 flex items-center justify-between">
                  Revenue (₦) <CreditCard className="w-4 h-4 text-emerald-500" />
                </p>
                <p className="font-display font-bold text-2xl">
                  ₦{(overview?.mockRevenueNaira ?? 0).toLocaleString()}
                </p>
                <p className="text-[11px] text-slate-400">
                  {overview?.paidSubscribers ?? 0} paid ({overview?.conversionRate ?? 0}% conv.)
                </p>
              </div>
            </div>

            {/* Line Charts */}
            <div className="grid lg:grid-cols-2 gap-4">
              <AdminLineChart
                title="Cumulative Student Growth (14 Days)"
                subtitle="Total non-admin student accounts over time"
                data={growthSeries.map((d) => ({ label: d.label, value: d.totalUsers }))}
                color="#6366f1"
                primaryLabel="Total Students"
              />
              <AdminLineChart
                title="Daily Active vs New Students (14 Days)"
                subtitle="Comparing daily engagement against fresh signups"
                data={growthSeries.map((d) => ({
                  label: d.label,
                  value: d.activeUsers,
                  secondary: d.newUsers,
                }))}
                color="#0ea5e9"
                secondaryColor="#10b981"
                primaryLabel="Active"
                secondaryLabel="New Signups"
              />
            </div>

            <div className="grid lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <AdminLineChart
                  title="Daily Revenue Trend (14 Days)"
                  subtitle="Successful subscription transactions in Naira (₦)"
                  data={growthSeries.map((d) => ({ label: d.label, value: d.revenue }))}
                  color="#10b981"
                  primaryLabel="Revenue"
                  prefix="₦"
                  height={160}
                />
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
                <div>
                  <h3 className="font-display font-bold text-sm">Plan Distribution</h3>
                  <p className="text-[11px] text-slate-500">Breakdown of real student accounts</p>
                </div>
                {[
                  { label: 'Free', count: overview?.planBreakdown.free ?? 0, bar: 'bg-slate-400' },
                  { label: 'Basic (₦1,500/yr)', count: overview?.planBreakdown.basic ?? 0, bar: 'bg-sky-500' },
                  { label: 'Pro (₦3,000/yr)', count: overview?.planBreakdown.pro ?? 0, bar: 'bg-brand-600' },
                ].map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{row.label}</span>
                      <span className="text-slate-500">
                        {row.count} ({Math.round((row.count / totalPlans) * 100)}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className={`h-full ${row.bar}`}
                        style={{ width: `${Math.round((row.count / totalPlans) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}

                <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 grid grid-cols-2 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900">
                    <p className="text-[10px] text-slate-500">Questions</p>
                    <p className="font-bold text-sm">{overview?.totalQuestions ?? adminQuestions.length}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900">
                    <p className="text-[10px] text-slate-500">Open Reports</p>
                    <p className="font-bold text-sm text-rose-500">{overview?.openReports ?? 0}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── QUESTIONS TAB ─────────────────────────────────────────────────── */}
        {tab === 'questions' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <form
              onSubmit={(e) => void handleAddQuestion(e)}
              className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3 h-fit"
            >
              <h2 className="font-display font-bold text-base flex items-center gap-2">
                <Plus className="w-4 h-4 text-brand-600" />
                Add Question
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={qExam}
                  onChange={(e) => setQExam(e.target.value as ExamType)}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                >
                  {EXAM_CONFIGS.map((e) => (
                    <option key={e.id} value={e.id}>{e.shortName}</option>
                  ))}
                </select>
                <select
                  value={qSubject}
                  onChange={(e) => setQSubject(e.target.value)}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                >
                  {ALL_SUBJECTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={qTopic}
                  onChange={(e) => setQTopic(e.target.value)}
                  placeholder="Topic"
                  className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                />
                <input
                  type="number"
                  value={qYear}
                  onChange={(e) => setQYear(Number(e.target.value))}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                />
              </div>
              <textarea
                rows={3}
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Question prompt (supports **bold**, *italic*, `code`)..."
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs" />
                <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs" />
                <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs" />
                <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={correct}
                  onChange={(e) => setCorrect(e.target.value as 'A' | 'B' | 'C' | 'D')}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                >
                  <option value="A">Correct: A</option>
                  <option value="B">Correct: B</option>
                  <option value="C">Correct: C</option>
                  <option value="D">Correct: D</option>
                </select>
                <select
                  value={qStatus}
                  onChange={(e) => setQStatus(e.target.value as 'published' | 'draft')}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                >
                  <option value="published">Publish</option>
                  <option value="draft">Save as Draft</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Explanation..."
                className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Question'}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-bold text-base">
                  Question Bank ({filteredQuestions.length})
                </h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Filter questions..."
                      className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs w-44"
                    />
                  </div>
                  <button
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" /> CSV
                  </button>
                </div>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-zinc-800 max-h-[60vh] overflow-y-auto">
                {filteredQuestions.slice(0, 120).map((q) => (
                  <div key={q.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                        {q.examType} · {q.subject} · {q.topic}
                      </p>
                      <p className="text-sm mt-0.5 line-clamp-2">{q.question}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => void handleToggleStatus(q)}
                        className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                          q.status === 'draft'
                            ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                            : 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        }`}
                      >
                        {q.status || 'published'}
                      </button>
                      <button
                        onClick={() => void handleDelete(q.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                        title="Delete question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {filteredQuestions.length > 120 && (
                  <p className="text-xs text-slate-400 pt-3 text-center">
                    Showing first 120 of {filteredQuestions.length}. Use search to narrow down or export CSV for all rows.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── STUDENTS TAB ──────────────────────────────────────────────────── */}
        {tab === 'students' && (
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4 overflow-x-auto">
            <div>
              <h2 className="font-display font-bold text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-brand-600" /> Registered Students
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Summary metrics only — administrator accounts and private student messages are strictly excluded.
              </p>
            </div>
            {students.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 dark:border-zinc-800 rounded-xl">
                <p className="text-sm font-semibold">No students available</p>
                <p className="text-xs text-slate-500 mt-1">
                  Real student accounts will appear here once they sign up.
                </p>
              </div>
            ) : (
              <table className="w-full text-sm text-left min-w-[640px]">
                <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-zinc-800">
                  <tr>
                    <th className="py-2">Student</th>
                    <th className="py-2">Exam</th>
                    <th className="py-2">Plan</th>
                    <th className="py-2">Attempts</th>
                    <th className="py-2">Avg</th>
                    <th className="py-2">Joined</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                  {students.map((st) => (
                    <tr key={st.id}>
                      <td className="py-3 font-medium">
                        {st.name}
                        <p className="text-[11px] text-slate-500 font-normal">{st.email}</p>
                      </td>
                      <td className="py-3">{st.examType}</td>
                      <td className="py-3 uppercase text-xs font-bold">{st.planId}</td>
                      <td className="py-3">{st.attempts}</td>
                      <td className="py-3">{st.avgScore}%</td>
                      <td className="py-3 text-xs text-slate-500">{st.joinedAt || '—'}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          {st.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ── BUG REPORTS TAB ───────────────────────────────────────────────── */}
        {tab === 'reports' && (
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
            <div>
              <h2 className="font-display font-bold text-base flex items-center gap-2">
                <Bug className="w-4 h-4 text-rose-500" /> Bug & Question Reports
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track issues reported by students and mark them resolved after fixing.
              </p>
            </div>
            {reports.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 dark:border-zinc-800 rounded-xl">
                <p className="text-sm font-semibold">No bug reports available</p>
                <p className="text-xs text-slate-500 mt-1">
                  All clear — no student-submitted question or bug reports right now.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {reports.map((rep) => (
                  <div key={rep.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            rep.resolved
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                          }`}
                        >
                          {rep.resolved ? 'Resolved' : 'Open'}
                        </span>
                        <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                          {rep.questionSubject}
                        </span>
                        <span className="text-[11px] text-slate-400">{rep.createdAt}</span>
                      </div>
                      <p className="text-sm font-medium">{rep.reason}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        Question: {rep.questionText} · Reported by {rep.reporter}
                      </p>
                    </div>
                    <button
                      onClick={() => void handleToggleReport(rep)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border shrink-0 ${
                        rep.resolved
                          ? 'border-slate-300 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-900'
                          : 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {rep.resolved ? 'Reopen' : 'Mark Resolved'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
