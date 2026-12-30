import { fetchGlossixGalleryServer } from '@/lib/glossixServer';
import { ALL_LANDING_KEYS, ALL_SERVICE_SLUGS, LANDING_PAGES_DATA, SITE_URL } from '@/lib/seoData';

export const revalidate = 1800;

export default async function sitemap() {
  const now = new Date();

  const coreRoutes = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_URL}/recent-projects`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${SITE_URL}/design-gallery`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/about-us`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
  ];

  const serviceRoutes = ALL_SERVICE_SLUGS.map((slug) => ({
    url: `${SITE_URL}/services/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const landingRoutes = ALL_LANDING_KEYS.map((key) => ({
    url: `${SITE_URL}${LANDING_PAGES_DATA[key].urlPath}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const allMedia = await fetchGlossixGalleryServer({ revalidate: 1800 });
  const videoWatchRoutes = allMedia
    .filter((item) => item.type === 'video' && item.id && !String(item.id).startsWith('fallback-'))
    .map((v) => ({
      url: `${SITE_URL}/project-video/${encodeURIComponent(v.id)}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.78,
    }));

  const legalRoutes = [
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];

  return [...coreRoutes, ...landingRoutes, ...serviceRoutes, ...videoWatchRoutes, ...legalRoutes];
}
