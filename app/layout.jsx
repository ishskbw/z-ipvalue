export const metadata = {
  title: 'ZENITH VALUE | 제니스특허법률사무소 기술이전 플랫폼',
  description: '제니스특허법률사무소가 운영하는 특허 기술거래 플랫폼입니다. 대학과 연구소의 사업화 유망 특허를 기업과 연결하고, 기술이전 계약까지 변리사가 지원합니다.',
  metadataBase: new URL('https://www.z-ipvalue.com'),
  openGraph: {
    title: 'ZENITH VALUE | 제니스특허법률사무소 기술이전 플랫폼',
    description: '대학·연구소 특허 기술을 기업과 연결합니다',
    url: 'https://www.z-ipvalue.com',
    siteName: 'ZENITH VALUE',
    locale: 'ko_KR',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
