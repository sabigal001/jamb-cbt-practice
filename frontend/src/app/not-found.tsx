import Link from 'next/link';
import { ArrowLeft, SearchX } from 'lucide-react';
import { LambdaLogo } from '@/components/layout/AppShell';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#f8fafc] dark:bg-[#0a0a0c] text-slate-900 dark:text-zinc-100">
      <div className="mb-6">
        <LambdaLogo />
      </div>
      <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-8 text-center shadow-xl space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-brand-500/15 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto">
          <SearchX className="w-6 h-6" />
        </div>
        <p className="font-mono text-xs font-bold tracking-widest uppercase text-brand-600 dark:text-brand-400">
          404 · Not Found
        </p>
        <h1 className="font-display font-bold text-2xl">Page not found</h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">
          This route doesn&apos;t exist or may have moved. Head back to continue preparing.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go to Dashboard
          </Link>
          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
