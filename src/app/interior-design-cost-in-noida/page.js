import SeoLandingTemplate from '@/components/SeoLandingTemplate';
import { LANDING_PAGES_DATA, getLandingMetadata } from '@/lib/seoData';

const PAGE_KEY = 'interior-design-cost-in-noida';
export const metadata = getLandingMetadata(PAGE_KEY);

export default function InteriorDesignCostNoidaPage() {
  const config = LANDING_PAGES_DATA[PAGE_KEY];
  return (
    <SeoLandingTemplate
      config={config}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Interior Design Cost in Noida' },
      ]}
    />
  );
}
