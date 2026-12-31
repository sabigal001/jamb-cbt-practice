import type { ExamConfig, PlanConfig } from '../types';

export const BRAND = {
  name: 'Lambda',
  tagline: 'Nigerian Exam Preparation Platform',
  demoNotice:
    'Frontend Demo Mode — sample questions, mock auth, local persistence, and simulated payments. Ready for backend integration.',
};

export const DESIGN_TOKENS = {
  colors: {
    brandPrimary: '#4f46e5',
    brandHover: '#4338ca',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    lightBg: '#f8fafc',
    lightSurface: '#ffffff',
    lightBorder: '#e2e8f0',
    darkBg: '#0a0a0c',
    darkSurface: '#121216',
    darkBorder: '#24242c',
  },
  radii: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
  },
};

export const ALL_SUBJECTS = [
  'Use of English',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Economics',
  'Government',
  'Literature in English',
  'CRS',
  'Commerce',
];

export const EXAM_CONFIGS: ExamConfig[] = [
  {
    id: 'JAMB',
    name: 'JAMB UTME',
    shortName: 'JAMB',
    description: 'Unified Tertiary Matriculation Examination — 4 subjects CBT format.',
    defaultSubjectsCount: 4,
    defaultQuestionsPerSubject: 5,
    defaultDurationMinutes: 30,
    maxScore: 400,
    scoringNote: 'Normalized to a 400-point UTME scale (100 per subject).',
  },
  {
    id: 'WAEC',
    name: 'WAEC WASSCE',
    shortName: 'WAEC',
    description: 'West African Senior School Certificate objective practice.',
    defaultSubjectsCount: 2,
    defaultQuestionsPerSubject: 5,
    defaultDurationMinutes: 25,
    maxScore: 100,
    scoringNote: 'Percentage-based scoring aligned to objective practice.',
  },
  {
    id: 'NECO',
    name: 'NECO SSCE',
    shortName: 'NECO',
    description: 'National Examinations Council objective test simulation.',
    defaultSubjectsCount: 2,
    defaultQuestionsPerSubject: 5,
    defaultDurationMinutes: 25,
    maxScore: 100,
    scoringNote: 'Percentage-based scoring with instant topic breakdown.',
  },
  {
    id: 'IJMB',
    name: 'IJMB A-Level',
    shortName: 'IJMB',
    description: 'Interim Joint Matriculation Board advanced level revision.',
    defaultSubjectsCount: 3,
    defaultQuestionsPerSubject: 4,
    defaultDurationMinutes: 30,
    maxScore: 100,
    scoringNote: 'Percentage-based scoring across selected A-Level subjects.',
  },
  {
    id: 'Post-UTME',
    name: 'Post-UTME Screening',
    shortName: 'Post-UTME',
    description: 'University screening CBT practice across core subjects.',
    defaultSubjectsCount: 3,
    defaultQuestionsPerSubject: 4,
    defaultDurationMinutes: 20,
    maxScore: 100,
    scoringNote: 'Fast-paced screening simulation scaled to 100%.',
  },
];

// Configurable pricing settings — demo only until real payment gateway is wired
export const PRICING_PLANS: PlanConfig[] = [
  {
    id: 'free',
    name: 'Free',
    priceNairaAnnual: 0,
    priceLabel: '₦0',
    description: 'Explore Lambda and take your first practice session.',
    examLimitLabel: '1 free full examination',
    aiCreditsMonthly: 10,
    features: [
      '1 free CBT mock examination',
      'Sample question reader & explanations',
      'Basic preparation progress tracking',
      '10 demo AI tutor prompts / month',
      'Access to Virtual Science Lab previews',
    ],
  },
  {
    id: 'basic',
    name: 'Basic',
    priceNairaAnnual: 1500,
    priceLabel: '₦1,500 / year',
    description: 'Consistent daily practice for JAMB, WAEC & NECO candidates.',
    examLimitLabel: 'Increased exam access (20 mocks/month)',
    aiCreditsMonthly: 80,
    features: [
      'Up to 20 CBT mock exams per month',
      'Full question reader, bookmarks & revision list',
      '80 demo AI tutor prompts / month',
      'Leaderboards, streaks & achievements',
      'Full Resource Library & Virtual Science Lab',
    ],
    highlighted: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    priceNairaAnnual: 3000,
    priceLabel: '₦3,000 / year',
    description: 'Complete preparation toolkit for top-percentile target scores.',
    examLimitLabel: 'Unlimited demo mock exams',
    aiCreditsMonthly: 500,
    features: [
      'Unlimited CBT mock exams & Post-UTME drills',
      'Priority AI Study Assistant (500 prompts / month)',
      'Detailed subject & weak-topic diagnostics',
      'Full Virtual Science Lab + revision guides',
      'Direct tutor marketplace enquiry priority',
    ],
  },
];
