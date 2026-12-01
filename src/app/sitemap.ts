import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '') || 'https://makeyourleads-ten.vercel.app';
  const routes = [
    '',
    '/google-maps-scraper',
    '/linkedin-scraper',
    '/pricing',
    '/login',
    '/signup',
    '/privacy',
    '/terms',
    '/refund-policy',
    '/contact',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route.includes('scraper') || route === '/pricing' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : route.includes('scraper') || route === '/pricing' ? 0.9 : 0.6,
  }));
}
