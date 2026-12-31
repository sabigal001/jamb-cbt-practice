import type { MetadataRoute } from 'next';

const BASE = 'https://lambda-wheat.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    '',
    '/mock-exam',
    '/drills',
    '/lab',
    '/library',
    '/tutors',
    '/leaderboard',
    '/ai-assistant',
    '/pricing',
    '/login',
    '/signup',
  ];

  return routes.map((route) => ({
    url: `${BASE}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));
}
