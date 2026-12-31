'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import { AppShell, LambdaLogo, ThemePillToggle } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { AdminService, QuestionService } from '@/core/services';
import { apiRequest, apiRequestStrict, getStoredAccessToken } from '@/core/services/backendClient';
import { ALL_SUBJECTS, EXAM_CONFIGS } from '@/core/tokens';
import type { AdminStudentRecord, ExamType, Question } from '@/core/types';

export default function LambdaAdminPage() {
  const { user, questions, login, refreshQuestions, notify } = useApp();
  const [adminQuestions, setAdminQuestions] = useState<Question[]>(questions);
  const [students, setStudents] = useState<AdminStudentRecord[]>(() => AdminService.getStudents());
  const [overview, setOverview] = useState<{
    totalQuestions: number;
    publishedQuestions: number;
    totalStudents: number;
    mockRevenueNaira: number;
  } | null>(null);
  const [tab, setTab] = useState<'overview' | 'questions' | 'students'>('overview');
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
  const [status, setStatus] = useState<'published' | 'draft'>('published');

  const loadAdminData = async () => {
    if (!getStoredAccessToken()) {
      setAdminQuestions(questions);
      return;
    }
    const [ovRes, stRes, qRes] = await Promise.all([
      apiRequest<{
        totalQuestions: number;
        publishedQuestions: number;
        totalStudents: number;
        mockRevenueNaira: number;
      }>('/api/v2/admin/overview/'),
      apiRequest<{ students: AdminStudentRecord[] }>('/api/v2/admin/students/'),
      apiRequest<{ questions: Question[] }>('/api/v2/questions/?includeDrafts=true'),
    ]);
    if (ovRes) setOverview(ovRes);
    if (stRes?.students) setStudents(stRes.students);
    if (qRes?.questions) setAdminQuestions(qRes.questions);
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
      notify(`Signed in to Admin Portal as ${signedIn.fullName}`, 'success');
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
                Lambda Admin Login
              </h1>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Sign in with your Django superuser or staff account.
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
                  placeholder="superuser username or email"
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

        <p className="text-center text-xs text-slate-400">Lambda Exam OS · Admin Portal</p>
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
      explanation: explanation.trim() || 'Explanation added via Admin Portal.',
      difficulty: 'medium' as const,
      status,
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
        notify(`Published to live database (${status})!`, 'success');
      } else {
        const localQ: Question = { id: `q_admin_${Date.now()}`, ...payload };
        QuestionService.add(localQ);
        setAdminQuestions((prev) => [localQ, ...prev]);
        refreshQuestions();
        notify(`Question saved as ${status}!`, 'success');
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

  return (
    <AppShell
      title="Admin Portal"
      subtitle="Manage questions, students, and subscription analytics"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview' as const, label: 'Overview' },
              { id: 'questions' as const, label: `Questions (${adminQuestions.length})` },
              { id: 'students' as const, label: `Students (${students.length})` },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
                  tab === item.id
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white dark:bg-[#121216] border-slate-200 dark:border-zinc-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => void loadAdminData()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] text-xs font-semibold hover:border-brand-500"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {tab === 'overview' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Questions', value: overview?.totalQuestions ?? adminQuestions.length },
              {
                label: 'Published Questions',
                value:
                  overview?.publishedQuestions ??
                  adminQuestions.filter((q) => q.status !== 'draft').length,
              },
              { label: 'Registered Students', value: overview?.totalStudents ?? students.length },
              {
                label: 'Annual Revenue',
                value: `₦${(overview?.mockRevenueNaira ?? 0).toLocaleString()}`,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5"
              >
                <p className="text-xs text-slate-500">{stat.label}</p>
                <p className="font-display font-bold text-2xl mt-1">{stat.value}</p>
              </div>
            ))}
          </div>
        )}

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
                placeholder="Question prompt..."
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
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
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
                {filteredQuestions.map((q) => (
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
              </div>
            </div>
          </div>
        )}

        {tab === 'students' && (
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4 overflow-x-auto">
            <h2 className="font-display font-bold text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-600" /> Students
            </h2>
            {students.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No registered students yet.</p>
            ) : (
              <table className="w-full text-sm text-left min-w-[560px]">
                <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-zinc-800">
                  <tr>
                    <th className="py-2">Name</th>
                    <th className="py-2">Exam</th>
                    <th className="py-2">Plan</th>
                    <th className="py-2">Attempts</th>
                    <th className="py-2">Avg</th>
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
      </div>
    </AppShell>
  );
}
