'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Paperclip, RefreshCw, Search, Send } from 'lucide-react';
import { AppShell, UserAvatar } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { MessagingService } from '@/core/services';
import { apiRequest, getStoredAccessToken } from '@/core/services/backendClient';
import type { ChatConversation, DirectMessage } from '@/core/types';

export default function MessagesPage() {
  const { notify } = useApp();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  const loadThreads = async () => {
    if (getStoredAccessToken()) {
      const res = await apiRequest<{ conversations: ChatConversation[] }>('/api/v2/messages/');
      if (res?.conversations && res.conversations.length > 0) {
        setConversations(res.conversations);
        if (!activeId) setActiveId(res.conversations[0].id);
        return;
      }
    }
    const local = MessagingService.getConversations();
    setConversations(local);
    if (!activeId && local.length > 0) setActiveId(local[0].id);
  };

  useEffect(() => {
    void loadThreads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeId, conversations]);

  const filtered = conversations.filter((c) =>
    `${c.participant.name} ${c.participant.school}`.toLowerCase().includes(search.toLowerCase())
  );
  const active = conversations.find((c) => c.id === activeId);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || (!draft.trim() && !attachment)) return;
    const text = draft.trim() || 'Shared an attachment';
    const attName = attachment || undefined;
    setDraft('');
    setAttachment('');

    if (getStoredAccessToken()) {
      const sent = await apiRequest<DirectMessage>(`/api/v2/messages/${active.id}/send/`, {
        method: 'POST',
        body: JSON.stringify({ text, attachmentName: attName || '' }),
      });
      if (sent?.id) {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === active.id
              ? { ...c, unreadCount: 0, lastMessageAt: sent.timestamp, messages: [...c.messages, sent] }
              : c
          )
        );
        return;
      }
    }

    const next = MessagingService.sendMessage(active.id, text, attName);
    setConversations(next);
  };

  return (
    <AppShell
      title="Messages"
      subtitle="Connect with fellow candidates and share study notes"
    >
      <div className="grid lg:grid-cols-12 gap-5 min-h-[70vh]">
        {/* Thread list */}
        <aside
          className={`lg:col-span-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 space-y-3 ${
            mobileShowChat ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search students..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
            </div>
            <button
              onClick={() => void loadThreads()}
              title="Refresh messages"
              className="p-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-500 hover:text-brand-600"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5">
            {filtered.map((conv) => (
              <button
                key={conv.id}
                onClick={() => {
                  setActiveId(conv.id);
                  setMobileShowChat(true);
                }}
                className={`w-full p-3 rounded-xl flex items-center gap-3 text-left transition-colors ${
                  conv.id === activeId
                    ? 'bg-brand-50 dark:bg-brand-500/15'
                    : 'hover:bg-slate-50 dark:hover:bg-zinc-900'
                }`}
              >
                <div className="relative">
                  <UserAvatar
                    initials={conv.participant.initials}
                    avatarUrl={conv.participant.avatarUrl}
                    size="md"
                  />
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
                    {conv.messages[conv.messages.length - 1]?.text || 'Start a conversation'}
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

        {/* Active Chat */}
        <section
          className={`lg:col-span-8 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] flex flex-col overflow-hidden ${
            mobileShowChat ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {active ? (
            <>
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center gap-3">
                <button
                  onClick={() => setMobileShowChat(false)}
                  className="lg:hidden p-1.5 -ml-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <UserAvatar
                  initials={active.participant.initials}
                  avatarUrl={active.participant.avatarUrl}
                  size="sm"
                />
                <div>
                  <p className="text-sm font-bold">{active.participant.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {active.participant.school} · {active.participant.examType}
                  </p>
                </div>
              </div>

              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[54vh]">
                {active.messages.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-10">
                    Say hello to {active.participant.name} to start studying together.
                  </p>
                ) : (
                  active.messages.map((m) => (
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
                  ))
                )}
                <div ref={endRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="p-4 border-t border-slate-200 dark:border-zinc-800 space-y-2"
              >
                {attachment && (
                  <div className="text-xs text-brand-600 dark:text-brand-400 flex items-center gap-2">
                    <Paperclip className="w-3.5 h-3.5" /> Attached: {attachment}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAttachment('Revision_Checklist.pdf');
                      notify('Attachment added.', 'info');
                    }}
                    className="p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-slate-500 hover:text-brand-600"
                    title="Attach file"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message..."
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
