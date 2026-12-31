'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2, MailCheck, RefreshCw } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LambdaLogo } from '@/components/layout/AppShell';
import { apiRequest } from '@/core/services/backendClient';

export default function VerifyEmailPage() {
  const router = useRouter();
  const { user, updateUser, notify } = useApp();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setError('Please enter the 6-digit code sent to your email.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest<{ verified?: boolean; message?: string; error?: string }>(
        '/api/v2/auth/verify-email/',
        {
          method: 'POST',
          body: JSON.stringify({ code: trimmed }),
        }
      );
      if (res?.verified) {
        updateUser({ emailVerified: true });
        notify(res.message || 'Email verified!', 'success');
        router.push('/dashboard');
      } else {
        setError(res?.error || 'Invalid or expired code. Please try again or resend.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setInfo('');
    setResending(true);
    try {
      const res = await apiRequest<{ sent?: boolean; message?: string; error?: string }>(
        '/api/v2/auth/resend-verification/',
        { method: 'POST' }
      );
      if (res?.sent) {
        setInfo(res.message || 'A fresh 6-digit code was sent to your email.');
        notify('Verification code resent!', 'success');
      } else {
        setError(res?.error || res?.message || 'Could not send email right now. Check SMTP setup.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend verification code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8fafc] dark:bg-[#0a0a0c]">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 sm:p-8 shadow-soft space-y-5">
        <LambdaLogo />
        <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400 flex items-center justify-center">
          <MailCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display font-bold text-2xl">Verify your email</h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
            Enter the 6-digit verification code sent to <strong>{user?.email || 'your email'}</strong>.
            Check your Spam folder if you do not see it within a minute.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}
        {info && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300">
            {info}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="w-full text-center tracking-[0.5em] font-display font-bold text-xl py-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            {loading ? 'Verifying...' : 'Verify Email'}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="inline-flex items-center gap-1.5 font-semibold text-brand-600 dark:text-brand-400 hover:underline disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
            {resending ? 'Sending...' : 'Resend code'}
          </button>
          <Link href="/dashboard" className="hover:underline">
            Skip for now →
          </Link>
        </div>
      </div>
    </div>
  );
}
