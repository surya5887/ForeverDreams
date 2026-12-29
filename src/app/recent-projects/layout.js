import { SITE_URL } from '@/lib/seoData';

export const metadata = {
  title: 'Recent Projects & Real Site Videos | Noida & Greater Noida Villas - Glossix Design',
  description:
    'Watch 37+ real site walkthrough videos and completed residential & commercial project photos across Noida, Greater Noida, Gurgaon & Delhi NCR executed by Glossix Design.',
  alternates: {
    canonical: `${SITE_URL}/recent-projects`,
  },
  openGraph: {
    title: 'Recent Interior Projects & Site Walkthrough Videos | Glossix Design',
    description:
      'Explore completed Noida Neo-Classical villas, modular kitchens, wardrobe suites, and luxury turnkey projects by Glossix Design.',
    url: `${SITE_URL}/recent-projects`,
    images: [
      {
        url: 'https://res.cloudinary.com/fnrtbqfx/video/upload/so_1.5,w_720,q_auto,f_jpg/v1798472335/forever_dreams/client_glossix/enf8m7bvxrwljxyw2ccw.jpg',
        alt: 'Noida Neo-Classical Villa Walkthrough by Glossix Design',
      },
    ],
  },
};

const VIDEO_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Glossix Design Recent Projects & Video Gallery',
      url: `${SITE_URL}/recent-projects`,
      description: 'Real site execution videos and completed luxury home interiors across Noida, Greater Noida, and Delhi NCR.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
    {
      '@type': 'VideoObject',
      name: 'Glossix Architectural & Interior Showcase Reel',
      description: 'Luxury turnkey interiors, carved woodwork, and modern modular living spaces executed by Glossix Design across Noida and Delhi NCR.',
      thumbnailUrl: 'https://res.cloudinary.com/fnrtbqfx/video/upload/so_1.5,w_720,q_auto,f_jpg/v1798472282/forever_dreams/client_glossix/ohy9fdvkluv0c5uwgpvd.jpg',
      contentUrl: 'https://res.cloudinary.com/fnrtbqfx/video/upload/v1798472282/forever_dreams/client_glossix/ohy9fdvkluv0c5uwgpvd.mp4',
      uploadDate: '2026-12-28T18:00:00+05:30',
      duration: 'PT34S',
    },
    {
      '@type': 'VideoObject',
      name: 'Noida Neo-Classical Gold & Ivory Villa Tour',
      description: 'Full walkthrough of a completed Neo-Classical residence in Noida featuring Versace motif wall paneling, mirror coffered ceiling, and modular kitchen.',
      thumbnailUrl: 'https://res.cloudinary.com/fnrtbqfx/video/upload/so_1.5,w_720,q_auto,f_jpg/v1798472335/forever_dreams/client_glossix/enf8m7bvxrwljxyw2ccw.jpg',
      contentUrl: 'https://res.cloudinary.com/fnrtbqfx/video/upload/v1798472335/forever_dreams/client_glossix/enf8m7bvxrwljxyw2ccw.mp4',
      uploadDate: '2026-12-28T20:45:00+05:30',
      duration: 'PT34S',
    },
    {
      '@type': 'VideoObject',
      name: 'Pastel Mint & Marble Modular Kitchen Walkthrough',
      description: 'Bespoke Indian modular kitchen featuring warm LED crockery towers, Statuario quartz counter, and concealed perimeter lighting by Glossix Design.',
      thumbnailUrl: 'https://res.cloudinary.com/fnrtbqfx/video/upload/so_1.5,w_720,q_auto,f_jpg/v1798472348/forever_dreams/client_glossix/e2usdfckwb1th2nvhm6p.jpg',
      contentUrl: 'https://res.cloudinary.com/fnrtbqfx/video/upload/v1798472348/forever_dreams/client_glossix/e2usdfckwb1th2nvhm6p.mp4',
      uploadDate: '2026-12-28T20:45:00+05:30',
      duration: 'PT1M35S',
    },
  ],
};

export default function RecentProjectsLayout({ children }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(VIDEO_SCHEMA) }}
      />
      {children}
    </>
  );
}
