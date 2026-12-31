"use client";
import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "../lib/supabase";


const FIELDS = ["전체", "제약", "바이오", "진단", "화장료", "식품", "소재", "에너지", "환경", "AI/SW", "전자"];
const TYPES = ["전체", "라이선스", "매각", "라이선스/매각"];
const STATUSES = ["전체", "공개", "협의중", "완료"];

const HERO_SLIDES = [
  {
    title: ["Valued IP,", "Verified by Zenith."],
    desc: "제니스가 선별·검증한 사업화 유망 특허를 만나보세요. 창업사업 및 코스닥 기술특례상장 심의위원이 직접 검토합니다.",
  },
  {
    title: ["Rigorously Screened,", "Strategically Priced."],
    desc: "코스닥 기술특례상장·보건신기술 심의위원 경력의 변리사가 기술의 본질과 사업성을 평가하여, 공정한 가격으로 제시합니다.",
  },
  {
    title: ["Technology,", "Translated to Business."],
    desc: "대학·공공연의 숨은 기술을 산업과 자본에 연결합니다. 라이선스에서 매각까지 전 과정을 지원합니다.",
  },
];

const fieldColors = {
  // 바이오·의료 계열 — 녹색/청록 톤
  "제약":   { bg: "#f0ede8", text: "#7E22CE", border: "#e0dbd4" },
  "바이오": { bg: "#f0ede8", text: "#047857", border: "#e0dbd4" },
  "진단":   { bg: "#f0ede8", text: "#0F766E", border: "#e0dbd4" },
  // 소비재 계열 — 따뜻한 톤
  "화장료": { bg: "#f0ede8", text: "#BE185D", border: "#e0dbd4" },
  "식품":   { bg: "#f0ede8", text: "#A16207", border: "#e0dbd4" },
  // 산업·소재 계열 — 중성 톤
  "소재":   { bg: "#f0ede8", text: "#C2410C", border: "#e0dbd4" },
  "에너지": { bg: "#f0ede8", text: "#8a6d2b", border: "#e0dbd4" },
  "환경":   { bg: "#f0ede8", text: "#15803D", border: "#e0dbd4" },
  // 기술 계열 — 블루 톤
  "AI/SW":  { bg: "#f0ede8", text: "#4338CA", border: "#e0dbd4" },
  "전자":   { bg: "#f0ede8", text: "#0369A1", border: "#e0dbd4" },
};

const statusColors = {
  "공개": { bg: "transparent", text: "transparent" },  // 공개 상태는 배지 미표시 (깔끔)
  "협의중": { bg: "#fdf6ec", text: "#8a6d2b" },
  "완료": { bg: "#f0f5f1", text: "#2d5a3e" },
};

// ─── Styles (matching ipzenith.com design) ─────────
const css = `
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css');
@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&display=swap');

:root {
  --oxblood: #6B1D2E;
  --oxblood-light: #8a2e42;
  --dark: #1a1815;
  --dark-mid: #2a2520;
  --ivory: #faf8f5;
  --ivory-dark: #f0ede8;
  --white: #ffffff;
  --border: #e8e4de;
  --text: #1a1815;
  --text-mid: #5a5550;
  --text-light: #8a8580;
  --text-lighter: #b5b0aa;
  --gold: #C89A4E;
  --gold-light: #e8c88a;
  --radius: 2px;
  --shadow-sm: 0 1px 3px rgba(26,24,21,0.04);
  --shadow-md: 0 4px 20px rgba(26,24,21,0.06);
  --shadow-lg: 0 12px 40px rgba(107,29,46,0.08);
  --font-head: 'Pretendard Variable','Pretendard',-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif;
  --font-body: 'Pretendard Variable','Pretendard',-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif;
  --font-display: 'DM Serif Display',serif;
}

* { margin:0; padding:0; box-sizing:border-box; }
body { font-family:var(--font-body); background:#fff; color:var(--text); font-weight:400; -webkit-font-smoothing:antialiased; }

.platform { min-height:100vh; display:flex; flex-direction:column; }

/* ── Top Bar ── ipzenith.com과 통일된 스타일 */
.top-bar {
  background:var(--dark); color:var(--text-lighter); padding:10px 32px;
  font-size:11px; letter-spacing:.5px; display:flex; justify-content:space-between; align-items:center;
}
.top-bar-left { display:flex; align-items:center; gap:14px; }
.top-bar-right { display:flex; align-items:center; gap:6px; }
.top-bar a { color:var(--text-lighter); text-decoration:none; transition:color .2s; }
.top-bar a:hover { color:#fff; }
.top-bar-item { color:var(--text-lighter); }
.top-bar-divider { width:1px; height:10px; background:rgba(255,255,255,.15); }
.lang-btn {
  padding:3px 9px; font-size:10px; font-weight:500; letter-spacing:.5px;
  color:var(--text-lighter); border:1px solid transparent; cursor:pointer; transition:all .2s;
  font-family:var(--font-head);
}
.lang-btn:hover { color:#fff; }
.lang-btn.active { background:var(--oxblood); color:#fff; border-color:var(--oxblood); }
.top-login-btn {
  margin-left:8px; padding:4px 12px; font-size:10px; font-weight:500; letter-spacing:.5px;
  border:1px solid rgba(255,255,255,.25); color:var(--text-lighter);
  transition:all .2s; font-family:var(--font-head);
}
.top-login-btn:hover { border-color:#fff; color:#fff; }

/* ── Header ── */
.header {
  background:var(--white); border-bottom:1px solid var(--border);
  padding:0 32px; height:72px; display:flex; align-items:center; justify-content:space-between;
  position:sticky; top:0; z-index:100;
}
.header-left { display:flex; align-items:center; gap:40px; }
.logo-area { display:flex; flex-direction:column; cursor:pointer; text-decoration:none; }
.logo-text {
  font-family:var(--font-head); font-size:22px; color:var(--dark);
  letter-spacing:.5px; line-height:1; display:flex; align-items:baseline; gap:6px; font-weight:700;
}
.logo-text .logo-z { color:var(--oxblood); font-weight:700; }
.logo-text .logo-value { color:var(--dark); font-weight:500; font-size:15px; letter-spacing:2.5px; }

.nav { display:flex; gap:0; }
.nav-btn {
  background:none; border:none; color:var(--text-mid); font-size:13px; font-weight:500;
  padding:10px 18px; cursor:pointer; transition:all .2s; position:relative;
  font-family:var(--font-head); text-transform:uppercase; letter-spacing:1px;
}
.nav-btn:hover { color:var(--oxblood); }
.nav-btn.active { color:var(--oxblood); }
.nav-btn.active::after {
  content:''; position:absolute; left:18px; right:18px; bottom:-26px;
  height:3px; background:var(--oxblood);
}

.header-right { display:flex; align-items:center; gap:12px; }
.upload-btn {
  background:var(--oxblood); color:#fff; border:none; padding:10px 22px;
  font-size:11px; font-weight:600; letter-spacing:2px; text-transform:uppercase;
  cursor:pointer; transition:all .2s; font-family:var(--font-head);
  display:flex; align-items:center; gap:8px;
}
.upload-btn:hover { background:var(--dark); }

/* ── Hero ── */
.hero {
  padding:0 32px 100px; position:relative; overflow:hidden;
  background:#1a1815;
  min-height:92vh; min-height:820px;
  display:flex; flex-direction:column; justify-content:flex-end;
}
.hero::after {
  content:''; position:absolute; inset:0; pointer-events:none; z-index:2;
  background:linear-gradient(180deg, transparent 65%, rgba(26,24,21,.55) 100%);
}
.hero-bg {
  position:absolute; inset:0; z-index:0;
  opacity:0; transition:opacity 1.4s ease; pointer-events:none;
  background-size:cover; background-position:center;
}
.hero-bg.active { opacity:1; }
/* 공통 오버레이 — 왼쪽 가독성 + 상하 암부 (모든 슬라이드 동일 농도 → 전환 시 밝기 일관) */
.hero-bg::before {
  content:''; position:absolute; inset:0;
  background:
    linear-gradient(180deg, rgba(26,24,21,.55) 0%, rgba(26,24,21,.3) 40%, rgba(26,24,21,.7) 100%),
    linear-gradient(90deg, rgba(26,24,21,.78) 0%, rgba(26,24,21,.5) 40%, rgba(26,24,21,.15) 80%);
}
.hero-bg-1 {
  background-image:url('https://images.unsplash.com/photo-1639775425635-fd86a889f2a7?w=2000&q=80&fm=jpg&auto=format&fit=crop');
}
.hero-bg-2 {
  background-image:url('https://images.unsplash.com/photo-1631816285219-c6af3851e360?w=2000&q=80&fm=jpg&auto=format&fit=crop');
}
.hero-bg-3 {
  background-image:url('https://images.unsplash.com/photo-1779736572729-8c42111da7c2?w=2000&q=80&fm=jpg&auto=format&fit=crop');
}
.hero-content { max-width:1200px; width:100%; margin:0 auto; position:relative; z-index:3; }
.hero-firm {
  font-size:13px; color:#d5c9b5; letter-spacing:3px; text-transform:uppercase;
  margin-bottom:28px; font-weight:500; display:flex; align-items:center; gap:14px;
}
.hero-firm-sep { color:rgba(213,201,181,.5); font-weight:300; }
.hero h1 {
  font-family:var(--font-head); font-size:72px; font-weight:700;
  color:#fff; line-height:1.1; letter-spacing:-2px;
  animation:heroFadeIn .9s ease;
}
.hero-desc {
  font-size:16px; color:#d5d0ca; max-width:600px; margin-top:32px; line-height:1.8; word-break:keep-all;
  animation:heroFadeIn .9s ease .15s both;
}
@keyframes heroFadeIn {
  from { opacity:0; transform:translateY(14px); }
  to { opacity:1; transform:translateY(0); }
}

.hero-dots {
  position:absolute; left:0; right:0; bottom:38px; z-index:5;
  display:flex; justify-content:center; gap:10px; pointer-events:none;
}
.hero-dot {
  width:36px; height:2px; background:rgba(255,255,255,.22); border:none;
  padding:0; cursor:pointer; pointer-events:auto;
  transition:background .3s, height .2s;
}
.hero-dot:hover { background:rgba(255,255,255,.45); }
.hero-dot.active { background:#c9b58a; height:3px; }

.hero-pause {
  position:absolute; right:36px; bottom:28px; z-index:5;
  width:40px; height:40px; border-radius:50%;
  background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.22);
  color:#d5d0ca; cursor:pointer; transition:all .2s;
  display:flex; align-items:center; justify-content:center;
}
.hero-pause:hover { background:rgba(255,255,255,.14); color:#fff; border-color:rgba(255,255,255,.4); }

.hero-cta-row { margin-top:44px; display:flex; gap:28px; align-items:center; flex-wrap:wrap; }
.hero-cta-primary {
  background:var(--oxblood); color:#fff; border:none;
  padding:16px 36px; font-size:13px; font-weight:600; letter-spacing:1.5px;
  cursor:pointer; transition:background .2s;
  font-family:var(--font-head);
}
.hero-cta-primary:hover { background:var(--oxblood-light); }
.hero-link {
  background:none; border:none; color:#d5d0ca;
  padding:14px 0; font-size:13px; font-weight:500; letter-spacing:.5px;
  cursor:pointer; transition:color .2s;
  font-family:var(--font-head); display:inline-flex; align-items:center; gap:10px;
  border-bottom:1px solid rgba(213,208,202,.35);
}
.hero-link:hover { color:#fff; border-bottom-color:#fff; }
.hero-link .arrow { transition:transform .2s; display:inline-block; }
.hero-link:hover .arrow { transform:translateX(4px); }

.stats-row { display:flex; gap:56px; margin-top:64px; flex-wrap:wrap; }
.stat-card { text-align:left; }
.stat-num { font-family:var(--font-display); font-size:56px; color:#fff; line-height:1; }
.stat-label { font-size:11px; color:#c9c4be; letter-spacing:2.5px; text-transform:uppercase; margin-top:12px; font-weight:500; }

/* ── Content ── */
.content { max-width:1200px; margin:0 auto; padding:40px 32px; width:100%; }

/* ── Role Tabs ── */
.role-tabs {
  display:flex; gap:0; margin-bottom:24px; width:fit-content;
  border:1px solid var(--border); background:var(--white);
}
.role-tab {
  padding:10px 24px; border:none; font-size:12px; font-weight:500;
  cursor:pointer; transition:all .2s; font-family:var(--font-head);
  background:none; color:var(--text-mid); letter-spacing:.5px;
}
.role-tab.active { background:var(--oxblood); color:#fff; }
.role-tab:not(.active):hover { color:var(--oxblood); }

/* ── Filters ── */
.filters-bar { display:flex; gap:12px; margin-bottom:20px; flex-wrap:wrap; align-items:center; }
.search-box { flex:1; min-width:240px; position:relative; }
.search-box input {
  width:100%; padding:11px 16px 11px 42px; border:1px solid var(--border);
  background:var(--white); font-size:14px; outline:none;
  font-family:var(--font-head); transition:border-color .2s;
}
.search-box input:focus { border-color:var(--oxblood); }
.search-box svg { position:absolute; left:14px; top:50%; transform:translateY(-50%); color:var(--text-light); }

.filter-group { display:flex; gap:4px; flex-wrap:wrap; }
.filter-chip {
  padding:6px 14px; border:1px solid var(--border); font-size:11px;
  cursor:pointer; transition:all .2s; background:var(--white); color:var(--text-mid);
  font-family:var(--font-head); font-weight:500; letter-spacing:.5px;
  text-transform:uppercase;
}
.filter-chip:hover { border-color:var(--oxblood); color:var(--oxblood); }
.filter-chip.active { background:var(--oxblood); color:#fff; border-color:var(--oxblood); }

/* ── Patent Grid ── */
.patent-grid {
  display:grid; grid-template-columns:repeat(auto-fill,minmax(340px,1fr));
  gap:24px; margin-bottom:40px;
}
.patent-card {
  background:var(--white); overflow:hidden; transition:all .3s; cursor:pointer; position:relative;
  padding:0; display:flex; flex-direction:column; border:1px solid var(--border);
}
.patent-card:hover { border-color:var(--oxblood); box-shadow:var(--shadow-lg); transform:translateY(-3px); }
.card-status-corner {
  position:absolute; top:14px; right:14px; z-index:2;
}
.card-status-corner .badge { font-size:10px; font-weight:700; padding:4px 10px; letter-spacing:.5px; }
.card-top { padding:28px 24px 0; flex:1; }
.card-badges { display:flex; gap:6px; margin-bottom:12px; flex-wrap:wrap; }
.badge {
  padding:3px 10px; font-size:10px; font-weight:600; letter-spacing:.5px;
  text-transform:uppercase; display:inline-flex; align-items:center;
}
.card-title a { color:inherit; text-decoration:none; }
.card-title {
  font-family:var(--font-head); font-size:21px; font-weight:400;
  line-height:1.3; margin-bottom:10px; color:var(--dark);
}
.card-summary {
  font-size:13px; color:var(--text-mid); line-height:1.6; margin-bottom:14px;
  display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;
}
.card-keywords { display:flex; gap:5px; flex-wrap:wrap; margin-bottom:14px; }
.keyword {
  font-size:10px; color:var(--text-light); background:var(--ivory);
  padding:3px 8px; letter-spacing:.3px;
}
.card-bottom {
  padding:14px 24px; border-top:1px solid var(--border);
  display:flex; justify-content:space-between; align-items:center;
}
.card-org { font-size:12px; color:var(--text-mid); font-weight:500; }
.card-price { font-size:13px; font-weight:600; color:var(--oxblood); }
.card-action-btn {
  position:absolute; bottom:14px; right:24px; display:none;
  background:var(--oxblood); color:#fff; border:none; padding:6px 14px;
  font-size:11px; font-weight:600; cursor:pointer; letter-spacing:1px;
  font-family:var(--font-head); text-transform:uppercase;
}
.patent-card:hover .card-action-btn { display:block; }

.trl-bar { height:3px; background:var(--ivory-dark); margin-bottom:14px; overflow:hidden; }
.trl-fill { height:100%; transition:width .5s; }

.card-meta-row {
  display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:12px;
  padding:8px 12px; background:var(--ivory); font-size:11px;
}
.card-meta-row .meta-item { display:flex; align-items:center; gap:4px; color:var(--text-mid); }
.card-meta-row .meta-label { color:var(--text-light); font-weight:400; }
.card-meta-row .meta-value { font-weight:600; color:var(--text); }
.card-meta-row .meta-divider { width:1px; height:12px; background:var(--border); }
.exam-badge {
  display:inline-flex; align-items:center; gap:3px; padding:2px 8px;
  font-size:10px; font-weight:600; letter-spacing:.3px;
}
.exam-badge.reviewing { background:#fdf6ec; color:#8a6d2b; }
.exam-badge.registered { background:#f0f5f1; color:#2d5a3e; }
.exam-badge .dot { width:5px; height:5px; border-radius:50%; }
.exam-badge.reviewing .dot { background:#C89A4E; }
.exam-badge.registered .dot { background:#2d5a3e; }
.overseas-flags { display:inline-flex; gap:3px; }
.overseas-flag {
  padding:1px 6px; font-size:9px; font-weight:700;
  background:var(--dark); color:#fff; letter-spacing:.5px;
}
.overseas-none { font-size:11px; color:var(--text-light); font-weight:400; }

/* ── Modal ── */
.modal-overlay {
  position:fixed; inset:0; background:rgba(26,24,21,.55); z-index:200;
  display:flex; align-items:center; justify-content:center; padding:20px;
  backdrop-filter:blur(6px); animation:fadeIn .2s;
}
@keyframes fadeIn { from{opacity:0} to{opacity:1} }
@keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }

.modal {
  background:var(--white); border:1px solid var(--border); max-width:820px; width:100%;
  max-height:85vh; overflow-y:auto; box-shadow:0 20px 60px rgba(26,24,21,.2);
  animation:slideUp .3s; position:relative;
}
.modal-header {
  padding:24px 28px 18px; border-bottom:1px solid var(--border);
  display:flex; justify-content:space-between; align-items:flex-start;
}
.modal-close {
  width:36px; height:36px; border:1px solid var(--border);
  background:none; cursor:pointer; font-size:18px; color:var(--text-mid);
  display:flex; align-items:center; justify-content:center; transition:all .2s; flex-shrink:0;
}
.modal-close:hover { border-color:var(--oxblood); color:var(--oxblood); }
.modal-body { padding:24px 28px 28px; }
.modal-section { margin-bottom:14px; }
.modal-section h4 {
  font-size:11px; font-weight:600; color:var(--text-light); text-transform:uppercase;
  letter-spacing:2px; margin-bottom:6px;
}
.modal-section p { font-size:13.5px; line-height:1.7; color:var(--text-mid); }

.info-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:2px; margin-bottom:18px; background:var(--border); border:1px solid var(--border); }
.info-item { background:var(--white); padding:12px 16px; }
.info-label { font-size:10px; color:var(--text-light); font-weight:600; text-transform:uppercase; letter-spacing:1px; }
.info-value { font-size:13px; font-weight:500; color:var(--text); margin-top:2px; }

.figures-section { margin-bottom:16px; }
.figures-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:12px; }
.figure-card { background:var(--white); overflow:hidden; border:1px solid var(--border); }
.figure-thumb {
  height:auto; min-height:80px; background:var(--ivory); display:flex; align-items:center; justify-content:center;
  font-size:36px; border-bottom:1px solid var(--border); padding:8px;
}
.figure-thumb img { max-width:100%; max-height:240px; object-fit:contain; display:block; }
.figure-info { padding:12px 14px; }
.figure-title { font-size:12px; font-weight:600; color:var(--dark); margin-bottom:3px; }
.figure-desc { font-size:11px; color:var(--text-mid); line-height:1.5; }

/* ── Inquiry Form ── */
.inquiry-form { background:var(--ivory); padding:24px; margin-top:18px; border:1px solid var(--border); }
.inquiry-form h3 { font-family:var(--font-head); font-size:18px; font-weight:400; margin-bottom:4px; color:var(--dark); }
.inquiry-form .form-sub { font-size:12px; color:var(--text-light); margin-bottom:16px; }
.form-row { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px; }
.form-field { display:flex; flex-direction:column; gap:4px; }
.form-field label { font-size:11px; font-weight:600; color:var(--text-mid); text-transform:uppercase; letter-spacing:.5px; }
.form-field input, .form-field select, .form-field textarea {
  padding:10px 14px; border:1px solid var(--border); font-size:13px;
  font-family:var(--font-head); outline:none; background:var(--white);
  transition:border-color .2s;
}
.form-field input:focus, .form-field select:focus, .form-field textarea:focus { border-color:var(--oxblood); }
.form-field textarea { resize:vertical; min-height:70px; }
.form-submit {
  width:100%; padding:12px; background:var(--oxblood); color:#fff; border:none;
  font-size:12px; font-weight:600; letter-spacing:2px; text-transform:uppercase;
  cursor:pointer; margin-top:10px; font-family:var(--font-head); transition:all .2s;
}
.form-submit:hover { background:var(--dark); }

/* ── Upload Page ── */
.upload-page { max-width:800px; margin:0 auto; }
.upload-page h2 { font-family:var(--font-head); font-size:32px; font-weight:400; margin-bottom:6px; color:var(--dark); }
.upload-page .page-desc { color:var(--text-mid); font-size:14px; margin-bottom:28px; }
.smk-result { margin-top:28px; }
.smk-card { background:var(--white); border:1px solid var(--border); overflow:hidden; }
.smk-header {
  background:var(--dark); padding:18px 24px; display:flex; justify-content:space-between; align-items:center;
}
.smk-header h3 { color:#fff; font-family:var(--font-head); font-size:16px; font-weight:400; }
.smk-header span { color:var(--gold-light); font-size:11px; letter-spacing:1px; }
.smk-tabs { display:flex; border-bottom:1px solid var(--border); }
.smk-tab {
  padding:12px 20px; font-size:12px; font-weight:600; cursor:pointer;
  border-bottom:3px solid transparent; color:var(--text-mid); background:none;
  border-top:none; border-left:none; border-right:none;
  font-family:var(--font-head); letter-spacing:.5px; text-transform:uppercase;
}
.smk-tab.active { color:var(--oxblood); border-bottom-color:var(--oxblood); }
.smk-body { padding:24px; }
.smk-field { margin-bottom:16px; }
.smk-field label {
  display:block; font-size:10px; font-weight:700; color:var(--oxblood);
  text-transform:uppercase; letter-spacing:1.5px; margin-bottom:5px;
}
.smk-field p { font-size:13.5px; line-height:1.65; color:var(--text); }
.smk-field .tags { display:flex; gap:6px; flex-wrap:wrap; }
.smk-field .tag {
  background:var(--ivory); padding:4px 10px; font-size:11px;
  color:var(--text-mid); font-weight:500; letter-spacing:.3px;
}
.smk-register-btn {
  margin-top:20px; width:100%; padding:14px; background:var(--oxblood);
  color:#fff; border:none; font-size:12px; font-weight:600; letter-spacing:2px;
  text-transform:uppercase; cursor:pointer; font-family:var(--font-head); transition:all .2s;
}
.smk-register-btn:hover { background:var(--dark); }

.pdf-viewer {
  width:100%; height:500px; border:none; background:var(--ivory);
  display:flex; align-items:center; justify-content:center;
}

.loading-state { text-align:center; padding:40px; }
.spinner { width:40px; height:40px; border:3px solid var(--border); border-top-color:var(--oxblood);
  border-radius:50%; animation:spin 1s linear infinite; margin:0 auto 16px; }
@keyframes spin { to{transform:rotate(360deg)} }

/* ── Process Page ── */
.process-page h2 { font-family:var(--font-head); font-size:32px; font-weight:400; margin-bottom:6px; color:var(--dark); }
.process-page .page-desc { color:var(--text-mid); font-size:14px; margin-bottom:36px; }

.process-timeline { position:relative; }
.process-line { position:absolute; left:28px; top:0; bottom:0; width:1px; background:var(--border); }
.process-step { display:flex; gap:24px; margin-bottom:2px; position:relative; }
.step-num {
  width:56px; height:56px; display:flex; align-items:center; justify-content:center;
  font-family:var(--font-display); font-size:22px; font-weight:400; color:#fff; flex-shrink:0; z-index:1;
}
.step-content {
  flex:1; background:transparent; padding:12px 0 36px 0;
  border:none; border-bottom:1px solid var(--border); transition:all .3s;
}
.step-content:hover { background:transparent; }
.step-content h3 { font-family:var(--font-head); font-size:20px; font-weight:400; margin-bottom:6px; color:var(--dark); }
.step-content p { font-size:13px; color:var(--text-mid); line-height:1.65; margin-bottom:10px; }
.step-roles { display:flex; gap:6px; flex-wrap:wrap; }
.role-badge { padding:3px 10px; font-size:10px; font-weight:600; letter-spacing:.5px; text-transform:uppercase; }
.role-holder { background:var(--ivory); color:var(--text-mid); border:1px solid var(--border); }
.role-buyer { background:#f0f5f1; color:#2d5a3e; border:1px solid #d5e8dc; }
.role-attorney { background:#fdf6ec; color:#8a6d2b; border:1px solid #f0e4cc; }

/* ── Internal page: section hero (공통) ── */
.sec-hero {
  padding:60px 0 56px; border-bottom:1px solid var(--border);
  margin-bottom:64px;
}
.sec-hero .eyebrow {
  font-family:var(--font-head); font-size:11px; letter-spacing:3px;
  text-transform:uppercase; color:#8a6d2b; margin-bottom:20px;
}
.sec-hero h2 {
  font-family:var(--font-head); font-size:60px; font-weight:700;
  line-height:1.14; color:var(--dark); margin-bottom:24px; letter-spacing:-1.5px;
}
.sec-hero .sec-sub {
  font-size:16px; color:var(--text-mid); line-height:1.7; max-width:680px;
}

/* ── Internal page: section block ── */
.sec { margin:80px 0; }
.sec > .sec-title {
  font-family:var(--font-head); font-size:32px; font-weight:700;
  color:var(--dark); margin-bottom:12px; letter-spacing:-.8px;
}
.sec > .sec-desc {
  font-size:13px; color:var(--text-mid); margin-bottom:32px; line-height:1.7;
}

/* ── Pending placeholder (사무소 확정 필요) ── */
.pending-badge {
  display:inline-block; font-size:10px; font-weight:600; letter-spacing:1.5px;
  text-transform:uppercase; padding:3px 10px; margin-left:8px;
  background:#fef3c7; color:#92400e; border:1px solid #fcd34d;
  vertical-align:middle;
}
.pending-block {
  background:#fffbeb; border:1px dashed #fcd34d; padding:20px 24px;
  color:#92400e; font-size:13px; line-height:1.7;
}
.pending-block strong {
  display:block; margin-bottom:6px; font-size:11px;
  letter-spacing:1.5px; text-transform:uppercase;
}

/* ── Editorial asymmetric layout (ipzenith 패턴) ── */
.iz-split {
  display:grid; grid-template-columns:1fr 1.6fr; gap:80px;
  padding:100px 0; border-top:1px solid var(--border);
}
.iz-split:first-of-type { border-top:none; padding-top:40px; }
.iz-split-left h3 {
  font-family:var(--font-head); font-size:42px; font-weight:700;
  line-height:1.15; letter-spacing:-1.2px; color:var(--dark); margin-bottom:20px;
}
.iz-split-left .iz-sub {
  font-size:15px; color:var(--text-mid); line-height:1.7; max-width:360px;
}
.iz-split-right .iz-row {
  padding:28px 0; border-top:1px solid var(--border);
}
.iz-split-right .iz-row:first-child { border-top:none; padding-top:0; }
.iz-row .iz-label {
  font-size:12px; font-weight:700; color:var(--oxblood);
  letter-spacing:.3px; margin-bottom:10px;
}
.iz-row h4 {
  font-family:var(--font-head); font-size:22px; font-weight:700;
  color:var(--dark); margin-bottom:12px; letter-spacing:-.3px; line-height:1.3;
}
.iz-row p { font-size:14px; color:var(--text-mid); line-height:1.8; }
.iz-row ul { list-style:none; padding:0; margin:12px 0 0; }
.iz-row li {
  padding:6px 0 6px 18px; position:relative;
  font-size:13.5px; color:var(--text-mid); line-height:1.6;
}
.iz-row li::before {
  content:''; position:absolute; left:0; top:15px; width:10px; height:1px;
  background:var(--text-light);
}

/* ── Full-bleed split (사진 + 옥스블러드 패널) ── */
.iz-feature {
  display:grid; grid-template-columns:1fr 1fr; min-height:620px;
  margin:100px -32px 100px; width:calc(100% + 64px);
}
.iz-feature-photo {
  background-size:cover; background-position:center;
}
.iz-feature-panel {
  background:var(--oxblood); color:#fff;
  padding:72px 64px; display:flex; flex-direction:column; justify-content:center;
}
.iz-feature-panel h3 {
  font-family:var(--font-head); font-size:38px; font-weight:700;
  color:#fff; line-height:1.2; letter-spacing:-1px; margin-bottom:20px;
}
.iz-feature-panel .iz-feature-lead {
  font-size:15px; color:rgba(255,255,255,.82); line-height:1.75; margin-bottom:40px;
  max-width:460px;
}
.iz-feature-panel .iz-feature-item {
  padding:22px 0; border-top:1px solid rgba(255,255,255,.18);
}
.iz-feature-panel .iz-feature-item:first-of-type { border-top:none; padding-top:0; }
.iz-feature-panel .iz-feature-item h4 {
  font-family:var(--font-head); font-size:19px; font-weight:700;
  color:#fff; margin-bottom:4px; letter-spacing:-.2px;
}
.iz-feature-panel .iz-feature-item .iz-feature-sub {
  font-size:12px; color:var(--gold-light); font-weight:600; margin-bottom:8px;
}
.iz-feature-panel .iz-feature-item p {
  font-size:13.5px; color:rgba(255,255,255,.78); line-height:1.7;
}

/* ── Legacy value-grid kept for compatibility (process page etc) ── */
.value-grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:60px; padding:20px 0; }
.value-card { background:transparent; border:none; padding:0; }
.value-card:hover { border-color:transparent; box-shadow:none; }
.value-card .vc-num {
  font-family:var(--font-display); font-size:44px; color:var(--oxblood);
  line-height:1; margin-bottom:20px;
}
.value-card h4 {
  font-family:var(--font-head); font-size:21px; font-weight:700;
  color:var(--dark); margin-bottom:14px; letter-spacing:-.3px;
}
.value-card p { font-size:14px; color:var(--text-mid); line-height:1.75; }

/* ── Compare 2-col (좌우 대비) — 박스 보더 제거, 플랫 editorial ── */
.compare { display:grid; grid-template-columns:1fr 1fr; gap:80px; padding:12px 0; }
.compare-col { background:transparent; border:none; padding:0; }
.compare-col h4 {
  font-size:12px; letter-spacing:.3px;
  color:var(--text-light); margin-bottom:24px; font-weight:700;
}
.compare-col.us h4 { color:var(--oxblood); }
.compare-col ul { list-style:none; padding:0; margin:0; }
.compare-col li {
  padding:16px 0 16px 20px; position:relative;
  border-top:1px solid var(--border);
  font-size:14px; color:var(--text-mid); line-height:1.7;
}
.compare-col li:first-child { border-top:none; padding-top:0; }
.compare-col li:first-child::before { top:10px; }
.compare-col li::before {
  content:''; position:absolute; left:0; top:26px; width:10px; height:1px;
  background:var(--text-light);
}
.compare-col.us li::before { background:var(--oxblood); }

/* ── Operating principles — 박스/좌측 바 완전 제거, 세로 리스트 ── */
.principles { display:block; }
.principle {
  padding:28px 0; background:transparent; border:none;
  border-top:1px solid var(--border); display:grid;
  grid-template-columns:260px 1fr; gap:48px;
}
.principle:first-child { border-top:none; padding-top:0; }
.principle h4 {
  font-family:var(--font-head); font-size:20px; font-weight:700;
  color:var(--dark); margin-bottom:0; letter-spacing:-.3px;
}
.principle p { font-size:14px; color:var(--text-mid); line-height:1.8; margin:0; }

/* ── Stats strip ── */
.stats-strip {
  display:grid; grid-template-columns:repeat(4, 1fr); gap:0;
  background:var(--dark); padding:48px 32px;
}
.stat-cell {
  text-align:center; color:#fff;
  border-right:1px solid rgba(255,255,255,.1);
}
.stat-cell:last-child { border-right:none; }
.stat-cell .sv {
  font-family:var(--font-display); font-size:48px; line-height:1;
  color:#fff; margin-bottom:10px; font-weight:400;
}
.stat-cell .sv.pending { color:var(--gold-light); }
.stat-cell .sl {
  font-size:10.5px; letter-spacing:2px; text-transform:uppercase;
  color:var(--text-lighter); font-family:var(--font-head);
}

/* ── Firm card (운영 사무소) ── */
.firm-card {
  background:var(--dark); color:#fff; padding:48px 40px;
  display:grid; grid-template-columns:1fr 1.4fr; gap:48px; align-items:center;
}
.firm-card .fc-label {
  font-size:10px; letter-spacing:3px; text-transform:uppercase;
  color:var(--gold-light); margin-bottom:16px;
}
.firm-card .fc-name {
  font-family:var(--font-head); font-size:32px; font-weight:400;
  margin-bottom:12px;
}
.firm-card .fc-sub {
  font-size:13px; color:var(--text-lighter); line-height:1.7; margin-bottom:24px;
}
.firm-card .fc-link {
  display:inline-block; color:var(--gold-light); font-size:12px;
  letter-spacing:1.5px; text-transform:uppercase; text-decoration:none;
  border-bottom:1px solid var(--gold-light); padding-bottom:3px;
}
.firm-card ul { list-style:none; padding:0; margin:0; }
.firm-card li {
  padding:12px 0; border-bottom:1px solid rgba(255,255,255,.08);
  font-size:13px; color:var(--text-lighter);
  display:flex; justify-content:space-between; gap:16px;
}
.firm-card li:last-child { border-bottom:none; }
.firm-card li strong { color:#fff; font-weight:400; text-align:right; }

/* ── CTA Band — ivory 박스 제거, 플랫 editorial ── */
.cta-band {
  background:transparent; border:none; border-top:1px solid var(--border);
  padding:72px 0 0; text-align:left;
  display:grid; grid-template-columns:1fr 1fr; gap:60px; align-items:end;
}
.cta-band h3 {
  font-family:var(--font-head); font-size:36px; font-weight:700;
  color:var(--dark); margin-bottom:16px; letter-spacing:-1px; line-height:1.2;
}
.cta-band p { font-size:15px; color:var(--text-mid); margin:0; line-height:1.7; }
.cta-band-row { display:flex; gap:28px; justify-content:flex-start; align-items:center; flex-wrap:wrap; }
.cta-band-btn {
  padding:16px 34px; font-size:13px; font-weight:600; letter-spacing:1px;
  cursor:pointer; font-family:var(--font-head);
  transition:all .2s;
}
.cta-band-btn.primary {
  background:var(--oxblood); color:#fff; border:1px solid var(--oxblood);
}
.cta-band-btn.primary:hover { background:#52172a; }
.cta-band-btn.ghost {
  background:none; color:var(--dark); border:none; padding:16px 0;
  border-bottom:1px solid var(--dark);
}
.cta-band-btn.ghost:hover { color:var(--oxblood); border-bottom-color:var(--oxblood); }

/* ── Role matrix table (이전 절차) ── */
.role-matrix { width:100%; border-collapse:collapse; font-size:12.5px; }
.role-matrix th, .role-matrix td {
  border:1px solid var(--border); padding:14px 16px; text-align:left;
  color:var(--text-mid); vertical-align:top; line-height:1.55;
}
.role-matrix thead th {
  background:var(--ivory); font-weight:600; color:var(--dark);
  font-size:11px; letter-spacing:1.5px; text-transform:uppercase;
}
.role-matrix tbody th {
  background:var(--white); font-weight:600; color:var(--dark);
  width:120px;
}

/* ── Deal-type items (매각/전용실시/통상실시) · editorial ── */
.deal-grid { display:block; }
.deal-card {
  background:transparent; border:none; padding:28px 0;
  border-top:1px solid var(--border);
  display:grid; grid-template-columns:200px 1fr; gap:40px; align-items:start;
}
.deal-card:first-child { border-top:none; padding-top:0; }
.deal-card .dc-label {
  font-size:12px; letter-spacing:.3px;
  color:var(--oxblood); margin-bottom:8px; font-weight:700;
}
.deal-card h4 {
  font-family:var(--font-head); font-size:22px; font-weight:700;
  color:var(--dark); margin-bottom:0; letter-spacing:-.3px;
}
.deal-card .dc-body { font-size:14px; color:var(--text-mid); line-height:1.8; }
.deal-card .dc-meta {
  margin-top:14px; padding-top:14px; border-top:1px solid var(--border);
  font-size:13px; color:var(--text-light); line-height:1.7;
}
.deal-card .dc-meta strong {
  color:var(--oxblood); font-weight:700; display:block; margin-bottom:4px;
  font-size:11px; letter-spacing:.3px;
}

/* ── FAQ accordion ── */
.faq-list { border-top:1px solid var(--border); }
.faq-item { border-bottom:1px solid var(--border); }
.faq-q {
  width:100%; background:none; border:none; padding:20px 0;
  display:flex; justify-content:space-between; align-items:center;
  cursor:pointer; font-size:15px; color:var(--dark); text-align:left;
  font-family:inherit; transition:color .2s;
}
.faq-q:hover { color:var(--oxblood); }
.faq-q .faq-icon {
  font-size:20px; color:var(--text-light); margin-left:16px;
  transition:transform .3s; flex-shrink:0;
}
.faq-item.open .faq-q .faq-icon { transform:rotate(45deg); color:var(--oxblood); }
.faq-a {
  overflow:hidden; max-height:0; transition:max-height .35s ease, padding .35s ease;
}
.faq-item.open .faq-a { max-height:500px; padding:0 0 20px; }
.faq-a p { font-size:13.5px; color:var(--text-mid); line-height:1.8; }

/* ── Case items · editorial ── */
.case-grid { display:block; }
.case-card {
  background:transparent; border:none; border-top:1px solid var(--border);
  padding:28px 0; display:grid; grid-template-columns:200px 1fr; gap:40px; align-items:start;
}
.case-card:first-child { border-top:none; padding-top:0; }
.case-card .cc-tag {
  font-size:12px; letter-spacing:.3px;
  color:var(--oxblood); margin-bottom:0; font-weight:700;
}
.case-card h4 {
  font-family:var(--font-head); font-size:21px; font-weight:700;
  color:var(--dark); margin-bottom:12px; letter-spacing:-.3px; line-height:1.3;
}
.case-card p { font-size:14px; color:var(--text-mid); line-height:1.75; margin-bottom:12px; }
.case-card .cc-meta {
  margin-top:0; padding-top:0; border-top:none;
  font-size:12px; color:var(--text-light); letter-spacing:.3px;
  display:flex; gap:20px; flex-wrap:wrap;
}

/* ── Contact category · editorial (box 해체, 가로 가로지르는 선택 영역) ── */
.cat-grid { display:block; margin-bottom:0; }
.cat-card {
  background:transparent; border:none; border-top:1px solid var(--border);
  padding:24px 8px; cursor:pointer; transition:all .2s; text-align:left;
  font-family:inherit; color:inherit; width:100%;
  display:grid; grid-template-columns:40px 180px 1fr auto; gap:28px; align-items:center;
}
.cat-card:first-child { border-top:none; }
.cat-card:hover { padding-left:16px; }
.cat-card.active { background:var(--ivory); border-top-color:var(--oxblood); }
.cat-card.active + .cat-card { border-top-color:var(--oxblood); }
.cat-card .cc-icon { font-size:24px; margin-bottom:0; }
.cat-card h4 {
  font-family:var(--font-head); font-size:18px; font-weight:700;
  color:var(--dark); margin-bottom:0; letter-spacing:-.3px;
}
.cat-card p { font-size:13px; color:var(--text-mid); line-height:1.6; margin:0; }
.cat-card .cc-arrow {
  font-size:16px; color:var(--text-light); transition:all .2s;
}
.cat-card:hover .cc-arrow, .cat-card.active .cc-arrow { color:var(--oxblood); transform:translateX(4px); }

/* ── Contact info list · plain rows ── */
.contact-info { display:block; margin-top:0; }
.ci-item {
  background:transparent; border:none; border-top:1px solid var(--border);
  padding:22px 0; display:grid; grid-template-columns:160px 1fr; gap:40px; align-items:center;
}
.ci-item:first-child { border-top:none; padding-top:0; }
.ci-item .ci-label {
  font-size:12px; letter-spacing:.3px;
  color:var(--oxblood); margin-bottom:0; font-weight:700;
}
.ci-item .ci-value { font-size:17px; color:var(--dark); font-weight:600; }
.ci-item .ci-value a { color:var(--oxblood); text-decoration:none; }

/* ── Simple application form (등록 신청 · 문의) · flat editorial ── */
.app-form { background:transparent; border:none; padding:0; }
.app-form .ff-row { display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:20px; }
.app-form .ff-row.single { grid-template-columns:1fr; }
.app-form label {
  display:block; font-size:11px; letter-spacing:1.5px; text-transform:uppercase;
  color:var(--text-mid); margin-bottom:8px; font-weight:600;
}
.app-form label .req { color:var(--oxblood); margin-left:4px; }
.app-form input, .app-form select, .app-form textarea {
  width:100%; padding:12px 14px; font-size:14px;
  border:1px solid var(--border); background:var(--white);
  font-family:inherit; color:var(--dark);
}
.app-form input:focus, .app-form select:focus, .app-form textarea:focus {
  outline:none; border-color:var(--oxblood);
}
.app-form textarea { resize:vertical; min-height:120px; }
.app-form .ff-agree {
  margin-top:24px; padding:16px; background:var(--ivory);
  font-size:12.5px; color:var(--text-mid); line-height:1.6;
  display:flex; gap:10px; align-items:flex-start;
}
.app-form .ff-agree input { width:auto; flex-shrink:0; margin-top:3px; }
.app-form .ff-submit {
  margin-top:24px; width:100%; padding:16px; background:var(--oxblood);
  color:#fff; border:none; font-size:13px; font-weight:600; letter-spacing:2px;
  text-transform:uppercase; cursor:pointer; font-family:var(--font-head);
  transition:background .2s;
}
.app-form .ff-submit:hover { background:#52172a; }

/* ── Inline 3-step flow ── */
.flow-row { display:grid; grid-template-columns:repeat(3, 1fr); gap:16px; }
.flow-row { display:grid; grid-template-columns:repeat(3, 1fr); gap:0; border-top:1px solid var(--border); }
.flow-step {
  background:transparent; border:none; border-right:1px solid var(--border); padding:32px 24px;
  position:relative;
}
.flow-step:last-child { border-right:none; }
.flow-step .fs-num {
  font-family:var(--font-display); font-size:36px; color:var(--oxblood);
  line-height:1; margin-bottom:16px;
}
.flow-step h4 {
  font-family:var(--font-head); font-size:19px; font-weight:700;
  color:var(--dark); margin-bottom:10px; letter-spacing:-.3px;
}
.flow-step p { font-size:13px; color:var(--text-mid); line-height:1.75; }
.flow-step .fs-time {
  display:inline-block; margin-top:12px; font-size:11px; letter-spacing:.5px;
  color:var(--oxblood); font-weight:600; padding:0;
  background:transparent;
}

/* ── Footer ── */
.footer {
  background:var(--dark); padding:40px 32px; margin-top:auto;
}
.footer-content { max-width:1200px; margin:0 auto; display:flex; justify-content:space-between;
  align-items:center; flex-wrap:wrap; gap:16px; }
.footer-name { font-family:var(--font-head); color:#fff; font-size:18px; margin-bottom:6px; font-weight:400; }
.footer-info { color:var(--text-lighter); font-size:12px; line-height:1.8; }
.footer-info a { color:var(--gold-light); text-decoration:none; }
.footer-right { color:var(--text-lighter); font-size:11px; letter-spacing:1px; }

/* ── Empty state ── */
.empty-state { text-align:center; padding:60px 20px; color:var(--text-light); }
.empty-state p { font-size:14px; }

/* ── Toast ── */
.toast {
  position:fixed; bottom:24px; left:50%; transform:translateX(-50%);
  background:var(--dark); color:#fff; padding:14px 28px;
  font-size:13px; font-weight:500; box-shadow:0 8px 32px rgba(26,24,21,.3); z-index:300;
  animation:slideUp .3s; letter-spacing:.3px;
}

/* ── Heading weights (ipzenith-style Pretendard 600-700) ── */
.firm-card .fc-name, .upload-page h2, .process-page h2 { font-weight:700; letter-spacing:-.8px; }
.cta-band h3 { font-weight:700; letter-spacing:-.5px; }
.step-content h3, .value-card h4, .principle h4, .deal-card h4, .case-card h4,
.cat-card h4, .flow-step h4, .footer-name, .smk-header h3, .inquiry-form h3 {
  font-weight:600; letter-spacing:-.3px;
}
.card-title { font-weight:600; letter-spacing:-.3px; }

/* ── 내부 페이지 콘텐츠 영역 — ipzenith 톤 맞추기 ── */
body { background:#fff; }
.platform { background:#fff; }
.hero-firm { font-family:var(--font-head); font-weight:500; }

/* ── Responsive ── */
@media (max-width:768px) {
  .header { padding:0 16px; height:60px; }
  .nav { display:none; }
  .hero { padding:72px 16px 90px; min-height:560px; }
  .hero h1 { font-size:38px; }
  .hero-firm { font-size:11px; letter-spacing:2.5px; margin-bottom:24px; }
  .hero-dots { bottom:28px; }
  .hero-dot { width:28px; }
  .hero-pause { right:16px; bottom:18px; width:34px; height:34px; }
  .hero-cta-row { margin-top:32px; gap:14px; }
  .hero-cta-primary { padding:13px 26px; }
  .content { padding:20px 16px; }
  .patent-grid { grid-template-columns:1fr; }
  .form-row { grid-template-columns:1fr; }
  .info-grid { grid-template-columns:1fr 1fr; }
  .figures-grid { grid-template-columns:1fr; }
  .stats-row { gap:24px; flex-wrap:wrap; margin-top:40px; }
  .stat-num { font-size:36px; }
  .filters-bar { flex-direction:column; }
  .top-bar { display:none; }
  .logo-text { font-size:22px; }
  .logo-text .logo-value { font-size:16px; letter-spacing:2px; }
  .sec-hero { padding:40px 0; margin-bottom:40px; }
  .sec-hero h2 { font-size:34px; }
  .sec-hero .sec-sub { font-size:14px; }
  .sec { margin:56px 0; }
  .value-grid, .deal-grid, .cat-grid, .principles, .contact-info, .case-grid, .flow-row { grid-template-columns:1fr; }
  .compare { grid-template-columns:1fr; }
  .stats-strip { grid-template-columns:repeat(2, 1fr); padding:32px 20px; gap:0; }
  .stat-cell { padding:16px 0; }
  .stat-cell:nth-child(2) { border-right:none; }
  .stat-cell:nth-child(-n+2) { border-bottom:1px solid rgba(255,255,255,.1); }
  .stat-cell .sv { font-size:36px; }
  .firm-card { grid-template-columns:1fr; padding:36px 28px; gap:28px; }
  .app-form { padding:28px 20px; }
  .app-form .ff-row { grid-template-columns:1fr; gap:16px; }
  .cta-band { padding:36px 24px; }
  .cta-band h3 { font-size:22px; }
  .role-matrix { font-size:11.5px; }
  .role-matrix th, .role-matrix td { padding:10px 12px; }
  .role-matrix tbody th { width:90px; }
  .iz-split { grid-template-columns:1fr; gap:36px; padding:64px 0; }
  .iz-split-left h3 { font-size:30px; }
  .iz-feature { grid-template-columns:1fr; margin:64px -16px; width:calc(100% + 32px); min-height:0; }
  .iz-feature-photo { min-height:260px; }
  .iz-feature-panel { padding:48px 28px; }
  .iz-feature-panel h3 { font-size:28px; }
  .principle { grid-template-columns:1fr; gap:10px; padding:20px 0; }
  .cta-band { grid-template-columns:1fr; gap:28px; }
  .cta-band h3 { font-size:26px; }
}`;

function TRLBar({ level }) {
  const pct = (level / 9) * 100;
  const color = level >= 7 ? "#2d5a3e" : level >= 5 ? "#D97706" : "#DC2626";
  return (
    <div className="trl-bar">
      <div className="trl-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

function Badge({ text, colors }) {
  // 플랫폼 상태 "공개"는 배지 없이 깔끔하게 (기본 상태)
  if (!text || !colors || text === "공개") return null;
  return (
    <span className="badge" style={{ background: colors.bg, color: colors.text, border: `1px solid ${colors.border || colors.bg}` }}>
      {text}
    </span>
  );
}

// DB → UI 필드 매핑 (카드 렌더링용)
const mapDbRowToUi = (p) => ({
  id: p.id,
  title: p.title,
  field: p.category,
  type: p.deal_type,
  status: p.status,
  trl: p.trl_level || 0,
  org: p.holder || "",
  inventor: p.inventor || "",
  patentNo: p.application_no || "",
  price: p.price_display || "협의",
  filingDate: p.application_date ? p.application_date.replace(/-/g, ".") : "",
  examStatus: p.examination_status || "",
  overseas: p.foreign_countries || [],
  overseasDetail: p.overseas_detail || [],
  summary: p.description || "",
  keywords: p.tags || [],
  likes: p.likes || 0,
  detail: p.detail || p.description || "",
  figures: p.figures || [],
  // 법률현황 / 명세서 전문
  registrationNumber: p.registration_no || null,
  registrationDate: p.registration_date ? p.registration_date.replace(/-/g, ".") : null,
  publicationNumber: p.publication_number || null,
  fullTextXml: p.full_text_xml || null,
  kiprisLinked: !!(p.registration_no || p.publication_number || p.full_text_xml),
});

// ─── Main App ─────────────────────────────────────────
export default function Platform({ initialPatents }) {
  // useSearchParams는 Suspense boundary 필요 (Next.js 요구사항)
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center", color: "#999" }}>로딩중...</div>}>
      <AppContent initialPatents={initialPatents} />
    </Suspense>
  );
}

function AppContent({ initialPatents }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // ─── URL이 상태의 원본 (Single Source of Truth) ───
  const page = searchParams.get("page") || "browse";
  const patentParam = searchParams.get("patent");

  // URL 업데이트 헬퍼
  const updateUrl = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "" || value === "browse") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });
    const qs = params.toString();
    router.push(qs ? `?${qs}` : "/");
  };

  // page 변경
  const setPage = (newPage) => {
    updateUrl({ page: newPage, patent: null }); // 페이지 바뀌면 상세 모달도 닫힘
  };

  const [search, setSearch] = useState("");
  const [fieldFilter, setFieldFilter] = useState("전체");
  const [typeFilter, setTypeFilter] = useState("전체");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [toast, setToast] = useState(null);

  // Supabase 특허 데이터
  // 서버가 목록을 미리 담아 보내면 그대로 시작한다 (검색엔진도 이 목록을 읽는다)
  const [patents, setPatents] = useState(() => (initialPatents || []).map(mapDbRowToUi));
  const [patentsLoading, setPatentsLoading] = useState(!initialPatents);
  // Supabase 로그인 세션 (플랫폼 등록 신청 시 필요)
  const [supabaseSession, setSupabaseSession] = useState(null);
  // 카테고리 확인 모달 상태 (저장 전에 카테고리 재확인용)
  const [categoryConfirm, setCategoryConfirm] = useState(null); // { suggested: 'AI/SW', selected: 'AI/SW', dealType: '라이선스' } or null

  // ─── selectedPatent도 URL에서 파생 ───
  const selectedPatent = patentParam
    ? patents.find((p) => String(p.id) === patentParam) || null
    : null;
  const setSelectedPatent = (patent) => {
    updateUrl({ patent: patent ? patent.id : null });
  };

  // Supabase에서 공개된 특허 목록 불러오기
  const loadPatentsFromSupabase = async () => {
    try {
      const { data, error } = await supabase
        .from("patents")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setPatents((data || []).map(mapDbRowToUi));
    } catch (err) {
      console.error("Supabase 특허 로딩 실패:", err);
    } finally {
      setPatentsLoading(false);
    }
  };

  useEffect(() => {
    loadPatentsFromSupabase();
    // Supabase 세션 확인
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSupabaseSession(session);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSupabaseSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Hero carousel state
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  useEffect(() => {
    if (page !== "browse" || heroPaused) return;
    const t = setInterval(() => setHeroSlide(s => (s + 1) % 3), 6000);
    return () => clearInterval(t);
  }, [page, heroPaused]);

  // Search state
  const [pdfUrl, setPdfUrl] = useState(null);
  const [smkData, setSmkData] = useState(null);
  const [smkLoading, setSmkLoading] = useState(false);
  const [smkTab, setSmkTab] = useState("smk");
  const [kiprisKey, setKiprisKey] = useState("");
  const [loadingStep, setLoadingStep] = useState("");
  const [patentInput, setPatentInput] = useState("");
  const [patentInputType, setPatentInputType] = useState("application");
  const [kiprisKeySaved, setKiprisKeySaved] = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [adminAuth, setAdminAuth] = useState(false);
  const [adminModal, setAdminModal] = useState(false);
  const [adminPwInput, setAdminPwInput] = useState("");
  const [adminPwError, setAdminPwError] = useState("");
  const [adminHasPassword, setAdminHasPassword] = useState(false);
  const [adminSetupMode, setAdminSetupMode] = useState(false);
  const [adminPwConfirm, setAdminPwConfirm] = useState("");
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const [resetStep, setResetStep] = useState(0); // 0=hidden, 1=confirm, 2=final
  const [inquiryForm, setInquiryForm] = useState({ company: "", name: "", contact: "", dealType: "", message: "" });
  const [faqOpen, setFaqOpen] = useState(null);
  const [applyForm, setApplyForm] = useState({ patentNos: "", org: "", name: "", role: "", contact: "", dealType: "", memo: "", agree: false });
  const [contactForm, setContactForm] = useState({ category: "", name: "", org: "", contact: "", message: "", agree: false });
  const FIRM_EMAIL = "zenith@ipzenith.com";

  const submitApply = () => {
    if (!applyForm.patentNos || !applyForm.org || !applyForm.name || !applyForm.contact) {
      alert("특허번호 · 기관명 · 담당자 · 연락처는 필수입니다.");
      return;
    }
    if (!applyForm.agree) { alert("개인정보 처리에 동의해주세요."); return; }
    const subject = `[특허 등록 신청] ${applyForm.org} — ${applyForm.name}`;
    const body = [
      `■ 신청 정보`,
      `  특허번호: ${applyForm.patentNos}`,
      `  기관명: ${applyForm.org}`,
      `  담당자: ${applyForm.name}${applyForm.role ? ` (${applyForm.role})` : ""}`,
      `  연락처: ${applyForm.contact}`,
      `  희망 거래 형태: ${applyForm.dealType || "미정"}`,
      ``,
      `■ 추가 메모`,
      `${applyForm.memo || "(없음)"}`,
      ``,
      `— Z-IPValue 플랫폼 접수`,
    ].join("\n");
    window.location.href = `mailto:${FIRM_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const submitContact = () => {
    if (!contactForm.name || !contactForm.contact || !contactForm.message) {
      alert("성명 · 연락처 · 문의 내용은 필수입니다.");
      return;
    }
    if (!contactForm.agree) { alert("개인정보 처리에 동의해주세요."); return; }
    const catLabel = { buy: "기술 매입·라이선스 상담", register: "특허 등록 상담", etc: "그 외 (언론·제휴·일반)" }[contactForm.category] || "일반 문의";
    const subject = `[${catLabel}] ${contactForm.name}${contactForm.org ? ` · ${contactForm.org}` : ""}`;
    const body = [
      `■ 문의 유형: ${catLabel}`,
      `■ 성명: ${contactForm.name}`,
      `■ 소속: ${contactForm.org || "(미입력)"}`,
      `■ 연락처: ${contactForm.contact}`,
      ``,
      `■ 문의 내용`,
      `${contactForm.message}`,
      ``,
      `— Z-IPValue 플랫폼 접수`,
    ].join("\n");
    window.location.href = `mailto:${FIRM_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  // 모달(categoryConfirm, adminModal)의 뒤로가기 지원 — 페이지/patent는 URL로 해결됨
  useEffect(() => {
    if (!categoryConfirm) return;
    window.history.pushState({ z: "catConfirm" }, "");
    const onPop = () => setCategoryConfirm(null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [categoryConfirm]);

  useEffect(() => {
    if (!adminModal) return;
    window.history.pushState({ z: "admin" }, "");
    const onPop = () => setAdminModal(false);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [adminModal]);

  // ─── Web Crypto API helpers ───────────────────────────
  const getCrypto = () => typeof window !== "undefined" ? (window.crypto || window.msCrypto) : null;
  const te = new TextEncoder();
  const td = new TextDecoder();
  const toB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const fromB64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  // PBKDF2: derive key from password + salt
  const deriveKey = async (password, salt, usage) => {
    const crypto = getCrypto();
    const baseKey = await crypto.subtle.importKey("raw", te.encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      baseKey,
      { name: usage === "hash" ? "HMAC" : "AES-GCM", ...(usage === "hash" ? { hash: "SHA-256", length: 256 } : { length: 256 }) },
      true,
      usage === "hash" ? ["sign"] : ["encrypt", "decrypt"]
    );
  };

  // Hash password with PBKDF2 + random salt
  const hashPassword = async (password) => {
    const crypto = getCrypto();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await deriveKey(password, salt, "hash");
    const sig = await crypto.subtle.sign("HMAC", key, te.encode(password));
    return { salt: toB64(salt), hash: toB64(sig) };
  };

  // Verify password against stored hash
  const verifyPassword = async (password, storedSalt, storedHash) => {
    const crypto = getCrypto();
    const salt = fromB64(storedSalt);
    const key = await deriveKey(password, salt, "hash");
    const sig = await crypto.subtle.sign("HMAC", key, te.encode(password));
    return toB64(sig) === storedHash;
  };

  // AES-GCM encrypt (key derived from password)
  const encryptData = async (plaintext, password) => {
    const crypto = getCrypto();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(password, salt, "encrypt");
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, te.encode(plaintext));
    return JSON.stringify({ s: toB64(salt), iv: toB64(iv), ct: toB64(ct) });
  };

  // AES-GCM decrypt
  const decryptData = async (encJson, password) => {
    try {
      const crypto = getCrypto();
      const { s, iv, ct } = JSON.parse(encJson);
      const key = await deriveKey(password, fromB64(s), "encrypt");
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(iv) }, key, fromB64(ct));
      return td.decode(pt);
    } catch { return null; }
  };

  // localStorage wrapper (replaces window.storage for deployed environment)
  const store = {
    get: (key) => { const v = localStorage.getItem(key); return v ? { value: v } : null; },
    set: (key, value) => { localStorage.setItem(key, value); return { key, value }; },
    delete: (key) => { localStorage.removeItem(key); return { key, deleted: true }; },
  };

  // Check if admin password exists on mount
  useEffect(() => {
    (async () => {
      try {
        const p = store.get("admin-pw");
        if (p?.value) setAdminHasPassword(true);
      } catch(e) {}
      try {
        const k = store.get("kipris-enc");
        if (k?.value) setKiprisKeySaved(true);
      } catch(e) {}
    })();
  }, []);

  // Admin login with brute-force protection
  const handleAdminLogin = async () => {
    // Lockout check
    if (lockoutUntil > Date.now()) {
      const sec = Math.ceil((lockoutUntil - Date.now()) / 1000);
      setAdminPwError(`너무 많은 시도. ${sec}초 후 다시 시도하세요.`);
      return;
    }
    if (!adminPwInput.trim()) { setAdminPwError("비밀번호를 입력하세요."); return; }

    if (adminSetupMode) {
      if (adminPwInput.length < 6) { setAdminPwError("6자 이상 입력하세요."); return; }
      if (adminPwInput !== adminPwConfirm) { setAdminPwError("비밀번호가 일치하지 않습니다."); return; }
      try {
        const { salt, hash } = await hashPassword(adminPwInput);
        store.set("admin-pw", JSON.stringify({ salt, hash }));
        // If there's an existing API key in memory, encrypt it with new password
        if (kiprisKey) {
          const encKey = await encryptData(kiprisKey, adminPwInput);
          store.set("kipris-enc", encKey);
          setKiprisKeySaved(true);
        }
      } catch(e) { setAdminPwError("설정 오류"); return; }
      setAdminHasPassword(true); setAdminAuth(true); setAdminModal(false);
      setAdminPwInput(""); setAdminPwConfirm(""); setAdminPwError(""); setLoginAttempts(0);
      showToast("✓ 관리자 비밀번호가 설정되었습니다.");
    } else {
      try {
        const stored = store.get("admin-pw");
        if (!stored?.value) { setAdminPwError("저장된 비밀번호가 없습니다."); return; }
        const { salt, hash } = JSON.parse(stored.value);
        const valid = await verifyPassword(adminPwInput, salt, hash);
        if (valid) {
          setAdminAuth(true); setLoginAttempts(0);
          // Decrypt API key if exists
          try {
            const encKey = store.get("kipris-enc");
            if (encKey?.value) {
              const decrypted = await decryptData(encKey.value, adminPwInput);
              if (decrypted) { setKiprisKey(decrypted); setKiprisKeySaved(true); }
            }
          } catch(e) {}
          setAdminModal(false); setAdminPwInput(""); setAdminPwError("");
        } else {
          const attempts = loginAttempts + 1;
          setLoginAttempts(attempts);
          if (attempts >= 5) {
            const delay = Math.min(30000, 5000 * Math.pow(2, attempts - 5));
            setLockoutUntil(Date.now() + delay);
            setAdminPwError(`비밀번호 ${attempts}회 오류. ${delay/1000}초 후 재시도 가능.`);
          } else {
            setAdminPwError(`비밀번호가 틀렸습니다. (${attempts}/5)`);
          }
        }
      } catch(e) { setAdminPwError("인증 오류"); }
    }
  };

  // Save API key — encrypted with admin password (requires re-entering pw)
  const [savePwPrompt, setSavePwPrompt] = useState(false);
  const [savePwInput, setSavePwInput] = useState("");

  const saveKiprisKey = async (key) => {
    if (!key.trim()) return;
    // Need admin password to encrypt
    if (!savePwInput.trim()) { setSavePwPrompt(true); return; }
    try {
      // Verify password first
      const stored = store.get("admin-pw");
      if (stored?.value) {
        const { salt, hash } = JSON.parse(stored.value);
        const valid = await verifyPassword(savePwInput, salt, hash);
        if (!valid) { showToast("비밀번호가 틀렸습니다."); setSavePwInput(""); return; }
      }
      const encKey = await encryptData(key, savePwInput);
      store.set("kipris-enc", encKey);
      setKiprisKeySaved(true); setSavePwPrompt(false); setSavePwInput("");
      showToast("✓ API 키가 AES-256으로 암호화 저장되었습니다.");
    } catch(e) { showToast("키 저장 실패"); }
  };

  const deleteKiprisKey = async () => {
    try { store.delete("kipris-enc"); } catch(e) {}
    setKiprisKey(""); setKiprisKeySaved(false); setShowKeyInput(false); showToast("API 키가 삭제되었습니다.");
  };

  // Master reset — deletes all admin data
  const masterReset = async () => {
    try { store.delete("admin-pw"); } catch(e) {}
    try { store.delete("kipris-enc"); } catch(e) {}
    setAdminAuth(false); setAdminHasPassword(false); setKiprisKey("");
    setKiprisKeySaved(false); setAdminModal(false); setResetStep(0);
    setAdminPwInput(""); setAdminPwError(""); setLoginAttempts(0); setLockoutUntil(0);
    showToast("전체 초기화 완료. 비밀번호와 API 키를 다시 설정하세요.");
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // ────────────────────────────────────────────
  // 플랫폼 등록 신청 (1단계) → 카테고리·거래형태 확인 모달 열기
  // ────────────────────────────────────────────
  const openCategoryConfirm = () => {
    if (!supabaseSession) {
      showToast("❌ /admin 에서 먼저 로그인해주세요.");
      return;
    }
    if (!smkData) return;

    // Claude가 반환한 field를 10개 카테고리 중 하나로 추정
    const suggestCategory = (raw) => {
      if (!raw) return "AI/SW";
      const r = raw.toString();
      // 바이오·의료 계열 (우선순위 순으로 체크)
      if (r.match(/진단|체외진단|분자진단|영상진단|바이오마커|바이오센서|검사키트/)) return "진단";
      if (r.match(/제약|신약|의약품|합성의약|약물전달|DDS|제제|투약|약학|약물동태/)) return "제약";
      if (r.match(/바이오|생명|세포|유전자|단백질|항체|백신|의료기기|의료|생체/)) return "바이오";
      // 소비재 계열
      if (r.match(/화장|코스메|미용|피부|뷰티|코스메슈티컬/)) return "화장료";
      if (r.match(/식품|건강기능|음료|영양|식자재|가공식품|조미/)) return "식품";
      // 산업·소재 계열
      if (r.match(/소재|재료|복합|고분자|나노|합금|세라믹|섬유|코팅/)) return "소재";
      if (r.match(/에너지|전지|태양|배터리|연료|발전|수소|이차전지|전력/)) return "에너지";
      if (r.match(/환경|수질|대기|폐기물|오염|친환경|탄소|재활용|수처리/)) return "환경";
      // 기술 계열
      if (r.match(/AI|SW|소프트웨어|알고리즘|인공지능|데이터|딥러닝|머신러닝|프로그램/i)) return "AI/SW";
      if (r.match(/전자|반도체|센서|디스플레이|회로|통신|IoT|무선/)) return "전자";
      return "AI/SW";
    };

    setCategoryConfirm({
      suggested: smkData.field || "(미분류)",
      selected: suggestCategory(smkData.field),
      dealType: "라이선스/매각", // 기본: 둘 다 가능
    });
  };

  // ────────────────────────────────────────────
  // 플랫폼 등록 신청 (2단계) → 실제 Supabase 저장
  // ────────────────────────────────────────────
  const saveSmkToSupabase = async () => {
    if (!categoryConfirm || !smkData || !supabaseSession) return;

    const mapExamStatus = (raw) => {
      if (!raw) return null;
      if (raw.includes("등록")) return "등록완료";
      if (raw.includes("심사")) return "심사중";
      return null;
    };

    const convertDate = (dateStr) => {
      if (!dateStr || dateStr === "-") return null;
      const m = dateStr.match(/^(\d{4})[.\-/](\d{2})[.\-/](\d{2})/);
      return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
    };

    // 상세설명: Claude가 생성한 여러 섹션을 하나로 결합
    const detail = [
      smkData.core && `■ 핵심 기술\n${smkData.core}`,
      smkData.advantage && `■ 특징 및 장점\n${smkData.advantage}`,
      smkData.application && `■ 활용 분야\n${smkData.application}`,
      smkData.effect && `■ 기대 효과\n${smkData.effect}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const patentData = {
      title: smkData.title || "제목 없음",
      description: smkData.summary || null,
      detail: detail || null,
      category: categoryConfirm.selected, // 사용자가 확인한 값
      deal_type: categoryConfirm.dealType,
      status: "공개",
      trl_level: smkData.trl ? parseInt(smkData.trl) : null,
      application_date: convertDate(smkData.filingDate),
      application_no: smkData.patentNo || null,
      registration_no: smkData.registrationNumber || null,
      registration_date: convertDate(smkData.registrationDate),
      publication_number: smkData.publicationNumber || null,
      full_text_xml: smkData.fullTextXml || null,
      examination_status: mapExamStatus(smkData.examStatus),
      foreign_countries: smkData.overseas || [],
      overseas_detail: smkData.overseasDetail || [],
      tags: smkData.keywords || [],
      holder: smkData.org || null,
      inventor: smkData.inventor || null,
      price_display: null,
      contact_email: null,
      is_published: true,
      // 도면: 이미지 있는 것만 저장 (빈 figure 제외)
      figures: (smkData.figures || [])
        .filter((f) => f && f.imageUrl)
        .map((f) => ({
          page: f.page || null,
          title: f.title || "",
          desc: f.desc || "",
          imageUrl: f.imageUrl,
          icon: "📊",
        })),
    };

    const { error } = await supabase.from("patents").insert([patentData]);
    if (error) {
      showToast("❌ 저장 실패: " + error.message);
      console.error("Supabase insert error:", error);
      return;
    }

    showToast("✅ Supabase에 저장되었습니다. 기술 찾기에서 확인하세요.");

    // 모달 닫고 초기 화면으로
    setCategoryConfirm(null);
    await loadPatentsFromSupabase();
    setSmkData(null);
    setPdfUrl(null);
    setPatentInput("");
    setTimeout(() => setPage("browse"), 800);
  };

  const updateInquiry = (key, val) => setInquiryForm(prev => ({ ...prev, [key]: val }));

  // 이메일 발송 (mailto)
  const sendInquiryEmail = (type) => {
    const p = selectedPatent;
    const subject = type === "buyer"
      ? `[매입문의] ${p.title} (${p.patentNo}) — ${inquiryForm.company}`
      : `[기술이전 상담] ${p.title} (${p.patentNo})`;

    let body = "";
    if (type === "buyer") {
      body = [
        `■ 문의 유형: 매입 의사 타진`,
        ``,
        `■ 대상 기술`,
        `  기술명: ${p.title}`,
        `  특허번호: ${p.patentNo}`,
        `  출원기관: ${p.org}`,
        `  기술분야: ${p.field}`,
        ``,
        `■ 문의 기업 정보`,
        `  회사명: ${inquiryForm.company}`,
        `  담당자: ${inquiryForm.name}`,
        `  연락처: ${inquiryForm.contact}`,
        `  희망 거래형태: ${inquiryForm.dealType}`,
        ``,
        `■ 문의 내용`,
        `${inquiryForm.message}`,
        ``,
        `---`,
        `Zenithvalue (z-ipvalue.com) 기술이전 플랫폼에서 발송됨`,
      ].join("\n");
    } else {
      body = [
        `■ 문의 유형: 기술이전 상담 신청`,
        ``,
        `■ 대상 기술`,
        `  기술명: ${p.title}`,
        `  특허번호: ${p.patentNo}`,
        `  출원기관: ${p.org}`,
        `  발명자: ${p.inventor}`,
        `  기술분야: ${p.field}`,
        `  TRL: Level ${p.trl}`,
        `  희망가: ${p.price}`,
        ``,
        `해당 기술의 이전 상담을 요청합니다.`,
        ``,
        `---`,
        `Zenithvalue (z-ipvalue.com) 기술이전 플랫폼에서 발송됨`,
      ].join("\n");
    }

    const mailto = `mailto:${FIRM_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailto, "_blank");
    setSelectedPatent(null);
    setInquiryForm({ company: "", name: "", contact: "", dealType: "", message: "" });
    showToast("✅ 이메일 작성 화면이 열렸습니다. 발송해주세요.");
  };

  // ─── KIPRIS API Helpers ──────────────────────────────
  // 1) 특허 서지정보 조회 (출원번호 → 등록상태, 출원일 등)
  const fetchKiprisPatentInfo = async (applicationNo) => {
    if (!kiprisKey) return null;
    try {
      const cleanNo = applicationNo.replace(/[^0-9]/g, "");
      const url = `https://apis.data.go.kr/B551024/KpssSearchService/getBibliographySearch?serviceKey=${encodeURIComponent(kiprisKey)}&applicationNumber=${cleanNo}&numOfRows=1&pageNo=1`;
      const res = await fetch(url);
      const text = await res.text();
      const parser = new DOMParser();
      const xml = parser.parseFromString(text, "text/xml");
      const item = xml.querySelector("item") || xml.querySelector("body");
      if (!item) return null;
      const getVal = (tag) => {
        const el = item.querySelector(tag) || xml.querySelector(tag);
        return el?.textContent?.trim() || null;
      };
      return {
        registrationStatus: getVal("registerStatus") || getVal("registrationStatus") || getVal("detailedRegistrationStatus") || null,
        registrationNumber: getVal("registerNumber") || getVal("registrationNumber") || null,
        applicationDate: getVal("applicationDate") || null,
        publicationDate: getVal("publicationDate") || null,
        registrationDate: getVal("registerDate") || getVal("registrationDate") || null,
        applicantName: getVal("applicantName") || null,
      };
    } catch (err) {
      console.warn("KIPRIS patent info error:", err);
      return null;
    }
  };

  // 2) 패밀리특허 조회 (출원번호 → 해외출원 국가 목록)
  const fetchKiprisFamilyPatents = async (applicationNo) => {
    if (!kiprisKey) return [];
    try {
      const cleanNo = applicationNo.replace(/[^0-9]/g, "");
      const url = `https://apis.data.go.kr/B551024/PatFamInfoSearchService/getAppNoPatFamInfoSearch?serviceKey=${encodeURIComponent(kiprisKey)}&applicationNumber=${cleanNo}&numOfRows=50&pageNo=1`;
      const res = await fetch(url);
      const text = await res.text();
      const parser = new DOMParser();
      const xml = parser.parseFromString(text, "text/xml");
      const items = xml.querySelectorAll("item");
      const families = [];
      const seenCountries = new Set();
      items.forEach((item) => {
        const countryCode = item.querySelector("familyCountryCode")?.textContent?.trim()
          || item.querySelector("docdbCountryCode")?.textContent?.trim() || "";
        const countryName = item.querySelector("familyCountryName")?.textContent?.trim() || "";
        const familyAppNo = item.querySelector("familyApplicationNumber")?.textContent?.trim()
          || item.querySelector("docdbApplicationNumber")?.textContent?.trim() || "";
        const docType = item.querySelector("documentCode")?.textContent?.trim() || "";
        if (countryCode && countryCode !== "KR" && !seenCountries.has(countryCode)) {
          seenCountries.add(countryCode);
          families.push({ countryCode, countryName, applicationNo: familyAppNo, docType });
        }
      });
      return families;
    } catch (err) {
      console.warn("KIPRIS family patent error:", err);
      return [];
    }
  };

  // Filter logic
  const filtered = patents.filter((p) => {
    if (search && !p.title.includes(search) && !p.summary.includes(search) && !p.keywords.some(k => k.includes(search))) return false;
    if (fieldFilter !== "전체" && p.field !== fieldFilter) return false;
    if (typeFilter !== "전체") {
      // "라이선스/매각" 복합 타입은 '라이선스' 필터와 '매각' 필터 양쪽에서 모두 노출
      const typeMatches =
        p.type === typeFilter ||
        (p.type === "라이선스/매각" && (typeFilter === "라이선스" || typeFilter === "매각"));
      if (!typeMatches) return false;
    }
    if (statusFilter !== "전체" && p.status !== statusFilter) return false;
    return true;
  });

  // ─── 번호 입력 방식: 서버 API 프록시 경유 ───
  const handleNumberSearch = async () => {
    if (!patentInput.trim()) {
      showToast("번호를 입력해주세요.");
      return;
    }
    setSmkLoading(true);
    setSmkData(null);
    setSmkTab("smk");
    setPdfUrl(null);

    try {
      setLoadingStep("kipris-bib");

      // 서버 API Route 호출 (CORS 없음, API 키는 서버 환경변수)
      const res = await fetch("/api/kipris/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patentNo: patentInput,
          searchType: patentInputType,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `서버 오류 (${res.status})`);
      }

      setLoadingStep("ai");
      const data = await res.json();

      if (!data.bib || !data.bib.title) {
        showToast("검색 결과가 없습니다. 번호를 확인해주세요.");
        setSmkLoading(false);
        setLoadingStep("");
        return;
      }

      setLoadingStep("merge");
      const fmtDate = (d) => d ? d.replace(/(\d{4})(\d{2})(\d{2})/, "$1.$2.$3") : "-";
      const bib = data.bib;
      const examStatus = bib.registerStatus
        ? (bib.registerStatus.includes("등록") ? "등록완료" : "심사중")
        : "확인필요";

      // 전문 XML URL → PDF 프록시 경유
      const xmlUrl = data.pdfUrls?.main || data.pdfUrls?.ann || data.pdfUrls?.pub || "";
      if (xmlUrl) setPdfUrl(`/api/kipris/pdf?url=${encodeURIComponent(xmlUrl)}`);

      // 도면 구성: XML 추출 도면설명 > Claude 도면설명 > 대표도면
      let figures = [];
      const drawingUrl = bib.bigDrawing || "";
      const xmlFigDescs = data.figureDescsFromXml || [];
      const aiFigDescs = data.smk?.figureDescs || [];
      const figDescs = xmlFigDescs.length > 0 ? xmlFigDescs : aiFigDescs;

      if (figDescs.length > 0) {
        figures = figDescs.map((fd, i) => ({
          title: fd.title ? `[${fd.no}] ${fd.title}` : `[${fd.no}]`,
          desc: fd.desc || "",
          imageUrl: i === 0 && drawingUrl ? drawingUrl : null,
        }));
      } else if (drawingUrl) {
        figures = [{ title: "[대표도면]", desc: "", imageUrl: drawingUrl }];
      }

      setSmkData({
        title: bib.title,
        patentNo: bib.applicationNumber ? bib.applicationNumber.replace(/(\d{2})(\d{4})(\d{7})/, "$1-$2-$3") : patentInput,
        filingDate: fmtDate(bib.applicationDate),
        inventor: bib.inventorName,
        org: bib.applicantName,
        examStatus,
        overseas: (data.family || []).map(f => f.countryCode),
        overseasDetail: data.family || [],
        figures,
        kiprisLinked: true,
        registrationNumber: bib.registerNumber || null,
        registrationDate: fmtDate(bib.registerDate),
        publicationNumber: bib.openNumber || null,
        fullTextXml: data.fullTextXml || null,
        ...(data.smk || {}),
      });

      setSmkLoading(false);
      setLoadingStep("");
    } catch (err) {
      console.error("Number search error:", err);
      setSmkLoading(false);
      setLoadingStep("");
      showToast(err.message || "조회 중 오류가 발생했습니다.");
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="platform">
        {/* Top Bar — ipzenith.com과 통일된 스타일 */}
        <div className="top-bar">
          <div className="top-bar-left">
            <span className="top-bar-item">Since 2003</span>
            <span className="top-bar-divider" />
            <a href="tel:+8228883066">+82-2-888-3066</a>
            <span className="top-bar-divider" />
            <a href="mailto:zenith@ipzenith.com">zenith@ipzenith.com</a>
          </div>
          <div className="top-bar-right">
            <span className="lang-btn active">국문</span>
            <span className="lang-btn">ENG</span>
            <a
              href="https://www.ipzenith.com"
              target="_blank"
              rel="noopener"
              className="top-login-btn"
              title="제니스특허법률사무소 홈페이지"
            >
              ipzenith.com
            </a>
          </div>
        </div>

        {/* Header */}
        <header className="header">
          <div className="header-left">
            <div className="logo-area" onClick={() => setPage("browse")}>
              <div className="logo-text"><span className="logo-z">ZENITH</span><span className="logo-value">VALUE</span></div>
            </div>
            <nav className="nav">
              <button className={`nav-btn ${page === "about" ? "active" : ""}`} onClick={() => setPage("about")}>플랫폼 소개</button>
              <button className={`nav-btn ${page === "browse" ? "active" : ""}`} onClick={() => setPage("browse")}>등록 기술</button>
              <button className={`nav-btn ${page === "upload" ? "active" : ""}`} onClick={() => setPage("upload")}>특허 등록 신청</button>
              <button className={`nav-btn ${page === "process" ? "active" : ""}`} onClick={() => setPage("process")}>이전 절차</button>
              <button className={`nav-btn ${page === "contact" ? "active" : ""}`} onClick={() => setPage("contact")}>문의하기</button>
            </nav>
          </div>
          <div className="header-right">
            {adminAuth && (
              <button className="upload-btn" onClick={() => { setPage("upload"); }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                등록하기
              </button>
            )}
          </div>
        </header>

        {/* Hero (browse page only) */}
        {page === "browse" && (
          <section className="hero">
            {HERO_SLIDES.map((_, i) => (
              <div key={i} className={`hero-bg hero-bg-${i + 1} ${heroSlide === i ? "active" : ""}`} />
            ))}
            <div className="hero-content">
              <div className="hero-firm">ZENITH VALUE <span className="hero-firm-sep">|</span> EST. 2003</div>
              <h1 key={`h1-${heroSlide}`}>
                {HERO_SLIDES[heroSlide].title[0]}<br />{HERO_SLIDES[heroSlide].title[1]}
              </h1>
              <p className="hero-desc" key={`desc-${heroSlide}`}>
                {HERO_SLIDES[heroSlide].desc}
              </p>
              <div className="hero-cta-row">
                <button
                  className="hero-cta-primary"
                  onClick={() => document.querySelector('.filters-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                >
                  기술 둘러보기
                </button>
                <button className="hero-link" onClick={() => setPage("contact")}>
                  상담 문의 <span className="arrow">→</span>
                </button>
              </div>
            </div>
          </section>
        )}

        <div className="content">
          {/* ─── BROWSE PAGE ─── */}
          {page === "browse" && (
            <>
              <div className="filters-bar">
                <div className="search-box">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                  <input
                    placeholder="기술명, 키워드로 검색..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="filter-group">
                  {FIELDS.map(f => (
                    <button key={f} className={`filter-chip ${fieldFilter === f ? "active" : ""}`} onClick={() => setFieldFilter(f)}>{f}</button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, color: "var(--text-light)", lineHeight: "30px", marginRight: 4 }}>거래형태</span>
                {TYPES.map(t => (
                  <button key={t} className={`filter-chip ${typeFilter === t ? "active" : ""}`} onClick={() => setTypeFilter(t)}>{t}</button>
                ))}
                <span style={{ fontSize: 12, color: "var(--text-light)", lineHeight: "30px", margin: "0 8px 0 16px" }}>상태</span>
                {STATUSES.map(s => (
                  <button key={s} className={`filter-chip ${statusFilter === s ? "active" : ""}`} onClick={() => setStatusFilter(s)}>{s}</button>
                ))}
              </div>

              {patentsLoading ? (
                <div className="empty-state">
                  <p style={{ color: "var(--text-light)" }}>기술 목록을 불러오는 중입니다...</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="empty-state">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-light)" strokeWidth="1.5">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                  <p>{patents.length === 0 ? "아직 등록된 기술이 없습니다. 우측 상단 등록하기로 첫 번째 기술을 등록해주세요." : "검색 결과가 없습니다. 필터를 변경해 보세요."}</p>
                </div>
              ) : (
                <div className="patent-grid">
                  {filtered.map((p) => (
                    <div key={p.id} className="patent-card" onClick={() => setSelectedPatent(p)}>
                      {p.status && p.status !== "공개" && (
                        <div className="card-status-corner">
                          <Badge text={p.status} colors={statusColors[p.status]} />
                        </div>
                      )}
                      <div className="card-top">
                        <div className="card-badges">
                          <Badge text={p.field} colors={fieldColors[p.field] || { bg: "#F1F5F9", text: "#475569" }} />
                          <span className="badge" style={{ background: "var(--ivory)", color: "var(--text-mid)", border: "1px solid var(--border)" }}>
                            {p.type}
                          </span>
                        </div>
                        <div className="card-title">
                          <a href={`/?patent=${p.id}`} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) { e.stopPropagation(); return; } e.preventDefault(); }}>{p.title}</a>
                        </div>
                        <div className="card-summary">{p.summary}</div>
                        <TRLBar level={p.trl} />
                        <div style={{ fontSize: 11, color: "var(--text-light)", marginTop: -8, marginBottom: 12 }}>
                          TRL {p.trl} / 9
                        </div>
                        <div className="card-meta-row">
                          <div className="meta-item">
                            <span className="meta-label">출원일</span>
                            <span className="meta-value">{p.filingDate || "-"}</span>
                          </div>
                          {p.examStatus && (
                            <>
                              <div className="meta-divider" />
                              <div className="meta-item">
                                <span className={`exam-badge ${p.examStatus === "등록완료" ? "registered" : "reviewing"}`}>
                                  <span className="dot" />
                                  {p.examStatus}
                                </span>
                              </div>
                            </>
                          )}
                          <div className="meta-divider" />
                          <div className="meta-item">
                            <span className="meta-label">해외</span>
                            {p.overseas.length > 0 ? (
                              <div className="overseas-flags">
                                {p.overseas.map((c, i) => <span key={i} className="overseas-flag">{c}</span>)}
                              </div>
                            ) : (
                              <span className="overseas-none">국내만</span>
                            )}
                          </div>
                        </div>
                        <div className="card-keywords">
                          {p.keywords.map((k, i) => <span key={i} className="keyword">#{k}</span>)}
                        </div>
                      </div>
                      <div className="card-bottom">
                        <span className="card-org">{p.org}</span>
                        <span className="card-price">{p.price}</span>
                      </div>
                      {p.status !== "완료" && (
                        <button className="card-action-btn" onClick={(e) => { e.stopPropagation(); setSelectedPatent(p); }}>
                          매입 의사 타진 →
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ─── UPLOAD PAGE · 일반 사용자 (등록 신청 접수) ─── */}
          {page === "upload" && !adminAuth && (
            <div>
              {/* 1. Page Hero */}
              <div className="sec-hero">
                <div className="eyebrow">Registration Application</div>
                <h2>기술 등록은<br/>신청으로 시작합니다.</h2>
                <p className="sec-sub">
                  등록을 원하시는 특허 번호와 담당자 분 성함 및 직함, 연락처(이메일 또는 휴대전화 등)를 남겨주세요.
                  특허에 대한 검토가 완료되는 대로 담당자가 연락드립니다.
                </p>
              </div>

              {/* 2. 등록 조건 안내 — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>등록<br/>조건</h3>
                  <p className="iz-sub">플랫폼에 올릴 수 있는 특허와, 현재로서는 받지 않는 특허를 사전에 안내합니다.</p>
                </div>
                <div className="iz-split-right">
                  <div className="compare">
                    <div className="compare-col us">
                      <h4>등록 가능</h4>
                      <ul>
                        <li>공개되거나 등록 완료된 국내외 특허</li>
                        <li>특허권이 유효하게 존속 중인 특허</li>
                        <li>출원인 또는 양수인(기관 포함)이 직접 신청하는 경우</li>
                        <li>사업화 가능성이 1차 평가를 통과한 특허</li>
                      </ul>
                    </div>
                    <div className="compare-col limit">
                      <h4>등록 불가 <span className="pending-badge">사무소 확정</span></h4>
                      <ul>
                        <li>[사무소 확정 필요] 예: 분쟁·소송 중인 특허</li>
                        <li>[사무소 확정 필요] 예: 존속기간 만료가 임박한 특허</li>
                        <li>[사무소 확정 필요] 예: 연차료 미납 상태의 특허</li>
                        <li>[사무소 확정 필요] 예: 제3자 라이선스가 걸려 있어 거래가 복잡한 경우</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. 수수료 정책 — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>수수료<br/>정책</h3>
                  <p className="iz-sub">
                    등록 수수료 구조와 성공보수 비율을 사무소 확정 후 이 자리에 명시합니다.
                    <span className="pending-badge">사무소 확정 필요</span>
                  </p>
                </div>
                <div className="iz-split-right">
                  <div className="pending-block">
                    <strong>콘텐츠 작성 대기 중</strong>
                    등록 수수료 구조(무료 · 유료 · 성공보수)와 거래 완료 시 성공보수 비율을 사무소에서 확정해주시면 이 자리에 명시합니다.
                  </div>
                </div>
              </div>

              {/* 4. 신청 폼 — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>등록 신청<br/>폼</h3>
                  <p className="iz-sub">아래 항목을 작성하여 제출하시면 제니스특허법률사무소({FIRM_EMAIL})로 이메일이 발송됩니다.</p>
                </div>
                <div className="iz-split-right">
                <div className="app-form">
                  <div className="ff-row single">
                    <div>
                      <label>특허번호 <span className="req">*</span></label>
                      <input placeholder="예: 10-2024-0012345 (여러 건은 쉼표로 구분)" value={applyForm.patentNos} onChange={e => setApplyForm({ ...applyForm, patentNos: e.target.value })} />
                    </div>
                  </div>
                  <div className="ff-row">
                    <div>
                      <label>기관명 <span className="req">*</span></label>
                      <input placeholder="예: 서울대학교 산학협력단" value={applyForm.org} onChange={e => setApplyForm({ ...applyForm, org: e.target.value })} />
                    </div>
                    <div>
                      <label>희망 거래 형태</label>
                      <select value={applyForm.dealType} onChange={e => setApplyForm({ ...applyForm, dealType: e.target.value })}>
                        <option value="">선택해주세요</option>
                        <option value="매각">매각 (양도)</option>
                        <option value="전용실시권">전용실시권</option>
                        <option value="통상실시권">통상실시권</option>
                        <option value="상담 희망">아직 미정 · 상담 희망</option>
                      </select>
                    </div>
                  </div>
                  <div className="ff-row">
                    <div>
                      <label>담당자 성명 <span className="req">*</span></label>
                      <input placeholder="성명" value={applyForm.name} onChange={e => setApplyForm({ ...applyForm, name: e.target.value })} />
                    </div>
                    <div>
                      <label>직책</label>
                      <input placeholder="예: 기술이전 팀장" value={applyForm.role} onChange={e => setApplyForm({ ...applyForm, role: e.target.value })} />
                    </div>
                  </div>
                  <div className="ff-row single">
                    <div>
                      <label>연락처 <span className="req">*</span></label>
                      <input placeholder="이메일 또는 전화번호" value={applyForm.contact} onChange={e => setApplyForm({ ...applyForm, contact: e.target.value })} />
                    </div>
                  </div>
                  <div className="ff-row single">
                    <div>
                      <label>추가 메모</label>
                      <textarea placeholder="기술의 특징, 선호 조건, 기존 상담 이력 등 전달하고 싶은 내용을 자유롭게 작성해주세요." value={applyForm.memo} onChange={e => setApplyForm({ ...applyForm, memo: e.target.value })} />
                    </div>
                  </div>
                  <div className="ff-agree">
                    <input type="checkbox" checked={applyForm.agree} onChange={e => setApplyForm({ ...applyForm, agree: e.target.checked })} id="apply-agree" />
                    <label htmlFor="apply-agree" style={{ margin: 0, fontSize: 12.5, letterSpacing: 0, textTransform: "none", fontWeight: 400, color: "var(--text-mid)" }}>
                      본 신청 접수 및 상담 목적으로 개인정보(성명 · 연락처 · 소속)를 수집·이용하는 것에 동의합니다. 상담 완료 후 1년간 보관 후 파기됩니다.
                    </label>
                  </div>
                  <button className="ff-submit" onClick={submitApply}>📧 등록 신청 접수</button>
                </div>
                </div>
              </div>

              {/* 5. 등록 프로세스 요약 — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>등록<br/>프로세스</h3>
                  <p className="iz-sub">신청부터 플랫폼 게시까지 이렇게 진행됩니다.</p>
                </div>
                <div className="iz-split-right">
                  <div className="flow-row">
                    <div className="flow-step">
                      <div className="fs-num">01</div>
                      <h4>신청 접수</h4>
                      <p>위 폼 제출 또는 이메일 접수. 접수 즉시 담당자가 확인합니다.</p>
                      <span className="fs-time">접수 즉시</span>
                    </div>
                    <div className="flow-step">
                      <div className="fs-num">02</div>
                      <h4>사무소 검토</h4>
                      <p>특허 유효성 · 공유권 상태 · 사업화 가능성 1차 평가 후 등록 여부 결정.</p>
                      <span className="fs-time">3~5영업일<span className="pending-badge" style={{ marginLeft: 6 }}>SLA 확정</span></span>
                    </div>
                    <div className="flow-step">
                      <div className="fs-num">03</div>
                      <h4>플랫폼 게시</h4>
                      <p>공개 요약서 작성 후 Z-IPValue에 게시. 보유자 확인 후 공개.</p>
                      <span className="fs-time">1~2일</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 6. FAQ — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>자주 묻는<br/>질문</h3>
                  <p className="iz-sub">
                    등록 신청 전에 자주 받는 질문입니다. 답변은 사무소 확정 후 업데이트됩니다.
                    <span className="pending-badge">사무소 확정 필요 · 답변</span>
                  </p>
                </div>
                <div className="iz-split-right">
                  <div className="faq-list">
                    {[
                      { q: "등록에 비용이 드나요?", a: "[사무소 확정 필요] 수수료 정책이 확정되면 이 자리에 명시됩니다." },
                      { q: "등록이 거절되는 사유는 무엇인가요?", a: "[사무소 확정 필요] 일반적으로는 특허 유효성 미달, 분쟁 중, 사업화 가능성 평가 미통과 등의 사유가 있습니다. 거절 시 서면 피드백을 제공합니다." },
                      { q: "비공개 등록도 가능한가요?", a: "[사무소 확정 필요] 보유자가 원하는 경우, 요약서를 공개하지 않고 사무소 내부 레퍼런스로만 보관하는 비공개 등록 옵션을 운영할 수 있습니다." },
                      { q: "등록 후 중도 철회가 가능한가요?", a: "[사무소 확정 필요] 거래 협상 개시 이전에는 보유자가 언제든 철회 요청할 수 있습니다. 협상 개시 후 철회는 상대방과의 조율이 필요합니다." },
                    ].map((item, i) => (
                      <div key={i} className={`faq-item ${faqOpen === `apply-${i}` ? "open" : ""}`}>
                        <button className="faq-q" onClick={() => setFaqOpen(faqOpen === `apply-${i}` ? null : `apply-${i}`)}>
                          {item.q}
                          <span className="faq-icon">+</span>
                        </button>
                        <div className="faq-a">
                          <p>{item.a}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── UPLOAD PAGE · 관리자 (KIPRIS → SMK → Supabase 자동 등록) ─── */}
          {page === "upload" && adminAuth && (
            <div className="upload-page">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h2>특허 등록 · SMK 생성</h2>
                  <p className="page-desc">
                    등록을 원하시는 특허 번호를 입력하시면, 제니스 담당자가 검토 후 플랫폼에 게시합니다.
                  </p>
                </div>
                {!adminAuth && (
                  <button onClick={() => { setAdminModal(true); setAdminPwError(""); setAdminPwInput(""); setAdminPwConfirm(""); setAdminSetupMode(!adminHasPassword); }}
                    style={{
                      background: "none", border: "1px solid var(--border)", width: 36, height: 36,
                      display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                      fontSize: 15, color: "var(--text-light)", transition: "all .2s", flexShrink: 0, marginTop: 4
                    }}
                    title="관리자 설정"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </button>
                )}
                {adminAuth && (
                  <button onClick={() => { setAdminAuth(false); setSavePwPrompt(false); setSavePwInput(""); }}
                    style={{
                      background: "none", border: "1px solid #2d5a3e", width: 36, height: 36,
                      display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                      fontSize: 15, color: "#2d5a3e", transition: "all .2s", flexShrink: 0, marginTop: 4
                    }}
                    title="관리자 잠금"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1"/>
                    </svg>
                  </button>
                )}
              </div>

              {/* KIPRIS API Key — admin only */}
              {adminAuth && (
              <div style={{
                background: "var(--white)", border: "1px solid var(--border)",
                padding: 18, marginBottom: 20
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: kiprisKeySaved && !showKeyInput ? 0 : 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase", color: "var(--text-light)" }}>KIPRIS API</span>
                    {kiprisKeySaved && (
                      <span style={{ fontSize: 10, background: "#f0f5f1", color: "#2d5a3e", padding: "2px 8px", fontWeight: 600, letterSpacing: .5 }}>
                        ✓ 저장됨
                      </span>
                    )}
                  </div>
                  {kiprisKeySaved && !showKeyInput ? (
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => setShowKeyInput(true)} style={{
                        background: "none", border: "1px solid var(--border)", padding: "4px 12px",
                        fontSize: 10, color: "var(--text-mid)", cursor: "pointer", fontFamily: "var(--font-head)",
                        letterSpacing: 1, textTransform: "uppercase"
                      }}>변경</button>
                      <button onClick={deleteKiprisKey} style={{
                        background: "none", border: "1px solid var(--border)", padding: "4px 12px",
                        fontSize: 10, color: "#6B1D2E", cursor: "pointer", fontFamily: "var(--font-head)",
                        letterSpacing: 1, textTransform: "uppercase"
                      }}>삭제</button>
                    </div>
                  ) : null}
                </div>

                {kiprisKeySaved && !showKeyInput ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-mid)" }}>
                    <span style={{ fontFamily: "monospace", letterSpacing: 2 }}>
                      {"•".repeat(20)}{kiprisKey.slice(-6)}
                    </span>
                  </div>
                ) : (
                  <div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: savePwPrompt ? 10 : 0 }}>
                      <input
                        type="password"
                        placeholder="data.go.kr에서 발급받은 REST AccessKey 입력"
                        value={kiprisKeySaved ? "" : kiprisKey}
                        onChange={(e) => { setKiprisKey(e.target.value); setKiprisKeySaved(false); setSavePwPrompt(false); }}
                        style={{
                          flex: 1, minWidth: 240, padding: "10px 14px", border: "1px solid var(--border)",
                          fontSize: 13, fontFamily: "var(--font-head)", outline: "none",
                          background: "var(--white)"
                        }}
                      />
                      {!savePwPrompt ? (
                        <button
                          onClick={() => { if(kiprisKey.trim()) setSavePwPrompt(true); }}
                          disabled={!kiprisKey.trim()}
                          style={{
                            background: kiprisKey.trim() ? "#6B1D2E" : "var(--border)",
                            color: kiprisKey.trim() ? "#fff" : "var(--text-light)",
                            border: "none", padding: "10px 20px", fontSize: 11, fontWeight: 600,
                            letterSpacing: 2, textTransform: "uppercase", cursor: kiprisKey.trim() ? "pointer" : "default",
                            fontFamily: "var(--font-head)"
                          }}
                        >암호화 저장</button>
                      ) : null}
                      {showKeyInput && !savePwPrompt && (
                        <button onClick={() => setShowKeyInput(false)} style={{
                          background: "none", border: "1px solid var(--border)", padding: "10px 14px",
                          fontSize: 11, color: "var(--text-mid)", cursor: "pointer", fontFamily: "var(--font-head)"
                        }}>취소</button>
                      )}
                    </div>
                    {savePwPrompt && (
                      <div style={{ background: "var(--ivory)", border: "1px solid var(--border)", padding: 14, marginTop: 2 }}>
                        <p style={{ fontSize: 11, color: "var(--text-mid)", marginBottom: 8 }}>
                          API 키를 AES-256으로 암호화합니다. 관리자 비밀번호를 입력하세요.
                        </p>
                        <div style={{ display: "flex", gap: 8 }}>
                          <input
                            type="password"
                            placeholder="관리자 비밀번호"
                            value={savePwInput}
                            onChange={(e) => setSavePwInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && saveKiprisKey(kiprisKey)}
                            style={{
                              flex: 1, padding: "9px 12px", border: "1px solid var(--border)",
                              fontSize: 13, fontFamily: "var(--font-head)", outline: "none"
                            }}
                          />
                          <button onClick={() => saveKiprisKey(kiprisKey)} style={{
                            background: "#6B1D2E", color: "#fff", border: "none", padding: "9px 16px",
                            fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase",
                            cursor: "pointer", fontFamily: "var(--font-head)"
                          }}>확인</button>
                          <button onClick={() => { setSavePwPrompt(false); setSavePwInput(""); }} style={{
                            background: "none", border: "1px solid var(--border)", padding: "9px 12px",
                            fontSize: 11, color: "var(--text-mid)", cursor: "pointer", fontFamily: "var(--font-head)"
                          }}>취소</button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {!kiprisKeySaved && !kiprisKey && (
                  <p style={{ fontSize: 11, color: "var(--text-light)", marginTop: 8 }}>
                    한번 저장하면 다음 방문 시 관리자 인증으로 불러옵니다. AES-256-GCM으로 암호화되어 비밀번호 없이는 복호화가 불가능합니다.
                  </p>
                )}
              </div>
              )}

              <div style={{
                background: "var(--white)", border: "1px solid var(--border)", borderRadius: 0,
                padding: 24, marginBottom: 4
              }}>
                  <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 18, fontWeight: 400, marginBottom: 4, color: "#1a1815" }}>특허 번호로 조회</div>
                  <p style={{ fontSize: 12, color: "var(--text-light)", marginBottom: 18 }}>
                    출원번호, 공개번호, 또는 등록번호를 입력하면 KIPRIS에서 서지정보·도면·해외출원을 자동으로 가져옵니다.
                  </p>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
                    <div className="form-field" style={{ minWidth: 130 }}>
                      <label>번호 유형</label>
                      <select value={patentInputType} onChange={(e) => setPatentInputType(e.target.value)}
                        style={{ padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 0, fontSize: 13, fontFamily: "'Noto Sans KR',sans-serif", outline: "none", background: "var(--white)" }}>
                        <option value="application">출원번호</option>
                        <option value="publication">공개번호</option>
                        <option value="registration">등록번호</option>
                      </select>
                    </div>
                    <div className="form-field" style={{ flex: 1, minWidth: 220 }}>
                      <label>번호 입력</label>
                      <input
                        placeholder={patentInputType === "application" ? "예: 10-2024-0012345" : patentInputType === "publication" ? "예: 10-2024-0123456" : "예: 10-2345678"}
                        value={patentInput}
                        onChange={(e) => setPatentInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleNumberSearch()}
                        style={{ padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 0, fontSize: 14, fontFamily: "'Noto Sans KR',sans-serif", outline: "none", fontWeight: 600, letterSpacing: 0.5 }}
                      />
                    </div>
                    <button
                      onClick={handleNumberSearch}
                      disabled={smkLoading}
                      style={{
                        padding: "10px 28px", background: smkLoading ? "var(--text-light)" : "#6B1D2E",
                        color: "#fff", border: "none", fontSize: 11, fontWeight: 600,
                        cursor: smkLoading ? "not-allowed" : "pointer", fontFamily: "var(--font-head)",
                        transition: "all .2s", height: 42, letterSpacing: 2, textTransform: "uppercase"
                      }}
                    >
                      조회
                    </button>
                  </div>
                </div>

              {/* Step-by-step Loading */}
              {smkLoading && (
                <div style={{ marginTop: 28, background: "var(--white)", borderRadius: 0, border: "1px solid var(--border)", padding: 24 }}>
                  <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
                    {[
                      { key: "kipris-bib", icon: "🔍", label: "서지정보" },
                      { key: "kipris-family", icon: "🌐", label: "해외출원" },
                      { key: "ai", icon: "🤖", label: "AI 분석" },
                      { key: "figures", icon: "🖼️", label: "도면 추출" },
                      { key: "merge", icon: "✨", label: "결과 병합" },
                    ].map((step, i) => {
                      const steps = ["kipris-bib", "kipris-family", "ai", "figures", "merge"];
                      const currentIdx = steps.indexOf(loadingStep);
                      const stepIdx = steps.indexOf(step.key);
                      const isDone = stepIdx < currentIdx;
                      const isCurrent = step.key === loadingStep;
                      return (
                        <div key={step.key} style={{
                          flex: 1, textAlign: "center",
                          position: "relative"
                        }}>
                          <div style={{
                            width: 40, height: 40, borderRadius: "50%", margin: "0 auto 6px",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 18,
                            background: isDone ? "#f0f5f1" : isCurrent ? "var(--dark)" : "var(--ivory)",
                            border: isCurrent ? "2px solid #6B1D2E" : "2px solid transparent",
                            transition: "all .3s"
                          }}>
                            {isDone ? "✓" : step.icon}
                          </div>
                          <div style={{
                            fontSize: 11, fontWeight: isCurrent ? 700 : 500,
                            color: isCurrent ? "var(--dark)" : isDone ? "#2d5a3e" : "var(--text-light)"
                          }}>
                            {step.label}
                          </div>
                          {isCurrent && (
                            <div style={{ marginTop: 4 }}>
                              <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2, margin: "0 auto" }} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ textAlign: "center", fontSize: 13, color: "var(--text-mid)" }}>
                    {loadingStep === "ai" && "Claude AI가 명세서를 분석하여 SMK를 작성 중입니다..."}
                    {loadingStep === "figures" && "KIPRIS 전문에서 도면 정보를 추출하고 있습니다..."}
                    {loadingStep === "kipris-bib" && "KIPRIS에서 특허 서지정보를 조회하고 있습니다..."}
                    {loadingStep === "kipris-family" && "KIPRIS에서 해외 패밀리특허를 검색하고 있습니다..."}
                    {loadingStep === "merge" && "모든 데이터를 병합하고 있습니다..."}
                  </div>
                </div>
              )}

              {/* SMK Result */}
              {smkData && !smkLoading && (
                <div className="smk-result">
                  <div className="smk-card">
                    <div className="smk-header">
                      <h3>SMK 자동 생성 결과</h3>
                      <span>제니스특허법률사무소{smkData.kiprisLinked ? " · KIPRIS 연동" : ""}</span>
                    </div>
                    <div className="smk-tabs">
                      <button className={`smk-tab ${smkTab === "smk" ? "active" : ""}`} onClick={() => setSmkTab("smk")}>
                        📋 SMK 내용
                      </button>
                      <button className={`smk-tab ${smkTab === "legal" ? "active" : ""}`} onClick={() => setSmkTab("legal")}>
                        ⚖️ 특허 법률현황
                      </button>
                      <button className={`smk-tab ${smkTab === "pdf" ? "active" : ""}`} onClick={() => setSmkTab("pdf")}>
                        📄 명세서 전문
                      </button>
                    </div>
                    {smkTab === "smk" ? (
                      <div className="smk-body">
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                          <div className="info-item"><div className="info-label">기술명</div><div className="info-value">{smkData.title}</div></div>
                          <div className="info-item"><div className="info-label">기술 분야</div><div className="info-value">{smkData.field}</div></div>
                          <div className="info-item"><div className="info-label">TRL</div><div className="info-value">Level {smkData.trl}</div></div>
                          <div className="info-item"><div className="info-label">특허번호</div><div className="info-value">{smkData.patentNo}</div></div>
                          <div className="info-item"><div className="info-label">발명자</div><div className="info-value">{smkData.inventor}</div></div>
                          <div className="info-item"><div className="info-label">출원기관</div><div className="info-value">{smkData.org}</div></div>
                        </div>
                        <div className="smk-field"><label>기술 개요</label><p>{smkData.summary}</p></div>
                        <div className="smk-field"><label>핵심 기술 내용</label><p>{smkData.core}</p></div>
                        <div className="smk-field"><label>특징 및 장점</label><p>{smkData.advantage}</p></div>
                        <div className="smk-field"><label>활용 분야</label><p>{smkData.application}</p></div>
                        <div className="smk-field"><label>기대 효과</label><p>{smkData.effect}</p></div>
                        <div className="smk-field">
                          <label>핵심 키워드</label>
                          <div className="tags">
                            {(smkData.keywords || []).map((k, i) => <span key={i} className="tag">{k}</span>)}
                          </div>
                        </div>

                        {/* 도면 */}
                        {(() => {
                          const figsWithImg = (smkData?.figures || []).filter(f => f && f.imageUrl);
                          if (figsWithImg.length === 0) return null;
                          return (
                            <div className="smk-field">
                              <label>도면</label>
                              <div className="figures-grid" style={{ marginTop: 8 }}>
                                {figsWithImg.map((fig, i) => (
                                  <div key={i} className="figure-card">
                                    <div className="figure-thumb">
                                      <img src={fig.imageUrl} alt={fig.title} onError={(e) => { e.target.parentElement.style.display = "none"; }} />
                                    </div>
                                    <div className="figure-info">
                                      <div className="figure-title">{fig.title}</div>
                                      {fig.desc && <div className="figure-desc">{fig.desc}</div>}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                        <button className="smk-register-btn" onClick={openCategoryConfirm}>
                          플랫폼 등록 신청
                        </button>
                        <p style={{ textAlign: "center", fontSize: 11, color: "var(--text-light)", marginTop: 8 }}>
                          * /admin 에서 먼저 로그인한 후 이 버튼을 눌러주세요. 등록된 특허는 메인 페이지에 즉시 공개됩니다.
                        </p>
                      </div>
                    ) : smkTab === "legal" ? (
                      <div className="smk-body">
                        {/* 특허 법률현황 — KIPRIS 데이터 */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                          <div className="info-item">
                            <div className="info-label">출원번호</div>
                            <div className="info-value">{smkData.patentNo}</div>
                          </div>
                          <div className="info-item">
                            <div className="info-label">출원일</div>
                            <div className="info-value">{smkData.filingDate || "-"}</div>
                          </div>
                          <div className="info-item">
                            <div className="info-label">심사 현황</div>
                            <div className="info-value">
                              <span className={`exam-badge ${smkData.examStatus === "등록완료" ? "registered" : "reviewing"}`}>
                                <span className="dot" />
                                {smkData.examStatus}
                              </span>
                            </div>
                          </div>
                          <div className="info-item">
                            <div className="info-label">등록번호</div>
                            <div className="info-value">{smkData.registrationNumber || "-"}</div>
                          </div>
                          {smkData.registrationDate && (
                            <div className="info-item">
                              <div className="info-label">등록일</div>
                              <div className="info-value">{smkData.registrationDate}</div>
                            </div>
                          )}
                        </div>

                        {/* 해외출원 현황 */}
                        <div style={{
                          background: "var(--ivory)", borderRadius: 0, padding: 20, marginBottom: 16
                        }}>
                          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                            🌐 해외 출원 현황
                            {smkData.kiprisLinked && (
                              <span style={{ fontSize: 10, background: "#f0f5f1", color: "#2d5a3e", padding: "2px 8px", borderRadius: 0, fontWeight: 600 }}>
                                KIPRIS 자동 조회
                              </span>
                            )}
                          </div>
                          {smkData.overseas && smkData.overseas.length > 0 ? (
                            <>
                              <div className="overseas-flags" style={{ gap: 6, marginBottom: 12 }}>
                                {smkData.overseas.map((c, i) => (
                                  <span key={i} className="overseas-flag" style={{ padding: "4px 12px", fontSize: 12 }}>{c}</span>
                                ))}
                              </div>
                              {smkData.overseasDetail && smkData.overseasDetail.length > 0 && (
                                <div style={{ fontSize: 12, color: "var(--text-mid)", lineHeight: 1.8 }}>
                                  {smkData.overseasDetail.map((f, i) => (
                                    <div key={i}>
                                      <span style={{ fontWeight: 600 }}>{f.countryCode}</span>
                                      {f.countryName && <span> ({f.countryName})</span>}
                                      {f.applicationNo && <span> — {f.applicationNo}</span>}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </>
                          ) : (
                            <p style={{ fontSize: 13, color: "var(--text-light)" }}>
                              {smkData.kiprisLinked
                                ? "해외 패밀리특허가 검색되지 않았습니다. (국내 출원만 확인됨)"
                                : "KIPRIS API 키를 입력하면 해외 출원 현황이 자동으로 조회됩니다."}
                            </p>
                          )}
                        </div>

                        {!smkData.kiprisLinked && (
                          <div style={{
                            background: "#faf0f2", border: "1px solid #e8d0d5", borderRadius: 0,
                            padding: 14, fontSize: 12, color: "#6B1D2E", lineHeight: 1.6
                          }}>
                            💡 KIPRIS API 키가 입력되지 않아 심사현황·해외출원 조회를 건너뛰었습니다.
                            상단에 data.go.kr 인증키를 입력 후 다시 조회하면 자동으로 연동됩니다.
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        {smkData?.fullTextXml ? (
                          <div style={{
                            maxHeight: 500, overflowY: "auto", padding: "20px 24px",
                            border: "1px solid var(--border)", background: "var(--white)",
                            fontSize: 13, lineHeight: 1.9, color: "var(--text-mid)",
                            fontFamily: "'Noto Sans KR', sans-serif"
                          }}>
                            {smkData.fullTextXml.split('\n').map((line, i) => {
                              const trimmed = line.trim();
                              if (!trimmed) return <br key={i} />;
                              // 섹션 제목 (기술분야, 발명의 내용, 도면의 간단한 설명, 청구항 등)
                              const isSection = /^(\[|【)?.*(기술\s*분야|배경\s*기술|발명의\s*(내용|배경)|해결하려는\s*과제|과제의\s*해결|발명의\s*효과|도면의\s*간단한\s*설명|발명을\s*실시하기|실시예|청구의\s*범위|산업상\s*이용)/.test(trimmed);
                              const isFigRef = /^\[?\s*도\s*\d+/.test(trimmed);
                              const isClaim = /^\[?\s*청구항\s*\d+/.test(trimmed);
                              if (isSection) return (
                                <div key={i} style={{ fontWeight: 700, color: "var(--dark)", fontSize: 14, marginTop: 18, marginBottom: 6, borderBottom: "1px solid var(--border)", paddingBottom: 4 }}>
                                  {trimmed}
                                </div>
                              );
                              if (isFigRef) return (
                                <div key={i} style={{ color: "#6B1D2E", fontWeight: 600, marginTop: 4 }}>{trimmed}</div>
                              );
                              if (isClaim) return (
                                <div key={i} style={{ fontWeight: 600, color: "var(--dark)", marginTop: 10 }}>{trimmed}</div>
                              );
                              return <p key={i} style={{ margin: "2px 0" }}>{trimmed}</p>;
                            })}
                          </div>
                        ) : pdfUrl ? (
                          <>
                            <div style={{ marginBottom: 10, textAlign: "right" }}>
                              <a
                                href={pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  display: "inline-block",
                                  padding: "7px 16px",
                                  fontSize: 11,
                                  fontWeight: 600,
                                  letterSpacing: 1.5,
                                  textTransform: "uppercase",
                                  color: "#6B1D2E",
                                  border: "1px solid #6B1D2E",
                                  textDecoration: "none",
                                  fontFamily: "var(--font-head)",
                                  transition: "all .2s",
                                }}
                              >
                                🔗 새 탭에서 원문 PDF 열기
                              </a>
                            </div>
                            <iframe src={pdfUrl} className="pdf-viewer" title="Patent PDF" />
                          </>
                        ) : (
                          <div className="pdf-viewer" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-light)", fontSize: 13 }}>
                            전문 파일이 없습니다. 공개 또는 등록되지 않은 출원일 수 있습니다.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ─── PROCESS PAGE (이전 절차 · 심화) ─── */}
          {page === "process" && (
            <div>
              {/* 1. Page Hero */}
              <div className="sec-hero">
                <div className="eyebrow">Technology Transfer Process</div>
                <h2>구상에서 계약까지,<br/>평균 3~6개월.<span className="pending-badge">사무소 확정 필요 · 실 소요 기간</span></h2>
                <p className="sec-sub">
                  Z-IPValue의 기술이전 절차는 다섯 단계로 구성됩니다. 등록부터 계약 체결까지,
                  각 단계에서 보유자·수요기업·사무소가 각자의 역할을 수행하며 평균 3~6개월 안에 완결됩니다.
                </p>
              </div>

              {/* 2. 5단계 타임라인 (확장) */}
              <div className="sec">
                <h3 className="sec-title">단계별 상세</h3>
                <p className="sec-desc">각 단계마다 소요 기간, 담당자, 결과물, 사용자가 해야 할 일과 사무소가 처리하는 일을 분리하여 안내합니다.</p>
                <div className="process-timeline">
                  <div className="process-line" />
                  {[
                    {
                      num: 1, title: "기술 등록", color: "#6B1D2E",
                      duration: "신청 후 3~5영업일",
                      output: "플랫폼 게시 페이지 · 공개 요약서",
                      userAction: "특허번호, 간단한 사업화 희망 조건을 신청 폼에 입력",
                      officeAction: "변리사 검토 · KIPRIS 서지정보 수집 · 공개 요약서 작성 · 플랫폼 게시",
                      roles: [{ label: "보유자", cls: "role-holder" }, { label: "변리사", cls: "role-attorney" }]
                    },
                    {
                      num: 2, title: "기술 탐색 · 관심 표현", color: "#8a2e42",
                      duration: "상시",
                      output: "매입 의사 타진서 · 1차 문의 접수",
                      userAction: "수요기업이 플랫폼에서 관심 기술을 선정하여 매입 의사 타진 폼 작성",
                      officeAction: "접수된 의사 타진서를 보유자에게 전달 · 양측 1차 적합성 검토",
                      roles: [{ label: "수요기업", cls: "role-buyer" }]
                    },
                    {
                      num: 3, title: "NDA 체결 · 기술 실사", color: "#1a1815",
                      duration: "2~4주",
                      output: "NDA 계약서 · 실사 리포트(선택)",
                      userAction: "보유자·수요기업 각자 NDA 서명 · 수요기업은 추가 자료 요청 또는 실사 요청",
                      officeAction: "NDA 양식 제공 · 상세 기술 자료 공개 범위 조율 · 필요시 실사 조력",
                      roles: [{ label: "보유자", cls: "role-holder" }, { label: "수요기업", cls: "role-buyer" }, { label: "변리사", cls: "role-attorney" }]
                    },
                    {
                      num: 4, title: "조건 협상", color: "#2a2520",
                      duration: "4~8주",
                      output: "합의안 · Term Sheet",
                      userAction: "거래 형태(매각·라이선스·기술지도), 대가, 로열티율, 기술지원 범위 등을 상호 제시",
                      officeAction: "협상 중재 · Term Sheet 작성 · 공정가격 레퍼런스 제공",
                      roles: [{ label: "보유자", cls: "role-holder" }, { label: "수요기업", cls: "role-buyer" }, { label: "변리사", cls: "role-attorney" }]
                    },
                    {
                      num: 5, title: "계약 체결 · 기술이전", color: "#3a3530",
                      duration: "2~4주",
                      output: "본계약서 · 특허권 이전 등록 또는 실시권 설정 등록",
                      userAction: "본계약서 검토 · 서명 · 대금 지급 또는 로열티 지급 개시",
                      officeAction: "본계약서 작성 · 특허청 권리이전 등록 또는 실시권 설정 등록 대리",
                      roles: [{ label: "보유자", cls: "role-holder" }, { label: "수요기업", cls: "role-buyer" }, { label: "변리사", cls: "role-attorney" }]
                    },
                  ].map((step) => (
                    <div key={step.num} className="process-step">
                      <div className="step-num" style={{ background: step.color }}>{step.num}</div>
                      <div className="step-content">
                        <h3>{step.title}</h3>
                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
                          <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "var(--text-light)", padding: "3px 8px", background: "var(--ivory)" }}>
                            ⏱ {step.duration}
                          </span>
                          <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "var(--text-light)", padding: "3px 8px", background: "var(--ivory)" }}>
                            📄 결과물: {step.output}
                          </span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 14 }}>
                          <div>
                            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "var(--text-mid)", marginBottom: 6 }}>
                              사용자 액션
                            </div>
                            <p style={{ fontSize: 12.5, color: "var(--text-mid)", lineHeight: 1.65, margin: 0 }}>{step.userAction}</p>
                          </div>
                          <div>
                            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: "var(--oxblood)", marginBottom: 6 }}>
                              사무소 액션
                            </div>
                            <p style={{ fontSize: 12.5, color: "var(--text-mid)", lineHeight: 1.65, margin: 0 }}>{step.officeAction}</p>
                          </div>
                        </div>
                        <div className="step-roles">
                          {step.roles.map((r, i) => (
                            <span key={i} className={`role-badge ${r.cls}`}>{r.label}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. 역할 분담 매트릭스 */}
              <div className="sec">
                <h3 className="sec-title">역할 분담 매트릭스</h3>
                <p className="sec-desc">각 단계에서 세 주체가 무엇을 맡는지 한눈에 봅니다.</p>
                <table className="role-matrix">
                  <thead>
                    <tr>
                      <th></th>
                      <th>1. 등록</th>
                      <th>2. 탐색</th>
                      <th>3. NDA·실사</th>
                      <th>4. 협상</th>
                      <th>5. 계약</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th>기술 보유자</th>
                      <td>신청 · 자료 제공</td>
                      <td>관심 표현 접수</td>
                      <td>NDA 서명 · 자료 공개</td>
                      <td>조건 제시 · 수락 판단</td>
                      <td>본계약 서명 · 권리 이전</td>
                    </tr>
                    <tr>
                      <th>수요 기업</th>
                      <td>—</td>
                      <td>탐색 · 매입 의사 타진</td>
                      <td>NDA 서명 · 실사 요청</td>
                      <td>조건 제시 · 협상</td>
                      <td>본계약 서명 · 대금 지급</td>
                    </tr>
                    <tr>
                      <th>사무소 (변리사)</th>
                      <td>검토 · 게시 · 공개 요약</td>
                      <td>타진서 전달 · 조율</td>
                      <td>NDA 작성 · 실사 조력</td>
                      <td>Term Sheet · 가격 레퍼런스</td>
                      <td>본계약 · 특허청 등록 대리</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 4. 거래 형태 가이드 — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>거래 형태<br/>가이드</h3>
                  <p className="iz-sub">대표적인 세 가지 거래 형태와 각 형태가 유리한 상황을 나란히 둡니다.</p>
                </div>
                <div className="iz-split-right">
                  <div className="deal-grid">
                    <div className="deal-card">
                      <div>
                        <div className="dc-label">Assignment</div>
                        <h4>매각 (양도)</h4>
                      </div>
                      <div>
                        <p className="dc-body">특허권 자체를 완전히 넘기는 거래입니다. 보유자는 일시에 대가를 받고 기술에서 손을 떼며, 수요기업은 해당 특허에 대한 모든 권리를 획득합니다.</p>
                        <div className="dc-meta"><strong>유리한 상황</strong>보유 기관이 비핵심 기술을 정리하려는 경우 · 수요기업이 독점적 사업화를 원하는 경우</div>
                      </div>
                    </div>
                    <div className="deal-card">
                      <div>
                        <div className="dc-label">Exclusive License</div>
                        <h4>전용실시권</h4>
                      </div>
                      <div>
                        <p className="dc-body">특정 기업에 특허를 배타적으로 사용할 권리를 줍니다. 보유자는 소유권을 유지하면서 로열티를 받고, 수요기업은 사실상 독점 지위를 확보합니다.</p>
                        <div className="dc-meta"><strong>유리한 상황</strong>보유자가 기술과 로열티를 함께 원하는 경우 · 수요기업이 시장 선점을 노리는 경우</div>
                      </div>
                    </div>
                    <div className="deal-card">
                      <div>
                        <div className="dc-label">Non-exclusive License</div>
                        <h4>통상실시권</h4>
                      </div>
                      <div>
                        <p className="dc-body">여러 기업에 비배타적으로 특허 사용권을 줍니다. 보유자는 다수로부터 로열티를 받고, 수요기업은 상대적으로 저렴한 비용으로 기술을 활용합니다.</p>
                        <div className="dc-meta"><strong>유리한 상황</strong>기술이 광범위하게 활용 가능한 경우 · 수요기업이 핵심 기술은 아니지만 필요한 경우</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. FAQ — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>자주 묻는<br/>질문</h3>
                  <p className="iz-sub">
                    거래를 검토하실 때 자주 받는 질문입니다. 답변은 플랫폼 운영 정책 및 사무소 확정 후 업데이트됩니다.
                    <span className="pending-badge">사무소 확정 필요 · 답변</span>
                  </p>
                </div>
                <div className="iz-split-right">
                  <div className="faq-list">
                    {[
                      { q: "매각과 라이선스 중 어느 쪽이 유리한가요?", a: "[사무소 확정 필요] 기술의 핵심성, 보유 기관의 기술 포트폴리오, 수요기업의 전략에 따라 다릅니다. 매각은 일시 현금화, 라이선스는 지속 수익 확보에 유리합니다." },
                      { q: "로열티율의 상한은 어떻게 결정되나요?", a: "[사무소 확정 필요] 기술 분야와 시장 규모에 따라 일반적으로 매출의 2~10% 범위에서 결정됩니다. 본 플랫폼은 유사 거래 레퍼런스를 제공하여 협상을 지원합니다." },
                      { q: "특허권이 공유 상태인데 거래 가능한가요?", a: "[사무소 확정 필요] 공유 특허권자 전원의 동의가 필요합니다. 사무소가 공유권자 간 합의서 작성을 지원합니다." },
                      { q: "해외 특허 거래도 가능한가요?", a: "[사무소 확정 필요] 국내외 특허 모두 등록 가능합니다. 해외 특허의 경우 현지 법률 검토를 위해 해외 파트너 네트워크를 활용합니다." },
                      { q: "거래 진행 중에 특허가 소멸되면 어떻게 되나요?", a: "[사무소 확정 필요] 존속기간 만료, 연차료 미납 등으로 소멸되면 거래는 자동 종료됩니다. 거래 진행 중에는 사무소가 특허 유효성을 모니터링합니다." },
                      { q: "기술 실사 비용은 누가 부담하나요?", a: "[사무소 확정 필요] 일반적으로 수요기업이 부담합니다. 보유자가 사업화 자료를 사전 준비한 경우 간이 실사로 대체되기도 합니다." },
                    ].map((item, i) => (
                      <div key={i} className={`faq-item ${faqOpen === i ? "open" : ""}`}>
                        <button className="faq-q" onClick={() => setFaqOpen(faqOpen === i ? null : i)}>
                          {item.q}
                          <span className="faq-icon">+</span>
                        </button>
                        <div className="faq-a">
                          <p>{item.a}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 6. 실제 거래 사례 — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>실제<br/>거래 사례</h3>
                  <p className="iz-sub">
                    사무소가 지원한 대표 거래 사례입니다. 당사자 익명 처리 후 공개합니다.
                    <span className="pending-badge">사무소 확정 필요 · 사례 1~3건</span>
                  </p>
                </div>
                <div className="iz-split-right">
                  <div className="pending-block">
                    <strong>콘텐츠 작성 대기 중</strong>
                    사무소 측에서 공개 가능한 거래 사례 1~3건(기술 분야 · 거래 형태 · 소요 기간 · 거래 의미)을 제공해주시면 이 자리에 사례 형태로 삽입합니다.
                  </div>
                </div>
              </div>

              {/* 7. CTA */}
              <div className="sec">
                <div className="cta-band">
                  <div>
                    <h3>준비되셨다면,<br/>다음 단계로.</h3>
                    <p>보유 기술 등록을 신청하거나, 거래 상담을 요청할 수 있습니다.</p>
                  </div>
                  <div className="cta-band-row">
                    <button className="cta-band-btn primary" onClick={() => setPage("upload")}>특허 등록 신청</button>
                    <button className="cta-band-btn ghost" onClick={() => setPage("contact")}>문의하기 →</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── ABOUT PAGE (플랫폼 소개) · ipzenith editorial 레이아웃 ─── */}
          {page === "about" && (
            <div>
              {/* 1. Page Hero */}
              <div className="sec-hero">
                <div className="eyebrow">About Zenith Value</div>
                <h2>검증된 기술을,<br/>신뢰 가능한 거래로.</h2>
                <p className="sec-sub">
                  Z-IPValue는 제니스특허법률사무소가 운영하는 기술이전 전문 플랫폼입니다.
                  대학·공공연구기관·병원이 보유한 유망 특허를, 사업화를 준비하는 기업과 투자자에게 연결합니다.
                </p>
              </div>

              {/* 2. 3가치 — asymmetric editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>Z-IPValue를<br/>떠받치는 세 축</h3>
                  <p className="iz-sub">마켓플레이스 이상의 역할을 하기 위해, 다음 세 축으로 플랫폼을 운영합니다.</p>
                </div>
                <div className="iz-split-right">
                  <div className="iz-row">
                    <div className="iz-label">엄선된 기술</div>
                    <h4>사업화 가능성을 사전 검증합니다</h4>
                    <p>심의위원 경력의 변리사가 기술의 본질과 시장성을 직접 평가한 뒤, 1차 검증을 통과한 특허만 플랫폼에 올립니다. 숫자를 늘리기보다, 신호를 지킵니다.</p>
                  </div>
                  <div className="iz-row">
                    <div className="iz-label">법무 기반 신뢰</div>
                    <h4>거래 이후까지 법률적으로 뒷받침합니다</h4>
                    <p>제니스특허법률사무소가 전 과정을 책임집니다. NDA 체결부터 계약 완료, 권리 이전 등록까지 리스크 관리와 분쟁 예방이 플랫폼 안에서 처리됩니다.</p>
                  </div>
                  <div className="iz-row">
                    <div className="iz-label">End-to-End 지원</div>
                    <h4>단일 창구에서 거래가 완결됩니다</h4>
                    <p>단순 매칭에서 끝나지 않습니다. 기술 실사, 조건 협상, 계약서 작성, 특허권 이전 또는 실시권 설정까지 — 각 단계마다 외부 조력자를 찾을 필요가 없습니다.</p>
                  </div>
                </div>
              </div>

              {/* 3. 왜 Z-IPValue — 플랫 compare */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>왜 Z-IPValue 인가</h3>
                  <p className="iz-sub">
                    기존 기술거래 채널이 겪어온 한계와 Z-IPValue가 선택한 접근 방식을 나란히 둡니다.
                    <span className="pending-badge">사무소 확정 필요 · 비교 대상 명기 여부</span>
                  </p>
                </div>
                <div className="iz-split-right">
                  <div className="compare">
                    <div className="compare-col limit">
                      <h4>기존 거래소의 한계</h4>
                      <ul>
                        <li>기술 설명이 요약에 그쳐, 실제 사업화 가능성 판단이 어렵습니다.</li>
                        <li>거래 이후 법률 리스크 관리가 보유자·수요자 각자의 몫으로 남습니다.</li>
                        <li>매칭 이후 실사·협상·계약 단계마다 외부 조력자를 따로 찾아야 합니다.</li>
                        <li>가격 산정 기준이 불투명하여, 거래 결렬이 잦습니다.</li>
                      </ul>
                    </div>
                    <div className="compare-col us">
                      <h4>Z-IPValue 의 접근</h4>
                      <ul>
                        <li>심의위원 경력의 변리사가 등록 전 기술 가치와 시장성을 사전 평가합니다.</li>
                        <li>NDA·계약·권리이전까지 사무소가 법률적 관리 주체로 끝까지 함께합니다.</li>
                        <li>탐색부터 계약까지 단일 창구에서 처리되어 거래 완결성이 높아집니다.</li>
                        <li>공정 거래 가격 산정 기준을 사전에 제시하여, 협상 효율을 끌어올립니다.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. 운영 사무소 — full-bleed photo + oxblood panel */}
              <div className="iz-feature">
                <div
                  className="iz-feature-photo"
                  style={{ backgroundImage: "url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1600&q=80&fm=jpg&auto=format&fit=crop')" }}
                />
                <div className="iz-feature-panel">
                  <div style={{ fontSize: 11, letterSpacing: 2.5, color: "var(--gold-light)", marginBottom: 20, fontWeight: 600, textTransform: "uppercase" }}>
                    Operating Office
                  </div>
                  <h3>제니스특허법률사무소가<br/>직접 운영합니다</h3>
                  <p className="iz-feature-lead">
                    Z-IPValue는 2003년 설립된 제니스특허법률사무소가 설계·운영합니다.
                    특허·상표·디자인의 출원·심판·소송과 기술사업화 자문을 수행해온 종합 지식재산 로펌입니다.
                  </p>
                  <div className="iz-feature-item">
                    <div className="iz-feature-sub">업력</div>
                    <h4>Since 2003</h4>
                    <p>국내 지식재산 업무는 물론 국외 다양한 IP 업무를 함께 수행해왔습니다.</p>
                  </div>
                  <div className="iz-feature-item">
                    <div className="iz-feature-sub">공식 심의위원 자격</div>
                    <h4>코스닥 기술특례상장 · 보건신기술(NET) · 창업사업</h4>
                    <p>정부 주요 프로그램의 공식 심의위원으로 활동하며, 평가 기준을 현장에 녹여냅니다.</p>
                  </div>
                  <div className="iz-feature-item">
                    <div className="iz-feature-sub">네트워크</div>
                    <h4>국내외 파트너 <span className="pending-badge" style={{ background:'rgba(255,255,255,.14)', color:'var(--gold-light)', border:'1px solid rgba(255,255,255,.3)' }}>사무소 확정</span></h4>
                    <p>해외 특허 거래의 경우 현지 법률 검토를 위해 해외 파트너 네트워크를 활용합니다.</p>
                  </div>
                  <a
                    href="https://ipzenith.com" target="_blank" rel="noopener"
                    style={{ marginTop: 32, color: "var(--gold-light)", fontSize: 13, fontWeight: 600, letterSpacing: .5, textDecoration: "none", borderBottom: "1px solid var(--gold-light)", paddingBottom: 3, display: "inline-flex", alignItems: "center", gap: 8, alignSelf: "flex-start" }}
                  >
                    사무소 홈페이지에서 더 보기 →
                  </a>
                </div>
              </div>

              {/* 5. 운영 원칙 — asymmetric editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>플랫폼 운영<br/>원칙</h3>
                  <p className="iz-sub">Z-IPValue가 흔들리지 않도록, 아래 네 가지를 운영 원칙으로 둡니다.</p>
                </div>
                <div className="iz-split-right">
                  <div className="principle">
                    <h4>등록 기준</h4>
                    <p>특허권이 유효하게 존속 중이고, 사업화 가능성 평가를 통과한 기술만 게시합니다. 분쟁 중이거나 존속기간이 임박한 특허는 등록되지 않습니다.</p>
                  </div>
                  <div className="principle">
                    <h4>검증 프로세스</h4>
                    <p>등록 신청이 들어오면 변리사 검토 → 기술 분야 심사 → 시장성 간이 평가 순으로 사전 검증합니다. 상세 가치평가는 거래 협상 단계에서 별도 수행합니다.</p>
                  </div>
                  <div className="principle">
                    <h4>중립성 보장</h4>
                    <p>보유자와 수요자 어느 한쪽의 이익에 치우치지 않습니다. 사무소는 양측에 동등한 법적 지원을 제공하며, 이해 상충이 발생하는 거래는 제3자 변리사를 선임합니다.</p>
                  </div>
                  <div className="principle">
                    <h4>비밀유지 원칙</h4>
                    <p>공개 전 특허 정보, 거래 조건, 양 당사자 정보는 등록 시점부터 NDA 체결 전까지 엄격히 관리됩니다. 공개 범위는 보유자가 단계별로 지정할 수 있습니다.</p>
                  </div>
                </div>
              </div>

              {/* 6. 숫자로 보는 플랫폼 */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>숫자로 보는<br/>플랫폼</h3>
                  <p className="iz-sub">
                    플랫폼 운영 현황을 공개합니다. 수치는 정기 업데이트됩니다.
                    <span className="pending-badge">사무소 확정 필요 · 실데이터</span>
                  </p>
                </div>
                <div className="iz-split-right">
                  <div className="stats-strip">
                    <div className="stat-cell">
                      <div className="sv pending">—</div>
                      <div className="sl">등록 기술</div>
                    </div>
                    <div className="stat-cell">
                      <div className="sv pending">—</div>
                      <div className="sl">거래 완료</div>
                    </div>
                    <div className="stat-cell">
                      <div className="sv pending">—</div>
                      <div className="sl">참여 기관</div>
                    </div>
                    <div className="stat-cell">
                      <div className="sv pending">—</div>
                      <div className="sl">평균 소요 기간</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 7. 하단 CTA */}
              <div className="sec">
                <div className="cta-band">
                  <div>
                    <h3>지금 플랫폼을<br/>둘러보세요</h3>
                    <p>등록된 기술을 열람하거나, 보유 기술 등록 상담을 바로 신청할 수 있습니다.</p>
                  </div>
                  <div className="cta-band-row">
                    <button className="cta-band-btn primary" onClick={() => setPage("browse")}>등록 기술 보기</button>
                    <button className="cta-band-btn ghost" onClick={() => setPage("contact")}>등록 상담 신청 →</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── CONTACT PAGE (문의하기) ─── */}
          {page === "contact" && (
            <div>
              {/* 1. Page Hero */}
              <div className="sec-hero">
                <div className="eyebrow">Contact</div>
                <h2>지금 담당자와<br/>연결됩니다.</h2>
                <p className="sec-sub">
                  기술 매입·라이선스 상담, 플랫폼 등록 상담, 그 외 어떤 문의든 아래에서 접수해주세요.
                  영업시간 기준 담당자가 확인 후 회신 드립니다.
                </p>
              </div>

              {/* 2. 문의 유형 분기 — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>문의 유형을<br/>선택해주세요</h3>
                  <p className="iz-sub">선택한 유형에 따라 담당자가 배정됩니다. 유형을 결정하기 어려우면 '그 외'를 선택하세요.</p>
                </div>
                <div className="iz-split-right">
                  <div className="cat-grid">
                    {[
                      { k: "buy", icon: "💰", title: "기술 매입·라이선스", desc: "등록된 기술을 매입하거나 실시권을 획득하고 싶은 수요 기업·투자자용" },
                      { k: "register", icon: "📥", title: "특허 등록 상담", desc: "보유 특허를 플랫폼에 등록하거나, 등록 전 가치 평가가 필요한 기관용" },
                      { k: "etc", icon: "💬", title: "그 외 (언론·제휴·일반)", desc: "언론 취재, 제휴 제안, 기타 문의 등 위 두 유형에 속하지 않는 경우" },
                    ].map(c => (
                      <button
                        key={c.k}
                        className={`cat-card ${contactForm.category === c.k ? "active" : ""}`}
                        onClick={() => setContactForm({ ...contactForm, category: c.k })}
                      >
                        <div className="cc-icon">{c.icon}</div>
                        <h4>{c.title}</h4>
                        <p>{c.desc}</p>
                        <span className="cc-arrow">→</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. 문의 폼 — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>문의<br/>내용</h3>
                  <p className="iz-sub">폼 제출 시 제니스특허법률사무소({FIRM_EMAIL})로 이메일이 발송됩니다.</p>
                </div>
                <div className="iz-split-right">
                <div className="app-form">
                  <div className="ff-row">
                    <div>
                      <label>문의 유형</label>
                      <select value={contactForm.category} onChange={e => setContactForm({ ...contactForm, category: e.target.value })}>
                        <option value="">선택해주세요</option>
                        <option value="buy">기술 매입·라이선스 상담</option>
                        <option value="register">특허 등록 상담</option>
                        <option value="etc">그 외 (언론·제휴·일반)</option>
                      </select>
                    </div>
                    <div>
                      <label>소속</label>
                      <input placeholder="회사명 · 기관명 (선택)" value={contactForm.org} onChange={e => setContactForm({ ...contactForm, org: e.target.value })} />
                    </div>
                  </div>
                  <div className="ff-row">
                    <div>
                      <label>성명 <span className="req">*</span></label>
                      <input placeholder="담당자 성명" value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} />
                    </div>
                    <div>
                      <label>연락처 <span className="req">*</span></label>
                      <input placeholder="이메일 또는 전화번호" value={contactForm.contact} onChange={e => setContactForm({ ...contactForm, contact: e.target.value })} />
                    </div>
                  </div>
                  <div className="ff-row single">
                    <div>
                      <label>문의 내용 <span className="req">*</span></label>
                      <textarea placeholder="문의하실 내용을 자세히 작성해주세요. 매입·라이선스 상담의 경우 관심 기술의 특허번호를 포함해주시면 회신이 빨라집니다." value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} />
                    </div>
                  </div>
                  <div className="ff-agree">
                    <input type="checkbox" checked={contactForm.agree} onChange={e => setContactForm({ ...contactForm, agree: e.target.checked })} id="contact-agree" />
                    <label htmlFor="contact-agree" style={{ margin: 0, fontSize: 12.5, letterSpacing: 0, textTransform: "none", fontWeight: 400, color: "var(--text-mid)" }}>
                      본 문의 접수 및 회신 목적으로 개인정보(성명 · 연락처 · 소속)를 수집·이용하는 것에 동의합니다. 회신 완료 후 1년간 보관 후 파기됩니다.
                    </label>
                  </div>
                  <button className="ff-submit" onClick={submitContact}>📧 문의 접수</button>
                </div>
                </div>
              </div>

              {/* 4. 대안 연락 수단 — editorial */}
              <div className="iz-split">
                <div className="iz-split-left">
                  <h3>폼 없이<br/>바로 연결</h3>
                  <p className="iz-sub">폼이 번거로우시면 아래 경로로 직접 연락주셔도 됩니다.</p>
                </div>
                <div className="iz-split-right">
                  <div className="contact-info">
                    <div className="ci-item">
                      <div className="ci-label">대표 이메일</div>
                      <div className="ci-value"><a href={`mailto:${FIRM_EMAIL}`}>{FIRM_EMAIL}</a></div>
                    </div>
                    <div className="ci-item">
                      <div className="ci-label">대표 전화</div>
                      <div className="ci-value"><a href="tel:+8228883066">+82-2-888-3066</a></div>
                    </div>
                    <div className="ci-item">
                      <div className="ci-label">사무소 주소 <span className="pending-badge">확정 필요</span></div>
                      <div className="ci-value" style={{ fontSize: 14, color: "var(--text-light)", fontWeight: 400 }}>[주소 공개 범위 결정 후 게시]</div>
                    </div>
                    <div className="ci-item">
                      <div className="ci-label">영업시간 <span className="pending-badge">확정 필요</span></div>
                      <div className="ci-value" style={{ fontSize: 14, color: "var(--text-light)", fontWeight: 400 }}>[평일 09:00~18:00 등 확정 후 게시]</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="footer">
          <div className="footer-content">
            <div className="footer-left">
              <div className="footer-name">Zenithvalue</div>
              <div className="footer-info">
                제니스특허법률사무소 IP 거래 플랫폼<br/>
                <a href="https://z-ipvalue.com" target="_blank" rel="noopener">z-ipvalue.com</a>
                <span style={{ margin: "0 6px", color: "var(--text-lighter)" }}>·</span>
                법률 지원: <a href="https://ipzenith.com" target="_blank" rel="noopener">제니스특허법률사무소 (ipzenith.com)</a>
              </div>
            </div>
            <div className="footer-right">
              © 2026 Zenithvalue
            </div>
          </div>
        </footer>

        {/* 카테고리·거래형태 확인 모달 (플랫폼 등록 신청 시) */}
        {categoryConfirm && (
          <div className="modal-overlay" onClick={() => setCategoryConfirm(null)} style={{ zIndex: 200 }}>
            <div
              className="modal"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: 480, padding: 0 }}
            >
              <div style={{ padding: "24px 28px 0" }}>
                <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: "var(--dark)" }}>
                  플랫폼 등록 확인
                </h3>
                <p style={{ fontSize: 13, color: "var(--text-mid)", margin: "8px 0 0", lineHeight: 1.6 }}>
                  AI가 분석한 결과를 검토해주세요. 저장 전에 카테고리와 거래형태를 최종 확인할 수 있습니다.
                </p>
              </div>

              <div style={{ padding: "20px 28px", borderTop: "1px solid var(--border)", marginTop: 20 }}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--text-light)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>
                    AI 추정 분야
                  </label>
                  <div style={{ fontSize: 13, color: "var(--text-mid)", padding: "8px 12px", background: "var(--ivory)", borderRadius: 0 }}>
                    {categoryConfirm.suggested}
                  </div>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--text-light)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>
                    플랫폼 카테고리 <span style={{ color: "var(--oxblood)" }}>*</span>
                  </label>
                  <select
                    value={categoryConfirm.selected}
                    onChange={(e) => setCategoryConfirm({ ...categoryConfirm, selected: e.target.value })}
                    style={{
                      width: "100%", padding: "10px 12px", fontSize: 14,
                      border: "1px solid var(--border)", borderRadius: 0, background: "white",
                      fontFamily: "inherit", outline: "none"
                    }}
                  >
                    {["제약", "바이오", "진단", "화장료", "식품", "소재", "에너지", "환경", "AI/SW", "전자"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--text-light)", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>
                    거래형태 <span style={{ color: "var(--oxblood)" }}>*</span>
                  </label>
                  <select
                    value={categoryConfirm.dealType}
                    onChange={(e) => setCategoryConfirm({ ...categoryConfirm, dealType: e.target.value })}
                    style={{
                      width: "100%", padding: "10px 12px", fontSize: 14,
                      border: "1px solid var(--border)", borderRadius: 0, background: "white",
                      fontFamily: "inherit", outline: "none"
                    }}
                  >
                    <option value="라이선스/매각">라이선스/매각 (둘 다 가능)</option>
                    <option value="라이선스">라이선스만</option>
                    <option value="매각">매각만</option>
                  </select>
                </div>
              </div>

              <div style={{ padding: "16px 28px 24px", display: "flex", gap: 8, justifyContent: "flex-end", borderTop: "1px solid var(--border)" }}>
                <button
                  onClick={() => setCategoryConfirm(null)}
                  style={{
                    padding: "10px 20px", background: "white", color: "var(--text-mid)",
                    border: "1px solid var(--border)", fontSize: 13, cursor: "pointer",
                    fontFamily: "inherit"
                  }}
                >
                  취소
                </button>
                <button
                  onClick={saveSmkToSupabase}
                  style={{
                    padding: "10px 20px", background: "var(--oxblood)", color: "white",
                    border: "none", fontSize: 13, fontWeight: 600, cursor: "pointer",
                    fontFamily: "inherit", letterSpacing: 0.5
                  }}
                >
                  이 설정으로 저장
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Detail Modal */}
        {selectedPatent && (
          <div className="modal-overlay" onClick={() => setSelectedPatent(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                    <Badge text={selectedPatent.field} colors={fieldColors[selectedPatent.field] || { bg: "#F1F5F9", text: "#475569" }} />
                    <Badge text={selectedPatent.status} colors={statusColors[selectedPatent.status]} />
                    <span className="badge" style={{ background: "var(--ivory)", color: "var(--text-mid)", border: "1px solid var(--border)" }}>
                      {selectedPatent.type}
                    </span>
                  </div>
                  <h2 style={{ fontFamily: "'DM Serif Display',serif", fontSize: 22, fontWeight: 400 }}>{selectedPatent.title}</h2>
                </div>
                <button className="modal-close" onClick={() => setSelectedPatent(null)}>✕</button>
              </div>
              <div className="modal-body">
                {/* Compact info grid — 3 columns */}
                <div className="info-grid">
                  <div className="info-item"><div className="info-label">출원번호</div><div className="info-value">{selectedPatent.patentNo}</div></div>
                  <div className="info-item"><div className="info-label">출원일</div><div className="info-value">{selectedPatent.filingDate}</div></div>
                  <div className="info-item">
                    <div className="info-label">심사 현황</div>
                    <div className="info-value">
                      {selectedPatent.examStatus ? (
                        <span className={`exam-badge ${selectedPatent.examStatus === "등록완료" ? "registered" : "reviewing"}`}>
                          <span className="dot" />{selectedPatent.examStatus}
                        </span>
                      ) : (
                        <span style={{ fontSize: 12, color: "var(--text-light)" }}>미확인</span>
                      )}
                    </div>
                  </div>
                  <div className="info-item"><div className="info-label">발명자</div><div className="info-value">{selectedPatent.inventor}</div></div>
                  <div className="info-item"><div className="info-label">출원기관</div><div className="info-value">{selectedPatent.org}</div></div>
                  <div className="info-item"><div className="info-label">TRL</div><div className="info-value">Level {selectedPatent.trl} / 9</div></div>
                  <div className="info-item"><div className="info-label">거래형태</div><div className="info-value">{selectedPatent.type}</div></div>
                  <div className="info-item"><div className="info-label">희망가</div><div className="info-value" style={{ color: "var(--oxblood)" }}>{selectedPatent.price}</div></div>
                  <div className="info-item">
                    <div className="info-label">해외 출원</div>
                    <div className="info-value">
                      {selectedPatent.overseas.length > 0 ? (
                        <div className="overseas-flags" style={{ gap: 3 }}>
                          {selectedPatent.overseas.map((c, i) => <span key={i} className="overseas-flag" style={{ fontSize: 10, padding: "1px 6px" }}>{c}</span>)}
                        </div>
                      ) : <span style={{ fontSize: 12, color: "var(--text-light)" }}>국내만</span>}
                    </div>
                  </div>
                  {selectedPatent.registrationNumber && (
                    <div className="info-item"><div className="info-label">등록번호</div><div className="info-value">{selectedPatent.registrationNumber}</div></div>
                  )}
                  {selectedPatent.registrationDate && (
                    <div className="info-item"><div className="info-label">등록일</div><div className="info-value">{selectedPatent.registrationDate}</div></div>
                  )}
                  {selectedPatent.publicationNumber && (
                    <div className="info-item"><div className="info-label">공개번호</div><div className="info-value">{selectedPatent.publicationNumber}</div></div>
                  )}
                </div>

                {/* 기술 개요 + 상세 — 2열 병렬 */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                  <div className="modal-section" style={{ margin: 0 }}>
                    <h4>기술 개요</h4>
                    <p>{selectedPatent.summary}</p>
                  </div>
                  <div className="modal-section" style={{ margin: 0 }}>
                    <h4>기술 상세</h4>
                    <p>{selectedPatent.detail}</p>
                  </div>
                </div>

                {/* 도면 섹션 — 이미지가 있는 도면만 표시 */}
                {(() => {
                  const figuresWithImg = (selectedPatent.figures || []).filter(f => f && f.imageUrl);
                  if (figuresWithImg.length === 0) return null;
                  return (
                    <div className="figures-section">
                      <h4 style={{ fontSize: 12, fontWeight: 700, color: "var(--text-light)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                        도면
                      </h4>
                      <div className="figures-grid">
                        {figuresWithImg.map((fig, i) => (
                          <div key={i} className="figure-card">
                            <div className="figure-thumb">
                              <img src={fig.imageUrl} alt={fig.title} onError={(e) => { e.target.parentElement.style.display = "none"; }} />
                            </div>
                            <div className="figure-info">
                              <div className="figure-title">{fig.title}</div>
                              {fig.desc && <div className="figure-desc">{fig.desc}</div>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* 키워드 — 인라인 */}
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 14 }}>
                  {selectedPatent.keywords.map((k, i) => (
                    <span key={i} className="keyword" style={{ fontSize: 11, padding: "4px 10px" }}>#{k}</span>
                  ))}
                </div>

                {/* 문의 폼 - 완료된 건은 안내 메시지만 표시 */}
                {selectedPatent.status === "완료" ? (
                  <div style={{
                    padding: "32px 24px", textAlign: "center",
                    background: "#f0f5f1", border: "1px solid #d5e8dc", marginTop: 18
                  }}>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>✅</div>
                    <h3 style={{ fontFamily: "'DM Serif Display',serif", fontSize: 18, fontWeight: 400, color: "#2d5a3e", margin: "0 0 6px" }}>
                      기술이전 완료
                    </h3>
                    <p style={{ fontSize: 13, color: "var(--text-mid)", lineHeight: 1.6 }}>
                      이 기술은 이미 기술이전이 완료되어 추가 문의가 불가능합니다.<br />
                      유사한 기술에 관심이 있으시면 메인 페이지의 다른 특허를 확인하거나, 제니스특허법률사무소({FIRM_EMAIL})로 직접 문의해주세요.
                    </p>
                  </div>
                ) : (
                <div className="inquiry-form">
                  <h3>매입 의사 타진 · 기술이전 문의</h3>
                  <p className="form-sub">작성 후 접수하면 제니스특허법률사무소({FIRM_EMAIL})로 이메일이 발송됩니다.</p>
                  <div className="form-row">
                      <div className="form-field">
                        <label>회사명</label>
                        <input placeholder="회사명을 입력하세요" value={inquiryForm.company} onChange={(e) => updateInquiry("company", e.target.value)} />
                      </div>
                      <div className="form-field">
                        <label>담당자명</label>
                        <input placeholder="담당자 성명" value={inquiryForm.name} onChange={(e) => updateInquiry("name", e.target.value)} />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-field">
                        <label>연락처</label>
                        <input placeholder="이메일 또는 전화번호" value={inquiryForm.contact} onChange={(e) => updateInquiry("contact", e.target.value)} />
                      </div>
                      <div className="form-field">
                        <label>희망 거래 형태</label>
                        <select value={inquiryForm.dealType} onChange={(e) => updateInquiry("dealType", e.target.value)}>
                          <option value="">선택하세요</option>
                          <option>특허매입</option>
                          <option>전용실시권</option>
                          <option>통상실시권</option>
                          <option>기술지도 포함</option>
                          <option>기타 (하단 기재)</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label>문의 내용</label>
                      <textarea placeholder="관심 사유, 활용 계획, 추가 문의 사항 등을 자유롭게 작성해주세요." value={inquiryForm.message} onChange={(e) => updateInquiry("message", e.target.value)} />
                    </div>
                    <button className="form-submit" onClick={() => {
                      if (!inquiryForm.company || !inquiryForm.name || !inquiryForm.contact) {
                        showToast("회사명, 담당자명, 연락처를 모두 입력해주세요.");
                        return;
                      }
                      sendInquiryEmail("buyer");
                    }}>
                      📧 이메일로 문의 접수
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Admin Login Modal */}
        {adminModal && (
          <div className="modal-overlay" onClick={() => { setAdminModal(false); setResetStep(0); }}>
            <div className="modal" style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2 style={{ fontFamily: "'DM Serif Display',serif", fontSize: 22, fontWeight: 400 }}>
                    {resetStep > 0 ? "마스터 리셋" : adminSetupMode ? "관리자 비밀번호 설정" : "관리자 인증"}
                  </h2>
                </div>
                <button className="modal-close" onClick={() => { setAdminModal(false); setResetStep(0); }}>✕</button>
              </div>
              <div className="modal-body">
                {resetStep === 0 ? (
                  <>
                    <p style={{ fontSize: 13, color: "var(--text-mid)", marginBottom: 20, lineHeight: 1.6 }}>
                      {adminSetupMode
                        ? "KIPRIS API 키 등 관리자 설정에 접근하기 위한 비밀번호를 설정하세요."
                        : "관리자 설정에 접근하려면 비밀번호를 입력하세요."}
                    </p>
                    <div className="form-field" style={{ marginBottom: 12 }}>
                      <label>{adminSetupMode ? "새 비밀번호" : "비밀번호"}</label>
                      <input
                        type="password"
                        placeholder={adminSetupMode ? "6자 이상 입력" : "관리자 비밀번호"}
                        value={adminPwInput}
                        onChange={(e) => { setAdminPwInput(e.target.value); setAdminPwError(""); }}
                        onKeyDown={(e) => e.key === "Enter" && (adminSetupMode ? null : handleAdminLogin())}
                        style={{ padding: "12px 14px", border: "1px solid var(--border)", fontSize: 14, fontFamily: "var(--font-head)", outline: "none", width: "100%" }}
                      />
                    </div>
                    {adminSetupMode && (
                      <div className="form-field" style={{ marginBottom: 12 }}>
                        <label>비밀번호 확인</label>
                        <input
                          type="password"
                          placeholder="비밀번호 다시 입력"
                          value={adminPwConfirm}
                          onChange={(e) => { setAdminPwConfirm(e.target.value); setAdminPwError(""); }}
                          onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
                          style={{ padding: "12px 14px", border: "1px solid var(--border)", fontSize: 14, fontFamily: "var(--font-head)", outline: "none", width: "100%" }}
                        />
                      </div>
                    )}
                    {adminPwError && (
                      <p style={{ fontSize: 12, color: "#6B1D2E", marginBottom: 12, background: "#faf0f2", padding: "8px 12px", border: "1px solid #e8d0d5" }}>
                        {adminPwError}
                      </p>
                    )}
                    <button className="form-submit" onClick={handleAdminLogin}>
                      {adminSetupMode ? "비밀번호 설정" : "인증"}
                    </button>
                    {!adminSetupMode && adminHasPassword && (
                      <button onClick={() => setResetStep(1)} style={{
                        background: "none", border: "none", color: "var(--text-light)", fontSize: 12,
                        cursor: "pointer", marginTop: 14, width: "100%", textAlign: "center",
                        fontFamily: "var(--font-head)", letterSpacing: .3
                      }}>
                        비밀번호를 잊으셨나요?
                      </button>
                    )}
                  </>
                ) : resetStep === 1 ? (
                  <>
                    <div style={{ background: "#faf0f2", border: "1px solid #e8d0d5", padding: 18, marginBottom: 18 }}>
                      <p style={{ fontSize: 13, color: "#6B1D2E", fontWeight: 600, marginBottom: 8 }}>
                        마스터 리셋 경고
                      </p>
                      <p style={{ fontSize: 12, color: "var(--text-mid)", lineHeight: 1.7 }}>
                        비밀번호와 저장된 KIPRIS API 키가 <strong>모두 삭제</strong>됩니다.
                        초기화 후 비밀번호를 다시 설정하고, API 키도 다시 입력해야 합니다.
                        이 작업은 되돌릴 수 없습니다.
                      </p>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => setResetStep(2)} style={{
                        flex: 1, background: "#6B1D2E", color: "#fff", border: "none", padding: "12px",
                        fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase",
                        cursor: "pointer", fontFamily: "var(--font-head)"
                      }}>초기화 진행</button>
                      <button onClick={() => setResetStep(0)} style={{
                        flex: 1, background: "none", border: "1px solid var(--border)", padding: "12px",
                        fontSize: 12, color: "var(--text-mid)", cursor: "pointer", fontFamily: "var(--font-head)"
                      }}>돌아가기</button>
                    </div>
                  </>
                ) : (
                  <>
                    <p style={{ fontSize: 13, color: "var(--text-mid)", marginBottom: 16, lineHeight: 1.6 }}>
                      정말 초기화하시겠습니까? 아래 버튼을 누르면 즉시 실행됩니다.
                    </p>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={masterReset} style={{
                        flex: 1, background: "#6B1D2E", color: "#fff", border: "none", padding: "12px",
                        fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase",
                        cursor: "pointer", fontFamily: "var(--font-head)"
                      }}>최종 확인 — 전체 초기화</button>
                      <button onClick={() => setResetStep(0)} style={{
                        flex: 1, background: "none", border: "1px solid var(--border)", padding: "12px",
                        fontSize: 12, color: "var(--text-mid)", cursor: "pointer", fontFamily: "var(--font-head)"
                      }}>취소</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Toast */}
        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  );
}
