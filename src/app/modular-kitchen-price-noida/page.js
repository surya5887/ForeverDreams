import SeoLandingTemplate from '@/components/SeoLandingTemplate';
import { LANDING_PAGES_DATA, getLandingMetadata } from '@/lib/seoData';

const PAGE_KEY = 'modular-kitchen-price-noida';
export const metadata = getLandingMetadata(PAGE_KEY);

export default function ModularKitchenPriceNoidaPage() {
  const config = LANDING_PAGES_DATA[PAGE_KEY];
  return (
    <SeoLandingTemplate
      config={config}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Modular Kitchen Price in Noida' },
      ]}
    />
  );
}
