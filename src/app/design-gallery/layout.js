import { SITE_URL, VERIFIED_IMAGES } from '@/lib/seoData';

export const metadata = {
  title: 'Interior Design Gallery | Kitchens, Bedrooms, Wardrobes & Living Rooms - Glossix Design',
  description:
    'Browse 100+ modern interior design ideas for modular kitchens, bedrooms, living rooms, sliding wardrobes, kids bedrooms & pooja rooms in Noida & Delhi NCR by Glossix Design.',
  alternates: {
    canonical: `${SITE_URL}/design-gallery`,
  },
  openGraph: {
    title: 'Interior Design Gallery | Modular Kitchens, Wardrobes & Homes - Glossix Design',
    description:
      'Explore curated residential interior inspirations for every room with transparent free quotes from Glossix Design.',
    url: `${SITE_URL}/design-gallery`,
    images: [{ url: VERIFIED_IMAGES.livingHero, alt: 'Glossix Design Interior Gallery' }],
  },
};

export default function DesignGalleryLayout({ children }) {
  return children;
}
