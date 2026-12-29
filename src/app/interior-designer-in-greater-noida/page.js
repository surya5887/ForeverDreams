import SeoLandingTemplate from '@/components/SeoLandingTemplate';
import { LANDING_PAGES_DATA, getLandingMetadata } from '@/lib/seoData';

const PAGE_KEY = 'interior-designer-in-greater-noida';
export const metadata = getLandingMetadata(PAGE_KEY);

export default function GreaterNoidaInteriorDesignerPage() {
  const config = LANDING_PAGES_DATA[PAGE_KEY];
  return (
    <SeoLandingTemplate
      config={config}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Interior Designer in Greater Noida' },
      ]}
    />
  );
}
