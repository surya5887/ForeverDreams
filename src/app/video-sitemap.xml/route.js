import { fetchGlossixGalleryServer } from '@/lib/glossixServer';
import { getCloudinaryVideoPosterUrl, getOptimizedVideoUrl } from '@/lib/mediaOptimize';
import { SITE_URL } from '@/lib/seoData';

export const revalidate = 1800;

function escXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const allItems = await fetchGlossixGalleryServer({ revalidate: 1800 });
  const videos = allItems.filter((item) => item.type === 'video' && item.id && !String(item.id).startsWith('fallback-'));

  const entries = videos
    .map((v) => {
      const watchUrl = `${SITE_URL}/project-video/${encodeURIComponent(v.id)}`;
      const title = (v.title || v.filename || 'Glossix Design Interior Walkthrough Video').trim();
      const desc = (
        v.seoDescription ||
        `${title} — Real site interior design walkthrough executed by Glossix Design across ${v.location || 'Noida, Greater Noida & Delhi NCR'}.`
      ).trim();
      const thumbUrl = getCloudinaryVideoPosterUrl(v.url, 720) || `${SITE_URL}/logo.png`;
      const contentUrl = getOptimizedVideoUrl(v.url, {
        isEditedShowcase: Boolean(v.isEditedShowcase),
        rawPhoneUpload: Boolean(v.rawPhoneUpload),
      });
      const pubDate =
        typeof v.updatedAt === 'string' && v.updatedAt.includes('T')
          ? v.updatedAt
          : typeof v.createdAt === 'string' && v.createdAt.includes('T')
          ? v.createdAt
          : '2026-12-28T18:00:00+05:30';

      return `  <url>
    <loc>${escXml(watchUrl)}</loc>
    <video:video>
      <video:thumbnail_loc>${escXml(thumbUrl)}</video:thumbnail_loc>
      <video:title>${escXml(title.slice(0, 100))}</video:title>
      <video:description>${escXml(desc.slice(0, 2048))}</video:description>
      <video:content_loc>${escXml(contentUrl)}</video:content_loc>
      <video:publication_date>${escXml(pubDate)}</video:publication_date>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${entries}
</urlset>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
    },
  });
}
