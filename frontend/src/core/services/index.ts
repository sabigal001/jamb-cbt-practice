// Abstracted frontend services backed by localStorage & mock repositories.
// Swap implementations here later to connect a real REST/GraphQL backend.

import {
  INITIAL_ADMIN_STUDENTS,
  INITIAL_AI_CONVERSATIONS,
  INITIAL_CHAT_CONVERSATIONS,
  INITIAL_CENTRES,
  INITIAL_LIBRARY_RESOURCES,
  INITIAL_QUESTIONS,
  INITIAL_TUTORS,
  LEADERBOARD_SEED,
} from '../mock-data';
import { PRICING_PLANS } from '../tokens';
import type {
  AdminStudentRecord,
  AIConversation,
  AIMessage,
  ChatConversation,
  ExamAttempt,
  ExamType,
  LeaderboardEntry,
  LibraryResource,
  MockTransaction,
  Question,
  QuestionReport,
  SubscriptionPlanId,
  TutorEnquiry,
  TutorialCentre,
  TutorProfile,
  UserProfile,
} from '../types';

const KEYS = {
  user: 'lambda_v2_user',
  questions: 'lambda_v2_questions',
  attempts: 'lambda_v2_attempts',
  bookmarks: 'lambda_v2_bookmarks',
  revision: 'lambda_v2_revision',
  reports: 'lambda_v2_reports',
  aiChats: 'lambda_v2_ai_chats',
  messages: 'lambda_v2_direct_messages',
  resources: 'lambda_v2_resources',
  enquiries: 'lambda_v2_tutor_enquiries',
  transactions: 'lambda_v2_transactions',
  theme: 'lambda_v2_theme',
};

const isBrowser = () => typeof window !== 'undefined';

function readJSON<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors in demo mode
  }
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'ST';
}

export const DEFAULT_GUEST_PROFILE: UserProfile = {
  id: 'user_guest_01',
  fullName: 'Lambda Scholar',
  email: 'scholar@lambda.ng',
  role: 'student',
  avatarInitials: 'LS',
  school: 'Lambda Academy',
  state: 'Lagos',
  examType: 'JAMB',
  examYear: 2027,
  subjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
  targetScore: 310,
  prepGoal: 'Engineering admission',
  onboardingCompleted: true,
  emailVerified: true,
  streakDays: 5,
  points: 1840,
  questionsAttempted: 42,
  correctAnswers: 31,
  planId: 'free',
  aiCreditsUsed: 2,
  aiCreditsLimit: 10,
  createdAt: new Date().toISOString(),
  notifications: {
    dailyReminder: true,
    leaderboardUpdates: true,
    studyTips: true,
  },
};

// 1. AuthService (mock local auth)
export const AuthService = {
  getSession(): UserProfile | null {
    return readJSON<UserProfile | null>(KEYS.user, null);
  },
  ensureGuestSession(): UserProfile {
    const existing = this.getSession();
    if (existing) return existing;
    writeJSON(KEYS.user, DEFAULT_GUEST_PROFILE);
    return DEFAULT_GUEST_PROFILE;
  },
  login(email: string, _password: string): UserProfile {
    const existing = this.getSession();
    const isAdmin = email.toLowerCase().includes('admin');
    if (existing && existing.email.toLowerCase() === email.toLowerCase()) {
      return existing;
    }
    const name = isAdmin ? 'Lambda Admin' : email.split('@')[0].replace(/[._-]/g, ' ');
    const user: UserProfile = {
      ...DEFAULT_GUEST_PROFILE,
      id: `user_${Date.now()}`,
      fullName: name.replace(/\b\w/g, (c) => c.toUpperCase()),
      email: email.trim(),
      role: isAdmin ? 'admin' : 'student',
      avatarInitials: getInitials(name),
      onboardingCompleted: true,
    };
    writeJSON(KEYS.user, user);
    return user;
  },
  signup(fullName: string, email: string): UserProfile {
    const isAdmin = email.toLowerCase().includes('admin');
    const user: UserProfile = {
      ...DEFAULT_GUEST_PROFILE,
      id: `user_${Date.now()}`,
      fullName: fullName.trim(),
      email: email.trim(),
      role: isAdmin ? 'admin' : 'student',
      avatarInitials: getInitials(fullName),
      onboardingCompleted: false,
      emailVerified: false,
      streakDays: 1,
      points: 100,
      questionsAttempted: 0,
      correctAnswers: 0,
    };
    writeJSON(KEYS.user, user);
    return user;
  },
  logout() {
    if (!isBrowser()) return;
    window.localStorage.removeItem(KEYS.user);
  },
  updateUser(patch: Partial<UserProfile>): UserProfile {
    const current = this.ensureGuestSession();
    const updated: UserProfile = {
      ...current,
      ...patch,
      avatarInitials: patch.fullName ? getInitials(patch.fullName) : current.avatarInitials,
    };
    writeJSON(KEYS.user, updated);
    return updated;
  },
};

// 2. QuestionService
export const QuestionService = {
  getAll(): Question[] {
    const stored = readJSON<Question[] | null>(KEYS.questions, null);
    if (stored && stored.length > 0) return stored;
    writeJSON(KEYS.questions, INITIAL_QUESTIONS);
    return INITIAL_QUESTIONS;
  },
  saveAll(questions: Question[]) {
    writeJSON(KEYS.questions, questions);
  },
  add(question: Question): Question[] {
    const next = [question, ...this.getAll()];
    this.saveAll(next);
    return next;
  },
  update(id: string, patch: Partial<Question>): Question[] {
    const next = this.getAll().map((q) => (q.id === id ? { ...q, ...patch } : q));
    this.saveAll(next);
    return next;
  },
  remove(id: string): Question[] {
    const next = this.getAll().filter((q) => q.id !== id);
    this.saveAll(next);
    return next;
  },
  getBookmarks(): string[] {
    return readJSON<string[]>(KEYS.bookmarks, ['q_chm_01', 'q_phy_01']);
  },
  toggleBookmark(id: string): string[] {
    const current = this.getBookmarks();
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    writeJSON(KEYS.bookmarks, next);
    return next;
  },
  getRevisionList(): string[] {
    return readJSON<string[]>(KEYS.revision, ['q_mth_02']);
  },
  toggleRevision(id: string): string[] {
    const current = this.getRevisionList();
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    writeJSON(KEYS.revision, next);
    return next;
  },
  reportQuestion(questionId: string, reason: string): QuestionReport[] {
    const reports = readJSON<QuestionReport[]>(KEYS.reports, []);
    const next = [
      { id: `rep_${Date.now()}`, questionId, reason, createdAt: new Date().toISOString() },
      ...reports,
    ];
    writeJSON(KEYS.reports, next);
    return next;
  },
};

// 3. ExamService
export const ExamService = {
  getAttempts(): ExamAttempt[] {
    return readJSON<ExamAttempt[]>(KEYS.attempts, []);
  },
  saveAttempt(attempt: ExamAttempt): ExamAttempt[] {
    const next = [attempt, ...this.getAttempts()].slice(0, 50);
    writeJSON(KEYS.attempts, next);
    return next;
  },
  buildExamQuestions(examType: ExamType, subjects: string[], perSubject: number): Question[] {
    const shuffle = <T,>(arr: T[]): T[] => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const all = QuestionService.getAll().filter((q) => q.status !== 'draft');
    const selected: Question[] = [];
    const seen = new Set<string>();
    const isFullJamb = examType === 'JAMB' && subjects.length === 4 && perSubject >= 45 && subjects.includes('Use of English');

    for (const subject of subjects) {
      const targetForSubject = isFullJamb ? (subject === 'Use of English' ? 60 : 40) : perSubject;
      const exact = shuffle(all.filter((q) => q.subject === subject && q.examType === examType));
      const fallback = shuffle(all.filter((q) => q.subject === subject && q.examType !== examType));
      const pool = [...exact, ...fallback];
      let added = 0;
      for (const q of pool) {
        if (added >= targetForSubject) break;
        if (seen.has(q.id)) continue;
        selected.push(q);
        seen.add(q.id);
        added += 1;
      }
    }
    return selected.length > 0 ? selected : shuffle(all).slice(0, Math.max(5, perSubject));
  },
};

// 4. LeaderboardService
export const LeaderboardService = {
  getEntries(
    scope: 'global' | 'weekly' | 'monthly' | 'school' | 'friends',
    currentUser: UserProfile | null
  ): LeaderboardEntry[] {
    const base = LEADERBOARD_SEED.filter((e) => e.scope.includes(scope));
    if (!currentUser) return base.sort((a, b) => b.points - a.points);
    const avgScore =
      currentUser.questionsAttempted > 0
        ? Math.round((currentUser.correctAnswers / currentUser.questionsAttempted) * 100)
        : 0;
    const me: LeaderboardEntry = {
      id: currentUser.id,
      name: `${currentUser.fullName} (You)`,
      initials: currentUser.avatarInitials,
      school: currentUser.school || 'Lambda Learner',
      state: currentUser.state || 'Nigeria',
      examType: currentUser.examType,
      points: currentUser.points,
      streakDays: currentUser.streakDays,
      avgScore,
      scope: ['global', 'weekly', 'monthly', 'school', 'friends'],
      badges: ['Active Learner'],
      isCurrentUser: true,
    };
    return [...base, me].sort((a, b) => b.points - a.points);
  },
};

// 5. AIService (mock frontend assistant)
export const AIService = {
  getConversations(): AIConversation[] {
    return readJSON<AIConversation[]>(KEYS.aiChats, INITIAL_AI_CONVERSATIONS);
  },
  saveConversations(convs: AIConversation[]) {
    writeJSON(KEYS.aiChats, convs);
  },
  generateMockReply(prompt: string, subject: string, topic: string): AIMessage {
    const lower = prompt.toLowerCase();
    const isFormula = lower.includes('formula') || lower.includes('equation');
    const isPractice = lower.includes('question') || lower.includes('quiz') || lower.includes('practice');
    const isSummary = lower.includes('summary') || lower.includes('summarize') || lower.includes('notes');

    if (isPractice) {
      return {
        id: `aim_${Date.now()}`,
        role: 'assistant',
        responseType: 'practice-question',
        content: `Here is a quick sample ${subject} (${topic}) practice check:\n\n**Question:** What is the most important first step before solving a calculation or concept question on ${topic}?\n\nA. Memorize an answer option\nB. Identify the given values, units, and target principle\nC. Guess immediately to save time\nD. Skip reading the condition\n\n**Correct Answer:** B — always extract the principle and units first.`,
        followUps: ['Give me a step-by-step explanation', 'Create revision notes for this topic'],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
    }

    if (isSummary) {
      return {
        id: `aim_${Date.now()}`,
        role: 'assistant',
        responseType: 'revision-notes',
        content: `Concise revision notes for **${subject} — ${topic}**:`,
        steps: [
          `Focus on core definitions and high-frequency ${topic} terminology.`,
          `Watch for unit traps, sign errors, and exception rules.`,
          `Attempt 5–10 timed questions immediately after reviewing.`,
        ],
        followUps: ['Give me a sample circuit question', 'Explain this step by step'],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
    }

    return {
      id: `aim_${Date.now()}`,
      role: 'assistant',
      responseType: isFormula ? 'explanation' : 'step-by-step',
      content: `Great question on **${subject} (${topic})**. Here is a clear breakdown designed for quick exam recall (simulated AI reply — connect an LLM backend later via \`AIService\`).`,
      formula: subject === 'Physics' ? 'V = I × R   |   v = u + at' : subject === 'Mathematics' ? 'Tₙ = a + (n − 1)d' : undefined,
      steps: [
        'Read the prompt carefully and underline the key concept asked.',
        'Recall the governing rule or equation and verify units.',
        'Eliminate clearly wrong distractors before finalizing your choice.',
      ],
      followUps: [
        `Quiz me on ${topic}`,
        `Summarize ${topic} in 3 points`,
        'Suggest what I should study next',
      ],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  },
};

// 6. MessagingService
export const MessagingService = {
  getConversations(): ChatConversation[] {
    return readJSON<ChatConversation[]>(KEYS.messages, INITIAL_CHAT_CONVERSATIONS);
  },
  sendMessage(
    conversationId: string,
    text: string,
    attachmentName?: string,
    replyToId?: string,
    replyPreview?: string
  ): ChatConversation[] {
    const convs = this.getConversations().map((c) => {
      if (c.id !== conversationId) return c;
      return {
        ...c,
        unreadCount: 0,
        lastMessageAt: 'Just now',
        messages: [
          ...c.messages,
          {
            id: `dm_${Date.now()}`,
            senderId: 'me',
            text,
            attachmentName,
            replyToId,
            replyPreview,
            reactions: {},
            isRead: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ],
      };
    });
    writeJSON(KEYS.messages, convs);
    return convs;
  },
  toggleReaction(conversationId: string, messageId: string, emoji: string): ChatConversation[] {
    const convs = this.getConversations().map((c) => {
      if (c.id !== conversationId) return c;
      return {
        ...c,
        messages: c.messages.map((m) => {
          if (m.id !== messageId) return m;
          const reactions = { ...(m.reactions || {}) };
          const list = [...(reactions[emoji] || [])];
          if (list.includes('me')) {
            const filtered = list.filter((x) => x !== 'me');
            if (filtered.length > 0) reactions[emoji] = filtered;
            else delete reactions[emoji];
          } else {
            reactions[emoji] = [...list, 'me'];
          }
          return { ...m, reactions };
        }),
      };
    });
    writeJSON(KEYS.messages, convs);
    return convs;
  },
};

// 7. LibraryService
export const LibraryService = {
  getResources(): LibraryResource[] {
    return readJSON<LibraryResource[]>(KEYS.resources, INITIAL_LIBRARY_RESOURCES);
  },
  updateProgress(id: string, progressPercent: number): LibraryResource[] {
    const next = this.getResources().map((r) =>
      r.id === id ? { ...r, progressPercent: Math.min(100, Math.max(0, progressPercent)) } : r
    );
    writeJSON(KEYS.resources, next);
    return next;
  },
};

// 8. TutorService
export const TutorService = {
  getTutors(): TutorProfile[] {
    return INITIAL_TUTORS;
  },
  getCentres(): TutorialCentre[] {
    return INITIAL_CENTRES;
  },
  getEnquiries(): TutorEnquiry[] {
    return readJSON<TutorEnquiry[]>(KEYS.enquiries, []);
  },
  submitEnquiry(enquiry: Omit<TutorEnquiry, 'id' | 'status' | 'createdAt'>): TutorEnquiry[] {
    const next: TutorEnquiry[] = [
      {
        ...enquiry,
        id: `enq_${Date.now()}`,
        status: 'Sent',
        createdAt: new Date().toLocaleDateString(),
      },
      ...this.getEnquiries(),
    ];
    writeJSON(KEYS.enquiries, next);
    return next;
  },
};

// 9. SubscriptionService / PaymentService boundary
export const SubscriptionService = {
  getPlans() {
    return PRICING_PLANS;
  },
  getTransactions(): MockTransaction[] {
    return readJSON<MockTransaction[]>(KEYS.transactions, []);
  },
  simulateCheckout(planId: SubscriptionPlanId, simulateFailure = false): MockTransaction {
    const plan = PRICING_PLANS.find((p) => p.id === planId) || PRICING_PLANS[0];
    const tx: MockTransaction = {
      id: `tx_${Date.now()}`,
      planId: plan.id,
      planName: plan.name,
      amountNaira: plan.priceNairaAnnual,
      status: simulateFailure ? 'failed' : 'success',
      createdAt: new Date().toLocaleString(),
      reference: `LMB-${Math.floor(100000 + Math.random() * 900000)}`,
    };
    const next = [tx, ...this.getTransactions()];
    writeJSON(KEYS.transactions, next);
    if (!simulateFailure) {
      AuthService.updateUser({
        planId: plan.id,
        aiCreditsLimit: plan.aiCreditsMonthly,
      });
    }
    return tx;
  },
};

// 10. UserService (theme + prefs)
export const UserService = {
  getTheme(): 'light' | 'dark' {
    return readJSON<'light' | 'dark'>(KEYS.theme, 'light');
  },
  setTheme(theme: 'light' | 'dark') {
    writeJSON(KEYS.theme, theme);
  },
};

// 11. AdminService
export const AdminService = {
  getStudents(): AdminStudentRecord[] {
    return INITIAL_ADMIN_STUDENTS;
  },
  exportQuestionsCsv(questions: Question[]): string {
    const header = 'id,examType,year,subject,topic,question,correctAnswer,difficulty,status';
    const rows = questions.map((q) =>
      [
        q.id,
        q.examType,
        q.year,
        q.subject,
        q.topic,
        `"${q.question.replace(/"/g, '""')}"`,
        q.correctAnswer,
        q.difficulty,
        q.status || 'published',
      ].join(',')
    );
    return [header, ...rows].join('\n');
  },
};
