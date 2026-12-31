'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, MailCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LambdaLogo } from '@/components/layout/AppShell';

export default function VerifyEmailPage() {
  const router = useRouter();
  const { user, updateUser, notify } = useApp();
  const [code, setCode] = useState('123456');

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ emailVerified: true });
    notify('Email verified (simulated)!', 'success');
    router.push('/onboarding');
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
            Demo verification screen for <strong>{user?.email || 'student@demo.lambda'}</strong>. Enter any 6-digit code to continue.
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            type="text"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full text-center tracking-[0.5em] font-display font-bold text-xl py-3 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            Verify & start onboarding
          </button>
        </form>
      </div>
    </div>
  );
}
