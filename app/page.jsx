// ──────────────────────────────────────────────────────────────────────────────
// UNDER CONSTRUCTION 모드
// ──────────────────────────────────────────────────────────────────────────────
// 현재 사이트 전체를 Under Construction 한 장으로 교체합니다.
// 아래 Platform / PAGE_TITLES / generateMetadata 는 코드로만 유지됩니다.
// 정식 오픈 시: Page() 가 다시 Platform 을 렌더하도록 바꾸기만 하면 됩니다.
// ──────────────────────────────────────────────────────────────────────────────
import Platform from './Platform';
import UnderConstruction from './UnderConstruction';
import { getPublishedPatents, SITE } from '../lib/patents';

const PAGE_TITLES = {
  about: '플랫폼 소개',
  process: '기술이전 절차',
  upload: '특허 등록 신청',
  contact: '문의하기',
};
const canonical = (url) => ({ alternates: { canonical: null }, icons: { other: [{ rel: 'canonical', url }] } });
const one = (v) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata() {
  return {
    title: 'ZENITH VALUE | 곧 오픈합니다 · 제니스특허법률사무소',
    description: '제니스특허법률사무소가 운영하는 기술이전 전문 플랫폼 Z-IPValue 가 곧 오픈합니다.',
    alternates: { canonical: `${SITE}/` },
    robots: { index: false, follow: false },
    openGraph: {
      title: 'ZENITH VALUE | Opening Soon',
      description: '제니스특허법률사무소가 운영하는 기술이전 전문 플랫폼',
      siteName: 'ZENITH VALUE',
      locale: 'ko_KR',
      type: 'website',
    },
  };
}

export default async function Page() {
  return <UnderConstruction />;
}
