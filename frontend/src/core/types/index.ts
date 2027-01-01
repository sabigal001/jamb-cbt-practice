// Shared domain types — platform-independent so React Native / Expo can reuse directly

export type ExamType = 'JAMB' | 'WAEC' | 'NECO' | 'IJMB' | 'Post-UTME';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type UserRole = 'student' | 'tutor' | 'centre' | 'admin';

export type SubscriptionPlanId = 'free' | 'basic' | 'pro';

export interface QuestionOption {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface Question {
  id: string;
  examType: ExamType;
  year: number;
  subject: string;
  topic: string;
  question: string;
  passage?: string;
  formula?: string;
  diagramLabel?: string;
  options: QuestionOption[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  difficulty: Difficulty;
  status?: 'published' | 'draft';
  isSample: boolean;
}

export interface ExamConfig {
  id: ExamType;
  name: string;
  shortName: string;
  description: string;
  defaultSubjectsCount: number;
  defaultQuestionsPerSubject: number;
  defaultDurationMinutes: number;
  maxScore: number;
  scoringNote: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  avatarUrl?: string;
  school?: string;
  state?: string;
  examType: ExamType;
  examYear: number;
  subjects: string[];
  targetScore?: number;
  prepGoal?: string;
  onboardingCompleted: boolean;
  emailVerified: boolean;
  streakDays: number;
  lastPracticeDate?: string | null;
  points: number;
  questionsAttempted: number;
  correctAnswers: number;
  planId: SubscriptionPlanId;
  aiCreditsUsed: number;
  aiCreditsLimit: number;
  referralCode?: string;
  partnerEarningsNaira?: number;
  freeLimits?: {
    cbtUsed: number;
    cbtLimit: number;
    aiTodayUsed: number;
    aiDailyLimit: number;
  };
  createdAt: string;
  notifications: {
    dailyReminder: boolean;
    leaderboardUpdates: boolean;
    studyTips: boolean;
  };
}

export interface ExamAttempt {
  id: string;
  examType: ExamType;
  subjects: string[];
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  score: number;
  maxScore: number;
  percentage: number;
  durationSeconds: number;
  completedAt: string;
  subjectBreakdown: {
    subject: string;
    total: number;
    correct: number;
    percentage: number;
  }[];
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  questionIds: string[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  school: string;
  state: string;
  examType: ExamType;
  points: number;
  streakDays: number;
  avgScore: number;
  scope: ('global' | 'weekly' | 'monthly' | 'school' | 'friends')[];
  badges: string[];
  isCurrentUser?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'streak' | 'accuracy' | 'volume' | 'community';
  unlocked: boolean;
  progress: number;
  target: number;
}

export type AIResponseType =
  | 'explanation'
  | 'step-by-step'
  | 'summary'
  | 'revision-notes'
  | 'practice-question'
  | 'study-recommendation';

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  responseType?: AIResponseType;
  formula?: string;
  steps?: string[];
  followUps?: string[];
  timestamp: string;
}

export interface AIConversation {
  id: string;
  title: string;
  subject: string;
  topic: string;
  messages: AIMessage[];
  updatedAt: string;
}

export interface ChatUser {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  examType: ExamType;
  school: string;
  online: boolean;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  attachmentName?: string;
  replyToId?: string;
  replyPreview?: string;
  reactions?: Record<string, string[]>;
  isRead?: boolean;
}

export interface ChatConversation {
  id: string;
  participant: ChatUser;
  unreadCount: number;
  lastMessageAt: string;
  messages: DirectMessage[];
}

export type ResourceCategory =
  | 'Past Questions'
  | 'Notes'
  | 'Study Guides'
  | 'Revision Sheets'
  | 'Permitted Texts'
  | 'Recommended';

export interface LibraryResource {
  id: string;
  title: string;
  category: ResourceCategory;
  subject: string;
  examType: ExamType;
  pages: number;
  readTime: string;
  progressPercent: number;
  summary: string;
  contentPreview: string[];
  isSample: boolean;
  updatedAt: string;
}

export interface TutorProfile {
  id: string;
  name: string;
  initials: string;
  subjects: string[];
  location: string;
  mode: 'Online' | 'Physical' | 'Hybrid';
  experienceYears: number;
  hourlyRateNaira: number;
  qualifications: string;
  rating: number;
  sessionsCompleted: number;
  bio: string;
  isMockProfile: boolean;
}

export interface TutorialCentre {
  id: string;
  name: string;
  location: string;
  subjectsOffered: string[];
  contactLabel: string;
  schedule: string;
  description: string;
  isMockProfile: boolean;
}

export interface TutorEnquiry {
  id: string;
  targetName: string;
  targetType: 'tutor' | 'centre';
  subject: string;
  message: string;
  status: 'Sent' | 'Reviewed';
  createdAt: string;
}

export interface PlanConfig {
  id: SubscriptionPlanId;
  name: string;
  priceNairaAnnual: number;
  priceLabel: string;
  description: string;
  examLimitLabel: string;
  aiCreditsMonthly: number;
  features: string[];
  highlighted?: boolean;
}

export interface MockTransaction {
  id: string;
  planId: SubscriptionPlanId;
  planName: string;
  amountNaira: number;
  status: 'success' | 'failed';
  createdAt: string;
  reference: string;
}

export interface QuestionReport {
  id: string;
  questionId: string;
  reason: string;
  createdAt: string;
}

export interface AdminStudentRecord {
  id: string;
  name: string;
  email: string;
  examType: ExamType;
  planId: SubscriptionPlanId;
  attempts: number;
  avgScore: number;
  status: 'Active' | 'Paused';
}
