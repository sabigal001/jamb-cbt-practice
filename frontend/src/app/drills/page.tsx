'use client';

import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Eye,
  EyeOff,
  Flag,
  ListChecks,
  Search,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { QuestionService } from '@/core/services';
import { ALL_SUBJECTS, EXAM_CONFIGS } from '@/core/tokens';

export default function QuestionReaderPage() {
  const { questions, bookmarks, revisionList, toggleBookmark, toggleRevision, notify } = useApp();
  const [search, setSearch] = useState('');
  const [examFilter, setExamFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [onlySaved, setOnlySaved] = useState(false);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const years = useMemo(
    () => Array.from(new Set(questions.map((q) => String(q.year)))).sort((a, b) => Number(b) - Number(a)),
    [questions]
  );

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (q.status === 'draft') return false;
      if (examFilter !== 'ALL' && q.examType !== examFilter) return false;
      if (subjectFilter !== 'ALL' && q.subject !== subjectFilter) return false;
      if (yearFilter !== 'ALL' && String(q.year) !== yearFilter) return false;
      if (onlySaved && !bookmarks.includes(q.id) && !revisionList.includes(q.id)) return false;
      if (search.trim()) {
        const needle = search.toLowerCase();
        const hay = `${q.question} ${q.topic} ${q.subject} ${q.explanation}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [questions, examFilter, subjectFilter, yearFilter, onlySaved, search, bookmarks, revisionList]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleReport = (questionId: string) => {
    QuestionService.reportQuestion(questionId, 'Flagged for review by demo student');
    notify('Question flagged locally for admin review.', 'info');
  };

  return (
    <AppShell
      title="Question Reader"
      subtitle="Browse sample practice questions by exam, subject, topic, or year"
    >
      <div className="space-y-5">
        {/* Filters */}
        <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topics, keywords, or formulas..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-4 gap-2.5">
            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            >
              <option value="ALL">All exams</option>
              {EXAM_CONFIGS.map((e) => (
                <option key={e.id} value={e.id}>{e.shortName}</option>
              ))}
            </select>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            >
              <option value="ALL">All subjects</option>
              {ALL_SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            >
              <option value="ALL">All years</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <button
              onClick={() => setOnlySaved((v) => !v)}
              className={`px-3 py-2 rounded-xl border text-sm font-medium ${
                onlySaved
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900'
              }`}
            >
              {onlySaved ? 'Showing Saved Only' : 'Filter: Saved / Revision'}
            </button>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            Showing {filtered.length} sample demonstration questions (not verified historical past questions).
          </p>
        </section>

        {/* Questions list */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 p-10 text-center text-sm text-slate-500">
              No questions match your current filters. Try clearing your search.
            </div>
          ) : (
            filtered.map((q) => {
              const revealed = revealedIds.includes(q.id);
              const isBookmarked = bookmarks.includes(q.id);
              const isRevision = revisionList.includes(q.id);
              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded-md font-semibold bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                        {q.examType} {q.year}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                        {q.subject}
                      </span>
                      <span className="text-slate-500 dark:text-zinc-400">{q.topic}</span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider border border-slate-200 dark:border-zinc-700 text-slate-500">
                        Sample
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => toggleBookmark(q.id)}
                        title="Bookmark"
                        className={`p-1.5 rounded-lg border ${
                          isBookmarked
                            ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                            : 'border-slate-200 dark:border-zinc-700 text-slate-500'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleRevision(q.id)}
                        title="Add to revision list"
                        className={`p-1.5 rounded-lg border ${
                          isRevision
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-zinc-700 text-slate-500'
                        }`}
                      >
                        <ListChecks className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReport(q.id)}
                        title="Report question"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-500 hover:text-rose-500"
                      >
                        <Flag className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {q.passage && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                      {q.passage}
                    </div>
                  )}

                  {q.formula && (
                    <div className="px-3.5 py-2.5 rounded-xl bg-brand-50 dark:bg-brand-500/10 font-mono text-sm font-semibold text-brand-900 dark:text-brand-200">
                      {q.formula}
                    </div>
                  )}

                  <p className="text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                    {q.question}
                  </p>

                  <div className="grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const isCorrect = revealed && opt.id === q.correctAnswer;
                      return (
                        <div
                          key={opt.id}
                          className={`p-3 rounded-xl border text-sm flex items-start gap-2.5 ${
                            isCorrect
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15'
                              : 'border-slate-200 dark:border-zinc-800'
                          }`}
                        >
                          <span className="font-bold text-xs mt-0.5">{opt.id}.</span>
                          <span>{opt.text}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => toggleReveal(q.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                    >
                      {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {revealed ? 'Hide answer & explanation' : 'Reveal answer & explanation'}
                    </button>
                  </div>

                  {revealed && (
                    <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-sm text-emerald-900 dark:text-emerald-200">
                      <strong>Correct Answer: {q.correctAnswer}.</strong> {q.explanation}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </AppShell>
  );
}
