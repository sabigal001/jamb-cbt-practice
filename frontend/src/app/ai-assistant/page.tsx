'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Bot, Plus, Send, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { AIService } from '@/core/services';
import { apiRequest, getStoredAccessToken } from '@/core/services/backendClient';
import { ALL_SUBJECTS } from '@/core/tokens';
import type { AIConversation, AIMessage } from '@/core/types';

export default function AIAssistantPage() {
  const { user, updateUser } = useApp();
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [activeId, setActiveId] = useState('');
  const [subject, setSubject] = useState('Physics');
  const [topic, setTopic] = useState('Electricity');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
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

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeId, conversations]);

  const activeConv = conversations.find((c) => c.id === activeId);

  const createConversation = async () => {
    let createdId = `ai_conv_${Date.now()}`;
    if (getStoredAccessToken()) {
      const res = await apiRequest<{ id: string }>('/api/v2/ai/conversations/', {
        method: 'POST',
        body: JSON.stringify({ title: `${subject} — ${topic}`, subject, topic }),
      });
      if (res?.id) createdId = res.id;
    }

    const newConv: AIConversation = {
      id: createdId,
      title: `${subject} — ${topic}`,
      subject,
      topic,
      updatedAt: 'Just now',
      messages: [
        {
          id: `aim_welcome_${Date.now()}`,
          role: 'assistant',
          responseType: 'study-recommendation',
          content: `Started a study session for **${subject} (${topic})**. Ask for step-by-step derivations, formula summaries, or a quick practice check.`,
          followUps: [
            `Explain ${topic} step by step`,
            `Give me a practice question on ${topic}`,
            `Summarize ${topic} in 3 points`,
          ],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };
    const next = [newConv, ...conversations];
    setConversations(next);
    setActiveId(newConv.id);
    AIService.saveConversations(next);
  };

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? prompt).trim();
    if (!text || !activeConv || loading) return;

    const userMsg: AIMessage = {
      id: `aim_u_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const withUser = conversations.map((c) =>
      c.id === activeConv.id
        ? { ...c, messages: [...c.messages, userMsg], updatedAt: 'Just now' }
        : c
    );
    setConversations(withUser);
    AIService.saveConversations(withUser);
    setPrompt('');
    setLoading(true);

    if (getStoredAccessToken() && /^\d+$/.test(activeConv.id)) {
      const res = await apiRequest<{ reply: AIMessage; aiCreditsUsed: number }>(
        `/api/v2/ai/conversations/${activeConv.id}/reply/`,
        { method: 'POST', body: JSON.stringify({ prompt: text }) }
      );
      if (res?.reply) {
        const updated = withUser.map((c) =>
          c.id === activeConv.id ? { ...c, messages: [...c.messages, res.reply] } : c
        );
        setConversations(updated);
        AIService.saveConversations(updated);
        if (user) {
          void updateUser({ aiCreditsUsed: res.aiCreditsUsed });
        }
        setLoading(false);
        return;
      }
    }

    setTimeout(() => {
      const reply = AIService.generateMockReply(text, subject, topic);
      const updated = withUser.map((c) =>
        c.id === activeConv.id ? { ...c, messages: [...c.messages, reply] } : c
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

  return (
    <AppShell
      title="AI Study Assistant"
      subtitle="Subject-aware explanations, formulas, and practice checkpoints"
    >
      <div className="grid lg:grid-cols-12 gap-5 min-h-[70vh]">
        <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-4 flex flex-col gap-4">
          <button
            onClick={() => void createConversation()}
            className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> New conversation
          </button>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
            >
              {ALL_SUBJECTS.slice(0, 8).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic"
              className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
            />
          </div>

          <div className="space-y-1.5 flex-1 overflow-y-auto">
            {conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setActiveId(c.id);
                  setSubject(c.subject);
                  setTopic(c.topic);
                }}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  c.id === activeId
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/15'
                    : 'border-transparent hover:bg-slate-50 dark:hover:bg-zinc-900'
                }`}
              >
                <p className="text-xs font-semibold truncate">{c.title}</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                  {c.subject} · {c.updatedAt}
                </p>
              </button>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs">
            <p className="font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-500" />
              AI credits remaining: {creditsLeft}
            </p>
          </div>
        </aside>

        <section className="lg:col-span-8 xl:col-span-9 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold">{activeConv?.title || 'AI Study Assistant'}</p>
                <p className="text-[11px] text-slate-500">{subject} · {topic}</p>
              </div>
            </div>
          </div>

          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[56vh]">
            {activeConv?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm space-y-2.5 ${
                    msg.role === 'user'
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-zinc-100'
                  }`}
                >
                  {msg.responseType && (
                    <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                      {msg.responseType.replace('-', ' ')}
                    </span>
                  )}
                  <p className="whitespace-pre-line leading-relaxed">{msg.content}</p>
                  {msg.formula && (
                    <div className="px-3 py-2 rounded-lg bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 font-mono text-xs font-semibold">
                      {msg.formula}
                    </div>
                  )}
                  {msg.steps && msg.steps.length > 0 && (
                    <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                      {msg.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  )}
                  {msg.followUps && msg.followUps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.followUps.map((f) => (
                        <button
                          key={f}
                          onClick={() => void sendMessage(f)}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 hover:border-brand-500"
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-500 animate-pulse">Thinking…</div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="p-4 border-t border-slate-200 dark:border-zinc-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`Ask anything about ${subject} (${topic})...`}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
}
