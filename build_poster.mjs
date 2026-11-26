// Generates a crisp 1024x1024 editorial broadsheet infographic for Wednesday 25 November 2026
// and renders it to entry.png via headless Chromium/Brave.

import { writeFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const CHROME_PATH = '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser';

// Improved world continent paths in 340x140 equirectangular-style viewBox
const WORLD_LAND_PATHS = [
  // North America
  'M 18,24 L 46,16 L 82,16 L 106,24 L 114,34 L 98,44 L 88,56 L 76,68 L 66,78 L 72,88 L 64,90 L 54,76 L 44,68 L 36,52 L 22,40 Z',
  // Greenland
  'M 110,8 L 138,7 L 144,20 L 128,28 L 112,24 Z',
  // Caribbean islands hint
  'M 78,72 L 90,72 L 92,76 L 78,76 Z',
  // South America
  'M 74,88 L 96,90 L 116,104 L 112,120 L 96,134 L 84,138 L 78,122 L 72,102 Z',
  // UK & Ireland
  'M 145,28 L 151,27 L 152,38 L 145,39 Z',
  // Continental Europe + Scandinavia
  'M 154,24 L 166,14 L 182,12 L 196,18 L 200,32 L 194,44 L 178,48 L 162,48 L 152,42 L 153,32 Z',
  // Africa
  'M 150,52 L 184,50 L 202,60 L 214,76 L 204,96 L 192,122 L 176,126 L 166,104 L 158,82 L 144,68 Z',
  // Madagascar
  'M 209,104 L 215,102 L 213,118 L 207,116 Z',
  // Eurasia / Asia
  'M 196,18 L 250,12 L 304,18 L 326,30 L 312,42 L 296,48 L 288,62 L 274,76 L 264,82 L 252,66 L 240,80 L 232,64 L 214,66 L 200,56 L 196,40 Z',
  // Japan
  'M 300,42 L 308,38 L 310,50 L 300,54 Z',
  // Indonesia / Maritime SE Asia
  'M 258,86 L 278,86 L 282,92 L 260,92 Z',
  'M 284,84 L 298,86 L 296,93 L 282,91 Z',
  // Australia
  'M 276,102 L 310,100 L 318,116 L 304,128 L 278,124 L 270,112 Z',
  // Solomon Islands & NZ
  'M 318,92 L 326,94 L 324,98 L 316,96 Z',
  'M 324,120 L 330,116 L 328,130 L 322,130 Z',
];

// Cleanly separated pins for stories 1-12
const MAP_PINS = [
  { id: 1, x: 76, y: 46, color: '#1D4ED8' },  // Washington
  { id: 2, x: 292, y: 46, color: '#B91C1C' }, // Seoul / Tokyo
  { id: 3, x: 266, y: 40, color: '#0F766E' }, // Jiuquan / Space
  { id: 4, x: 148, y: 32, color: '#1D4ED8' }, // London
  { id: 5, x: 168, y: 38, color: '#7C2D12' }, // UN Geneva / Global
  { id: 6, x: 206, y: 28, color: '#B91C1C' }, // Samara, Russia
  { id: 7, x: 314, y: 110, color: '#0369A1' },// Canberra / Solomons
  { id: 8, x: 254, y: 62, color: '#15803D' }, // Dhaka
  { id: 9, x: 212, y: 58, color: '#B91C1C' }, // Hormuz / Red Sea / Gaza
  { id: 10, x: 270, y: 88, color: '#B45309' },// Bogor, Indonesia
  { id: 11, x: 78, y: 82, color: '#6D28D9' }, // Cartagena, Colombia
  { id: 12, x: 192, y: 74, color: '#9A3412' },// Sudan / Africa
];

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #F6F1E6;
    color: #111722;
    font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .page {
    width: 1024px;
    height: 1024px;
    padding: 11px 14px 9px 14px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    background: #F6F1E6;
  }

  /* MASTHEAD */
  .masthead {
    border-bottom: 3px solid #111722;
    padding-bottom: 5px;
  }
  .masthead-top {
    background: #111722;
    color: #F6F1E6;
    padding: 4px 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
  .masthead-top .accent { color: #F5C451; }
  .masthead-title {
    font-family: Georgia, "Times New Roman", Times, serif;
    font-size: 47px;
    font-weight: 900;
    line-height: 1.03;
    letter-spacing: -0.8px;
    text-align: center;
    color: #0D131D;
    margin-top: 4px;
  }
  .masthead-sub {
    text-align: center;
    font-size: 13px;
    font-weight: 700;
    color: #334155;
    margin-top: 2px;
  }
  .masthead-sub span.dot { color: #B91C1C; margin: 0 6px; font-weight: 900; }

  /* KPI STRIP */
  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 6px;
  }
  .kpi {
    background: #EFE8D8;
    border: 1px solid #C9BFA9;
    border-top: 3.5px solid #111722;
    padding: 4px 7px;
  }
  .kpi.red { border-top-color: #B91C1C; }
  .kpi.blue { border-top-color: #1D4ED8; }
  .kpi.teal { border-top-color: #0F766E; }
  .kpi.green { border-top-color: #15803D; }
  .kpi.amber { border-top-color: #B45309; }
  .kpi-val {
    font-family: Georgia, serif;
    font-size: 20px;
    font-weight: 900;
    line-height: 1.06;
    color: #111722;
  }
  .kpi.red .kpi-val { color: #B91C1C; }
  .kpi.blue .kpi-val { color: #1D4ED8; }
  .kpi.teal .kpi-val { color: #0F766E; }
  .kpi.green .kpi-val { color: #15803D; }
  .kpi.amber .kpi-val { color: #B45309; }
  .kpi-lbl {
    font-size: 10.5px;
    font-weight: 700;
    color: #334155;
    line-height: 1.15;
    margin-top: 2px;
  }

  /* CARD COMMON */
  .card {
    background: #FFFDF8;
    border: 1.5px solid #B8AE98;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .art {
    width: 100%;
    overflow: hidden;
    flex-shrink: 0;
    border-bottom: 1.5px solid #B8AE98;
    background: #0F172A;
  }
  .lead-art { height: 112px; }
  .mid-art { height: 84px; }

  .card-body {
    padding: 6px 9px 5px 9px;
    display: flex;
    flex-direction: column;
    flex: 1;
    justify-content: space-between;
  }
  .meta-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 4px;
    margin-bottom: 3px;
  }
  .meta-loc {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 800;
    letter-spacing: 0.35px;
    color: #1E3A8A;
    text-transform: uppercase;
  }
  .num-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    color: #FFFFFF;
    font-size: 10px;
    font-weight: 900;
    flex-shrink: 0;
  }
  .status-pill {
    font-size: 8.8px;
    font-weight: 800;
    letter-spacing: 0.45px;
    padding: 1.5px 5px;
    border-radius: 2px;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .st-official { background: #DCFCE7; color: #166534; border: 1px solid #86EFAC; }
  .st-confirmed { background: #DBEAFE; color: #1E40AF; border: 1px solid #93C5FD; }
  .st-reported { background: #FEF3C7; color: #92400E; border: 1px solid #FCD34D; }
  .st-claim { background: #FEE2E2; color: #991B1B; border: 1px solid #FCA5A5; }

  .lead-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 9px;
    height: 270px;
  }
  .lead-title {
    font-family: Georgia, serif;
    font-size: 18.5px;
    font-weight: 900;
    line-height: 1.12;
    color: #0D131D;
    margin-bottom: 4px;
  }
  .lead-copy {
    font-size: 12.2px;
    line-height: 1.26;
    color: #1E293B;
    font-weight: 500;
  }

  .mid-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    height: 234px;
  }
  .mid-title {
    font-family: Georgia, serif;
    font-size: 15.2px;
    font-weight: 900;
    line-height: 1.12;
    color: #0D131D;
    margin-bottom: 3px;
  }
  .mid-copy {
    font-size: 11.4px;
    line-height: 1.24;
    color: #1E293B;
    font-weight: 500;
  }

  .source-line {
    font-size: 9.2px;
    font-weight: 700;
    color: #64748B;
    letter-spacing: 0.3px;
    text-transform: uppercase;
    margin-top: 3px;
    border-top: 1px solid #E7DFCE;
    padding-top: 3px;
  }

  /* BOTTOM SECTION: 4 ILLUSTRATED CARDS + MAP & #12 */
  .bottom-grid {
    display: grid;
    grid-template-columns: 1.9fr 1fr;
    gap: 8px;
    flex: 1;
    min-height: 0;
  }
  .regional-cards {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 7px;
  }
  .low-card {
    background: #FFFDF8;
    border: 1.5px solid #B8AE98;
    display: flex;
    flex-direction: row;
    overflow: hidden;
  }
  .low-side-art {
    width: 82px;
    flex-shrink: 0;
    border-right: 1.5px solid #B8AE98;
    background: #0F172A;
    display: flex;
  }
  .low-card-body {
    padding: 5px 8px 4px 8px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex: 1;
    min-width: 0;
  }
  .low-title {
    font-family: Georgia, serif;
    font-size: 13.8px;
    font-weight: 900;
    line-height: 1.12;
    color: #0D131D;
    margin-bottom: 2px;
  }
  .low-copy {
    font-size: 11px;
    line-height: 1.22;
    color: #1E293B;
    font-weight: 500;
  }

  .map-and-12 {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .map-box {
    background: #FFFDF8;
    border: 1.5px solid #B8AE98;
    padding: 5px 7px;
    display: flex;
    flex-direction: column;
    flex: 1.2;
    min-height: 0;
  }
  .map-head {
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.65px;
    text-transform: uppercase;
    color: #111722;
    display: flex;
    justify-content: space-between;
    margin-bottom: 3px;
  }
  .card-12 {
    background: #FFFDF8;
    border: 1.5px solid #B8AE98;
    display: flex;
    flex-direction: row;
    overflow: hidden;
    flex: 0.85;
  }
  .card-12 .low-side-art {
    width: 72px;
  }

  /* FOOTER */
  .footer {
    border-top: 2px solid #111722;
    padding-top: 4px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 9px;
    font-weight: 700;
    color: #334155;
    white-space: nowrap;
  }
  .footer strong { color: #111722; }
</style>
</head>
<body>
<div class="page">

  <!-- MASTHEAD -->
  <header class="masthead">
    <div class="masthead-top">
      <span>THE WORLD IN ONE DAY <span class="accent">·</span> 12 KEY STORIES <span class="accent">·</span> 6 CONTINENTS &amp; ORBIT</span>
      <span>REPORTED OR OCCURRED ON <span class="accent">WED 25 NOV 2026</span></span>
    </div>
    <h1 class="masthead-title">Wednesday 25 November 2026</h1>
    <div class="masthead-sub">
      US proposes 14-nation tariffs <span class="dot">•</span> AI doubts crash Asian chip stocks <span class="dot">•</span> Shenzhou-24 takes Pakistan's 1st astronaut to Tiangong
    </div>
  </header>

  <!-- KPI STRIP -->
  <section class="kpi-strip">
    <div class="kpi blue">
      <div class="kpi-val">20–35%</div>
      <div class="kpi-lbl">Proposed US tariffs on China, India &amp; Vietnam</div>
    </div>
    <div class="kpi red">
      <div class="kpi-val">-6.2%</div>
      <div class="kpi-lbl">KOSPI plunge as SK Hynix &amp; Samsung tumble</div>
    </div>
    <div class="kpi teal">
      <div class="kpi-val">1st Foreign</div>
      <div class="kpi-lbl">Pakistani astronaut boards China's Tiangong</div>
    </div>
    <div class="kpi amber">
      <div class="kpi-val">+26%</div>
      <div class="kpi-lbl">UK energy price cap rise to £2,166/yr</div>
    </div>
    <div class="kpi red">
      <div class="kpi-val">47,000</div>
      <div class="kpi-lbl">Women killed by partner/kin (UNODC 25 Nov)</div>
    </div>
    <div class="kpi green">
      <div class="kpi-val">+36%</div>
      <div class="kpi-lbl">Bangladesh garment minimum wage to 17k taka</div>
    </div>
  </section>

  <!-- LEAD ROW: 3 STORIES -->
  <section class="lead-grid">
    <!-- 1: TARIFFS -->
    <article class="card">
      <div class="art lead-art">
        <svg viewBox="0 0 326 112" width="326" height="112">
          <defs>
            <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#172554"/>
              <stop offset="100%" stop-color="#2563EB"/>
            </linearGradient>
          </defs>
          <rect width="326" height="112" fill="url(#sky1)"/>
          <!-- Crane in background -->
          <line x1="278" y1="30" x2="278" y2="84" stroke="#93C5FD" stroke-width="2.5" opacity="0.5"/>
          <line x1="242" y1="36" x2="298" y2="30" stroke="#93C5FD" stroke-width="2.5" opacity="0.5"/>
          <!-- Tariff bars -->
          <rect x="8" y="8" width="72" height="18" rx="2" fill="#B91C1C"/>
          <text x="44" y="20.5" text-anchor="middle" fill="#FFF" font-size="10.2" font-weight="800">CHINA 20%</text>
          <rect x="86" y="8" width="70" height="18" rx="2" fill="#D97706"/>
          <text x="121" y="20.5" text-anchor="middle" fill="#FFF" font-size="10.2" font-weight="800">INDIA 25%</text>
          <rect x="162" y="8" width="84" height="18" rx="2" fill="#0F766E"/>
          <text x="204" y="20.5" text-anchor="middle" fill="#FFF" font-size="10.2" font-weight="800">VIETNAM 35%</text>
          <rect x="252" y="8" width="66" height="18" rx="2" fill="#1D4ED8" stroke="#93C5FD" stroke-width="0.8"/>
          <text x="285" y="20.5" text-anchor="middle" fill="#FFF" font-size="10.2" font-weight="800">EU 15%</text>
          <!-- Sea -->
          <rect x="0" y="84" width="326" height="28" fill="#0C4A6E"/>
          <path d="M0,88 Q25,84 50,88 T100,88 T150,88 T200,88 T250,88 T300,88 T330,88" fill="none" stroke="#38BDF8" stroke-width="1.5" opacity="0.65"/>
          <!-- Cargo Ship -->
          <polygon points="48,76 266,76 254,92 60,92" fill="#0F172A"/>
          <rect x="60" y="72" width="194" height="4.5" fill="#DC2626"/>
          <!-- Containers -->
          <rect x="74" y="57" width="32" height="15" fill="#B91C1C" stroke="#0F172A" stroke-width="1"/>
          <rect x="108" y="57" width="32" height="15" fill="#F59E0B" stroke="#0F172A" stroke-width="1"/>
          <rect x="142" y="57" width="32" height="15" fill="#2563EB" stroke="#0F172A" stroke-width="1"/>
          <rect x="176" y="57" width="32" height="15" fill="#0D9488" stroke="#0F172A" stroke-width="1"/>
          <rect x="90" y="42" width="32" height="15" fill="#2563EB" stroke="#0F172A" stroke-width="1"/>
          <rect x="124" y="42" width="32" height="15" fill="#B91C1C" stroke="#0F172A" stroke-width="1"/>
          <rect x="158" y="42" width="32" height="15" fill="#16A34A" stroke="#0F172A" stroke-width="1"/>
          <!-- Bridge -->
          <rect x="218" y="38" width="24" height="34" fill="#F8FAFC"/>
          <rect x="222" y="43" width="16" height="6" fill="#0F172A"/>
          <rect x="227" y="31" width="6" height="7" fill="#DC2626"/>
          <!-- 14 Economies Badge -->
          <rect x="10" y="90" width="128" height="16" rx="2" fill="#0F172A" opacity="0.92"/>
          <text x="74" y="101.5" text-anchor="middle" fill="#FDE68A" font-size="9.8" font-weight="800">14 TARGET ECONOMIES</text>
        </svg>
      </div>
      <div class="card-body">
        <div>
          <div class="meta-row">
            <div class="meta-loc"><span class="num-badge" style="background:#1D4ED8">1</span> WASHINGTON · TRADE</div>
            <span class="status-pill st-official">OFFICIAL</span>
          </div>
          <h2 class="lead-title">US proposes sweeping tariffs on 14 economies</h2>
          <p class="lead-copy">Targeting "excess capacity": China faces 20% stacked duties, India 25%, Vietnam 35%, EU 15%. Beijing warns of countermeasures.</p>
        </div>
        <div class="source-line">REUTERS · GUARDIAN · WAPO</div>
      </div>
    </article>

    <!-- 2: KOSPI CHIP CRASH -->
    <article class="card">
      <div class="art lead-art">
        <svg viewBox="0 0 326 112" width="326" height="112">
          <rect width="326" height="112" fill="#0F172A"/>
          <!-- Grid lines -->
          <line x1="12" y1="30" x2="196" y2="30" stroke="#1E293B" stroke-width="1"/>
          <line x1="12" y1="56" x2="196" y2="56" stroke="#1E293B" stroke-width="1"/>
          <line x1="12" y1="82" x2="196" y2="82" stroke="#1E293B" stroke-width="1"/>
          <text x="12" y="19" fill="#F8FAFC" font-size="11.5" font-weight="800">KOSPI CLOSE 4,697.51</text>
          <!-- Plunging Chart -->
          <polygon points="14,44 46,40 76,48 104,38 134,62 164,78 192,96 192,106 14,106" fill="#EF4444" opacity="0.22"/>
          <polyline points="14,44 46,40 76,48 104,38 134,62 164,78 192,96" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="192" cy="96" r="4" fill="#FCA5A5"/>
          <!-- Wider Market readout panel -->
          <rect x="204" y="8" width="114" height="96" rx="3" fill="#1E293B" stroke="#334155"/>
          <text x="212" y="24" fill="#94A3B8" font-size="9" font-weight="800">AI CHIP SELL-OFF</text>
          <text x="212" y="42" fill="#F8FAFC" font-size="10" font-weight="700">KOSPI</text>
          <text x="311" y="42" text-anchor="end" fill="#F87171" font-size="10.5" font-weight="900">-6.2%</text>
          <text x="212" y="60" fill="#F8FAFC" font-size="10" font-weight="700">HYNIX</text>
          <text x="311" y="60" text-anchor="end" fill="#F87171" font-size="10.5" font-weight="900">-11.1%</text>
          <text x="212" y="78" fill="#F8FAFC" font-size="10" font-weight="700">SAMSUNG</text>
          <text x="311" y="78" text-anchor="end" fill="#F87171" font-size="10.5" font-weight="900">-9.9%</text>
          <text x="212" y="95" fill="#CBD5E1" font-size="8.5" font-weight="700">MICRON CUTS</text>
        </svg>
      </div>
      <div class="card-body">
        <div>
          <div class="meta-row">
            <div class="meta-loc"><span class="num-badge" style="background:#B91C1C">2</span> SEOUL · MARKETS</div>
            <span class="status-pill st-confirmed">CONFIRMED</span>
          </div>
          <h2 class="lead-title">AI doubts crash Asia's chip stocks</h2>
          <p class="lead-copy">KOSPI sinks 6.2% to 4,697.51, erasing Tuesday's rally. SK Hynix drops 11.1% and Samsung 9.9% after Micron downgrade.</p>
        </div>
        <div class="source-line">CHOSUN · KED GLOBAL · REUTERS</div>
      </div>
    </article>

    <!-- 3: SHENZHOU-24 -->
    <article class="card">
      <div class="art lead-art">
        <svg viewBox="0 0 326 112" width="326" height="112">
          <rect width="326" height="112" fill="#09111E"/>
          <circle cx="28" cy="28" r="1.2" fill="#FFF"/><circle cx="70" cy="18" r="1" fill="#FFF"/>
          <circle cx="155" cy="14" r="1.3" fill="#FFF"/><circle cx="290" cy="22" r="1.2" fill="#FFF"/>
          <circle cx="308" cy="52" r="1" fill="#FFF"/><circle cx="38" cy="60" r="1" fill="#FFF"/>
          <!-- Earth horizon -->
          <ellipse cx="163" cy="138" rx="190" ry="52" fill="#1D4ED8"/>
          <ellipse cx="163" cy="142" rx="185" ry="48" fill="#1E40AF"/>
          <path d="M 0,94 Q 163,68 326,94" fill="none" stroke="#60A5FA" stroke-width="2.5"/>
          <!-- Label -->
          <rect x="8" y="8" width="132" height="17" rx="2" fill="#0F766E"/>
          <text x="74" y="19.5" text-anchor="middle" fill="#FFF" font-size="9.8" font-weight="800">SHENZHOU-24 DOCKED</text>
          <!-- Tiangong station -->
          <rect x="196" y="41" width="54" height="10" rx="2" fill="#E2E8F0"/>
          <rect x="217" y="35" width="12" height="22" rx="2" fill="#CBD5E1"/>
          <rect x="174" y="21" width="16" height="48" fill="#1E3A8A" stroke="#60A5FA" stroke-width="1"/>
          <rect x="256" y="21" width="16" height="48" fill="#1E3A8A" stroke="#60A5FA" stroke-width="1"/>
          <!-- Capsule approaching -->
          <path d="M 90,46 L 152,46 L 168,51 L 152,56 L 90,56 Z" fill="#F8FAFC"/>
          <polygon points="152,46 170,51 152,56" fill="#DC2626"/>
          <path d="M 90,47 L 60,51 L 90,55 Z" fill="#F97316"/>
          <!-- Pakistan & China mini flags -->
          <rect x="282" y="8" width="16" height="11" fill="#166534" stroke="#FFF" stroke-width="0.6"/>
          <rect x="282" y="8" width="4" height="11" fill="#FFF"/>
          <circle cx="292" cy="13.5" r="2.5" fill="#FFF"/>
          <rect x="302" y="8" width="16" height="11" fill="#DC2626" stroke="#FFF" stroke-width="0.6"/>
          <circle cx="307" cy="12" r="1.8" fill="#FACC15"/>
          <!-- Bottom badge -->
          <rect x="8" y="89" width="154" height="17" rx="2" fill="#0F172A" opacity="0.92"/>
          <text x="85" y="100.5" text-anchor="middle" fill="#6EE7B7" font-size="9.8" font-weight="800">1ST PAKISTANI IN ORBIT</text>
        </svg>
      </div>
      <div class="card-body">
        <div>
          <div class="meta-row">
            <div class="meta-loc"><span class="num-badge" style="background:#0F766E">3</span> JIUQUAN · SPACE</div>
            <span class="status-pill st-official">OFFICIAL</span>
          </div>
          <h2 class="lead-title">Shenzhou-24 takes Pakistani to Tiangong</h2>
          <p class="lead-copy">Muhammad Zeeshan Ali becomes the first foreign astronaut aboard China's station after a rapid 3.5-hour docking.</p>
        </div>
        <div class="source-line">XINHUA · GUARDIAN · AL JAZEERA</div>
      </div>
    </article>
  </section>

  <!-- MID ROW: 4 CARDS -->
  <section class="mid-grid">
    <!-- 4: OFGEM (FIXED OVERLAP!) -->
    <article class="card">
      <div class="art mid-art">
        <svg viewBox="0 0 242 84" width="242" height="84">
          <rect width="242" height="84" fill="#1E293B"/>
          <rect x="8" y="7" width="96" height="16" rx="2" fill="#B45309"/>
          <text x="56" y="18" text-anchor="middle" fill="#FFF" font-size="9.2" font-weight="800">CAP FROM 1 JAN</text>
          <!-- Clean non-overlapping bars -->
          <rect x="20" y="48" width="42" height="28" fill="#64748B"/>
          <text x="41" y="43" text-anchor="middle" fill="#CBD5E1" font-size="9.5" font-weight="800">£1,723</text>
          <rect x="84" y="34" width="42" height="42" fill="#F59E0B"/>
          <text x="105" y="29" text-anchor="middle" fill="#FDE68A" font-size="10" font-weight="900">£2,166</text>
          <!-- Arrow -->
          <path d="M 65,45 L 79,36" stroke="#F87171" stroke-width="2" stroke-linecap="round"/>
          <!-- Flame / Gas icon -->
          <path d="M 186,18 C 201,32 203,50 187,60 C 171,50 173,32 186,18 Z" fill="#F97316"/>
          <path d="M 186,34 C 193,42 193,52 186,58 C 179,52 179,42 186,34 Z" fill="#FDE047"/>
          <text x="186" y="74" text-anchor="middle" fill="#FCA5A5" font-size="10.2" font-weight="900">+26% JUMP</text>
        </svg>
      </div>
      <div class="card-body">
        <div>
          <div class="meta-row">
            <div class="meta-loc"><span class="num-badge" style="background:#1D4ED8">4</span> LONDON · ENERGY</div>
            <span class="status-pill st-official">OFFICIAL</span>
          </div>
          <h3 class="mid-title">UK energy cap jumps 26% to £2,166</h3>
          <p class="mid-copy">Ofgem hikes Jan–Mar cap by £443/yr for 20m+ homes, citing Middle East gas shock.</p>
        </div>
        <div class="source-line">OFGEM · BBC · EURONEWS</div>
      </div>
    </article>

    <!-- 5: UNODC 47,000 -->
    <article class="card">
      <div class="art mid-art">
        <svg viewBox="0 0 242 84" width="242" height="84">
          <rect width="242" height="84" fill="#2A181B"/>
          <rect x="8" y="7" width="118" height="16" rx="2" fill="#991B1B"/>
          <text x="67" y="18" text-anchor="middle" fill="#FFF" font-size="9.2" font-weight="800">UN 25 NOV REPORT</text>
          <text x="12" y="54" fill="#FFF" font-size="25" font-weight="900" font-family="Georgia,serif">47,000</text>
          <text x="12" y="72" fill="#FCA5A5" font-size="9.8" font-weight="800">129 DAILY · 5 EVERY HOUR</text>
          <g fill="#F87171" opacity="0.9">
            <circle cx="176" cy="34" r="5"/><rect x="171" y="41" width="10" height="22" rx="3"/>
            <circle cx="196" cy="34" r="5"/><rect x="191" y="41" width="10" height="22" rx="3"/>
            <circle cx="216" cy="34" r="5"/><rect x="211" y="41" width="10" height="22" rx="3"/>
          </g>
        </svg>
      </div>
      <div class="card-body">
        <div>
          <div class="meta-row">
            <div class="meta-loc"><span class="num-badge" style="background:#7C2D12">5</span> UN · RIGHTS</div>
            <span class="status-pill st-official">OFFICIAL</span>
          </div>
          <h3 class="mid-title">47,000 killed by partner or kin</h3>
          <p class="mid-copy">UNODC &amp; UN Women mark 25 Nov: 129 women and girls killed daily in homes globally.</p>
        </div>
        <div class="source-line">UNODC · UN WOMEN</div>
      </div>
    </article>

    <!-- 6: SAMARA REFINERIES -->
    <article class="card">
      <div class="art mid-art">
        <svg viewBox="0 0 242 84" width="242" height="84">
          <rect width="242" height="84" fill="#1F242D"/>
          <rect x="8" y="7" width="110" height="16" rx="2" fill="#B91C1C"/>
          <text x="63" y="18" text-anchor="middle" fill="#FFF" font-size="9.2" font-weight="800">SAMARA OBLAST</text>
          <rect x="34" y="44" width="12" height="32" fill="#475569"/>
          <rect x="52" y="36" width="14" height="40" fill="#64748B"/>
          <rect x="74" y="48" width="22" height="28" fill="#475569"/>
          <circle cx="59" cy="35" r="12" fill="#EA580C" opacity="0.88"/>
          <circle cx="59" cy="33" r="6.5" fill="#FACC15"/>
          <path d="M 148,30 L 190,24 L 170,36 Z" fill="#E2E8F0"/>
          <line x1="108" y1="35" x2="146" y2="31" stroke="#FCA5A5" stroke-width="1.6" stroke-dasharray="4 3"/>
          <text x="176" y="55" text-anchor="middle" fill="#FDE68A" font-size="9.5" font-weight="800">SYZRAN &amp;</text>
          <text x="176" y="67" text-anchor="middle" fill="#FDE68A" font-size="9.5" font-weight="800">KUIBYSHEV</text>
        </svg>
      </div>
      <div class="card-body">
        <div>
          <div class="meta-row">
            <div class="meta-loc"><span class="num-badge" style="background:#B91C1C">6</span> SAMARA · WAR</div>
            <span class="status-pill st-reported">REPORTED</span>
          </div>
          <h3 class="mid-title">Drones hit two Volga refineries</h3>
          <p class="mid-copy">Ukrainian long-range strike sparks fires at Rosneft's Syzran and Kuibyshev oil plants.</p>
        </div>
        <div class="source-line">ISW · BABEL · REUTERS</div>
      </div>
    </article>

    <!-- 7: AUSTRALIA SOLOMONS -->
    <article class="card">
      <div class="art mid-art">
        <svg viewBox="0 0 242 84" width="242" height="84">
          <rect width="242" height="84" fill="#0C4A6E"/>
          <rect x="8" y="7" width="104" height="16" rx="2" fill="#0369A1"/>
          <text x="60" y="18" text-anchor="middle" fill="#FFF" font-size="9.2" font-weight="800">10-YEAR PACT</text>
          <polygon points="30,42 70,38 78,58 60,70 32,64" fill="#FACC15"/>
          <circle cx="132" cy="40" r="6" fill="#22C55E"/>
          <circle cx="144" cy="45" r="5" fill="#22C55E"/>
          <path d="M 72,48 Q 102,30 126,40" fill="none" stroke="#FFF" stroke-width="2" stroke-dasharray="4 3"/>
          <text x="190" y="39" text-anchor="middle" fill="#FFF" font-size="14" font-weight="900">A$740m</text>
          <text x="190" y="54" text-anchor="middle" fill="#BAE6FD" font-size="9" font-weight="800">NO FOREIGN</text>
          <text x="190" y="65" text-anchor="middle" fill="#BAE6FD" font-size="9" font-weight="800">MILITARY BASES</text>
        </svg>
      </div>
      <div class="card-body">
        <div>
          <div class="meta-row">
            <div class="meta-loc"><span class="num-badge" style="background:#0369A1">7</span> CANBERRA · PACT</div>
            <span class="status-pill st-official">OFFICIAL</span>
          </div>
          <h3 class="mid-title">Australia–Solomons A$740m treaty</h3>
          <p class="mid-copy">10-year security and development accord funds free schools and bars foreign bases.</p>
        </div>
        <div class="source-line">AL JAZEERA · ABC · AFP</div>
      </div>
    </article>
  </section>

  <!-- BOTTOM GRID: 4 ILLUSTRATED CARDS + MAP & #12 -->
  <section class="bottom-grid">
    <div class="regional-cards">
      <!-- 8: BANGLADESH WAGE -->
      <article class="low-card">
        <div class="low-side-art">
          <svg viewBox="0 0 82 118" width="82" height="100%">
            <rect width="82" height="118" fill="#14532D"/>
            <text x="41" y="24" text-anchor="middle" fill="#86EFAC" font-size="18" font-weight="900">+36%</text>
            <!-- Shirt icon -->
            <path d="M 24,42 L 33,38 L 41,44 L 49,38 L 58,42 L 64,56 L 56,60 L 54,52 L 54,78 L 28,78 L 28,52 L 26,60 L 18,56 Z" fill="#FDE047"/>
            <text x="41" y="96" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">17,000</text>
            <text x="41" y="108" text-anchor="middle" fill="#BBF7D0" font-size="8.5" font-weight="800">TAKA / MO</text>
          </svg>
        </div>
        <div class="low-card-body">
          <div>
            <div class="meta-row">
              <div class="meta-loc"><span class="num-badge" style="background:#15803D">8</span> DHAKA</div>
              <span class="status-pill st-official">OFFICIAL</span>
            </div>
            <h3 class="low-title">Garment wage up 36% to 17k taka</h3>
            <p class="low-copy">Wage board lifts entry pay from 12,500 taka after protests; unions seek more.</p>
          </div>
          <div class="source-line">THE HINDU · WAPO</div>
        </div>
      </article>

      <!-- 9: MIDDLE EAST -->
      <article class="low-card">
        <div class="low-side-art">
          <svg viewBox="0 0 82 118" width="82" height="100%">
            <rect width="82" height="118" fill="#450A0A"/>
            <text x="41" y="20" text-anchor="middle" fill="#FCA5A5" font-size="9.5" font-weight="900">HORMUZ</text>
            <!-- Two tankers & flames -->
            <rect x="0" y="72" width="82" height="46" fill="#0C4A6E"/>
            <polygon points="8,68 42,68 38,76 12,76" fill="#1E293B"/>
            <polygon points="46,69 76,69 72,76 50,76" fill="#334155"/>
            <circle cx="24" cy="56" r="9.5" fill="#EA580C"/>
            <circle cx="24" cy="55" r="5" fill="#FACC15"/>
            <circle cx="60" cy="59" r="7.5" fill="#EA580C"/>
            <circle cx="60" cy="58" r="4" fill="#FACC15"/>
            <text x="41" y="97" text-anchor="middle" fill="#FEF08A" font-size="9.5" font-weight="900">2 TANKERS</text>
            <text x="41" y="109" text-anchor="middle" fill="#BAE6FD" font-size="8.2" font-weight="800">&amp; GAZA STRIKE</text>
          </svg>
        </div>
        <div class="low-card-body">
          <div>
            <div class="meta-row">
              <div class="meta-loc"><span class="num-badge" style="background:#B91C1C">9</span> GULF / GAZA</div>
              <span class="status-pill st-claim">CLAIM/STRIKE</span>
            </div>
            <h3 class="low-title">Hormuz mines &amp; Gaza Shati strike</h3>
            <p class="low-copy">Iran says mines hit 2 tankers; Saudi downs drones; Israeli strike kills Hamas official.</p>
          </div>
          <div class="source-line">AA · IMEMC · XINHUA</div>
        </div>
      </article>

      <!-- 10: INDONESIA MINE -->
      <article class="low-card">
        <div class="low-side-art">
          <svg viewBox="0 0 82 118" width="82" height="100%">
            <rect width="82" height="118" fill="#451A03"/>
            <text x="41" y="22" text-anchor="middle" fill="#FDE68A" font-size="14" font-weight="900">100m</text>
            <text x="41" y="34" text-anchor="middle" fill="#FCD34D" font-size="8.5" font-weight="800">FLOODED SHAFT</text>
            <!-- Shaft & water -->
            <rect x="20" y="42" width="42" height="56" fill="#1C1917" stroke="#78716C" stroke-width="1.5"/>
            <rect x="21" y="64" width="40" height="33" fill="#0369A1"/>
            <path d="M 21,64 Q 31,60 41,64 T 61,64" fill="none" stroke="#7DD3FC" stroke-width="1.5"/>
            <text x="41" y="111" text-anchor="middle" fill="#FEF08A" font-size="8.8" font-weight="900">PONGKOR MINE</text>
          </svg>
        </div>
        <div class="low-card-body">
          <div>
            <div class="meta-row">
              <div class="meta-loc"><span class="num-badge" style="background:#B45309">10</span> BOGOR</div>
              <span class="status-pill st-official">OFFICIAL</span>
            </div>
            <h3 class="low-title">Flooded Indonesia mine traps miners</h3>
            <p class="low-copy">Rains flood Pongkor gold shaft 100m deep; rescuers recover multiple fatalities.</p>
          </div>
          <div class="source-line">AL JAZEERA · MINING.COM</div>
        </div>
      </article>

      <!-- 11: AMERICAS -->
      <article class="low-card">
        <div class="low-side-art">
          <svg viewBox="0 0 82 118" width="82" height="100%">
            <rect width="82" height="118" fill="#2E1065"/>
            <text x="41" y="22" text-anchor="middle" fill="#DDD6FE" font-size="14" font-weight="900">FREED</text>
            <text x="41" y="34" text-anchor="middle" fill="#C4B5FD" font-size="8.5" font-weight="800">CARTAGENA</text>
            <!-- Shield / storm -->
            <path d="M 24,52 C 24,44 36,42 41,46 C 46,42 58,44 58,52 C 62,54 62,64 54,66 L 28,66 C 20,64 20,54 24,52 Z" fill="#94A3B8"/>
            <polygon points="42,66 36,78 42,78 38,88 49,73 43,73" fill="#FACC15"/>
            <text x="41" y="102" text-anchor="middle" fill="#FDE68A" font-size="8.5" font-weight="900">US STORMS</text>
            <text x="41" y="112" text-anchor="middle" fill="#E9D5FF" font-size="8" font-weight="800">PARADE SHIFT</text>
          </svg>
        </div>
        <div class="low-card-body">
          <div>
            <div class="meta-row">
              <div class="meta-loc"><span class="num-badge" style="background:#6D28D9">11</span> AMERICAS</div>
              <span class="status-pill st-official">OFFICIAL</span>
            </div>
            <h3 class="low-title">Colombia siege freed; US storms</h3>
            <p class="low-copy">Dawn raid frees Cartagena Éxito hostages; storms push Macy's Parade to Sat.</p>
          </div>
          <div class="source-line">INDEPENDENT · AL JAZEERA</div>
        </div>
      </article>
    </div>

    <div class="map-and-12">
      <!-- WORLD MAP -->
      <div class="map-box">
        <div class="map-head">
          <span>WHERE STORIES 1–12 HAPPENED</span>
          <span style="color:#64748B">WORLD MAP</span>
        </div>
        <svg viewBox="0 0 340 140" width="100%" height="100%" style="background:#EAF2F8;border:1px solid #CBD5E1;">
          <line x1="0" y1="70" x2="340" y2="70" stroke="#CBD5E1" stroke-width="0.7" stroke-dasharray="3 3"/>
          <line x1="170" y1="0" x2="170" y2="140" stroke="#CBD5E1" stroke-width="0.7" stroke-dasharray="3 3"/>
          ${WORLD_LAND_PATHS.map((d) => `<path d="${d}" fill="#D6CCB8" stroke="#A69B84" stroke-width="0.8"/>`).join('')}
          ${MAP_PINS.map(
            (p) => `
            <circle cx="${p.x}" cy="${p.y}" r="8" fill="${p.color}" stroke="#FFFFFF" stroke-width="1.3"/>
            <text x="${p.x}" y="${p.y + 3}" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="900">${p.id}</text>
          `
          ).join('')}
        </svg>
      </div>

      <!-- 12: AFRICA & EUROPE JUSTICE -->
      <article class="card-12">
        <div class="low-side-art">
          <svg viewBox="0 0 72 100" width="72" height="100%">
            <rect width="72" height="100" fill="#431407"/>
            <text x="36" y="21" text-anchor="middle" fill="#FDBA74" font-size="11" font-weight="900">BLUE NILE</text>
            <circle cx="36" cy="48" r="14" fill="#9A3412" stroke="#FDBA74" stroke-width="1.5"/>
            <text x="36" y="52" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">~20</text>
            <text x="36" y="76" text-anchor="middle" fill="#FED7AA" font-size="8.2" font-weight="800">&amp; SARKOZY</text>
            <text x="36" y="88" text-anchor="middle" fill="#FED7AA" font-size="8.2" font-weight="800">TRIAL ORDER</text>
          </svg>
        </div>
        <div class="low-card-body">
          <div>
            <div class="meta-row">
              <div class="meta-loc"><span class="num-badge" style="background:#9A3412">12</span> SUDAN &amp; PARIS</div>
              <span class="status-pill st-reported">REPORTED</span>
            </div>
            <h3 class="low-title">Sudan drones; Sarkozy trial</h3>
            <p class="low-copy">RSF strikes kill ~20 in Blue Nile; France orders Sarkozy &amp; Bruni to stand trial.</p>
          </div>
          <div class="source-line">SUDAN TRIBUNE · CNA</div>
        </div>
      </article>
    </div>
  </section>

  <!-- FOOTER -->
  <footer class="footer">
    <span><strong>VERIFICATION:</strong> <strong>OFFICIAL</strong> Authority · <strong>CONFIRMED</strong> Multi-outlet · <strong>REPORTED</strong> Media · <strong>CLAIM</strong> Unverified</span>
    <span><strong>DATE CHECK:</strong> Wed 25 Nov 2026 only · Sources: Reuters, AP, AFP, BBC, Ofgem, UNODC, Xinhua, Al Jazeera</span>
  </footer>

</div>
</body>
</html>
`;

const htmlPath = '/tmp/makefun-poster-20261125.html';
const pngPath = resolve('entry.png');
writeFileSync(htmlPath, html, 'utf8');

execFileSync(CHROME_PATH, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--hide-scrollbars',
  '--window-size=1024,1024',
  '--force-device-scale-factor=1',
  `--screenshot=${pngPath}`,
  `file://${htmlPath}`,
], { stdio: 'inherit' });

const st = statSync(pngPath);
console.log(`Rendered ${pngPath}: ${st.size} bytes`);
