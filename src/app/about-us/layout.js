import { SITE_URL, VERIFIED_IMAGES } from '@/lib/seoData';

export const metadata = {
  title: 'About Glossix Design | Top Interior Designers in Greater Noida & Delhi NCR',
  description:
    'Learn about Glossix Design Private Limited (GSTIN: 09CCAPA4733J2ZR), based in Greater Noida (Jalpura). 10+ years of residential, villa, modular kitchen & turnkey interior execution across Noida & Delhi NCR.',
  alternates: {
    canonical: `${SITE_URL}/about-us`,
  },
  openGraph: {
    title: 'About Glossix Design | Greater Noida & Delhi NCR Interior Studio',
    description:
      'Meet Glossix Design — 25+ expert designers delivering 650+ turnkey residential and commercial interior projects in Noida, Greater Noida & Delhi NCR.',
    url: `${SITE_URL}/about-us`,
    images: [{ url: VERIFIED_IMAGES.royalLounge, alt: 'Glossix Design Studio Greater Noida' }],
  },
};

export default function AboutUsLayout({ children }) {
  return children;
}
