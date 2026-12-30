// 공개된 특허 목록을 서버에서 읽는다 (검색엔진용 화면, 사이트맵).
// 못 읽으면 null을 돌려주고, 그때는 브라우저가 직접 불러온다.
export const SITE = 'https://www.z-ipvalue.com';

export async function getPublishedPatents() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/patents?select=*&is_published=eq.true&order=created_at.desc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`Supabase ${res.status}`);
    // 명세서 전문은 용량이 커서 브라우저가 따로 불러오게 둔다
    return (await res.json()).map(({ full_text_xml, ...row }) => row);
  } catch (err) {
    console.error('특허 목록 서버 로딩 실패:', err.message);
    return null;
  }
}
