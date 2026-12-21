#!/usr/bin/env node
/**
 * Generates the static and live SVG assets for the Fajrizky GitHub profile.
 *
 * - Static assets (hero, work cards, toolbox, badges) are deterministic.
 * - `assets/signal.svg` is refreshed from public GitHub pull-request data when
 *   GITHUB_TOKEN / GH_TOKEN is available (the scheduled workflow supplies it).
 *
 * Run: node scripts/generate-assets.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'assets');
const FONTS_DIR = path.join(ASSETS, 'fonts');

/* -------------------------------------------------------------------------- */
/*  Utilities                                                                  */
/* -------------------------------------------------------------------------- */

const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

const fontDefs = {
  sg700: { family: 'Space Grotesk', weight: 700, style: 'normal', file: 'space-grotesk-700.woff2' },
  sg500: { family: 'Space Grotesk', weight: 500, style: 'normal', file: 'space-grotesk-500.woff2' },
  serif: { family: 'Instrument Serif', weight: 400, style: 'italic', file: 'instrument-serif-italic.woff2' },
  mono400: { family: 'JetBrains Mono', weight: 400, style: 'normal', file: 'jetbrains-mono-400.woff2' },
  mono500: { family: 'JetBrains Mono', weight: 500, style: 'normal', file: 'jetbrains-mono-500.woff2' },
};

const fontCache = new Map();
function fontBase64(key) {
  if (!fontCache.has(key)) {
    fontCache.set(key, fs.readFileSync(path.join(FONTS_DIR, fontDefs[key].file)).toString('base64'));
  }
  return fontCache.get(key);
}

function fontCss(keys) {
  return keys
    .map((key) => {
      const f = fontDefs[key];
      return `@font-face{font-family:'${f.family}';font-style:${f.style};font-weight:${f.weight};font-display:block;src:url(data:font/woff2;base64,${fontBase64(key)}) format('woff2');}`;
    })
    .join('\n');
}

const FONT_STACKS = {
  sg: `'Space Grotesk','Helvetica Neue',Arial,sans-serif`,
  serif: `'Instrument Serif',Georgia,'Times New Roman',serif`,
  mono: `'JetBrains Mono',ui-monospace,'SF Mono',Menlo,Consolas,monospace`,
};

const COMMON_CSS = `
.sg{font-family:${FONT_STACKS.sg};}
.serif{font-family:${FONT_STACKS.serif};}
.mono{font-family:${FONT_STACKS.mono};}
`;

/* -------------------------------------------------------------------------- */
/*  Copy / data                                                                */
/* -------------------------------------------------------------------------- */

const PROFILE = {
  handle: 'Fajrizky',
  name: 'Fajrizky',
  role: 'Software Engineer',
  location: 'Palangka Raya, ID',
  timezone: 'UTC+7',
  coordinates: '02.21 S / 113.92 E',
  linkedin: 'https://www.linkedin.com/in/fajrizkydiputra/',
  github: 'https://github.com/Fajrizky',
};

const WORK = [
  {
    file: 'work-mobile.svg',
    index: '01',
    category: 'OPEN SOURCE',
    accent: '#D6FF3F',
    accentInk: '#0A0C07',
    title: 'opencode-mobile-control',
    href: 'https://github.com/Fajrizky/opencode-mobile-control',
    desc: ['Drive OpenCode sessions from your', 'phone — approvals, live status, and', 'notifications.'],
    tags: ['OPENCODE PLUGIN', 'PWA', 'TYPESCRIPT', 'SSE'],
    glow: '#D6FF3F',
  },
  {
    file: 'work-blokm.svg',
    index: '02',
    category: '3D CARTOGRAPHY',
    accent: '#FF8A4C',
    accentInk: '#1B0C05',
    title: 'blok-m-3d',
    href: 'https://github.com/Fajrizky/blok-m-3d',
    desc: [
      'A 1:1 3D rebuild of Kelurahan Melawai /',
      'Blok M from OpenStreetMap — 1,120',
      'buildings, 381 streets, 4 locales.',
    ],
    tags: ['VUE 2', 'THREE.JS', 'OPENSTREETMAP', 'ZERO-DEP'],
    glow: '#FF8A4C',
  },
];

const TOOLBOX = [
  {
    label: 'LANGUAGES',
    lines: [
      'Rust · Go · TypeScript · JavaScript · PHP · Python',
      'SQL · Java · C++ · Dart',
    ],
  },
  {
    label: 'FRAMEWORKS & TOOLS',
    lines: [
      'Laravel · NestJS · Gin · React · Next.js · Vue',
      'Three.js · Flutter · Docker · Git · Linux',
    ],
  },
  {
    label: 'FOCUS',
    lines: ['AI devtools · Rust desktop · creative web · OpenCode'],
  },
];

/* -------------------------------------------------------------------------- */
/*  Shared SVG pieces                                                          */
/* -------------------------------------------------------------------------- */

const SPARK = 'M0 -60 C6 -21 21 -6 60 0 C21 6 6 21 0 60 C-6 21 -21 6 -60 0 C-21 -6 -6 -21 0 -60 Z';

function arrowUpRight(x, y, size, color, width = 1.8) {
  return `<path d="M${x} ${y + size}L${x + size} ${y}M${x + size - size * 0.62} ${y}H${x + size}V${y + size * 0.62}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function plusMark(x, y, color, opacity, length = 5) {
  return `<path d="M${x - length} ${y}H${x + length}M${x} ${y - length}V${y + length}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="1.3" stroke-linecap="round"/>`;
}

function chipWidth(text, fs, ls, padX = 14) {
  // JetBrains Mono advance width is 0.6em.
  return Math.ceil(text.length * (fs * 0.6 + ls) + padX * 2);
}

/* -------------------------------------------------------------------------- */
/*  Hero                                                                       */
/* -------------------------------------------------------------------------- */

const HERO_THEMES = {
  dark: {
    bg0: '#0B0D10',
    bg1: '#070809',
    text: '#F5F3ED',
    sub: '#989EA8',
    faint: '#636A75',
    accent: '#D6FF3F',
    chipFill: '#D6FF3F',
    chipText: '#0A0C07',
    border: '#282D35',
    line: '#1E2228',
    grid: '#FFFFFF',
    gridOpacity: 0.055,
    glow: '#D6FF3F',
    glowOpacity: 0.16,
    artGlowOpacity: 0.22,
    ring: '#F5F3ED',
    ringOpacity: 0.42,
    tickerBg: 'rgba(255,255,255,0.028)',
    tickerText: '#8C929C',
    edge: '#D6FF3F',
    sparkInner: '#0B0D10',
  },
  light: {
    bg0: '#F7F5EF',
    bg1: '#EDEBE3',
    text: '#0B0C0E',
    sub: '#555B64',
    faint: '#80858D',
    accent: '#4E7A12',
    chipFill: '#C9F24D',
    chipText: '#0B0C0E',
    border: '#D5D1C6',
    line: '#DCD8CE',
    grid: '#0B0C0E',
    gridOpacity: 0.07,
    glow: '#9BE12C',
    glowOpacity: 0.24,
    artGlowOpacity: 0.32,
    ring: '#0B0C0E',
    ringOpacity: 0.30,
    tickerBg: 'rgba(11,12,14,0.035)',
    tickerText: '#5D626B',
    edge: '#5C8A12',
    sparkInner: '#F5F3ED',
  },
};

function buildHero(themeName) {
  const c = HERO_THEMES[themeName];
  const fonts = ['sg700', 'serif', 'mono500'];

  const tickerItems = [
    'RUST', 'GO', 'TYPESCRIPT', 'JAVASCRIPT', 'PHP', 'PYTHON', 'OPENCODE',
    'THREE.JS', 'WEBGL', 'LARAVEL', 'NESTJS', 'REACT', 'DOCKER', 'GIT',
  ];
  const sep = '  /  ';
  const ticker = tickerItems.join(sep) + sep;
  const tFs = 13;
  const tLs = 1.5;
  const seqWidth = ticker.length * (tFs * 0.6 + tLs);

  const cx = 1000;
  const cy = 172;

  // Chips
  const chipH = 34;
  const chipY = 282;
  const chipText1 = 'OPEN TO COLLABORATE';
  const chipFs = 13;
  const chipLs = 1.4;
  const chipStride = chipFs * 0.6 + chipLs;
  const chipW1 = Math.ceil(34 + chipText1.length * chipStride + 16);
  const chipText2 = 'PALANGKA RAYA, ID / UTC+7';
  const chipW2 = Math.ceil(16 + chipText2.length * chipStride + 16);
  const chip2X = 56 + chipW1 + 12;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400" fill="none" role="img" aria-label="Fajrizky — software engineer building tools and worlds for the AI-coding era">
<style>
${fontCss(fonts)}
${COMMON_CSS}
.tick{font-family:${FONT_STACKS.mono};font-size:${tFs}px;font-weight:500;letter-spacing:${tLs}px;fill:${c.tickerText};}
</style>
<defs>
  <clipPath id="heroClip"><rect x="1" y="1" width="1198" height="398" rx="27"/></clipPath>
  <linearGradient id="heroBg" x1="0" y1="0" x2="1200" y2="400" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${c.bg0}"/>
    <stop offset="1" stop-color="${c.bg1}"/>
  </linearGradient>
  <radialGradient id="heroGlow" cx="${cx}" cy="${cy}" r="360" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${c.glow}" stop-opacity="${c.glowOpacity}"/>
    <stop offset="1" stop-color="${c.glow}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="artGlow" cx="${cx}" cy="${cy}" r="176" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${c.glow}" stop-opacity="${c.artGlowOpacity}"/>
    <stop offset="1" stop-color="${c.glow}" stop-opacity="0"/>
  </radialGradient>
  <pattern id="heroGrid" width="48" height="48" patternUnits="userSpaceOnUse">
    <path d="M48 0H0V48" fill="none" stroke="${c.grid}" stroke-opacity="${c.gridOpacity}" stroke-width="1"/>
  </pattern>
  <linearGradient id="heroEdge" x1="24" y1="0" x2="1176" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${c.edge}" stop-opacity="0"/>
    <stop offset="0.18" stop-color="${c.edge}" stop-opacity="0.8"/>
    <stop offset="0.82" stop-color="${c.edge}" stop-opacity="0.8"/>
    <stop offset="1" stop-color="${c.edge}" stop-opacity="0"/>
  </linearGradient>
</defs>

<g clip-path="url(#heroClip)">
  <rect width="1200" height="400" fill="url(#heroBg)"/>
  <rect width="1200" height="400" fill="url(#heroGrid)"/>
  <rect width="1200" height="400" fill="url(#heroGlow)"/>

  <!-- eyebrow -->
  <rect x="56" y="54" width="8" height="8" transform="rotate(45 60 58)" fill="${c.accent}"/>
  <text x="78" y="63" class="mono" font-size="13.5" font-weight="500" letter-spacing="2.2">
    <tspan fill="${c.text}">FAJRIZKY</tspan><tspan fill="${c.sub}"> / SOFTWARE ENGINEER</tspan>
  </text>

  <!-- name -->
  <text x="52" y="188" class="sg" font-size="128" font-weight="700" letter-spacing="-5.5" fill="${c.text}">FAJRIZKY</text>

  <!-- tagline -->
  <text x="56" y="244" class="serif" font-size="41" font-style="italic">
    <tspan fill="${c.text}">Building tools and worlds for the </tspan><tspan fill="${c.accent}">AI-coding era.</tspan>
  </text>

  <!-- status chips -->
  <g>
    <rect x="56" y="${chipY}" width="${chipW1}" height="${chipH}" rx="${chipH / 2}" fill="${c.chipFill}"/>
    <circle cx="${56 + 22}" cy="${chipY + chipH / 2}" r="3.6" fill="${c.chipText}"/>
    <text x="${56 + 34}" y="${chipY + 21.5}" class="mono" font-size="${chipFs}" font-weight="500" letter-spacing="${chipLs}" fill="${c.chipText}">${chipText1}</text>

    <rect x="${chip2X}" y="${chipY}" width="${chipW2}" height="${chipH}" rx="${chipH / 2}" fill="none" stroke="${c.border}" stroke-width="1.2"/>
    <text x="${chip2X + 16}" y="${chipY + 21.5}" class="mono" font-size="${chipFs}" font-weight="500" letter-spacing="${chipLs}" fill="${c.sub}">${chipText2}</text>
  </g>

  <!-- art -->
  <circle cx="${cx}" cy="${cy}" r="176" fill="url(#artGlow)"/>
  ${plusMark(858, 84, c.ring, c.ringOpacity * 0.8)}
  ${plusMark(1142, 96, c.ring, c.ringOpacity * 0.8)}
  ${plusMark(1140, 282, c.ring, c.ringOpacity * 0.8)}
  ${plusMark(864, 286, c.ring, c.ringOpacity * 0.8)}

  <circle cx="${cx}" cy="${cy}" r="128" fill="none" stroke="${c.ring}" stroke-opacity="${c.ringOpacity}" stroke-width="1" stroke-dasharray="2 7" stroke-linecap="round"/>

  <g>
    <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="64s" repeatCount="indefinite"/>
    <circle cx="${cx}" cy="${cy}" r="128" fill="none" stroke="${c.accent}" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="1 14" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy - 128}" r="6" fill="${c.accent}"/>
  </g>

  <g>
    <animateTransform attributeName="transform" type="rotate" from="360 ${cx} ${cy}" to="0 ${cx} ${cy}" dur="46s" repeatCount="indefinite"/>
    <circle cx="${cx}" cy="${cy}" r="98" fill="none" stroke="${c.ring}" stroke-opacity="${c.ringOpacity * 0.55}" stroke-width="1" stroke-dasharray="34 16 4 16"/>
    <circle cx="${cx + 69.3}" cy="${cy + 69.3}" r="3.2" fill="${c.ring}" fill-opacity="0.8"/>
  </g>

  <circle cx="${cx}" cy="${cy}" r="62" fill="none" stroke="${c.ring}" stroke-opacity="${c.ringOpacity * 0.28}" stroke-width="1"/>

  <g>
    <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="90s" repeatCount="indefinite"/>
    <path d="${SPARK}" transform="translate(${cx} ${cy})" fill="${c.accent}"/>
    <path d="${SPARK}" transform="translate(${cx} ${cy}) scale(0.28) rotate(45)" fill="${c.sparkInner}"/>
  </g>

  <!-- coordinates -->
  <text x="1150" y="332" text-anchor="end" class="mono" font-size="12" font-weight="500" letter-spacing="1.5" fill="${c.faint}">${PROFILE.coordinates}</text>

  <!-- ticker -->
  <rect x="0" y="352" width="1200" height="48" fill="${c.tickerBg}"/>
  <line x1="0" y1="352" x2="1200" y2="352" stroke="${c.line}" stroke-width="1"/>
  <g>
    <animateTransform attributeName="transform" type="translate" from="24 0" to="${(24 - seqWidth).toFixed(1)} 0" dur="32s" repeatCount="indefinite"/>
    <text x="0" y="381" class="tick" xml:space="preserve">${esc(ticker + ticker)}</text>
  </g>

  <path d="M26 1.5H1174" stroke="url(#heroEdge)" stroke-width="1.4"/>
</g>

<rect x="1" y="1" width="1198" height="398" rx="27" fill="none" stroke="${c.border}" stroke-width="1.4"/>
</svg>`;
}

/* -------------------------------------------------------------------------- */
/*  Work cards                                                                 */
/* -------------------------------------------------------------------------- */

const CARD = {
  bg0: '#0B0D10',
  bg1: '#07090B',
  text: '#F5F3ED',
  text2: '#C3C8D0',
  sub: '#8B929C',
  faint: '#6B727D',
  border: '#282D35',
  line: '#1D2127',
  lineSoft: '#161A1F',
  chipBg: '#111419',
  chipBorder: '#2B3139',
  chipText: '#A7ADB8',
  panel: '#111419',
  panelBorder: '#2C323B',
};

function cardFrame(accent, glowId, body, defsExtra = '', glowOpacity = 0.20, fonts = ['sg700', 'sg500', 'mono500']) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="590" height="420" viewBox="0 0 590 420" fill="none" role="img">
<style>
${fontCss(fonts)}
${COMMON_CSS}
</style>
<defs>
  <clipPath id="clip"><rect x="1" y="1" width="588" height="418" rx="26"/></clipPath>
  <linearGradient id="bg" x1="0" y1="0" x2="590" y2="420" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${CARD.bg0}"/>
    <stop offset="1" stop-color="${CARD.bg1}"/>
  </linearGradient>
  <radialGradient id="${glowId}" cx="500" cy="210" r="230" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${accent}" stop-opacity="${glowOpacity}"/>
    <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="topEdge" x1="20" y1="0" x2="570" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${accent}" stop-opacity="0"/>
    <stop offset="0.2" stop-color="${accent}" stop-opacity="0.85"/>
    <stop offset="0.8" stop-color="${accent}" stop-opacity="0.85"/>
    <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
  </linearGradient>
  ${defsExtra}
</defs>
<g clip-path="url(#clip)">
  <rect width="590" height="420" fill="url(#bg)"/>
  <rect width="590" height="420" fill="url(#${glowId})"/>
  ${body}
  <path d="M22 1.5H568" stroke="url(#topEdge)" stroke-width="1.4"/>
</g>
<rect x="1" y="1" width="588" height="418" rx="26" fill="none" stroke="${CARD.border}" stroke-width="1.3"/>
</svg>`;
}

function cardTopRow(index, category, accent) {
  return `
  <rect x="32" y="38" width="6" height="6" transform="rotate(45 35 41)" fill="${accent}"/>
  <text x="48" y="50" class="mono" font-size="13.5" font-weight="500" letter-spacing="1.8" fill="${accent}">${index} / ${category}</text>
  <circle cx="540" cy="44" r="18" fill="${CARD.chipBg}" stroke="${CARD.chipBorder}" stroke-width="1.2"/>
  ${arrowUpRight(533, 37, 14, CARD.text, 1.8)}`;
}

function cardTitleDesc(work) {
  const desc = work.desc
    .map((line, i) => `<tspan x="32" y="${154 + i * 26}">${esc(line)}</tspan>`)
    .join('');
  return `
  <text x="32" y="114" class="sg" font-size="31" font-weight="700" letter-spacing="-0.7" fill="${CARD.text}">${esc(work.title)}</text>
  <text class="sg" font-size="19" font-weight="500" fill="${CARD.text2}">${desc}</text>`;
}

function tagChips(tags, accent) {
  let x = 32;
  const fs = 12.5;
  const ls = 1.2;
  const y = 350;
  const h = 30;
  const out = [];
  tags.forEach((tag, i) => {
    const w = chipWidth(tag, fs, ls);
    const first = i === 0;
    out.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${CARD.chipBg}" stroke="${first ? accent : CARD.chipBorder}" stroke-opacity="${first ? '0.65' : '1'}" stroke-width="1.1"/>`,
      `<text x="${x + 14}" y="${y + 19.5}" class="mono" font-size="${fs}" font-weight="500" letter-spacing="${ls}" fill="${first ? accent : CARD.chipText}">${esc(tag)}</text>`,
    );
    x += w + 8;
  });
  return `<g>${out.join('\n')}</g>`;
}

function buildWorkMobile(work) {
  const a = work.accent;
  const art = `
  <!-- phone mockup -->
  <g>
    <animateTransform attributeName="transform" type="translate" values="0 0; 0 -6; 0 0" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.45 0 0.55 1; 0.45 0 0.55 1" dur="7s" repeatCount="indefinite"/>
    <rect x="444" y="128" width="112" height="216" rx="24" fill="#15181D" stroke="#343A44" stroke-width="1.3"/>
    <rect x="450" y="134" width="100" height="204" rx="19" fill="#090B0E" stroke="#1F242B" stroke-width="1"/>
    <rect x="482" y="139" width="36" height="6" rx="3" fill="#242A32"/>

    <circle cx="462" cy="160" r="3" fill="${a}">
      <animate attributeName="opacity" values="1;0.25;1" dur="2.4s" repeatCount="indefinite"/>
    </circle>
    <text x="469" y="163" class="mono" font-size="8.5" font-weight="500" letter-spacing="1" fill="#A7ADB8">LIVE</text>
    <line x1="459" y1="172" x2="541" y2="172" stroke="#1B2027" stroke-width="1"/>

    <text x="459" y="190" class="mono" font-size="9.5" font-weight="500" fill="#F5F3ED">OpenCode</text>
    <circle cx="539" cy="187" r="2" fill="${a}"/>

    <rect x="458" y="200" width="56" height="23" rx="8" fill="#14181E" stroke="#242A32" stroke-width="1"/>
    <rect x="465" y="208" width="34" height="2.4" rx="1.2" fill="#58606C"/>
    <rect x="465" y="214" width="24" height="2.4" rx="1.2" fill="#3E454F"/>

    <rect x="484" y="229" width="58" height="23" rx="8" fill="${a}"/>
    <rect x="492" y="237" width="26" height="2.4" rx="1.2" fill="${work.accentInk}" fill-opacity="0.8"/>
    <rect x="492" y="243" width="38" height="2.4" rx="1.2" fill="${work.accentInk}" fill-opacity="0.45"/>

    <rect x="458" y="260" width="84" height="38" rx="9" fill="#11151A" stroke="#2D343D" stroke-width="1"/>
    <rect x="465" y="267" width="42" height="2.4" rx="1.2" fill="#69717C"/>
    <rect x="465" y="273" width="28" height="2.4" rx="1.2" fill="#3E454F"/>
    <rect x="465" y="282" width="31" height="11" rx="4" fill="${a}"/>
    <rect x="500" y="282" width="31" height="11" rx="4" fill="none" stroke="#3C444E" stroke-width="1"/>

    <rect x="458" y="308" width="84" height="18" rx="9" fill="#12161B" stroke="#252C34" stroke-width="1"/>
    <rect x="466" y="315.5" width="36" height="3" rx="1.5" fill="#404752"/>
    <circle cx="533" cy="317" r="4.5" fill="${a}"/>
    ${arrowUpRight(531.5, 315.5, 3, work.accentInk, 1.1)}
  </g>`;

  const body = `
  ${cardTopRow(work.index, work.category, a)}
  ${cardTitleDesc(work)}
  ${art}
  ${tagChips(work.tags, a)}`;
  return cardFrame(a, 'cardGlow', body);
}

function buildWorkBlokM(work) {
  const a = work.accent;
  const lime = '#D6FF3F';
  const cx = 470;
  const cy = 284;
  const hw = 17;
  const hh = 8.5;
  const hScale = 1.12;
  const fmt = (n) => Number(n.toFixed(1));
  const P = (u, v, z = 0) => [cx + (u - v) * hw, cy + (u + v) * hh - z];
  const poly = (pts) => pts.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ');

  // OpenStreetMap-inspired Melawai / Blok M massing: 5x5 blocks,
  // cross streets, green pockets, and a taller centre tower.
  const heights = {
    '-2,-2': 26, '-1,-2': 42, '0,-2': 64, '1,-2': 46, '2,-2': 20,
    '-2,-1': 32, '-1,-1': 56, '0,-1': 80, '1,-1': 50, '2,-1': 24,
    '-2,0': 38, '-1,0': 66, '0,0': 98, '1,0': 70, '2,0': 30,
    '-2,1': 24, '-1,1': 50, '0,1': 60, '1,1': 42, '2,1': 18,
    '-2,2': 16, '-1,2': 26, '0,2': 32, '1,2': 22,
  };
  const blocks = Object.entries(heights)
    .map(([key, h]) => {
      const [u, v] = key.split(',').map(Number);
      return { u, v, h: h * hScale };
    })
    .sort((p, q) => p.u + p.v - (q.u + q.v) || p.u - q.u);

  const s = 0.31;
  const buildings = blocks
    .map(({ u, v, h }) => {
      const [nx, ny] = P(u - s, v - s);
      const [ex, ey] = P(u + s, v - s);
      const [sx, sy] = P(u + s, v + s);
      const [wx, wy] = P(u - s, v + s);
      const nT = [nx, ny - h];
      const eT = [ex, ey - h];
      const sT = [sx, sy - h];
      const wT = [wx, wy - h];
      const isCenter = u === 0 && v === 0;
      const topFill = isCenter ? '#F5E8DC' : a;
      const topOp = isCenter ? 0.95 : 0.72 + (h / (98 * hScale)) * 0.24;
      return `<g>
    <polygon points="${poly([[wx, wy], [sx, sy], sT, wT])}" fill="#883A1B" fill-opacity="0.94"/>
    <polygon points="${poly([[sx, sy], [ex, ey], eT, sT])}" fill="#BC5528" fill-opacity="0.94"/>
    <polygon points="${poly([nT, eT, sT, wT])}" fill="${topFill}" fill-opacity="${topOp.toFixed(2)}" stroke="#FFD3B5" stroke-opacity="0.45" stroke-width="0.8" stroke-linejoin="round"/>
  </g>`;
    })
    .join('\n');

  // Ground plate: visible map rim + street lanes + two lime parks.
  const gExt = 2.65;
  const N = P(-gExt, -gExt);
  const E = P(gExt, -gExt);
  const S = P(gExt, gExt);
  const W = P(-gExt, gExt);
  let streets = '';
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const a1 = P(i, -gExt);
    const b1 = P(i, gExt);
    const c1 = P(-gExt, i);
    const d1 = P(gExt, i);
    streets += `<line x1="${fmt(a1[0])}" y1="${fmt(a1[1])}" x2="${fmt(b1[0])}" y2="${fmt(b1[1])}" stroke="${a}" stroke-opacity="0.20" stroke-width="1.1"/>
    <line x1="${fmt(c1[0])}" y1="${fmt(c1[1])}" x2="${fmt(d1[0])}" y2="${fmt(d1[1])}" stroke="${a}" stroke-opacity="0.20" stroke-width="1.1"/>`;
  }

  const park = (u, v) => {
    const ps = 0.31;
    const pts = [P(u - ps, v - ps), P(u + ps, v - ps), P(u + ps, v + ps), P(u - ps, v + ps)];
    const [mx, my] = P(u, v);
    return `<g>
    <polygon points="${poly(pts)}" fill="${lime}" fill-opacity="0.14" stroke="${lime}" stroke-opacity="0.5" stroke-width="0.9" stroke-linejoin="round"/>
    <circle cx="${fmt(mx - 3)}" cy="${fmt(my - 1)}" r="2.1" fill="${lime}" fill-opacity="0.65"/>
    <circle cx="${fmt(mx + 4)}" cy="${fmt(my + 2)}" r="1.6" fill="${lime}" fill-opacity="0.5"/>
  </g>`;
  };
  const parks = park(2, 2) + park(-2, 2);

  const topY = P(0, 0, 98 * hScale)[1];

  const art = `
  <polygon points="${poly([N, E, S, W])}" fill="#1B1410" stroke="#5C3D2B" stroke-width="1.1" stroke-linejoin="round"/>
  ${streets}
  ${parks}
  ${buildings}
  <circle cx="${cx}" cy="${fmt(topY)}" r="3.6" fill="#F5E8DC"/>
  <circle cx="${cx}" cy="${fmt(topY)}" r="3.6" fill="none" stroke="${a}" stroke-width="1.2">
    <animate attributeName="r" values="3.6;16;3.6" dur="3.8s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.9;0;0.9" dur="3.8s" repeatCount="indefinite"/>
  </circle>
  ${plusMark(380, 242, '#F5F3ED', 0.32, 4)}
  ${plusMark(558, 202, '#F5F3ED', 0.28, 4)}`;

  const body = `
  ${cardTopRow(work.index, work.category, a)}
  ${cardTitleDesc(work)}
  ${art}
  ${tagChips(work.tags, a)}`;
  return cardFrame(a, 'cardGlow', body);
}

/* -------------------------------------------------------------------------- */
/*  Toolbox card                                                               */
/* -------------------------------------------------------------------------- */

function buildToolbox() {
  const a = '#D6FF3F';
  let sections = '';
  const positions = [
    { labelY: 150, lineYs: [180, 206] },
    { labelY: 250, lineYs: [280, 306] },
    { labelY: 350, lineYs: [380] },
  ];
  TOOLBOX.forEach((section, i) => {
    const pos = positions[i];
    sections += `\n  <text x="32" y="${pos.labelY}" class="mono" font-size="12.5" font-weight="500" letter-spacing="1.8" fill="${a}">${esc(section.label)}</text>`;
    section.lines.forEach((line, j) => {
      sections += `\n  <text x="32" y="${pos.lineYs[j]}" class="sg" font-size="19" font-weight="500" fill="${CARD.text2}">${esc(line)}</text>`;
    });
  });

  const body = `
  <rect x="32" y="38" width="6" height="6" transform="rotate(45 35 41)" fill="${a}"/>
  <text x="48" y="50" class="mono" font-size="13.5" font-weight="500" letter-spacing="1.8" fill="${a}">04 / TOOLBOX</text>
  <path d="${SPARK}" transform="translate(540 44) scale(0.2)" fill="${a}"/>

  <text x="32" y="108" class="sg" font-size="34" font-weight="700" letter-spacing="-0.8" fill="${CARD.text}">Daily drivers<tspan fill="${a}">.</tspan></text>
  ${sections}

  <line x1="32" y1="226" x2="558" y2="226" stroke="${CARD.lineSoft}" stroke-width="1"/>
  <line x1="32" y1="326" x2="558" y2="326" stroke="${CARD.lineSoft}" stroke-width="1"/>
  <path d="M22 1.5H568" stroke="url(#topEdge)" stroke-width="1.4"/>`;

  // Inject a subtle lime glow in the corner through the card frame glow.
  return cardFrame(a, 'cardGlow', body, '', 0.13);
}

/* -------------------------------------------------------------------------- */
/*  Signal card (auto-updated)                                                 */
/* -------------------------------------------------------------------------- */

function cleanText(value) {
  return String(value ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapMono(text, maxChars, maxLines) {
  const words = cleanText(text).split(' ').filter(Boolean);
  const lines = [];
  let line = '';
  const pushLine = (value) => lines.push(value.trimEnd());

  for (const word of words) {
    let current = word;
    if (current.length > maxChars) {
      // Hard-split long words / URLs.
      while (current.length > maxChars) {
        if (line) {
          pushLine(line);
          line = '';
        }
        lines.push(current.slice(0, maxChars));
        current = current.slice(maxChars);
      }
    }
    if (!current) continue;
    const candidate = line ? `${line} ${current}` : current;
    if (candidate.length <= maxChars) {
      line = candidate;
    } else {
      if (line) pushLine(line);
      line = current;
    }
  }
  if (line) pushLine(line);
  if (lines.length === 0) lines.push('');

  if (lines.length > maxLines) {
    lines.length = maxLines;
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = `${last.slice(0, Math.max(0, maxChars - 3)).trimEnd()}...`;
  }
  return lines;
}

function stateChip(label, xRight, yCenter) {
  const fs = 11;
  const ls = 1.1;
  const padX = 10;
  const h = 22;
  const stride = fs * 0.6 + ls;
  const w = Math.ceil(label.length * stride + padX * 2 - ls);
  const x = xRight - w;
  const y = yCenter - h / 2;
  let fill = 'none';
  let stroke = '#353C46';
  let textFill = '#9CA3AF';
  if (label === 'OPEN') {
    fill = '#D6FF3F';
    stroke = 'none';
    textFill = '#0A0C07';
  } else if (label === 'MERGED') {
    fill = '#F5F3ED';
    stroke = 'none';
    textFill = '#0A0C07';
  } else if (label === 'CLOSED') {
    fill = 'none';
    stroke = '#353C46';
    textFill = '#9CA3AF';
  }
  return `<rect x="${x.toFixed(1)}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>
  <text x="${(x + w / 2).toFixed(1)}" y="${(yCenter + 3.7).toFixed(1)}" text-anchor="middle" class="mono" font-size="${fs}" font-weight="500" letter-spacing="${ls}" fill="${textFill}">${esc(label)}</text>`;
}

function buildSignal(prs) {
  const a = '#D6FF3F';
  const items = prs.slice(0, 3);
  let feed = '';
  if (items.length === 0) {
    feed = `
  <text x="32" y="150" class="sg" font-size="24" font-weight="500" fill="${CARD.text}">No public pull requests yet.</text>
  <text x="32" y="180" class="mono" font-size="12.5" font-weight="400" fill="${CARD.sub}">This card updates itself from GitHub.</text>`;
  } else {
    let y = 108;
    items.forEach((pr, i) => {
      const lines = wrapMono(pr.title, 56, 2);
      const stateLabel = pr.state === 'MERGED' ? 'MERGED' : pr.state === 'OPEN' ? 'OPEN' : 'CLOSED';
      const repoFull = cleanText(`${pr.repository.owner.login}/${pr.repository.name}`);
      const repoText = repoFull.length > 26 ? cleanText(pr.repository.name) : repoFull;
      const repoLabel = linesOfRepo(repoText, pr.number);
      feed += `\n  <text x="32" y="${y}" class="mono" font-size="14.5" font-weight="500" fill="${CARD.text2}">${repoLabel}</text>`;
      feed += `\n  ${stateChip(stateLabel, 558, y - 4)}`;
      lines.forEach((ln, li) => {
        feed += `\n  <text x="32" y="${y + 27 + li * 24}" class="mono" font-size="15.5" font-weight="400" fill="${CARD.text}">${esc(ln)}</text>`;
      });
      const lastBaseline = y + 27 + (lines.length - 1) * 24;
      if (i < items.length - 1) {
        const dividerY = lastBaseline + 17;
        feed += `\n  <line x1="32" y1="${dividerY}" x2="558" y2="${dividerY}" stroke="${CARD.line}" stroke-width="1"/>`;
        y = dividerY + 28;
      }
    });
  }

  const body = `
  <rect x="32" y="38" width="6" height="6" transform="rotate(45 35 41)" fill="${a}"/>
  <text x="48" y="50" class="mono" font-size="13.5" font-weight="500" letter-spacing="1.8" fill="${a}">03 / OPEN-SOURCE SIGNAL</text>
  <circle cx="446" cy="45.5" r="3.4" fill="${a}">
    <animate attributeName="opacity" values="1;0.25;1" dur="2.4s" repeatCount="indefinite"/>
  </circle>
  <text x="558" y="50" text-anchor="end" class="mono" font-size="11.5" font-weight="500" letter-spacing="1.4" fill="${CARD.sub}">SYNCED DAILY</text>
  <line x1="32" y1="72" x2="558" y2="72" stroke="${CARD.lineSoft}" stroke-width="1"/>
  ${feed}
  <line x1="32" y1="366" x2="558" y2="366" stroke="${CARD.lineSoft}" stroke-width="1"/>
  <text x="32" y="395" class="mono" font-size="11.5" font-weight="500" letter-spacing="1.3" fill="${CARD.faint}">AUTO-UPDATED VIA GITHUB ACTIONS</text>
  <text x="558" y="395" text-anchor="end" class="mono" font-size="11.5" font-weight="500" letter-spacing="1.3" fill="${CARD.sub}">GITHUB / FAJRIZKY</text>
  <path d="M22 1.5H568" stroke="url(#topEdge)" stroke-width="1.4"/>`;

  return cardFrame(a, 'cardGlow', body, '', 0.16, ['mono400', 'mono500']);
}

function linesOfRepo(repo, number) {
  // Escape separately so the number gets accent color.
  return `${esc(repo)}<tspan fill="#D6FF3F"> #${esc(number)}</tspan>`;
}

/* -------------------------------------------------------------------------- */
/*  Badges                                                                     */
/* -------------------------------------------------------------------------- */

const ICONS = {
  github:
    'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  linkedin:
    'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
};

function buildBadge({ icon, label }) {
  const fs = 12.5;
  const ls = 0.9;
  const stride = fs * 0.6 + ls;
  const textW = Math.ceil(label.length * stride);
  const h = 48;
  const w = 16 + 18 + 10 + textW + 10 + 10 + 16;
  const arrowX = w - 16 - 10 - 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" role="img">
<style>
.mono{font-family:ui-monospace,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace;}
</style>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${(h - 2) / 2}" fill="#0E1013" stroke="#2B3139" stroke-width="1.2"/>
<g transform="translate(17 15) scale(0.75)">
  <path d="${ICONS[icon]}" fill="#D6FF3F"/>
</g>
<text x="${16 + 18 + 10}" y="28.5" class="mono" font-size="${fs}" font-weight="600" letter-spacing="${ls}" fill="#F2F1EC">${esc(label)}</text>
${arrowUpRight(w - 28, 19, 10, '#D6FF3F', 1.7)}
</svg>`;
}

/* -------------------------------------------------------------------------- */
/*  Live data                                                                  */
/* -------------------------------------------------------------------------- */

async function fetchPullRequests(token) {
  const query = `query($q: String!) {
    search(query: $q, type: ISSUE, first: 20) {
      nodes {
        ... on PullRequest {
          number
          title
          state
          url
          createdAt
          repository { name owner { login } }
        }
      }
    }
  }`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'fajrizky-profile-assets',
    },
    body: JSON.stringify({
      query,
      variables: { q: `author:${PROFILE.handle} type:pr is:public` },
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL returned HTTP ${res.status}`);
  const payload = await res.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((e) => e.message).join('; '));
  }
  const nodes = payload.data?.search?.nodes ?? [];
  return nodes
    .filter(Boolean)
    .filter((pr) => pr.state === 'OPEN' || pr.state === 'MERGED')
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

/* -------------------------------------------------------------------------- */
/*  Build                                                                      */
/* -------------------------------------------------------------------------- */

function writeAsset(name, content) {
  const target = path.join(ASSETS, name);
  fs.writeFileSync(target, `${content.trim()}\n`, 'utf8');
  console.log(`wrote assets/${name} (${Buffer.byteLength(content)} bytes)`);
}

async function main() {
  fs.mkdirSync(ASSETS, { recursive: true });

  writeAsset('hero-dark.svg', buildHero('dark'));
  writeAsset('hero-light.svg', buildHero('light'));
  writeAsset('work-mobile.svg', buildWorkMobile(WORK[0]));
  writeAsset('work-blokm.svg', buildWorkBlokM(WORK[1]));
  writeAsset('toolbox.svg', buildToolbox());
  writeAsset('badge-linkedin.svg', buildBadge({ icon: 'linkedin', label: 'in/fajrizkydiputra' }));
  writeAsset('badge-github.svg', buildBadge({ icon: 'github', label: 'github.com/Fajrizky' }));

  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const signalPath = path.join(ASSETS, 'signal.svg');
  if (token) {
    try {
      const prs = await fetchPullRequests(token);
      writeAsset('signal.svg', buildSignal(prs));
    } catch (error) {
      console.warn(`signal.svg not refreshed: ${error.message}`);
      if (!fs.existsSync(signalPath)) {
        writeAsset('signal.svg', buildSignal([]));
      }
    }
  } else {
    console.log('no GITHUB_TOKEN / GH_TOKEN: leaving assets/signal.svg unchanged');
    if (!fs.existsSync(signalPath)) {
      writeAsset('signal.svg', buildSignal([]));
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
