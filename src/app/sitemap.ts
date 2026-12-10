import type { MetadataRoute } from 'next';
import { getPublicDesigns } from '@/lib/data';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cutanddrape.in';
  const routes = ['', '/services', '/gallery', '/request', '/about', '/contact'];
  const entries: MetadataRoute.Sitemap = [];

  for (const route of routes) {
    entries.push({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: route === '' ? 1 : 0.8,
    });
    entries.push({
      url: `${baseUrl}/ta${route}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: route === '' ? 0.9 : 0.7,
    });
  }

  const { designs } = await getPublicDesigns();
  for (const design of designs) {
    entries.push({
      url: `${baseUrl}/gallery/${design.slug}`,
      lastModified: new Date(design.created_at),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
    entries.push({
      url: `${baseUrl}/ta/gallery/${design.slug}`,
      lastModified: new Date(design.created_at),
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  return entries;
}
