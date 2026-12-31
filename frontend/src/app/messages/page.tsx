'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCheck,
  Paperclip,
  RefreshCw,
  Reply,
  Search,
  Send,
  Smile,
  X,
} from 'lucide-react';
import { AppShell, UserAvatar } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { MessagingService } from '@/core/services';
import { apiRequest, getStoredAccessToken } from '@/core/services/backendClient';
import type { ChatConversation, DirectMessage } from '@/core/types';

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '🔥', '🙏'];
const COMPOSER_EMOJIS = ['😊', '👍', '🔥', '📚', '✅', '💯', '😂', '🙏', '⚡', '🎯'];

export default function MessagesPage() {
  const { notify } = useApp();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState('');
  const [replyingTo, setReplyingTo] = useState<DirectMessage | null>(null);
  const [reactionTargetId, setReactionTargetId] = useState<string | null>(null);
  const [emojiMenuOpen, setEmojiMenuOpen] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [liveMode, setLiveMode] = useState<'ws' | 'live-sync' | 'local'>('local');
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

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

    // Optional native WebSocket when NEXT_PUBLIC_WS_URL is configured (e.g. Django Channels)
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL?.trim();
    if (wsUrl && getStoredAccessToken()) {
      try {
        const ws = new WebSocket(wsUrl);
        ws.onopen = () => setLiveMode('ws');
        ws.onmessage = () => void loadThreads();
        ws.onclose = () => setLiveMode('live-sync');
        return () => ws.close();
      } catch {
        setLiveMode('live-sync');
      }
    }

    // Real-time live-sync fallback for WSGI hosts (PythonAnywhere) + cross-tab BroadcastChannel
    if (getStoredAccessToken()) {
      setLiveMode('live-sync');
    }
    const channel =
      typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('lambda_messages_sync') : null;
    if (channel) {
      channel.onmessage = () => void loadThreads();
    }

    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        void loadThreads();
      }
    }, 3000);

    return () => {
      clearInterval(interval);
      channel?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeId, conversations.length]);

  const filtered = conversations.filter((c) =>
    `${c.participant.name} ${c.participant.school}`.toLowerCase().includes(search.toLowerCase())
  );
  const active = conversations.find((c) => c.id === activeId);

  const startReply = (msg: DirectMessage) => {
    setReplyingTo(msg);
    setReactionTargetId(null);
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const jumpToMessage = (id?: string) => {
    if (!id) return;
    const el = document.getElementById(`msg-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedId(id);
      setTimeout(() => setHighlightedId(null), 1400);
    }
  };

  const handleReact = async (messageId: string, emoji: string) => {
    if (!active) return;
    setReactionTargetId(null);

    if (getStoredAccessToken() && /^\d+$/.test(messageId)) {
      const res = await apiRequest<{ id: string; reactions: Record<string, string[]> }>(
        `/api/v2/messages/react/${messageId}/`,
        { method: 'POST', body: JSON.stringify({ emoji }) }
      );
      if (res?.id) {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === active.id
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId ? { ...m, reactions: res.reactions } : m
                  ),
                }
              : c
          )
        );
        return;
      }
    }

    const next = MessagingService.toggleReaction(active.id, messageId, emoji);
    setConversations(next);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || (!draft.trim() && !attachment)) return;
    const text = draft.trim() || 'Shared an attachment';
    const attName = attachment || undefined;
    const replyId = replyingTo?.id;
    const replyPreview = replyingTo?.text?.slice(0, 90);

    setDraft('');
    setAttachment('');
    setReplyingTo(null);
    setEmojiMenuOpen(false);

    if (getStoredAccessToken() && /^\d+$/.test(active.id)) {
      const sent = await apiRequest<DirectMessage>(`/api/v2/messages/${active.id}/send/`, {
        method: 'POST',
        body: JSON.stringify({
          text,
          attachmentName: attName || '',
          replyToId: replyId || '',
          replyPreview: replyPreview || '',
        }),
      });
      if (sent?.id) {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === active.id
              ? { ...c, unreadCount: 0, lastMessageAt: sent.timestamp, messages: [...c.messages, sent] }
              : c
          )
        );
        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel('lambda_messages_sync');
          ch.postMessage({ type: 'new_message' });
          ch.close();
        }
        return;
      }
    }

    const next = MessagingService.sendMessage(active.id, text, attName, replyId, replyPreview);
    setConversations(next);
  };

  return (
    <AppShell
      title="Messages"
      subtitle="Swipe or click any message to reply, react with emojis, and share study notes"
    >
      <div className="grid lg:grid-cols-12 gap-5 min-h-[72vh]">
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
            {filtered.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">No conversations available</p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  Real scholar conversations will appear here when accounts connect.
                </p>
              </div>
            ) : (
            filtered.map((conv) => (
              <button
                key={conv.id}
                onClick={() => {
                  setActiveId(conv.id);
                  setMobileShowChat(true);
                  setReplyingTo(null);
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
            ))
            )}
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
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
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
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {liveMode === 'ws' ? 'WebSocket Live' : liveMode === 'live-sync' ? 'Live Sync' : 'Ready'}
                </span>
              </div>

              <div className="flex-1 p-4 sm:p-5 space-y-3.5 overflow-y-auto max-h-[54vh] bg-slate-50/40 dark:bg-[#0d0d11]">
                {active.messages.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-10">
                    Say hello to {active.participant.name} to start studying together.
                  </p>
                ) : (
                  active.messages.map((m) => {
                    const isMe = m.senderId === 'me';
                    const reactionEntries = Object.entries(m.reactions || {}).filter(
                      ([, users]) => users.length > 0
                    );

                    return (
                      <div
                        id={`msg-${m.id}`}
                        key={m.id}
                        className={`group flex flex-col ${isMe ? 'items-end' : 'items-start'} ${
                          highlightedId === m.id ? 'ring-2 ring-brand-500/40 rounded-2xl p-1' : ''
                        }`}
                      >
                        <div className={`flex items-end gap-1.5 max-w-[85%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                          {/* Swipeable bubble */}
                          <motion.div
                            drag="x"
                            dragConstraints={{ left: 0, right: 64 }}
                            dragElastic={0.25}
                            dragSnapToOrigin
                            onDragEnd={(_, info) => {
                              if (info.offset.x > 42) {
                                startReply(m);
                              }
                            }}
                            className={`relative px-4 py-2.5 rounded-2xl text-sm shadow-xs cursor-grab active:cursor-grabbing ${
                              isMe
                                ? 'bg-brand-600 text-white rounded-br-sm'
                                : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-zinc-100 rounded-bl-sm'
                            }`}
                          >
                            {m.replyPreview && (
                              <button
                                type="button"
                                onClick={() => jumpToMessage(m.replyToId)}
                                className={`block w-full text-left mb-2 px-2.5 py-1.5 rounded-lg border-l-2 text-xs truncate ${
                                  isMe
                                    ? 'bg-white/15 border-white/70 text-indigo-100'
                                    : 'bg-slate-100 dark:bg-zinc-800 border-brand-500 text-slate-600 dark:text-zinc-300'
                                }`}
                              >
                                {m.replyPreview}
                              </button>
                            )}

                            <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>

                            {m.attachmentName && (
                              <p className="text-[11px] mt-1.5 opacity-85 inline-flex items-center gap-1">
                                <Paperclip className="w-3 h-3" /> {m.attachmentName}
                              </p>
                            )}

                            <div
                              className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                                isMe ? 'text-indigo-200' : 'text-slate-400'
                              }`}
                            >
                              <span>{m.timestamp}</span>
                              {isMe && <CheckCheck className="w-3 h-3" />}
                            </div>
                          </motion.div>

                          {/* Hover / tap quick actions */}
                          <div className="flex items-center gap-0.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                            <button
                              type="button"
                              onClick={() => startReply(m)}
                              title="Reply"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-white dark:hover:bg-zinc-800"
                            >
                              <Reply className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setReactionTargetId((prev) => (prev === m.id ? null : m.id))
                              }
                              title="React"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-white dark:hover:bg-zinc-800"
                            >
                              <Smile className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Floating Reaction Bar */}
                        {reactionTargetId === m.id && (
                          <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-lg z-10">
                            {QUICK_REACTIONS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => void handleReact(m.id, emoji)}
                                className="w-7 h-7 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-base flex items-center justify-center transition-transform hover:scale-125"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Reaction Pills */}
                        {reactionEntries.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {reactionEntries.map(([emoji, users]) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => void handleReact(m.id, emoji)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-xs hover:border-brand-400"
                              >
                                <span>{emoji}</span>
                                <span className="text-[10px] font-semibold text-slate-500">
                                  {users.length}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={endRef} />
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSend}
                className="p-3.5 sm:p-4 border-t border-slate-200 dark:border-zinc-800 space-y-2.5 bg-white dark:bg-[#121216]"
              >
                {replyingTo && (
                  <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border-l-4 border-brand-600 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-brand-600 dark:text-brand-400">
                        Replying to {replyingTo.senderId === 'me' ? 'yourself' : active.participant.name}
                      </p>
                      <p className="text-slate-600 dark:text-zinc-300 truncate">{replyingTo.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReplyingTo(null)}
                      className="p-1 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {attachment && (
                  <div className="text-xs text-brand-600 dark:text-brand-400 flex items-center justify-between px-1">
                    <span className="inline-flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5" /> Attached: {attachment}
                    </span>
                    <button type="button" onClick={() => setAttachment('')} className="text-slate-400">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {emojiMenuOpen && (
                  <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                    {COMPOSER_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setDraft((d) => d + emoji)}
                        className="w-8 h-8 rounded-lg hover:bg-white dark:hover:bg-zinc-800 text-lg flex items-center justify-center"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEmojiMenuOpen((o) => !o)}
                    className="p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-slate-500 hover:text-amber-500"
                    title="Emoji picker"
                  >
                    <Smile className="w-4 h-4" />
                  </button>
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
                    ref={inputRef}
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Type a message..."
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
