'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ALL_SUBJECTS, EXAM_CONFIGS } from '@/core/tokens';
import type { ExamType } from '@/core/types';
import { LambdaLogo } from '@/components/layout/AppShell';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, updateUser, notify } = useApp();
  const [step, setStep] = useState(1);
  const [examType, setExamType] = useState<ExamType>(user?.examType || 'JAMB');
  const [examYear, setExamYear] = useState(user?.examYear || 2027);
  const [subjects, setSubjects] = useState<string[]>(
    user?.subjects || ['Use of English', 'Mathematics', 'Physics', 'Chemistry']
  );
  const [targetScore, setTargetScore] = useState(String(user?.targetScore || 300));
  const [prepGoal, setPrepGoal] = useState(user?.prepGoal || 'University admission');
  const [school, setSchool] = useState(user?.school || '');
  const [state, setState] = useState(user?.state || 'Lagos');

  const toggleSubject = (subject: string) => {
    setSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  };

  const finish = () => {
    updateUser({
      examType,
      examYear,
      subjects: subjects.length > 0 ? subjects : ['Use of English', 'Mathematics'],
      targetScore: Number(targetScore) || undefined,
      prepGoal,
      school: school.trim() || 'Lambda Learner',
      state,
      onboardingCompleted: true,
      emailVerified: true,
    });
    notify('Study profile saved!', 'success');
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8fafc] dark:bg-[#0a0a0c]">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 sm:p-8 shadow-soft space-y-6">
        <div className="flex items-center justify-between">
          <LambdaLogo />
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Step {step} of 3
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-brand-600 transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h1 className="font-display font-bold text-2xl">Choose your examination</h1>
              <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                We’ll tailor your CBT defaults and recommendations around this exam.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {EXAM_CONFIGS.map((exam) => (
                <button
                  key={exam.id}
                  onClick={() => setExamType(exam.id)}
                  className={`text-left p-4 rounded-xl border transition-colors ${
                    examType === exam.id
                      ? 'border-brand-600 bg-brand-50/70 dark:bg-brand-500/15'
                      : 'border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  <p className="font-display font-bold text-sm">{exam.name}</p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                    {exam.defaultSubjectsCount} subjects default
                  </p>
                </button>
              ))}
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Examination year
              </span>
              <select
                value={examYear}
                onChange={(e) => setExamYear(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              >
                <option value={2027}>2027</option>
                <option value={2028}>2028</option>
                <option value={2029}>2029</option>
              </select>
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h1 className="font-display font-bold text-2xl">Select your subjects</h1>
              <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                Pick the subjects you are actively preparing for ({subjects.length} selected).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ALL_SUBJECTS.map((subject) => {
                const selected = subjects.includes(subject);
                return (
                  <button
                    key={subject}
                    onClick={() => toggleSubject(subject)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors ${
                      selected
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-900'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                    {subject}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h1 className="font-display font-bold text-2xl">Goals & student profile</h1>
              <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                Personalise your dashboard targets and school leaderboard.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold">Target score (optional)</span>
                <input
                  type="number"
                  value={targetScore}
                  onChange={(e) => setTargetScore(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold">State</span>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">School / Tutorial centre (optional)</span>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="e.g. King’s College Lagos"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Preparation goal</span>
              <input
                type="text"
                value={prepGoal}
                onChange={(e) => setPrepGoal(e.target.value)}
                placeholder="e.g. Medicine admission"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
            </label>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-sm font-medium disabled:opacity-40"
          >
            Back
          </button>
          {step < 3 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={finish}
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
