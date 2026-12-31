'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Building2, MapPin, Search, Star, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { TutorService } from '@/core/services';
import { apiRequest, getStoredAccessToken } from '@/core/services/backendClient';
import { ALL_SUBJECTS } from '@/core/tokens';
import type { TutorEnquiry, TutorialCentre, TutorProfile } from '@/core/types';

export default function TutorsPage() {
  const { notify } = useApp();
  const [tutors, setTutors] = useState<TutorProfile[]>(() => TutorService.getTutors());
  const [centres, setCentres] = useState<TutorialCentre[]>(() => TutorService.getCentres());
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('ALL');
  const [mode, setMode] = useState('ALL');
  const [enquiries, setEnquiries] = useState<TutorEnquiry[]>([]);
  const [target, setTarget] = useState<{ name: string; type: 'tutor' | 'centre'; subject: string } | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setEnquiries(TutorService.getEnquiries());
    void apiRequest<{ tutors: TutorProfile[]; centres: TutorialCentre[] }>('/api/v2/tutors/').then(
      (res) => {
        if (res?.tutors) setTutors(res.tutors);
        if (res?.centres) setCentres(res.centres);
      }
    );
    if (getStoredAccessToken()) {
      void apiRequest<{ enquiries: TutorEnquiry[] }>('/api/v2/enquiries/').then((res) => {
        if (res?.enquiries) setEnquiries(res.enquiries);
      });
    }
  }, []);

  const filteredTutors = tutors.filter((t) => {
    if (subject !== 'ALL' && !t.subjects.includes(subject)) return false;
    if (mode !== 'ALL' && t.mode !== mode) return false;
    if (search.trim() && !`${t.name} ${t.location} ${t.subjects.join(' ')}`.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  const submitEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!target || !message.trim()) return;
    if (getStoredAccessToken()) {
      void apiRequest('/api/v2/enquiries/', {
        method: 'POST',
        body: JSON.stringify({
          targetName: target.name,
          targetType: target.type,
          subject: target.subject,
          message: message.trim(),
        }),
      });
    }
    const next = TutorService.submitEnquiry({
      targetName: target.name,
      targetType: target.type,
      subject: target.subject,
      message: message.trim(),
    });
    setEnquiries(next);
    setTarget(null);
    setMessage('');
    notify('Enquiry sent and saved to your tracker.', 'success');
  };

  return (
    <AppShell
      title="Tutor Marketplace & Centres"
      subtitle="Discover subject tutors and partner tutorial centres"
    >
      <div className="space-y-8">
        {/* Filters */}
        <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 grid sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or location..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />
          </div>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
          >
            <option value="ALL">All subjects</option>
            {ALL_SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
          >
            <option value="ALL">Online & Physical</option>
            <option value="Online">Online only</option>
            <option value="Physical">Physical only</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </section>

        {/* Tutors grid */}
        <section className="space-y-3">
          <h2 className="font-display font-bold text-lg">Private Tutors</h2>
          {filteredTutors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121216] p-8 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">No tutors available</p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                Verified private tutors will appear here once onboarded by an administrator.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {filteredTutors.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center shrink-0">
                      {t.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-bold text-base">{t.name}</h3>
                      <p className="text-xs text-slate-500">{t.qualifications}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-current" /> {t.rating}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">{t.bio}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {t.subjects.map((sub) => (
                      <span
                        key={sub}
                        className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-zinc-800"
                      >
                        {sub}
                      </span>
                    ))}
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                      {t.mode}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-zinc-800">
                    <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {t.location} · ₦{t.hourlyRateNaira.toLocaleString()}/hr
                    </span>
                    <button
                      onClick={() =>
                        setTarget({ name: t.name, type: 'tutor', subject: t.subjects[0] })
                      }
                      className="px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
                    >
                      Enquire
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Tutorial Centres */}
        <section className="space-y-3">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <Building2 className="w-5 h-5 text-brand-600" />
            Tutorial Centre Partnerships
          </h2>
          {centres.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121216] p-8 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">No tutorial centres available</p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                Partner tutorial centres will be listed here once approved.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {centres.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3"
                >
                  <div>
                    <h3 className="font-display font-bold text-base">{c.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {c.location} · {c.schedule}
                    </p>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400">{c.description}</p>
                  <div className="flex justify-end">
                    <button
                      onClick={() =>
                        setTarget({ name: c.name, type: 'centre', subject: c.subjectsOffered[0] })
                      }
                      className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-zinc-900"
                    >
                      Request Info
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Referral Tracker */}
        {enquiries.length > 0 && (
          <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3">
            <h3 className="font-display font-bold text-base">Your Enquiries & Referral Tracker</h3>
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {enquiries.map((e) => (
                <div key={e.id} className="py-2.5 flex items-center justify-between text-xs gap-4">
                  <div>
                    <p className="font-semibold">{e.targetName} ({e.subject})</p>
                    <p className="text-slate-500">{e.message}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 shrink-0">
                    {e.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {target && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={submitEnquiry}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#121216] border border-slate-200 dark:border-zinc-800 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Enquire: {target.name}</h3>
              <button type="button" onClick={() => setTarget(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Send a message to connect and arrange your study schedule.
            </p>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell the tutor your exam date, preferred schedule, and weak topics..."
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
              >
                Send enquiry
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
