export default function UnderConstruction() {
  return (
    <>
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css');
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&display=swap');

        :root {
          --oxblood: #6B1D2E;
          --ivory: #faf8f5;
          --dark: #1a1815;
          --text-mid: #6b6660;
          --text-light: #9a948c;
          --border: #e8e3dc;
          --gold-light: #e8c88a;
          --font-head: 'Pretendard Variable','Pretendard',-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif;
          --font-display: 'DM Serif Display', serif;
        }

        * { box-sizing:border-box; margin:0; padding:0; }
        html, body { height:100%; }
        body {
          font-family:var(--font-head);
          background:var(--ivory);
          color:var(--dark);
          -webkit-font-smoothing:antialiased;
          font-weight:400;
        }

        .uc-wrap {
          min-height:100vh;
          display:flex; flex-direction:column;
          padding:48px clamp(24px, 6vw, 80px);
        }

        .uc-top {
          display:flex; align-items:center; justify-content:space-between;
          padding-bottom:24px; border-bottom:1px solid var(--border);
        }
        .uc-brand {
          font-family:var(--font-head); font-weight:800;
          font-size:22px; letter-spacing:2px; color:var(--dark);
        }
        .uc-brand span { color:var(--oxblood); font-weight:400; margin-left:4px; }
        .uc-topright {
          font-size:11px; letter-spacing:2.5px; text-transform:uppercase;
          color:var(--text-light); font-weight:600;
        }

        .uc-main {
          flex:1;
          display:grid;
          grid-template-columns:1.1fr 1fr;
          gap:clamp(40px, 8vw, 120px);
          align-items:center;
          padding:clamp(60px, 10vh, 120px) 0;
        }

        .uc-left .eyebrow {
          font-size:12px; letter-spacing:3px; text-transform:uppercase;
          color:var(--oxblood); font-weight:700; margin-bottom:32px;
        }
        .uc-left h1 {
          font-family:var(--font-head); font-weight:800;
          font-size:clamp(44px, 6vw, 84px); line-height:1.08;
          letter-spacing:-1.5px; color:var(--dark);
          margin-bottom:36px;
        }
        .uc-left h1 em {
          font-style:normal; font-family:var(--font-display);
          font-weight:400; color:var(--oxblood);
          letter-spacing:-.5px;
        }
        .uc-left .lead {
          font-size:17px; line-height:1.85; color:var(--text-mid);
          max-width:520px; margin-bottom:48px;
        }
        .uc-left .lead strong { color:var(--dark); font-weight:600; }

        .uc-contact {
          border-top:1px solid var(--border);
          padding-top:32px;
          display:grid;
          grid-template-columns:140px 1fr;
          gap:20px 40px;
          font-size:14px;
        }
        .uc-contact dt {
          font-size:11px; letter-spacing:2px; text-transform:uppercase;
          color:var(--oxblood); font-weight:700; padding-top:4px;
        }
        .uc-contact dd {
          color:var(--dark); font-weight:500;
        }
        .uc-contact dd a {
          color:var(--dark); text-decoration:none;
          border-bottom:1px solid transparent; transition:border-color .2s;
        }
        .uc-contact dd a:hover { border-bottom-color:var(--oxblood); }
        .uc-contact .note {
          font-size:12.5px; color:var(--text-light); margin-top:4px; line-height:1.6;
        }

        .uc-right {
          position:relative;
          aspect-ratio:3/4;
          background:#201d1a url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1400&q=80&fm=jpg&auto=format&fit=crop') center/cover no-repeat;
        }
        .uc-right::after {
          content:''; position:absolute; inset:0;
          background:linear-gradient(180deg, rgba(26,24,21,.25) 0%, rgba(26,24,21,.65) 100%);
        }
        .uc-right-caption {
          position:absolute; left:32px; right:32px; bottom:32px;
          color:#faf8f5; z-index:2;
        }
        .uc-right-caption .num {
          font-family:var(--font-display);
          font-size:72px; line-height:1; color:var(--gold-light);
          margin-bottom:12px; letter-spacing:-1px;
        }
        .uc-right-caption .lbl {
          font-size:12px; letter-spacing:3px; text-transform:uppercase;
          color:rgba(250,248,245,.75); font-weight:600;
        }
        .uc-right-caption .desc {
          font-size:14px; color:rgba(250,248,245,.9); line-height:1.6;
          margin-top:8px; max-width:280px;
        }

        .uc-bottom {
          border-top:1px solid var(--border);
          padding-top:24px;
          display:flex; align-items:center; justify-content:space-between;
          font-size:12px; color:var(--text-light);
          letter-spacing:.3px;
        }
        .uc-bottom .firm {
          color:var(--dark); font-weight:600;
        }

        @media (max-width: 860px) {
          .uc-wrap { padding:32px 24px; }
          .uc-main {
            grid-template-columns:1fr; gap:48px;
            padding:48px 0;
          }
          .uc-right { aspect-ratio:4/3; order:-1; }
          .uc-right-caption { left:20px; right:20px; bottom:20px; }
          .uc-right-caption .num { font-size:56px; }
          .uc-contact { grid-template-columns:1fr; gap:14px; }
          .uc-contact dt { padding-top:0; }
          .uc-bottom { flex-direction:column; align-items:flex-start; gap:8px; }
        }
      `}</style>
      <div className="uc-wrap">
        <header className="uc-top">
          <div className="uc-brand">
            ZENITH<span>VALUE</span>
          </div>
          <div className="uc-topright">Site Opening Soon</div>
        </header>

        <main className="uc-main">
          <div className="uc-left">
            <div className="eyebrow">Under Construction</div>
            <h1>
              곧 선보일<br/>
              <em>기술이전</em> 플랫폼.
            </h1>
            <p className="lead">
              <strong>Z-IPValue</strong>는 제니스특허법률사무소가 운영하는 기술이전 전문 플랫폼입니다.
              대학 · 공공연구기관 · 병원이 보유한 유망 특허를 사업화를 준비하는 기업과 투자자에게 연결하기 위해
              정식 오픈을 준비하고 있습니다.
            </p>
            <dl className="uc-contact">
              <dt>Email</dt>
              <dd>
                <a href="mailto:zenith@ipzenith.com">zenith@ipzenith.com</a>
                <div className="note">기술 매입 · 라이선스 · 등록 상담은 이메일로 접수해주세요.</div>
              </dd>
              <dt>Tel</dt>
              <dd>
                <a href="tel:+8228883066">+82-2-888-3066</a>
              </dd>
              <dt>Parent</dt>
              <dd>
                <a href="https://ipzenith.com" target="_blank" rel="noopener noreferrer">ipzenith.com</a>
                <div className="note">제니스특허법률사무소 공식 사이트</div>
              </dd>
            </dl>
          </div>

          <aside className="uc-right" aria-hidden="true">
            <div className="uc-right-caption">
              <div className="num">2026</div>
              <div className="lbl">Opening This Year</div>
              <div className="desc">검증된 기술을, 신뢰 가능한 거래로.</div>
            </div>
          </aside>
        </main>

        <footer className="uc-bottom">
          <div>
            <span className="firm">제니스특허법률사무소</span>
            <span style={{ margin: '0 10px', color: 'var(--border)' }}>|</span>
            ZENITH IP &amp; LAW
          </div>
          <div>&copy; 2026 Z-IPValue. All rights reserved.</div>
        </footer>
      </div>
    </>
  );
}
