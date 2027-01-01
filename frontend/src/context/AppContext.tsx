'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AuthService,
  ExamService,
  QuestionService,
  UserService,
} from '@/core/services';
import {
  apiRequest,
  apiRequestStrict,
  getApiBaseUrl,
  getStoredAccessToken,
  setStoredTokens,
} from '@/core/services/backendClient';
import type { ExamAttempt, Question, UserProfile } from '@/core/types';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
  role?: UserProfile['role'];
  avatarUrl?: string;
  referralCode?: string;
  examType?: UserProfile['examType'];
  examYear?: number;
  subjects?: string[];
  targetScore?: number;
  school?: string;
  state?: string;
  prepGoal?: string;
}

interface AppContextValue {
  user: UserProfile | null;
  ready: boolean;
  theme: 'light' | 'dark';
  questions: Question[];
  attempts: ExamAttempt[];
  bookmarks: string[];
  revisionList: string[];
  apiConnected: boolean;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  login: (email: string, password: string) => Promise<UserProfile>;
  signup: (payload: SignupPayload) => Promise<UserProfile>;
  logout: () => void;
  startGuestSession: () => UserProfile;
  updateUser: (patch: Partial<UserProfile>) => Promise<UserProfile>;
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
  const [apiConnected, setApiConnected] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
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

    // Register lightweight PWA service worker
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    // Track browser connectivity for offline-aware UX
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    if (typeof window !== 'undefined') {
      setIsOnline(navigator.onLine);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    const base = getApiBaseUrl();
    if (!base) {
      return () => {
        if (typeof window !== 'undefined') {
          window.removeEventListener('online', handleOnline);
          window.removeEventListener('offline', handleOffline);
        }
      };
    }

    (async () => {
      const health = await apiRequest<{ status: string }>('/api/health/', {}, false);
      if (health?.status === 'ok') {
        setApiConnected(true);
      }

      const qRes = await apiRequest<{ questions: Question[] }>('/api/v2/questions/', {}, false);
      if (qRes?.questions && qRes.questions.length > 0) {
        QuestionService.saveAll(qRes.questions);
        setQuestions(qRes.questions);
      }

      if (getStoredAccessToken()) {
        const me = await apiRequest<{ user: UserProfile }>('/api/v2/auth/me/');
        if (me?.user) {
          AuthService.updateUser(me.user);
          setUser(me.user);
        }
        const attRes = await apiRequest<{ attempts: ExamAttempt[] }>('/api/v2/exams/attempts/');
        if (attRes?.attempts) {
          setAttempts(attRes.attempts);
        }
        const bmRes = await apiRequest<{ questionIds: string[] }>('/api/v2/bookmarks/?kind=bookmark');
        if (bmRes?.questionIds) {
          setBookmarks(bmRes.questionIds);
        }
        const revRes = await apiRequest<{ questionIds: string[] }>('/api/v2/bookmarks/?kind=revision');
        if (revRes?.questionIds) {
          setRevisionList(revRes.questionIds);
        }
      }
    })();

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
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

  const login = useCallback(async (email: string, password: string) => {
    if (getApiBaseUrl()) {
      const res = await apiRequestStrict<{
        user: UserProfile;
        tokens: { access: string; refresh: string };
      }>(
        '/api/v2/auth/login/',
        { method: 'POST', body: JSON.stringify({ email, password }) },
        false
      );
      if (res.error || !res.data?.user || !res.data?.tokens?.access) {
        throw new Error(res.error || 'Unable to sign in.');
      }
      setStoredTokens(res.data.tokens.access, res.data.tokens.refresh);
      AuthService.updateUser(res.data.user);
      setUser(res.data.user);
      setApiConnected(true);
      return res.data.user;
    }

    const u = AuthService.login(email, password);
    setUser(u);
    return u;
  }, []);

  const signup = useCallback(async (payload: SignupPayload) => {
    if (getApiBaseUrl()) {
      const res = await apiRequestStrict<{
        user: UserProfile;
        tokens: { access: string; refresh: string };
      }>(
        '/api/v2/auth/register/',
        { method: 'POST', body: JSON.stringify(payload) },
        false
      );
      if (res.error || !res.data?.user || !res.data?.tokens?.access) {
        throw new Error(res.error || 'Unable to create account.');
      }
      setStoredTokens(res.data.tokens.access, res.data.tokens.refresh);
      AuthService.updateUser(res.data.user);
      setUser(res.data.user);
      setApiConnected(true);
      return res.data.user;
    }

    const localUser = AuthService.signup(payload.fullName, payload.email);
    const updated = AuthService.updateUser({
      ...localUser,
      avatarUrl: payload.avatarUrl,
      examType: payload.examType || 'JAMB',
      examYear: payload.examYear || 2027,
      subjects: payload.subjects || ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
      targetScore: payload.targetScore,
      school: payload.school,
      state: payload.state,
      prepGoal: payload.prepGoal,
      onboardingCompleted: true,
      emailVerified: true,
    });
    setUser(updated);
    return updated;
  }, []);

  const logout = useCallback(() => {
    setStoredTokens(null, null);
    AuthService.logout();
    setUser(null);
  }, []);

  const startGuestSession = useCallback(() => {
    const u = AuthService.ensureGuestSession();
    setUser(u);
    return u;
  }, []);

  const updateUser = useCallback(async (patch: Partial<UserProfile>) => {
    const localUpdated = AuthService.updateUser(patch);
    setUser(localUpdated);
    if (getStoredAccessToken()) {
      const res = await apiRequest<{ user: UserProfile }>('/api/v2/auth/me/', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      if (res?.user) {
        AuthService.updateUser(res.user);
        setUser(res.user);
        return res.user;
      }
    }
    return localUpdated;
  }, []);

  const toggleBookmark = useCallback(
    (questionId: string) => {
      const next = QuestionService.toggleBookmark(questionId);
      setBookmarks(next);
      if (getStoredAccessToken()) {
        void apiRequest('/api/v2/bookmarks/toggle/', {
          method: 'POST',
          body: JSON.stringify({ questionId, kind: 'bookmark' }),
        });
      }
      notify(next.includes(questionId) ? 'Saved to bookmarks' : 'Removed from bookmarks', 'success');
    },
    [notify]
  );

  const toggleRevision = useCallback(
    (questionId: string) => {
      const next = QuestionService.toggleRevision(questionId);
      setRevisionList(next);
      if (getStoredAccessToken()) {
        void apiRequest('/api/v2/bookmarks/toggle/', {
          method: 'POST',
          body: JSON.stringify({ questionId, kind: 'revision' }),
        });
      }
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
    const current = AuthService.ensureGuestSession();
    const updated = AuthService.updateUser({
      questionsAttempted: current.questionsAttempted + attempt.answeredCount,
      correctAnswers: current.correctAnswers + attempt.correctCount,
      points: current.points + Math.max(25, attempt.correctCount * 15),
    });
    setUser(updated);

    if (getStoredAccessToken()) {
      void apiRequest<{ user: UserProfile }>('/api/v2/exams/attempts/', {
        method: 'POST',
        body: JSON.stringify(attempt),
      }).then((res) => {
        if (res?.user) {
          AuthService.updateUser(res.user);
          setUser(res.user);
        }
      });
    }
  }, []);

  const refreshQuestions = useCallback(() => {
    setQuestions(QuestionService.getAll());
    if (getApiBaseUrl()) {
      void apiRequest<{ questions: Question[] }>('/api/v2/questions/', {}, false).then((res) => {
        if (res?.questions && res.questions.length > 0) {
          QuestionService.saveAll(res.questions);
          setQuestions(res.questions);
        }
      });
    }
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
        apiConnected,
        toggleTheme,
        setTheme: applyTheme,
        login,
        signup,
        logout,
        startGuestSession,
        updateUser,
        toggleBookmark,
        toggleRevision,
        saveAttempt,
        refreshQuestions,
        notify,
      }}
    >
      {children}
      {!isOnline && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[90] px-4 py-1.5 rounded-full bg-amber-500 text-slate-950 text-xs font-bold shadow-lg">
          You&apos;re offline — cached content stays available
        </div>
      )}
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
