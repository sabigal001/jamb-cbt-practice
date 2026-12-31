'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LambdaLogo } from '@/components/layout/AppShell';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { notify } = useApp();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    notify('Password updated (demo simulation).', 'success');
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8fafc] dark:bg-[#0a0a0c]">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 sm:p-8 shadow-soft space-y-5">
        <LambdaLogo />
        <div>
          <h1 className="font-display font-bold text-2xl">Choose a new password</h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
            Frontend demonstration only — updates no remote server.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-sm text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30">
              {error}
            </div>
          )}
          <label className="block space-y-1">
            <span className="text-xs font-semibold">New password</span>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
            </div>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold">Confirm password</span>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
              />
            </div>
          </label>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
          >
            Save new password
          </button>
        </form>
      </div>
    </div>
  );
}
