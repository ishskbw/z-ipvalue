import { getPublishedPatents, SITE } from '../lib/patents';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const patents = (await getPublishedPatents()) || [];
  return [
    { url: `${SITE}/` },
    { url: `${SITE}/?page=process` },
    ...patents.map((p) => ({ url: `${SITE}/?patent=${encodeURIComponent(p.id)}` })),
  ];
}
