import Link from 'next/link';
import SeoLandingTemplate from '@/components/SeoLandingTemplate';
import {
  ALL_SERVICE_SLUGS,
  SERVICES_DATA,
  getServiceMetadata,
} from '@/lib/seoData';
import styles from '@/components/LandingPages.module.css';

export async function generateStaticParams() {
  return ALL_SERVICE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return getServiceMetadata(slug);
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const service = SERVICES_DATA[slug];

  if (!service) {
    return (
      <div className={styles.page} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', textAlign: 'center' }}>
        <div>
          <h1 style={{ marginBottom: '1rem' }}>Service Not Found</h1>
          <Link href="/" style={{ color: '#b98e46', fontWeight: 700 }}>
            Back to Glossix Design Home
          </Link>
        </div>
      </div>
    );
  }

  const otherServices = ALL_SERVICE_SLUGS.filter((s) => s !== slug).map((s) => ({
    label: SERVICES_DATA[s].title,
    href: `/services/${s}`,
  }));

  const templateConfig = {
    urlPath: `/services/${service.slug}`,
    type: 'service',
    badge: service.eyebrow,
    h1: service.title,
    subtitle: service.lead,
    metaTitle: service.metaTitle,
    metaDescription: service.metaDescription,
    heroImage: service.heroImage,
    highlights: [
      { label: 'Service Scope', value: service.title },
      { label: 'Indicative Rate', value: service.priceHint },
      { label: 'Handover Speed', value: service.timeline },
      { label: 'Coverage Area', value: 'Noida, Greater Noida & Delhi NCR' },
    ],
    storyHeading: `Complete ${service.title} Solutions by Glossix Design`,
    storyParagraphs: service.paragraphs,
    localAreasTitle: 'Key Deliverables Included',
    localAreas: service.deliverables,
    tableTitle: service.specsTableTitle,
    tableHeaders: ['Tier / Package', 'Materials & Hardware', 'Best Suited For', 'Estimated Budget'],
    tableRows: service.specsRows.map((row) => ({
      col1: row.name,
      col2: row.material,
      col3: row.idealFor,
      col4: row.estimate,
    })),
    featuredImages: service.photos,
    faqs: service.faqs,
    relatedLinks: [
      ...otherServices.slice(0, 2),
      { label: '2BHK / 3BHK Cost Guide (Noida)', href: '/interior-design-cost-in-noida' },
      { label: 'Modular Kitchen Price Per Sq Ft', href: '/modular-kitchen-price-noida' },
    ],
  };

  return (
    <SeoLandingTemplate
      config={templateConfig}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Services', href: '/#services' },
        { label: service.title },
      ]}
    />
  );
}
