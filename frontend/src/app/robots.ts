import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/lamba/admin', '/admin'],
      },
    ],
    sitemap: 'https://lambda-wheat.vercel.app/sitemap.xml',
  };
}
