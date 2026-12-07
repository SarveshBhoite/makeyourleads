import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '') || 'https://makeyourleads.elevate05.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/llms.txt',
          '/google-maps-scraper',
          '/linkedin-scraper',
          '/pricing',
          '/login',
          '/signup',
          '/privacy',
          '/terms',
          '/refund-policy',
          '/contact',
        ],
        disallow: ['/dashboard', '/admin', '/api/'],
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'],
        allow: ['/', '/llms.txt', '/google-maps-scraper', '/linkedin-scraper', '/pricing'],
        disallow: ['/dashboard', '/admin', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
