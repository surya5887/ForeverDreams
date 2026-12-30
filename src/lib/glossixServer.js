import fallbackGlossixMedia from '@/app/recent-projects/glossix_media.json';

function parseFirestoreValue(val) {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map(parseFirestoreValue);
  }
  if ('mapValue' in val) {
    const out = {};
    const fields = val.mapValue.fields || {};
    for (const k of Object.keys(fields)) {
      out[k] = parseFirestoreValue(fields[k]);
    }
    return out;
  }
  return undefined;
}

function parseDoc(docObj) {
  const id = docObj.name?.split('/').pop() || '';
  const fields = docObj.fields || {};
  const data = { id };
  for (const key of Object.keys(fields)) {
    data[key] = parseFirestoreValue(fields[key]);
  }
  return data;
}

function getProjectId() {
  return process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'forever-dreams-fce33';
}

export async function fetchGlossixGalleryServer({ revalidate = 300 } = {}) {
  const projectId = getProjectId();
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/glossixGallery`;

  try {
    const items = [];
    let pageToken = '';

    do {
      const qs = pageToken
        ? `?pageSize=100&pageToken=${encodeURIComponent(pageToken)}`
        : '?pageSize=100';
      const res = await fetch(`${baseUrl}${qs}`, {
        next: revalidate === 0 ? undefined : { revalidate },
        cache: revalidate === 0 ? 'no-store' : undefined,
      });
      if (!res.ok) break;
      const json = await res.json();
      if (Array.isArray(json.documents)) {
        for (const d of json.documents) {
          items.push(parseDoc(d));
        }
      }
      pageToken = json.nextPageToken || '';
    } while (pageToken);

    if (items.length > 0) {
      return items.sort((a, b) => (Number(a.order) ?? 999999) - (Number(b.order) ?? 999999));
    }
  } catch (err) {
    console.error('fetchGlossixGalleryServer error:', err);
  }

  return fallbackGlossixMedia.map((m, i) => ({
    id: `fallback-${i}`,
    ...m,
    order: i * 10,
  }));
}

export async function fetchGlossixGalleryItemById(id, { revalidate = 300 } = {}) {
  if (!id || id.startsWith('fallback-')) return null;
  const projectId = getProjectId();
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/glossixGallery/${encodeURIComponent(id)}`;

  try {
    const res = await fetch(url, {
      next: revalidate === 0 ? undefined : { revalidate },
      cache: revalidate === 0 ? 'no-store' : undefined,
    });
    if (!res.ok) return null;
    const docObj = await res.json();
    if (!docObj?.name) return null;
    return parseDoc(docObj);
  } catch {
    return null;
  }
}

export function getServicePathForCategory(category = '') {
  const c = category.toLowerCase();
  if (c.includes('kitchen')) return { href: '/services/kitchen', label: 'Modular Kitchen Design' };
  if (c.includes('commercial') || c.includes('office')) return { href: '/services/commercial', label: 'Commercial & Office Interiors' };
  if (c.includes('wardrobe') || c.includes('bedroom') || c.includes('furniture')) return { href: '/services/furniture', label: 'Wardrobes & Bespoke Joinery' };
  if (c.includes('villa') || c.includes('turnkey')) return { href: '/services/turnkey', label: 'Turnkey Interior Execution' };
  return { href: '/services/residential', label: 'Residential Interior Design' };
}
