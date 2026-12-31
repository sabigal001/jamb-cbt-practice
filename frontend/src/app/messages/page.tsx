'use client';

import React, { useEffect, useState } from 'react';
import { Paperclip, Search, Send } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { MessagingService } from '@/core/services';
import type { ChatConversation } from '@/core/types';

export default function MessagesPage() {
  const { notify } = useApp();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState('');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState('');

  useEffect(() => {
    const loaded = MessagingService.getConversations();
    setConversations(loaded);
    if (loaded.length > 0) setActiveId(loaded[0].id);
  }, []);

  const filtered = conversations.filter((c) =>
    `${c.participant.name} ${c.participant.school}`.toLowerCase().includes(search.toLowerCase())
  );
  const active = conversations.find((c) => c.id === activeId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || (!draft.trim() && !attachment)) return;
    const next = MessagingService.sendMessage(
      active.id,
      draft.trim() || 'Shared an attachment (demo)',
      attachment || undefined
    );
    setConversations(next);
    setDraft('');
    setAttachment('');
  };

  return (
    <AppShell
      title="Messages & Community"
      subtitle="Mock student direct messaging UI — no real-time backend connected"
    >
      <div className="grid lg:grid-cols-12 gap-5 min-h-[68vh]">
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            {filtered.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setActiveId(conv.id)}
                className={`w-full p-3 rounded-xl flex items-center gap-3 text-left transition-colors ${
                  conv.id === activeId
                    ? 'bg-brand-50 dark:bg-brand-500/15'
                    : 'hover:bg-slate-50 dark:hover:bg-zinc-900'
                }`}
              >
                <div className="relative w-10 h-10 rounded-full bg-slate-200 dark:bg-zinc-800 text-xs font-bold flex items-center justify-center shrink-0">
                  {conv.participant.initials}
                  {conv.participant.online && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#121216]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold truncate">{conv.participant.name}</p>
                    <span className="text-[10px] text-slate-400">{conv.lastMessageAt}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                    {conv.messages[conv.messages.length - 1]?.text}
                  </p>
                </div>
                {conv.unreadCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {conv.unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </aside>

        <section className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] flex flex-col overflow-hidden">
          {active ? (
            <>
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
                  {active.participant.initials}
                </div>
                <div>
                  <p className="text-sm font-bold">{active.participant.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {active.participant.school} · {active.participant.examType}
                  </p>
                </div>
              </div>

              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[54vh]">
                {active.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.senderId === 'me' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                        m.senderId === 'me'
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-100 dark:bg-zinc-900 text-slate-800 dark:text-zinc-100'
                      }`}
                    >
                      <p>{m.text}</p>
                      {m.attachmentName && (
                        <p className="text-[11px] mt-1.5 opacity-80 inline-flex items-center gap-1">
                          <Paperclip className="w-3 h-3" /> {m.attachmentName}
                        </p>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 px-1">{m.timestamp}</span>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSend}
                className="p-4 border-t border-slate-200 dark:border-zinc-800 space-y-2"
              >
                {attachment && (
                  <div className="text-xs text-brand-600 dark:text-brand-400 flex items-center gap-2">
                    <Paperclip className="w-3.5 h-3.5" /> Attached (mock): {attachment}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAttachment('Revision_Note_Sample.pdf');
                      notify('Sample attachment added locally.', 'info');
                    }}
                    className="p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-slate-500 hover:text-brand-600"
                    title="Attach sample file"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message (stored locally)..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="p-10 text-center text-sm text-slate-500">Select a conversation</div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
