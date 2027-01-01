import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { AppProvider } from '@/context/AppContext';
import 'katex/dist/katex.min.css';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-display' });

const SITE_URL = 'https://lambda-wheat.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Lambda — Nigerian Exam Preparation & CBT Platform',
    template: '%s | Lambda',
  },
  description:
    'Master JAMB UTME, WAEC, NECO, IJMB, and Post-UTME with timed CBT mock exams, 110+ curated objective drills, interactive Physics/Chemistry/Biology labs, AI study help, and peer messaging.',
  keywords: [
    'JAMB CBT practice',
    'UTME mock exam',
    'WAEC objective practice',
    'NECO preparation',
    'IJMB study platform',
    'Post-UTME CBT',
    'Nigerian EdTech',
    'Virtual Science Lab',
    'Lambda Exam OS',
  ],
  authors: [{ name: 'Lambda Exam OS' }],
  creator: 'Lambda Exam OS',
  publisher: 'Lambda Exam OS',
  alternates: {
    canonical: '/',
  },
  manifest: '/manifest.json',
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    shortcut: ['/icon.svg'],
  },
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: SITE_URL,
    siteName: 'Lambda Exam OS',
    title: 'Lambda — Train Like the Exam Is Tomorrow',
    description:
      'Timed CBT mocks, 110+ curated questions, interactive Virtual Science Labs, AI Study Tutor, and peer messaging for Nigerian students.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lambda — Nigerian Exam Preparation & CBT Platform',
    description:
      'Timed CBT mocks, 110+ curated questions, interactive Virtual Science Labs, and AI study support.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0c' },
  ],
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Lambda Exam OS',
  url: SITE_URL,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Web',
  description:
    'Nigerian examination preparation platform for JAMB UTME, WAEC, NECO, IJMB, and Post-UTME.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'NGN',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark ${inter.variable} ${jakarta.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
