import RecentProjectsClient from '@/components/RecentProjectsClient';
import { fetchGlossixGalleryServer } from '@/lib/glossixServer';

export const revalidate = 600;

export default async function RecentProjectsPage() {
  const initialMedia = await fetchGlossixGalleryServer({ revalidate: 600 });
  return <RecentProjectsClient initialMedia={initialMedia} />;
}
