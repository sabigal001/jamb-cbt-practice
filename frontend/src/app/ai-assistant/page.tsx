'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUp,
  Check,
  Copy,
  MessageSquare,
  PanelLeft,
  Search,
  Settings,
  Sparkles,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { FormattedText } from '@/components/shared/FormattedText';
import { useApp } from '@/context/AppContext';
import { AIService } from '@/core/services';
import { apiRequest, getStoredAccessToken } from '@/core/services/backendClient';
import { ALL_SUBJECTS } from '@/core/tokens';
import type { AIConversation, AIMessage } from '@/core/types';

interface AIPrefs {
  style: 'concise' | 'step-by-step' | 'detailed';
  defaultSubject: string;
  includeFormulas: boolean;
  autoFollowUps: boolean;
}

const DEFAULT_PREFS: AIPrefs = {
  style: 'step-by-step',
  defaultSubject: 'Physics',
  includeFormulas: true,
  autoFollowUps: true,
};

const STARTER_PROMPTS = [
  { title: 'Explain a law step by step', prompt: 'Explain Ohm’s Law step by step with a quick example' },
  { title: 'Generate a practice question', prompt: 'Quiz me with a JAMB-style question on this topic' },
  { title: 'Summarize for fast revision', prompt: 'Summarize the key concepts and formulas in 3 points' },
  { title: 'Spot common exam traps', prompt: 'What mistakes do students usually make on this topic?' },
];

export default function AIAssistantPage() {
  const { user, updateUser } = useApp();
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [activeId, setActiveId] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [prefs, setPrefs] = useState<AIPrefs>(DEFAULT_PREFS);
  const [subject, setSubject] = useState('Physics');
  const [topic, setTopic] = useState('General');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem('lambda_ai_prefs');
        if (raw) {
          const parsed = { ...DEFAULT_PREFS, ...JSON.parse(raw) } as AIPrefs;
          setPrefs(parsed);
          setSubject(parsed.defaultSubject);
        }
      } catch {
        // ignore invalid JSON
      }
    }

    (async () => {
      if (getStoredAccessToken()) {
        const res = await apiRequest<{ conversations: AIConversation[] }>('/api/v2/ai/conversations/');
        if (res?.conversations && res.conversations.length > 0) {
          setConversations(res.conversations);
          setActiveId(res.conversations[0].id);
          setSubject(res.conversations[0].subject);
          setTopic(res.conversations[0].topic);
          return;
        }
      }
      const loaded = AIService.getConversations();
      setConversations(loaded);
      if (loaded.length > 0) {
        setActiveId(loaded[0].id);
        setSubject(loaded[0].subject);
        setTopic(loaded[0].topic);
      }
    })();
  }, []);

  const activeConv = conversations.find((c) => c.id === activeId);

  const filteredConversations = useMemo(() => {
    if (!search.trim()) return conversations;
    const needle = search.toLowerCase();
    return conversations.filter((c) =>
      `${c.title} ${c.subject} ${c.topic}`.toLowerCase().includes(needle)
    );
  }, [conversations, search]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeId, activeConv?.messages.length, loading]);

  const createConversation = async (initialSubject = subject, initialTopic = topic) => {
    let createdId = `ai_conv_${Date.now()}`;
    if (getStoredAccessToken()) {
      const res = await apiRequest<{ id: string }>('/api/v2/ai/conversations/', {
        method: 'POST',
        body: JSON.stringify({
          title: `New ${initialSubject} chat`,
          subject: initialSubject,
          topic: initialTopic,
        }),
      });
      if (res?.id) createdId = res.id;
    }

    const newConv: AIConversation = {
      id: createdId,
      title: `New ${initialSubject} chat`,
      subject: initialSubject,
      topic: initialTopic,
      updatedAt: 'Just now',
      messages: [],
    };
    const next = [newConv, ...conversations];
    setConversations(next);
    setActiveId(newConv.id);
    setHistoryOpen(false);
    AIService.saveConversations(next);
  };

  const deleteConversation = (id: string) => {
    const next = conversations.filter((c) => c.id !== id);
    setConversations(next);
    AIService.saveConversations(next);
    if (activeId === id) {
      setActiveId(next[0]?.id || '');
    }
  };

  const copyMessage = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? prompt).trim();
    if (!text || loading) return;

    let targetConv = activeConv;
    let baseList = conversations;

    if (!targetConv) {
      const createdId = `ai_conv_${Date.now()}`;
      targetConv = {
        id: createdId,
        title: text.slice(0, 36),
        subject,
        topic,
        updatedAt: 'Just now',
        messages: [],
      };
      baseList = [targetConv, ...conversations];
      setActiveId(createdId);
    }

    const userMsg: AIMessage = {
      id: `aim_u_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextTitle =
      targetConv.messages.length === 0 ? text.slice(0, 38) : targetConv.title;

    const withUser = baseList.map((c) =>
      c.id === targetConv!.id
        ? { ...c, title: nextTitle, messages: [...c.messages, userMsg], updatedAt: 'Just now' }
        : c
    );
    setConversations(withUser);
    AIService.saveConversations(withUser);
    setPrompt('');
    setLoading(true);

    if (getStoredAccessToken() && /^\d+$/.test(targetConv.id)) {
      const res = await apiRequest<{ reply: AIMessage; aiCreditsUsed: number }>(
        `/api/v2/ai/conversations/${targetConv.id}/reply/`,
        { method: 'POST', body: JSON.stringify({ prompt: text, style: prefs.style }) }
      );
      if (res?.reply) {
        const sanitizedReply: AIMessage = {
          ...res.reply,
          formula: prefs.includeFormulas ? res.reply.formula : undefined,
          followUps: prefs.autoFollowUps ? res.reply.followUps : [],
        };
        const updated = withUser.map((c) =>
          c.id === targetConv!.id ? { ...c, messages: [...c.messages, sanitizedReply] } : c
        );
        setConversations(updated);
        AIService.saveConversations(updated);
        if (user) void updateUser({ aiCreditsUsed: res.aiCreditsUsed });
        setLoading(false);
        return;
      }
    }

    setTimeout(() => {
      const raw = AIService.generateMockReply(text, subject, topic);
      const reply: AIMessage = {
        ...raw,
        formula: prefs.includeFormulas ? raw.formula : undefined,
        followUps: prefs.autoFollowUps ? raw.followUps : [],
      };
      const updated = withUser.map((c) =>
        c.id === targetConv!.id ? { ...c, messages: [...c.messages, reply] } : c
      );
      setConversations(updated);
      AIService.saveConversations(updated);
      if (user) {
        void updateUser({ aiCreditsUsed: Math.min(user.aiCreditsLimit, user.aiCreditsUsed + 1) });
      }
      setLoading(false);
    }, 350);
  };

  const creditsLeft = user ? Math.max(0, user.aiCreditsLimit - user.aiCreditsUsed) : 8;
  const isEmpty = !activeConv || activeConv.messages.length === 0;

  return (
    <AppShell title="Lambda AI" subtitle="Your personal study companion">
      <div className="relative flex rounded-[28px] border border-slate-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#0e0e12] overflow-hidden min-h-[72vh] shadow-soft">
        {/* Desktop History Rail / Mobile Slide-over */}
        <aside
          className={`${
            historyOpen ? 'flex fixed inset-y-0 left-0 z-50 w-72 shadow-2xl' : 'hidden'
          } lg:flex lg:static lg:w-64 lg:shadow-none flex-col border-r border-slate-200 dark:border-zinc-800 bg-slate-50/95 dark:bg-[#0a0a0e] shrink-0`}
        >
          <div className="p-3.5 flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-zinc-800/70">
            <button
              onClick={() => void createConversation()}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-brand-500 text-xs font-semibold transition-colors"
            >
              <SquarePen className="w-3.5 h-3.5" />
              New chat
            </button>
            <button
              onClick={() => setHistoryOpen(false)}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-zinc-800"
              aria-label="Close history"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chats..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1">
            {filteredConversations.length === 0 ? (
              <p className="text-[11px] text-slate-400 text-center py-6">No chats yet</p>
            ) : (
              filteredConversations.map((c) => (
                <div
                  key={c.id}
                  className={`group flex items-center gap-1 rounded-xl px-2.5 py-2 cursor-pointer transition-colors ${
                    c.id === activeId
                      ? 'bg-brand-500/12 text-brand-700 dark:text-brand-300'
                      : 'text-slate-700 dark:text-zinc-300 hover:bg-slate-200/60 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <button
                    onClick={() => {
                      setActiveId(c.id);
                      setSubject(c.subject);
                      setTopic(c.topic);
                      setHistoryOpen(false);
                    }}
                    className="flex-1 flex items-center gap-2 min-w-0 text-left"
                  >
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    <span className="text-xs font-medium truncate">{c.title}</span>
                  </button>
                  <button
                    onClick={() => deleteConversation(c.id)}
                    title="Delete chat"
                    className="p-1 rounded-md opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-slate-200/70 dark:border-zinc-800/70 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400 px-1">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-brand-500" />
                {creditsLeft} credits left
              </span>
              <span className="capitalize">{prefs.style}</span>
            </div>
            <Link
              href="/settings"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-brand-500 text-xs font-medium transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              AI Settings
            </Link>
          </div>
        </aside>

        {/* Main Chat Canvas */}
        <section className="flex-1 flex flex-col min-w-0 relative">
          {/* Minimal Chat Header */}
          <div className="px-4 py-3 border-b border-slate-200/70 dark:border-zinc-800/70 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => setHistoryOpen(true)}
                className="lg:hidden p-2 -ml-1 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800"
                aria-label="Open chat history"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-semibold focus:outline-none"
              >
                {ALL_SUBJECTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Topic"
                className="hidden sm:block w-32 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => void createConversation()}
                title="New chat"
                className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                <SquarePen className="w-4 h-4" />
              </button>
              <Link
                href="/settings"
                title="AI Settings"
                className="p-2 rounded-xl text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                <Settings className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Messages Stream or Centered Welcome */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 max-w-3xl w-full mx-auto space-y-6 pb-28">
            {isEmpty ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 text-white font-display font-bold text-2xl flex items-center justify-center shadow-lg shadow-brand-600/25">
                  λ
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display font-bold text-2xl">What are we studying today?</h2>
                  <p className="text-sm text-slate-500 dark:text-zinc-400">
                    Ask anything about {subject} ({topic}). Powered by Lambda AI.
                  </p>
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5 w-full max-w-xl">
                  {STARTER_PROMPTS.map((item) => (
                    <button
                      key={item.title}
                      onClick={() => void sendMessage(item.prompt)}
                      className="text-left p-3.5 rounded-2xl border border-slate-200 dark:border-zinc-800 hover:border-brand-500 bg-slate-50/70 dark:bg-zinc-900/60 transition-colors"
                    >
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                        {item.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConv?.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={msg.role === 'user' ? 'flex justify-end' : 'flex items-start gap-3'}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      λ
                    </div>
                  )}

                  <div
                    className={
                      msg.role === 'user'
                        ? 'max-w-[82%] px-4 py-2.5 rounded-[22px] bg-slate-900 text-white dark:bg-zinc-100 dark:text-slate-900 text-sm leading-relaxed'
                        : 'flex-1 min-w-0 space-y-2.5 text-sm text-slate-800 dark:text-zinc-100'
                    }
                  >
                    <p className="whitespace-pre-line leading-relaxed">
                      <FormattedText text={msg.content} />
                    </p>

                    {msg.formula && (
                      <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 font-mono text-xs font-semibold">
                        {msg.formula}
                      </div>
                    )}

                    {msg.steps && msg.steps.length > 0 && (
                      <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                        {msg.steps.map((step) => (
                          <li key={step}>
                            <FormattedText text={step} />
                          </li>
                        ))}
                      </ol>
                    )}

                    {msg.role === 'assistant' && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          onClick={() => copyMessage(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-500" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                        {msg.followUps &&
                          msg.followUps.map((f) => (
                            <button
                              key={f}
                              onClick={() => void sendMessage(f)}
                              className="text-[11px] font-medium px-2.5 py-1 rounded-full border border-slate-200 dark:border-zinc-700 hover:border-brand-500 transition-colors"
                            >
                              {f}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 text-white text-xs font-bold flex items-center justify-center animate-pulse">
                  λ
                </div>
                <span>Thinking…</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Floating Hyperglass Pill Composer */}
          <div className="absolute bottom-3 inset-x-3 sm:inset-x-6 flex justify-center pointer-events-none">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className="pointer-events-auto w-full max-w-2xl rounded-[26px] hyperglass p-2 pl-4 flex items-center gap-2"
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`Message Lambda AI about ${subject}...`}
                className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-slate-400 dark:placeholder:text-zinc-500"
              />
              <button
                type="submit"
                disabled={!prompt.trim() || loading}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center disabled:opacity-35 transition-transform active:scale-95 shrink-0"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
