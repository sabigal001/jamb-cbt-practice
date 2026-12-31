'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { FormattedText } from '@/components/shared/FormattedText';
import { useApp } from '@/context/AppContext';
import { ExamService } from '@/core/services';
import { ALL_SUBJECTS, EXAM_CONFIGS } from '@/core/tokens';
import type { ExamAttempt, ExamType, Question } from '@/core/types';

type Phase = 'setup' | 'running' | 'results';

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MockExamPage() {
  const { user, saveAttempt, notify } = useApp();
  const [phase, setPhase] = useState<Phase>('setup');
  const [examType, setExamType] = useState<ExamType>(user?.examType || 'JAMB');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    'Use of English',
    'Mathematics',
    'Physics',
    'Chemistry',
  ]);
  const [perSubject, setPerSubject] = useState(4);
  const [durationMinutes, setDurationMinutes] = useState(20);

  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [result, setResult] = useState<ExamAttempt | null>(null);
  const [activeSubjectTab, setActiveSubjectTab] = useState<string>('ALL');
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcExpr, setCalcExpr] = useState('');
  const [calcOutput, setCalcOutput] = useState('0');

  const safeEval = (expr: string): string => {
    const cleaned = expr.replace(/[^0-9+\-*/().]/g, '');
    if (!cleaned) return '0';
    try {
      const fn = new Function(`"use strict"; return (${cleaned});`);
      const val = fn();
      if (typeof val === 'number' && Number.isFinite(val)) {
        return Number.isInteger(val) ? String(val) : val.toFixed(6).replace(/\.?0+$/, '');
      }
      return 'Error';
    } catch {
      return 'Error';
    }
  };

  // Restore in-progress exam if the student accidentally refreshed
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.sessionStorage.getItem('lambda_active_exam');
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.phase === 'running' && Array.isArray(saved.examQuestions) && saved.examQuestions.length > 0) {
        setExamType(saved.examType);
        setExamQuestions(saved.examQuestions);
        setAnswers(saved.answers || {});
        setFlagged(saved.flagged || []);
        setCurrentIndex(saved.currentIndex || 0);
        setSecondsLeft(Math.max(1, saved.secondsLeft || 60));
        setStartedAt(saved.startedAt || Date.now());
        setPhase('running');
      }
    } catch {
      // ignore corrupted draft
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (phase === 'running' && examQuestions.length > 0) {
      window.sessionStorage.setItem(
        'lambda_active_exam',
        JSON.stringify({
          phase,
          examType,
          examQuestions,
          answers,
          flagged,
          currentIndex,
          secondsLeft,
          startedAt,
        })
      );
    } else if (phase === 'results') {
      window.sessionStorage.removeItem('lambda_active_exam');
    }
  }, [phase, examType, examQuestions, answers, flagged, currentIndex, secondsLeft, startedAt]);

  // Real JAMB-style keyboard shortcuts during CBT exam
  useEffect(() => {
    if (phase !== 'running' || confirmOpen || calcOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      const q = examQuestions[currentIndex];
      if (!q) return;
      if (key === 'a' || key === 'b' || key === 'c' || key === 'd') {
        setAnswers((prev) => ({ ...prev, [q.id]: key.toUpperCase() as 'A' | 'B' | 'C' | 'D' }));
      } else if (key === 'n' || e.key === 'ArrowRight') {
        setCurrentIndex((i) => Math.min(examQuestions.length - 1, i + 1));
      } else if (key === 'p' || e.key === 'ArrowLeft') {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (key === 'f') {
        setFlagged((prev) => (prev.includes(q.id) ? prev.filter((id) => id !== q.id) : [...prev, q.id]));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, confirmOpen, calcOpen, examQuestions, currentIndex]);

  const config = useMemo(
    () => EXAM_CONFIGS.find((c) => c.id === examType) || EXAM_CONFIGS[0],
    [examType]
  );

  useEffect(() => {
    if (phase !== 'running') return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, secondsLeft]);

  const toggleSubject = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  };

  const startExam = () => {
    if (selectedSubjects.length === 0) {
      notify('Select at least one subject to start.', 'error');
      return;
    }
    const built = ExamService.buildExamQuestions(examType, selectedSubjects, perSubject);
    setExamQuestions(built);
    setAnswers({});
    setFlagged([]);
    setCurrentIndex(0);
    setActiveSubjectTab('ALL');
    setSecondsLeft(durationMinutes * 60);
    setStartedAt(Date.now());
    setPhase('running');
  };

  const finishExam = () => {
    setConfirmOpen(false);
    const total = examQuestions.length;
    let correctCount = 0;
    const subjectMap: Record<string, { total: number; correct: number }> = {};

    for (const q of examQuestions) {
      if (!subjectMap[q.subject]) subjectMap[q.subject] = { total: 0, correct: 0 };
      subjectMap[q.subject].total += 1;
      if (answers[q.id] === q.correctAnswer) {
        correctCount += 1;
        subjectMap[q.subject].correct += 1;
      }
    }

    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const score =
      config.maxScore === 400
        ? Math.round((correctCount / Math.max(1, total)) * 400)
        : percentage;

    const attempt: ExamAttempt = {
      id: `att_${Date.now()}`,
      examType,
      subjects: Array.from(new Set(examQuestions.map((q) => q.subject))),
      totalQuestions: total,
      answeredCount: Object.keys(answers).length,
      correctCount,
      score,
      maxScore: config.maxScore,
      percentage,
      durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      completedAt: new Date().toISOString(),
      subjectBreakdown: Object.entries(subjectMap).map(([subject, stat]) => ({
        subject,
        total: stat.total,
        correct: stat.correct,
        percentage: Math.round((stat.correct / stat.total) * 100),
      })),
      answers,
      questionIds: examQuestions.map((q) => q.id),
    };

    saveAttempt(attempt);
    setResult(attempt);
    setPhase('results');
    notify('Examination submitted and saved locally.', 'success');
  };

  const currentQuestion = examQuestions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = Math.max(0, examQuestions.length - answeredCount);
  const subjectsInExam = Array.from(new Set(examQuestions.map((q) => q.subject)));

  return (
    <AppShell
      title="CBT Examination Engine"
      subtitle="Timed multi-exam simulation with instant scoring and corrections"
    >
      {phase === 'setup' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 sm:p-6 space-y-6">
            <div>
              <h2 className="font-display font-bold text-xl">Configure your CBT session</h2>
              <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                Choose your exam format, subjects, and timer to begin.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                1. Examination type
              </label>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {EXAM_CONFIGS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setExamType(item.id);
                      setDurationMinutes(item.defaultDurationMinutes);
                      setPerSubject(item.defaultQuestionsPerSubject);
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      examType === item.id
                        ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/15'
                        : 'border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900'
                    }`}
                  >
                    <p className="font-display font-bold text-sm">{item.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                      Max score: {item.maxScore}
                    </p>
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400">{config.scoringNote}</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                2. Subjects ({selectedSubjects.length} selected)
              </label>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                {ALL_SUBJECTS.map((subject) => {
                  const active = selectedSubjects.includes(subject);
                  return (
                    <button
                      key={subject}
                      onClick={() => toggleSubject(subject)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-brand-600 text-white border-brand-600'
                          : 'border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-900'
                      }`}
                    >
                      {subject}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Questions per subject
                </span>
                <select
                  value={perSubject}
                  onChange={(e) => setPerSubject(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                >
                  <option value={3}>3 questions</option>
                  <option value={4}>4 questions</option>
                  <option value={5}>5 questions</option>
                  <option value={10}>10 questions</option>
                  <option value={20}>20 questions</option>
                  <option value={40}>40 questions</option>
                  <option value={45}>45 questions (Full 180 for 4 subjects)</option>
                </select>
              </label>
              <label className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Duration (minutes)
                </span>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                >
                  <option value={10}>10 minutes</option>
                  <option value={20}>20 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                  <option value={90}>90 minutes</option>
                  <option value={120}>120 minutes (Full JAMB)</option>
                </select>
              </label>
            </div>

            <button
              onClick={startExam}
              className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Timer className="w-4 h-4" />
              Start {examType} Examination
            </button>
          </div>
        </div>
      )}

      {phase === 'running' && currentQuestion && (
        <div className="space-y-5">
          {/* Exam Header Bar */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveSubjectTab('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  activeSubjectTab === 'ALL'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300'
                }`}
              >
                All ({examQuestions.length})
              </button>
              {subjectsInExam.map((sub) => (
                <button
                  key={sub}
                  onClick={() => {
                    setActiveSubjectTab(sub);
                    const first = examQuestions.findIndex((q) => q.subject === sub);
                    if (first >= 0) setCurrentIndex(first);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    activeSubjectTab === sub
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setCalcOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-zinc-800"
                title="Built-in Calculator"
              >
                <Calculator className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                <span className="hidden sm:inline">Calc</span>
              </button>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-mono font-bold ${
                  secondsLeft < 120
                    ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                    : 'bg-slate-100 text-slate-800 dark:bg-zinc-800 dark:text-zinc-100'
                }`}
              >
                <Clock className="w-4 h-4" />
                {formatClock(secondsLeft)}
              </span>
              <button
                onClick={() => setConfirmOpen(true)}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                Submit
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-5">
            {/* Question Panel */}
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                  Question {currentIndex + 1} of {examQuestions.length} · {currentQuestion.subject}
                </span>
                <button
                  onClick={() =>
                    setFlagged((prev) =>
                      prev.includes(currentQuestion.id)
                        ? prev.filter((id) => id !== currentQuestion.id)
                        : [...prev, currentQuestion.id]
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                    flagged.includes(currentQuestion.id)
                      ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-300'
                      : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {flagged.includes(currentQuestion.id) ? 'Flagged' : 'Mark for review'}
                </button>
              </div>

              {currentQuestion.passage && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Passage
                  </p>
                  <FormattedText text={currentQuestion.passage} />
                </div>
              )}

              {currentQuestion.formula && (
                <div className="px-4 py-3 rounded-xl bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/30 font-mono text-sm font-semibold text-brand-900 dark:text-brand-200">
                  {currentQuestion.formula}
                </div>
              )}

              {currentQuestion.diagramLabel && (
                <div className="px-4 py-3 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 text-xs text-slate-600 dark:text-zinc-400">
                  Diagram reference: {currentQuestion.diagramLabel}
                </div>
              )}

              <p className="text-base sm:text-lg font-medium text-slate-900 dark:text-white leading-relaxed">
                <FormattedText text={currentQuestion.question} />
              </p>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => {
                  const chosen = answers[currentQuestion.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt.id }))
                      }
                      className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-colors ${
                        chosen
                          ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/15'
                          : 'border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${
                          chosen
                            ? 'bg-brand-600 text-white'
                            : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300'
                        }`}
                      >
                        {opt.id}
                      </span>
                      <span className="text-sm text-slate-800 dark:text-zinc-100">
                        <FormattedText text={opt.text} />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-zinc-800">
                <button
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  disabled={currentIndex === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-sm font-medium disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" /> Previous
                </button>
                <button
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(examQuestions.length - 1, i + 1))
                  }
                  disabled={currentIndex === examQuestions.length - 1}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold disabled:opacity-40"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Question Navigator Grid */}
            <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4 h-fit">
              <h3 className="font-display font-bold text-sm">Question Navigator</h3>
              <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2">
                {examQuestions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]);
                  const isFlagged = flagged.includes(q.id);
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-9 rounded-lg text-xs font-bold border transition-colors ${
                        isCurrent
                          ? 'ring-2 ring-brand-500 border-brand-600'
                          : 'border-slate-200 dark:border-zinc-700'
                      } ${
                        isFlagged
                          ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-200'
                          : isAnswered
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 dark:bg-zinc-900 text-slate-600 dark:text-zinc-300'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-zinc-400 pt-2 border-t border-slate-100 dark:border-zinc-800">
                <span>Answered: {answeredCount}</span>
                <span>Unanswered: {unansweredCount}</span>
                <span>Flagged: {flagged.length}</span>
              </div>
              <p className="text-[11px] text-slate-400 pt-1">
                Shortcuts: <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">A–D</kbd> answer ·{' '}
                <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">N/P</kbd> next/prev ·{' '}
                <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">F</kbd> flag
              </p>
            </aside>
          </div>

          {/* Built-in Calculator Modal */}
          {calcOpen && (
            <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-64 rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-[#121216] shadow-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5 text-brand-600" /> Calculator
                </span>
                <button onClick={() => setCalcOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900 text-right font-mono">
                <p className="text-[11px] text-slate-400 truncate min-h-[16px]">{calcExpr || '0'}</p>
                <p className="text-lg font-bold truncate">{calcOutput}</p>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-xs font-semibold">
                {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', 'C', '+'].map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (key === 'C') {
                          setCalcExpr('');
                          setCalcOutput('0');
                        } else {
                          const next = calcExpr + key;
                          setCalcExpr(next);
                        }
                      }}
                      className="py-2 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700"
                    >
                      {key}
                    </button>
                  )
                )}
                <button
                  type="button"
                  onClick={() => setCalcExpr((prev) => prev.slice(0, -1))}
                  className="col-span-2 py-2 rounded-lg bg-slate-200 dark:bg-zinc-700"
                >
                  DEL
                </button>
                <button
                  type="button"
                  onClick={() => setCalcOutput(safeEval(calcExpr))}
                  className="col-span-2 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700"
                >
                  =
                </button>
              </div>
            </div>
          )}

          {/* Confirm Submit Modal */}
          {confirmOpen && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
              <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#121216] border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display font-bold text-lg">Submit examination?</h3>
                    <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                      You have answered <strong>{answeredCount}</strong> of{' '}
                      <strong>{examQuestions.length}</strong> questions.
                      {unansweredCount > 0 && (
                        <> There are still <strong>{unansweredCount} unanswered</strong> questions.</>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setConfirmOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-sm font-medium"
                  >
                    Keep working
                  </button>
                  <button
                    onClick={finishExam}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                  >
                    Submit now
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {phase === 'results' && result && (
        <div className="max-w-4xl mx-auto space-y-6">
          <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  {result.examType} Result Summary
                </p>
                <h2 className="font-display font-bold text-3xl mt-1">
                  {result.score} / {result.maxScore}{' '}
                  <span className="text-lg text-slate-500">({result.percentage}%)</span>
                </h2>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                  {result.correctCount} correct out of {result.totalQuestions} · Time:{' '}
                  {formatClock(result.durationSeconds)}
                </p>
              </div>
              <button
                onClick={() => setPhase('setup')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
              >
                <RotateCcw className="w-4 h-4" /> Take another exam
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {result.subjectBreakdown.map((sub) => (
                <div
                  key={sub.subject}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800"
                >
                  <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                    {sub.subject}
                  </p>
                  <p className="font-display font-bold text-lg mt-1">
                    {sub.correct}/{sub.total} ({sub.percentage}%)
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 space-y-4">
            <h3 className="font-display font-bold text-lg">Corrections & Explanations</h3>
            <div className="space-y-4">
              {examQuestions.map((q, idx) => {
                const picked = answers[q.id];
                const isCorrect = picked === q.correctAnswer;
                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold">
                        {idx + 1}. <FormattedText text={q.question} />
                      </p>
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400">
                      Your answer: <strong>{picked || 'Unanswered'}</strong> · Correct answer:{' '}
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        {q.correctAnswer}
                      </strong>
                    </p>
                    <p className="text-xs bg-slate-50 dark:bg-zinc-900 p-3 rounded-lg text-slate-700 dark:text-zinc-300">
                      <FormattedText text={q.explanation} />
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
