import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FiArrowRight, FiChevronRight, FiMapPin, FiPhone, FiTag } from 'react-icons/fi';
import { FaPlay, FaWhatsapp } from 'react-icons/fa';
import QuoteTriggerButton from '@/components/QuoteTriggerButton';
import {
  fetchGlossixGalleryItemById,
  fetchGlossixGalleryServer,
  getServicePathForCategory,
} from '@/lib/glossixServer';
import { getCloudinaryVideoPosterUrl, getOptimizedVideoUrl } from '@/lib/mediaOptimize';
import { BUSINESS_INFO, SITE_URL } from '@/lib/seoData';
import styles from '@/components/LandingPages.module.css';

export const revalidate = 600;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const item = await fetchGlossixGalleryItemById(id, { revalidate: 600 });

  if (!item || item.type !== 'video') {
    return {
      title: 'Project Video Not Found | Glossix Design',
      robots: { index: false, follow: false },
    };
  }

  const titleText = item.title || item.filename || 'Interior Design Project Walkthrough';
  const locText = item.location || 'Noida & Delhi NCR';
  const pageTitle = `${titleText} | Glossix Design (${locText})`;
  const description =
    item.seoDescription ||
    `Watch "${titleText}" — a real residential & interior design project walkthrough executed in ${locText} by Glossix Design.`;
  const canonicalUrl = `${SITE_URL}/project-video/${encodeURIComponent(item.id)}`;
  const posterUrl = getCloudinaryVideoPosterUrl(item.url, 1200) || `${SITE_URL}/logo.png`;

  return {
    title: pageTitle,
    description,
    keywords: [
      titleText,
      `interior designer in ${locText}`,
      item.category || 'Interior Design Walkthrough',
      'Glossix Design real project video',
    ],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: pageTitle,
      description,
      url: canonicalUrl,
      siteName: BUSINESS_INFO.brand,
      type: 'video.other',
      images: [{ url: posterUrl, alt: titleText }],
      locale: 'en_IN',
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description,
      images: [posterUrl],
    },
  };
}

export default async function ProjectVideoWatchPage({ params }) {
  const { id } = await params;
  const [item, allItems] = await Promise.all([
    fetchGlossixGalleryItemById(id, { revalidate: 600 }),
    fetchGlossixGalleryServer({ revalidate: 600 }),
  ]);

  if (!item || item.type !== 'video') {
    notFound();
  }

  const titleText = item.title || item.filename || 'Glossix Design Interior Walkthrough';
  const categoryText = item.category || 'Interior Design Walkthrough';
  const locationText = item.location || 'Noida & Delhi NCR';
  const descriptionText =
    item.seoDescription ||
    `Real on-site execution walkthrough of ${titleText} completed by Glossix Design in ${locationText}. Contact us for customized turnkey interiors, modular kitchens, wardrobes, and 3D design visualization.`;
  const canonicalUrl = `${SITE_URL}/project-video/${encodeURIComponent(item.id)}`;
  const posterUrl = getCloudinaryVideoPosterUrl(item.url, 720) || `${SITE_URL}/logo.png`;
  const videoSrc = getOptimizedVideoUrl(item.url, {
    isEditedShowcase: Boolean(item.isEditedShowcase),
    rawPhoneUpload: Boolean(item.rawPhoneUpload),
  });
  const matchingService = getServicePathForCategory(categoryText);

  const relatedVideos = allItems
    .filter((v) => v.type === 'video' && v.id !== item.id && !String(v.id).startsWith('fallback-'))
    .slice(0, 6);

  const uploadIso =
    typeof item.updatedAt === 'string' && item.updatedAt.includes('T')
      ? item.updatedAt
      : typeof item.createdAt === 'string' && item.createdAt.includes('T')
      ? item.createdAt
      : '2026-12-28T18:00:00+05:30';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoObject',
        name: titleText,
        description: descriptionText,
        thumbnailUrl: posterUrl,
        contentUrl: videoSrc,
        embedUrl: canonicalUrl,
        uploadDate: uploadIso,
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Recent Projects', item: `${SITE_URL}/recent-projects` },
          { '@type': 'ListItem', position: 3, name: titleText, item: canonicalUrl },
        ],
      },
    ],
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className={styles.section} style={{ paddingTop: '2rem' }}>
        <div className={styles.container}>
          <nav className={styles.breadcrumb} style={{ justifyContent: 'flex-start', color: '#475569', marginBottom: '1.25rem' }} aria-label="Breadcrumb">
            <Link href="/" style={{ color: '#926d27', fontWeight: 600 }}>Home</Link>
            <FiChevronRight />
            <Link href="/recent-projects" style={{ color: '#926d27', fontWeight: 600 }}>Recent Projects &amp; Videos</Link>
            <FiChevronRight />
            <span style={{ color: '#011728', fontWeight: 600 }}>{titleText}</span>
          </nav>

          <div className={styles.twoCol} style={{ gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)', alignItems: 'start' }}>
            {/* Prominent Dedicated Video Player */}
            <div
              style={{
                background: '#060f1c',
                borderRadius: '18px',
                border: '3px solid #b98e46',
                overflow: 'hidden',
                boxShadow: '0 16px 40px rgba(1, 23, 40, 0.22)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '0.5rem',
              }}
            >
              <video
                src={videoSrc}
                poster={posterUrl}
                controls
                playsInline
                preload="metadata"
                style={{
                  width: '100%',
                  maxHeight: '72vh',
                  borderRadius: '12px',
                  background: '#000',
                  objectFit: 'contain',
                }}
              />
            </div>

            {/* SEO Details, Specs & Conversion Box */}
            <div className={styles.editorialCard}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.32rem 0.75rem',
                    borderRadius: '999px',
                    background: '#011728',
                    color: '#f3d082',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    letterSpacing: '0.5px',
                  }}
                >
                  <FiTag size={12} /> {categoryText}
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.32rem 0.75rem',
                    borderRadius: '999px',
                    background: '#fef3c7',
                    color: '#92400e',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  <FiMapPin size={12} /> {locationText}
                </span>
              </div>

              <h1 className={styles.sectionTitle} style={{ fontSize: 'clamp(1.45rem, 2.5vw, 2.1rem)', marginBottom: '0.85rem' }}>
                {titleText}
              </h1>

              <p className={styles.paragraph}>{descriptionText}</p>

              <p className={styles.paragraph} style={{ fontSize: '0.94rem', color: '#475569' }}>
                Executed by <strong>{BUSINESS_INFO.legalName}</strong> (GSTIN: {BUSINESS_INFO.gstin}) using branded moisture-resistant substrates, precision factory hardware, and end-to-end supervision across {locationText} and Delhi NCR.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1.35rem', marginBottom: '1.5rem' }}>
                <QuoteTriggerButton
                  label="Get Quote for Similar Design"
                  projectContext={`Video Showcase: ${titleText}`}
                  className={styles.btnGold}
                  showWhatsapp
                />
                <a
                  href={`https://wa.me/${BUSINESS_INFO.whatsappDigits}?text=${encodeURIComponent(`Hi Glossix Design, I saw this project video (${titleText}) on glossixdesign.in and want a quote.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.btnGold}
                  style={{ background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)', boxShadow: '0 6px 16px rgba(37, 211, 102, 0.28)' }}
                >
                  <FaWhatsapp /> Share on WhatsApp
                </a>
                <a
                  href={`tel:${BUSINESS_INFO.phoneTel}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.8rem 1.35rem',
                    borderRadius: '999px',
                    border: '1px solid #cbd5e1',
                    color: '#011728',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                  }}
                >
                  <FiPhone /> {BUSINESS_INFO.phoneDisplay}
                </a>
              </div>

              <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1rem', display: 'grid', gap: '0.6rem' }}>
                <Link href={matchingService.href} className={styles.relatedLink}>
                  <span>Explore {matchingService.label} Scope &amp; Pricing</span>
                  <FiArrowRight />
                </Link>
                <Link href="/interior-design-cost-in-noida" className={styles.relatedLink}>
                  <span>Check Complete 2BHK / 3BHK Cost Guide</span>
                  <FiArrowRight />
                </Link>
                <Link href="/recent-projects" className={styles.relatedLink}>
                  <span>Back to Full Glossix Gallery (All 59+ Projects)</span>
                  <FiArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {relatedVideos.length > 0 && (
        <section className={styles.section}>
          <div className={styles.container}>
            <h2 className={styles.sectionTitle}>More Real Site Videos by Glossix Design</h2>
            <div className={styles.photoGrid}>
              {relatedVideos.map((rv) => {
                const thumb = getCloudinaryVideoPosterUrl(rv.url, 560);
                const rTitle = rv.title || rv.filename || 'Glossix Project Video';
                return (
                  <Link
                    key={rv.id}
                    href={`/project-video/${encodeURIComponent(rv.id)}`}
                    className={styles.photoCard}
                    style={{ textDecoration: 'none' }}
                  >
                    <div className={styles.photoImgWrap}>
                      {thumb && <img src={thumb} alt={rTitle} loading="lazy" className={styles.photoImg} />}
                      <span
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          width: '48px',
                          height: '48px',
                          borderRadius: '50%',
                          background: 'rgba(1, 23, 40, 0.78)',
                          border: '2px solid #f3d082',
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <FaPlay size={16} style={{ marginLeft: '2px' }} />
                      </span>
                    </div>
                    <div className={styles.photoCaption}>
                      <div>{rTitle}</div>
                      {rv.location && (
                        <div style={{ fontSize: '0.78rem', color: '#926d27', marginTop: '0.25rem' }}>
                          {rv.location}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
