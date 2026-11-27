import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fiatnovum.com').replace(/\/+$/, '');

  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/og/'],
      disallow: ['/api/', '/keystatic/'], // Block API and Keystatic admin portals
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}