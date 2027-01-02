'use client';

import React, { useState } from 'react';
import { Check, Copy, MessageCircle, Send, Share2, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const APP_URL = 'https://lambda-wheat.vercel.app';

export function InviteFriendsCard() {
  const { user, notify } = useApp();
  const [copied, setCopied] = useState(false);

  const rawHandle =
    user?.referralCode ||
    (user?.fullName ? user.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '') : '') ||
    'scholar';
  const handle = `@${rawHandle}`;
  const inviteLink = `${APP_URL}/signup?ref=${encodeURIComponent(rawHandle)}`;
  const inviteMessage = `I'm inviting you to join me on Lambda (${handle})! Practice smarter for JAMB, WAEC & NECO with 100k+ past questions, timed CBT mocks, peer study chats & AI tutoring.\n\nJoin me here: ${inviteLink}`;

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Join me on Lambda',
          text: inviteMessage,
          url: inviteLink,
        });
        return;
      } catch {
        // user cancelled or unavailable — fall back to copy
      }
    }
    await handleCopy();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteMessage);
      setCopied(true);
      notify?.('Invite message copied! Paste it in WhatsApp, X, or Telegram.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify?.('Could not copy invite link.');
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(inviteMessage)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(
    `I'm inviting you to join me on Lambda (${handle})! Practice smarter with 100k+ past questions & CBT mocks.`
  )}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `I'm inviting you to join me on Lambda (${handle}) for JAMB, WAEC & NECO CBT practice 🚀 ${inviteLink}`
  )}`;

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-brand-600/15 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white leading-tight">
              Invite Friends
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
              Share your handle <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">{handle}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Preview box */}
      <div className="rounded-xl bg-slate-50 dark:bg-zinc-900/80 border border-slate-200/80 dark:border-zinc-800 p-3 text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
        &ldquo;I&apos;m inviting you to join me on Lambda ({handle})! Practice smarter for JAMB, WAEC &amp; NECO...&rdquo;
      </div>

      {/* One-tap share actions */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => void handleNativeShare()}
          className="col-span-2 inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors"
        >
          <Share2 className="w-3.5 h-3.5" />
          Share Invite
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp
        </a>

        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 h-9 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          Telegram
        </a>

        <a
          href={xUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 h-9 rounded-xl bg-slate-900 hover:bg-black dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white text-xs font-semibold transition-colors"
        >
          Share on X
        </a>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center justify-center gap-1.5 h-9 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200 text-xs font-semibold transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Text
            </>
          )}
        </button>
      </div>
    </section>
  );
}
