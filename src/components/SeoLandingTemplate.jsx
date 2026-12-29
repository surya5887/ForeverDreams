import Link from 'next/link';
import { FiArrowRight, FiCheckCircle, FiChevronRight, FiPhone } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import QuoteTriggerButton from './QuoteTriggerButton';
import styles from './LandingPages.module.css';
import { BUSINESS_INFO, SITE_URL } from '@/lib/seoData';

export default function SeoLandingTemplate({ config, breadcrumbs = [] }) {
  const canonicalUrl = `${SITE_URL}${config.urlPath}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      config.type === 'service'
        ? {
            '@type': 'Service',
            name: config.h1,
            serviceType: config.h1,
            provider: { '@id': `${SITE_URL}/#organization` },
            areaServed: ['Noida', 'Greater Noida', 'Noida Extension', 'Delhi NCR', 'Ghaziabad', 'Gurugram'],
            description: config.metaDescription,
            url: canonicalUrl,
          }
        : {
            '@type': config.type === 'cost' ? 'Article' : 'LocalBusiness',
            ...(config.type === 'cost'
              ? {
                  headline: config.h1,
                  description: config.metaDescription,
                  author: { '@id': `${SITE_URL}/#organization` },
                  publisher: { '@id': `${SITE_URL}/#organization` },
                  mainEntityOfPage: canonicalUrl,
                }
              : {
                  name: `${BUSINESS_INFO.brand} — ${config.h1}`,
                  description: config.metaDescription,
                  url: canonicalUrl,
                  telephone: BUSINESS_INFO.phoneTel,
                  address: {
                    '@type': 'PostalAddress',
                    streetAddress: 'Village-Jalpura, Nearby SD International School, Greater Noida',
                    addressLocality: 'Greater Noida',
                    addressRegion: 'Uttar Pradesh',
                    postalCode: '201318',
                    addressCountry: 'IN',
                  },
                }),
          },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.label,
          item: b.href ? `${SITE_URL}${b.href}` : canonicalUrl,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: config.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      },
    ],
  };

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section
        className={styles.heroBanner}
        style={{ backgroundImage: `url('${config.heroImage}')` }}
      >
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <span className={styles.heroEyebrow}>{config.badge}</span>
          <h1 className={styles.heroTitle}>{config.h1}</h1>
          <p className={styles.heroSubtitle}>{config.subtitle}</p>

          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, idx) => (
              <span key={crumb.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                {idx > 0 && <FiChevronRight />}
                {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : <span>{crumb.label}</span>}
              </span>
            ))}
          </nav>

          <div className={styles.heroActions}>
            <QuoteTriggerButton
              label="Get Free Estimate"
              projectContext={config.h1}
              className={styles.btnGold}
              showWhatsapp
            />
            <a href={`tel:${BUSINESS_INFO.phoneTel}`} className={styles.btnOutlineWhite}>
              <FiPhone /> Call {BUSINESS_INFO.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      <div className={`${styles.container} ${styles.highlightsBar}`}>
        <div className={styles.highlightsGrid}>
          {config.highlights.map((item) => (
            <div key={item.label} className={styles.highlightCard}>
              <span className={styles.highlightLabel}>{item.label}</span>
              <span className={styles.highlightValue}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.twoCol}>
            <article className={styles.editorialCard}>
              <h2 className={styles.sectionTitle}>{config.storyHeading}</h2>
              {config.storyParagraphs.map((p, idx) => (
                <p key={idx} className={styles.paragraph}>
                  {p}
                </p>
              ))}
            </article>

            <aside className={styles.sideCard}>
              <h3 className={styles.sectionTitle} style={{ fontSize: '1.35rem' }}>
                {config.localAreasTitle}
              </h3>
              <ul className={styles.checkList}>
                {config.localAreas.map((point) => (
                  <li key={point} className={styles.checkItem}>
                    <FiCheckCircle className={styles.checkIcon} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.tableCard}>
            <h2 className={styles.sectionTitle}>{config.tableTitle}</h2>
            <div className={styles.tableWrap}>
              <table className={styles.specTable}>
                <thead>
                  <tr>
                    <th>{config.tableHeaders?.[0] || 'Package / Configuration'}</th>
                    <th>{config.tableHeaders?.[1] || 'Scope & Material Specifications'}</th>
                    <th>{config.tableHeaders?.[2] || 'Timeline / Usage'}</th>
                    <th>{config.tableHeaders?.[3] || 'Indicative Cost'}</th>
                  </tr>
                </thead>
                <tbody>
                  {config.tableRows.map((row) => (
                    <tr key={row.col1}>
                      <td><strong>{row.col1}</strong></td>
                      <td>{row.col2}</td>
                      <td>{row.col3}</td>
                      <td className={styles.priceBadge}>{row.col4}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <h2 className={styles.sectionTitle} style={{ marginBottom: 0 }}>
              Real Executed Work by {BUSINESS_INFO.brand}
            </h2>
            <Link href="/recent-projects" style={{ color: '#b98e46', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              Watch All 37+ Walkthrough Videos <FiArrowRight />
            </Link>
          </div>

          <div className={styles.photoGrid}>
            {config.featuredImages.map((img) => (
              <div key={img.src + img.caption} className={styles.photoCard}>
                <div className={styles.photoImgWrap}>
                  <img src={img.src} alt={img.caption} loading="lazy" className={styles.photoImg} />
                </div>
                <div className={styles.photoCaption}>{img.caption}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
          <div className={styles.faqGrid}>
            {config.faqs.map((faq) => (
              <div key={faq.q} className={styles.faqItem}>
                <h3 className={styles.faqQ}>{faq.q}</h3>
                <p className={styles.faqA}>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {config.relatedLinks && config.relatedLinks.length > 0 && (
        <section className={styles.section}>
          <div className={styles.container}>
            <h2 className={styles.sectionTitle}>Explore Services, Cities & Cost Guides</h2>
            <div className={styles.relatedGrid}>
              {config.relatedLinks.map((item) => (
                <Link key={item.href} href={item.href} className={styles.relatedLink}>
                  <span>{item.label}</span>
                  <FiArrowRight />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className={styles.container}>
        <div className={styles.bottomCta}>
          <div>
            <h2 className={styles.bottomCtaTitle}>Book Your Free Site Inspection & 3D Budget Quote</h2>
            <p className={styles.bottomCtaSub}>
              {BUSINESS_INFO.legalName} (GSTIN: {BUSINESS_INFO.gstin}) • Serving Noida, Greater Noida & Delhi NCR
            </p>
          </div>
          <div className={styles.heroActions}>
            <QuoteTriggerButton
              label="Book Free Consultation"
              projectContext={config.h1}
              className={styles.btnGold}
              showWhatsapp
            />
            <a
              href={`https://wa.me/${BUSINESS_INFO.whatsappDigits}?text=${encodeURIComponent(`Hi Glossix Design, I would like a free consultation regarding ${config.h1}.`)}`}
              target="_blank"
              rel="noreferrer"
              className={styles.btnOutlineWhite}
            >
              <FaWhatsapp /> WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
