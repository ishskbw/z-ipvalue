import Platform from './Platform';
import { getPublishedPatents, SITE } from '../lib/patents';

const PAGE_TITLES = {
  about: '플랫폼 소개',
  process: '기술이전 절차',
  upload: '특허 등록 신청',
  contact: '문의하기',
};
// Next.js 14는 alternates.canonical이 첫 화면 주소면 ?뒤를 지운다. 그래서 같은 태그를 이 자리로 넣는다.
const canonical = (url) => ({ alternates: { canonical: null }, icons: { other: [{ rel: 'canonical', url }] } });
const one = (v) => (Array.isArray(v) ? v[0] : v);

// 주소마다 검색 결과에 보일 제목과 설명
export async function generateMetadata({ searchParams }) {
  const patentId = one(searchParams.patent);
  const page = one(searchParams.page);
  if (patentId) {
    const patent = ((await getPublishedPatents()) || []).find((p) => String(p.id) === patentId);
    if (patent) {
      const title = `${patent.title} | ZENITH VALUE 제니스특허법률사무소`;
      const description = (patent.description || '').slice(0, 160) || undefined;
      const url = `${SITE}/?patent=${encodeURIComponent(patentId)}`;
      return { title, description, ...canonical(url), openGraph: { title, description, siteName: 'ZENITH VALUE', locale: 'ko_KR', type: 'website' } };
    }
  }
  if (PAGE_TITLES[page]) {
    return { title: `${PAGE_TITLES[page]} | ZENITH VALUE 제니스특허법률사무소`, ...canonical(`${SITE}/?page=${page}`) };
  }
  return { alternates: { canonical: `${SITE}/` } };
}

export default async function Page() {
  return <Platform initialPatents={await getPublishedPatents()} />;
}
