'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, FileText, Search, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { LibraryService } from '@/core/services';
import { apiRequest, getStoredAccessToken } from '@/core/services/backendClient';
import type { LibraryResource, ResourceCategory } from '@/core/types';

const CATEGORIES: ('ALL' | ResourceCategory)[] = [
  'ALL',
  'Past Questions',
  'Notes',
  'Study Guides',
  'Revision Sheets',
  'Permitted Texts',
  'Recommended',
];

export default function LibraryPage() {
  const [resources, setResources] = useState<LibraryResource[]>([]);
  const [category, setCategory] = useState<'ALL' | ResourceCategory>('ALL');
  const [search, setSearch] = useState('');
  const [reading, setReading] = useState<LibraryResource | null>(null);

  useEffect(() => {
    void apiRequest<{ resources: LibraryResource[] }>('/api/v2/library/').then((res) => {
      if (res?.resources && res.resources.length > 0) {
        setResources(res.resources);
      } else {
        setResources(LibraryService.getResources());
      }
    });
  }, []);

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      if (category !== 'ALL' && r.category !== category) return false;
      if (search.trim()) {
        const hay = `${r.title} ${r.subject} ${r.summary}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }, [resources, category, search]);

  const markRead = (res: LibraryResource, pct: number) => {
    if (getStoredAccessToken() && /^\d+$/.test(res.id)) {
      void apiRequest(`/api/v2/library/${res.id}/progress/`, {
        method: 'PATCH',
        body: JSON.stringify({ progressPercent: pct }),
      });
    }
    const next = LibraryService.updateProgress(res.id, pct);
    setResources((prev) =>
      prev.map((r) => (r.id === res.id ? { ...r, progressPercent: pct } : r))
    );
    const updated = next.find((x) => x.id === res.id) || { ...res, progressPercent: pct };
    setReading({ ...updated, progressPercent: pct });
  };

  return (
    <AppShell
      title="Resource Library"
      subtitle="Study guides, notes, and revision sheets"
    >
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes, guides, or formula sheets..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  category === cat
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-900'
                }`}
              >
                {cat === 'ALL' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121216] p-10 text-center">
            <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">No resources available</p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              Study guides, revision sheets, and notes will appear here once published.
            </p>
          </div>
        ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  {res.category}
                </span>
                <span className="text-[11px] text-slate-500">{res.pages} pages</span>
              </div>
              <div>
                <h3 className="font-display font-bold text-base leading-snug">{res.title}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  {res.subject} · {res.examType} · {res.readTime}
                </p>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed flex-1">
                {res.summary}
              </p>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Reading progress</span>
                  <span>{res.progressPercent}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${res.progressPercent}%` }}
                  />
                </div>
              </div>
              <button
                onClick={() => setReading(res)}
                className="w-full py-2 rounded-xl border border-slate-300 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" /> Open Reader
              </button>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* Document Reader Modal */}
      {reading && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#121216] border border-slate-200 dark:border-zinc-800 p-6 space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                  <FileText className="w-3.5 h-3.5" /> Document Reader
                </span>
                <h2 className="font-display font-bold text-xl mt-1">{reading.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{reading.subject} · {reading.updatedAt}</p>
              </div>
              <button onClick={() => setReading(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-3 text-sm leading-relaxed">
              {reading.contentPreview.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-200 dark:border-zinc-800">
                Preview snippet — full PDF viewing will plug into `LibraryService` when real resources are hosted.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => markRead(reading, 50)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 text-xs font-medium"
                >
                  Mark 50%
                </button>
                <button
                  onClick={() => markRead(reading, 100)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                >
                  Mark Complete (100%)
                </button>
              </div>
              <span className="text-xs text-slate-500">Current: {reading.progressPercent}%</span>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
