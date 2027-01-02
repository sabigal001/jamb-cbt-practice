'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCheck,
  MessageSquarePlus,
  Paperclip,
  Pin,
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
  const [filterTab, setFilterTab] = useState<'all' | 'unread' | 'support' | 'online'>('all');
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState('');
  const [replyingTo, setReplyingTo] = useState<DirectMessage | null>(null);
  const [reactionTargetId, setReactionTargetId] = useState<string | null>(null);
  const [emojiMenuOpen, setEmojiMenuOpen] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [liveMode, setLiveMode] = useState<'ws' | 'live-sync' | 'local'>('local');
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const normalizeConversation = (conv: ChatConversation): ChatConversation => {
    const rawName = (conv.participant.name || '').trim().toLowerCase();
    const rawExam = (conv.participant.examType || '').trim().toLowerCase();
    const isAdminLike =
      rawName === 'support for lambda' ||
      rawName === 'lambda' ||
      rawName === 'admin' ||
      rawName === 'administrator' ||
      rawName === 'lambda admin' ||
      rawExam === 'admin' ||
      rawExam === 'support';
    if (isAdminLike) {
      return {
        ...conv,
        participant: {
          ...conv.participant,
          name: 'Support for Lambda',
          initials: 'SL',
          avatarUrl: '',
          school: 'Report bugs, pitch ideas & share feedback',
        },
      };
    }
    return conv;
  };

  const loadThreads = async () => {
    if (getStoredAccessToken()) {
      const res = await apiRequest<{ conversations: ChatConversation[] }>('/api/v2/messages/');
      if (res?.conversations && res.conversations.length > 0) {
        const normalized = res.conversations.map(normalizeConversation);
        setConversations(normalized);
        if (!activeId) setActiveId(normalized[0].id);
        return;
      }
    }
    const local = MessagingService.getConversations().map(normalizeConversation);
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

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  };

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  const onlineContacts = conversations.filter((c) => c.participant.online);

  const isSupportConv = (c: ChatConversation) =>
    c.participant.name.toLowerCase().includes('support');

  const filtered = conversations
    .filter((c) => {
      const matchesSearch = `${c.participant.name} ${c.participant.school}`
        .toLowerCase()
        .includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (filterTab === 'unread') return c.unreadCount > 0;
      if (filterTab === 'support') return isSupportConv(c);
      if (filterTab === 'online') return Boolean(c.participant.online);
      return true;
    })
    .sort((a, b) => {
      const aPinned = isSupportConv(a) || pinnedIds.includes(a.id) ? 1 : 0;
      const bPinned = isSupportConv(b) || pinnedIds.includes(b.id) ? 1 : 0;
      if (aPinned !== bPinned) return bPinned - aPinned;
      return 0;
    });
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
        {/* Top-Tier Telegram / WhatsApp / X-style Thread Inbox */}
        <aside
          className={`lg:col-span-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] overflow-hidden flex flex-col ${
            mobileShowChat ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Inbox Header */}
          <div className="px-4 pt-4 pb-3 border-b border-slate-100 dark:border-zinc-800/80 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white tracking-tight">
                  Chats
                </h2>
                {totalUnread > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-bold">
                    {totalUnread}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void loadThreads()}
                  title="Sync messages"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-brand-600 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (conversations.length > 0) {
                      setActiveId(conversations[0].id);
                      setMobileShowChat(true);
                    } else {
                      notify?.('No active threads yet. Connect with scholars to start chatting.');
                    }
                  }}
                  title="Open latest chat"
                  className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center hover:bg-brand-700 transition-colors"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Pill Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chats, scholars, schools..."
                className="w-full pl-10 pr-3.5 py-2 rounded-full border border-slate-200 dark:border-zinc-800 bg-slate-100/80 dark:bg-zinc-900 text-sm focus:outline-none focus:border-brand-500 focus:bg-white dark:focus:bg-zinc-950 transition-colors"
              />
            </div>

            {/* Filter Chips (WhatsApp / Telegram style) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'unread', label: totalUnread > 0 ? `Unread (${totalUnread})` : 'Unread' },
                  { id: 'support', label: 'Support' },
                  { id: 'online', label: 'Online' },
                ] as const
              ).map((chip) => {
                const isActive = filterTab === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFilterTab(chip.id)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 dark:bg-zinc-800/90 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Now / Quick Access Strip */}
          {onlineContacts.length > 0 && (
            <div className="px-4 py-3 border-b border-slate-100 dark:border-zinc-800/80">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Active Now
              </p>
              <div className="flex items-center gap-3 overflow-x-auto pb-0.5">
                {onlineContacts.slice(0, 8).map((conv) => (
                  <button
                    key={`active-${conv.id}`}
                    type="button"
                    onClick={() => {
                      setActiveId(conv.id);
                      setMobileShowChat(true);
                      setReplyingTo(null);
                    }}
                    className="flex flex-col items-center gap-1 shrink-0 w-14 group"
                  >
                    <div className="relative">
                      <div className="p-0.5 rounded-full ring-2 ring-emerald-500/70">
                        <UserAvatar
                          initials={conv.participant.initials}
                          avatarUrl={conv.participant.avatarUrl}
                          size="sm"
                        />
                      </div>
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#121216]" />
                    </div>
                    <span className="text-[10px] font-medium text-slate-600 dark:text-zinc-300 truncate w-full text-center group-hover:text-brand-600">
                      {conv.participant.name.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Conversation Rows */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100/80 dark:divide-zinc-800/60">
            {filtered.length === 0 ? (
              <div className="p-8 text-center space-y-1.5">
                <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">
                  {filterTab === 'all' ? 'No conversations available' : `No ${filterTab} chats`}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {filterTab === 'all'
                    ? 'Real scholar conversations will appear here when accounts connect.'
                    : 'Try switching back to All chats.'}
                </p>
              </div>
            ) : (
              filtered.map((conv) => {
                const lastMsg = conv.messages[conv.messages.length - 1];
                const support = isSupportConv(conv);
                const pinned = support || pinnedIds.includes(conv.id);
                const isSelected = conv.id === activeId;

                return (
                  <div
                    key={conv.id}
                    onClick={() => {
                      setActiveId(conv.id);
                      setMobileShowChat(true);
                      setReplyingTo(null);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setActiveId(conv.id);
                        setMobileShowChat(true);
                        setReplyingTo(null);
                      }
                    }}
                    className={`group relative w-full px-4 py-3 flex items-center gap-3 text-left cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-brand-50/90 dark:bg-brand-500/15 border-l-2 border-brand-600'
                        : 'hover:bg-slate-50 dark:hover:bg-zinc-900/70 border-l-2 border-transparent'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <UserAvatar
                        initials={conv.participant.initials}
                        avatarUrl={conv.participant.avatarUrl}
                        size="md"
                      />
                      {conv.participant.online && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#121216]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {conv.participant.name}
                          </p>
                          {support && (
                            <BadgeCheck className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                          )}
                        </div>
                        <span
                          className={`text-[10px] shrink-0 font-medium ${
                            conv.unreadCount > 0
                              ? 'text-brand-600 dark:text-brand-400 font-bold'
                              : 'text-slate-400'
                          }`}
                        >
                          {conv.lastMessageAt}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-slate-500 dark:text-zinc-400 truncate flex items-center gap-1">
                          {lastMsg?.senderId === 'me' && (
                            <CheckCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                          )}
                          <span className="truncate">
                            {lastMsg?.text ||
                              (support
                                ? 'Report bugs, pitch ideas & share feedback'
                                : 'Start a conversation')}
                          </span>
                        </p>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {!support && (
                            <button
                              type="button"
                              onClick={(e) => togglePin(conv.id, e)}
                              title={pinned ? 'Unpin chat' : 'Pin chat'}
                              className={`opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded ${
                                pinned ? 'opacity-100 text-brand-500' : 'text-slate-400 hover:text-slate-600'
                              }`}
                            >
                              <Pin className="w-3 h-3" />
                            </button>
                          )}
                          {support && (
                            <Pin className="w-3 h-3 text-slate-400" />
                          )}
                          {conv.unreadCount > 0 && (
                            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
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
