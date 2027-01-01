'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Bot,
  CreditCard,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Settings,
  Shield,
  Sun,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

const PRIMARY_NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/legacy', label: 'Scholar Legacy', icon: Trophy },
  { href: '/mock-exam', label: 'CBT Exams', icon: Timer },
  { href: '/drills', label: 'Question Reader', icon: BookOpen },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/ai-assistant', label: 'AI Assistant', icon: Bot },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/library', label: 'Library', icon: Library },
  { href: '/lab', label: 'Virtual Lab', icon: FlaskConical },
  { href: '/tutors', label: 'Tutors', icon: GraduationCap },
  { href: '/partner', label: 'Partner Earnings', icon: CreditCard },
  { href: '/pricing', label: 'Plans', icon: CreditCard },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const TUTOR_NAV = [
  { href: '/partner', label: 'Tutor Dashboard', icon: GraduationCap },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/settings', label: 'Profile & Subjects', icon: Settings },
];

const CENTRE_NAV = [
  { href: '/partner', label: 'Centre Dashboard', icon: LayoutDashboard },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/settings', label: 'Centre Settings', icon: Settings },
];

const MOBILE_BOTTOM_NAV = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/mock-exam', label: 'Exams', icon: Timer },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/ai-assistant', label: 'AI', icon: Bot },
  { href: '/settings', label: 'Profile', icon: Settings },
];

const MOBILE_PARTNER_BOTTOM_NAV = [
  { href: '/partner', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/settings', label: 'Profile', icon: Settings },
];

export function LambdaLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 group select-none">
      <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 via-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm shadow-brand-600/25 group-hover:scale-105 transition-transform">
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 19L12.5 5L18 19" />
          <path d="M9.8 11.5L6.5 19" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <span className="font-display font-bold tracking-tight text-slate-900 dark:text-white text-lg block">
            Lambda
          </span>
          <span className="text-[10px] font-medium tracking-wider uppercase text-slate-400 dark:text-zinc-500">
            Exam OS
          </span>
        </div>
      )}
    </Link>
  );
}

export function ThemePillToggle() {
  const { theme, toggleTheme } = useApp();
  const isDark = theme === 'dark';
  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="w-9 h-9 rounded-full border border-slate-200/80 dark:border-white/15 bg-white/70 dark:bg-zinc-900/70 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-amber-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

export function UserAvatar({
  initials,
  avatarUrl,
  size = 'md',
}: {
  initials: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim =
    size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-12 h-12 text-sm' : 'w-9 h-9 text-xs';
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={initials}
        className={`${dim} rounded-full object-cover border border-slate-200 dark:border-zinc-700 shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${dim} rounded-full bg-gradient-to-br from-brand-600 to-violet-600 text-white font-semibold flex items-center justify-center shrink-0`}
    >
      {initials}
    </div>
  );
}

export function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, apiConnected, logout, startGuestSession } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);

  const activeUser = user || null;
  const role = activeUser?.role || 'student';
  const isAdmin = role === 'admin';
  const isTutor = role === 'tutor';
  const isCentre = role === 'centre';
  const isPartnerAccount = isTutor || isCentre;
  const navItems = isCentre ? CENTRE_NAV : isTutor ? TUTOR_NAV : PRIMARY_NAV;
  const mobileNavItems = isPartnerAccount ? MOBILE_PARTNER_BOTTOM_NAV : MOBILE_BOTTOM_NAV;

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#f8fafc] dark:bg-[#0a0a0c]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-slate-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-[#0e0e12]/90 backdrop-blur-xl">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-zinc-800/80">
          <LambdaLogo />
          {apiConnected && (
            <span
              title="Connected to Django backend"
              className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/15"
            />
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/lamba/admin"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors mt-4 border border-dashed border-amber-400/50 ${
                pathname === '/lamba/admin'
                  ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-500/10'
              }`}
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span>Admin Portal</span>
            </Link>
          )}
        </nav>

        <div className="p-3 border-t border-slate-200/80 dark:border-zinc-800/80 space-y-2">
          {activeUser ? (
            <div className="flex items-center gap-3 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900">
              <UserAvatar
                initials={activeUser.avatarInitials}
                avatarUrl={activeUser.avatarUrl}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {activeUser.fullName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                  {isCentre
                    ? 'Tutorial Centre'
                    : isTutor
                    ? 'Tutor Partner'
                    : `${activeUser.examType} · ${activeUser.planId.toUpperCase()}`}
                </p>
              </div>
              <button
                onClick={handleLogout}
                title="Log out"
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-white dark:hover:bg-zinc-800 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => startGuestSession()}
              className="w-full py-2 px-3 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition-colors"
            >
              Continue as Student
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative w-72 max-w-[82vw] bg-white dark:bg-[#0e0e12] h-full flex flex-col border-r border-slate-200 dark:border-zinc-800 shadow-xl"
            >
              <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-zinc-800">
                <LambdaLogo />
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
                {navItems.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                        active
                          ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                          : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
                {isAdmin && (
                  <Link
                    href="/lamba/admin"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10"
                  >
                    <Shield className="w-4 h-4" />
                    Admin Portal
                  </Link>
                )}
              </nav>
              <div className="p-3 border-t border-slate-200 dark:border-zinc-800">
                {activeUser ? (
                  <button
                    onClick={() => {
                      setDrawerOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-rose-600 bg-rose-50 dark:bg-rose-500/10"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="w-full block text-center py-2.5 rounded-xl text-sm font-semibold bg-brand-600 text-white"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Floating Hyperglass Topbar */}
        <header className="sticky top-2.5 z-30 mx-3 sm:mx-6 mt-2.5 rounded-[24px] hyperglass px-4 sm:px-5 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-slate-500 dark:text-zinc-400 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <ThemePillToggle />
            {activeUser ? (
              <Link href="/settings" title={activeUser.fullName}>
                <UserAvatar
                  initials={activeUser.avatarInitials}
                  avatarUrl={activeUser.avatarUrl}
                  size="sm"
                />
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 transition-colors"
              >
                Sign in
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 pb-36 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Quick-Action FAB (students only) */}
        {!isPartnerAccount && (
        <div className="fixed bottom-[94px] lg:bottom-6 right-4 sm:right-6 z-40 flex flex-col items-end gap-2">
          <AnimatePresence>
            {fabOpen && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.94 }}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white/90 dark:bg-[#121216]/90 backdrop-blur-xl p-2 shadow-xl space-y-1 min-w-[180px]"
              >
                <Link
                  href="/mock-exam"
                  onClick={() => setFabOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-zinc-800"
                >
                  <Timer className="w-4 h-4 text-brand-600" />
                  Start CBT Mock
                </Link>
                <Link
                  href="/messages"
                  onClick={() => setFabOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-zinc-800"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-500" />
                  Message Peers
                </Link>
                <Link
                  href="/ai-assistant"
                  onClick={() => setFabOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-zinc-800"
                >
                  <Bot className="w-4 h-4 text-violet-500" />
                  Ask AI Tutor
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            onClick={() => setFabOpen((o) => !o)}
            aria-label="Quick actions"
            className="w-12 h-12 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white shadow-lg shadow-brand-600/30 flex items-center justify-center transition-transform active:scale-95"
          >
            <Plus className={`w-5 h-5 transition-transform ${fabOpen ? 'rotate-45' : ''}`} />
          </button>
        </div>
        )}

        {/* Floating Hyperglass Bottom Dock */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-3.5 left-3.5 right-3.5 z-30 h-[68px] rounded-[30px] hyperglass flex items-center justify-around px-2"
        >
          {mobileNavItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-[22px] min-w-[58px] text-[10px] font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-brand-600/15 text-brand-700 dark:bg-brand-400/20 dark:text-brand-300 shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
