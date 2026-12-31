'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LambdaLogo } from '@/components/layout/AppShell';

export default function LoginPage() {
  const router = useRouter();
  const { login, notify } = useApp();
  const [email, setEmail] = useState('student@demo.lambda');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const user = login(email, password);
    notify(`Signed in as ${user.fullName} (demo session)`, 'success');
    router.push(user.role === 'admin' ? '/admin' : '/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8fafc] dark:bg-[#0a0a0c]">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 sm:p-8 shadow-soft space-y-6">
        <div className="flex items-center justify-between">
          <LambdaLogo />
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400">
            Mock Auth
          </span>
        </div>

        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            Welcome back
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
            Sign in locally to continue your exam preparation demo. Use an email containing <code className="text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">admin</code> to preview the Admin Portal.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Email</span>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </label>

          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Password</span>
              <Link href="/forgot-password" className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </label>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            Sign in
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs text-slate-600 dark:text-zinc-400">
          <span>New to Lambda?</span>
          <Link href="/signup" className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">
            Create demo account
          </Link>
        </div>
      </div>
    </div>
  );
}
