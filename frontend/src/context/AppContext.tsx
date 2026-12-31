'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AuthService,
  ExamService,
  QuestionService,
  UserService,
} from '@/core/services';
import type { ExamAttempt, Question, UserProfile } from '@/core/types';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  user: UserProfile | null;
  ready: boolean;
  theme: 'light' | 'dark';
  questions: Question[];
  attempts: ExamAttempt[];
  bookmarks: string[];
  revisionList: string[];
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  login: (email: string, password: string) => UserProfile;
  signup: (fullName: string, email: string) => UserProfile;
  logout: () => void;
  ensureDemoSession: () => UserProfile;
  updateUser: (patch: Partial<UserProfile>) => UserProfile;
  toggleBookmark: (questionId: string) => void;
  toggleRevision: (questionId: string) => void;
  saveAttempt: (attempt: ExamAttempt) => void;
  refreshQuestions: () => void;
  notify: (text: string, tone?: 'info' | 'success' | 'error') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [revisionList, setRevisionList] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const applyTheme = useCallback((next: 'light' | 'dark') => {
    setThemeState(next);
    UserService.setTheme(next);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', next === 'dark');
    }
  }, []);

  useEffect(() => {
    const savedTheme = UserService.getTheme();
    applyTheme(savedTheme);
    setUser(AuthService.getSession());
    setQuestions(QuestionService.getAll());
    setAttempts(ExamService.getAttempts());
    setBookmarks(QuestionService.getBookmarks());
    setRevisionList(QuestionService.getRevisionList());
    setReady(true);
  }, [applyTheme]);

  const notify = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const toggleTheme = useCallback(() => {
    applyTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, applyTheme]);

  const login = useCallback((email: string, password: string) => {
    const u = AuthService.login(email, password);
    setUser(u);
    return u;
  }, []);

  const signup = useCallback((fullName: string, email: string) => {
    const u = AuthService.signup(fullName, email);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    AuthService.logout();
    setUser(null);
  }, []);

  const ensureDemoSession = useCallback(() => {
    const u = AuthService.ensureDemoSession();
    setUser(u);
    return u;
  }, []);

  const updateUser = useCallback((patch: Partial<UserProfile>) => {
    const updated = AuthService.updateUser(patch);
    setUser(updated);
    return updated;
  }, []);

  const toggleBookmark = useCallback(
    (questionId: string) => {
      const next = QuestionService.toggleBookmark(questionId);
      setBookmarks(next);
      notify(next.includes(questionId) ? 'Saved to bookmarks' : 'Removed from bookmarks', 'success');
    },
    [notify]
  );

  const toggleRevision = useCallback(
    (questionId: string) => {
      const next = QuestionService.toggleRevision(questionId);
      setRevisionList(next);
      notify(
        next.includes(questionId) ? 'Added to revision list' : 'Removed from revision list',
        'success'
      );
    },
    [notify]
  );

  const saveAttempt = useCallback((attempt: ExamAttempt) => {
    const next = ExamService.saveAttempt(attempt);
    setAttempts(next);
    const current = AuthService.ensureDemoSession();
    const updated = AuthService.updateUser({
      questionsAttempted: current.questionsAttempted + attempt.answeredCount,
      correctAnswers: current.correctAnswers + attempt.correctCount,
      points: current.points + Math.max(25, attempt.correctCount * 15),
    });
    setUser(updated);
  }, []);

  const refreshQuestions = useCallback(() => {
    setQuestions(QuestionService.getAll());
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        ready,
        theme,
        questions,
        attempts,
        bookmarks,
        revisionList,
        toggleTheme,
        setTheme: applyTheme,
        login,
        signup,
        logout,
        ensureDemoSession,
        updateUser,
        toggleBookmark,
        toggleRevision,
        saveAttempt,
        refreshQuestions,
        notify,
      }}
    >
      {children}
      {/* Lightweight toast host */}
      {toasts.length > 0 && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-[80] flex flex-col gap-2 max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium border shadow-soft ${
                toast.tone === 'success'
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : toast.tone === 'error'
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-slate-900 text-white border-slate-700 dark:bg-zinc-100 dark:text-zinc-900'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
