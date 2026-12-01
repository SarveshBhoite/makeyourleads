import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '') || 'https://makeyourleads-ten.vercel.app';

  return {
    rules: {
      userAgent: '*',
      allow: [
        '/',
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
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
