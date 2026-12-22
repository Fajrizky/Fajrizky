#!/usr/bin/env node
/**
 * Generates the static SVG artwork and refreshes the "Open source" block in
 * README.md from public GitHub pull request data.
 *
 * Static assets are deterministic. Live data is fetched with GITHUB_TOKEN or
 * GH_TOKEN; without a token the README block is left untouched.
 *
 * Run: node scripts/generate-assets.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'assets');
const FONTS = path.join(ASSETS, 'fonts');
const README = path.join(ROOT, 'README.md');

const PROFILE = {
  handle: 'Fajrizky',
  name: 'Fajrizky',
  linkedin: 'https://www.linkedin.com/in/fajrizkydiputra/',
  github: 'https://github.com/Fajrizky',
};

const INK = '#15130F';
const PAPER = '#F4F0E6';
const PAPER_DIM = '#EAE3D5';
const VERMILION_ON_PAPER = '#C23A21';
const VERMILION_ON_INK = '#FF7B5C';
const BORDER_ON_INK = '#2A2620';
const BORDER_ON_PAPER = '#D8D1C2';

const FONT_FILES = {
  regular: { file: 'instrument-serif-regular.woff2', style: 'normal' },
  italic: { file: 'instrument-serif-italic.woff2', style: 'italic' },
};

const SERIF_STACK = `'Instrument Serif',Georgia,'Times New Roman',serif`;

const fontCache = new Map();
function fontData(style) {
  if (!fontCache.has(style)) {
    const def = FONT_FILES[style];
    fontCache.set(style, fs.readFileSync(path.join(FONTS, def.file)).toString('base64'));
  }
  return fontCache.get(style);
}

function fontCss(styles) {
  return styles
    .map((style) => {
      const def = FONT_FILES[style];
      return `@font-face{font-family:'Instrument Serif';font-style:${def.style};font-weight:400;font-display:block;src:url(data:font/woff2;base64,${fontData(style)}) format('woff2');}`;
    })
    .join('\n');
}

const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

/* -------------------------------------------------------------------------- */
/*  Hero                                                                       */
/* -------------------------------------------------------------------------- */

function contourPath(cx, cy, radius, phase, wobble) {
  const points = [];
  const count = 12;
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const r = radius * (1 + wobble * Math.sin(3 * t + phase) + wobble * 0.45 * Math.sin(5 * t - phase * 1.7));
    points.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
  }
  const fmt = (n) => Number(n.toFixed(1));
  let d = `M${fmt(points[0][0])} ${fmt(points[0][1])}`;
  for (let i = 0; i < count; i++) {
    const p0 = points[(i - 1 + count) % count];
    const p1 = points[i];
    const p2 = points[(i + 1) % count];
    const p3 = points[(i + 2) % count];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${fmt(c1[0])} ${fmt(c1[1])} ${fmt(c2[0])} ${fmt(c2[1])} ${fmt(p2[0])} ${fmt(p2[1])}`;
  }
  return `${d}Z`;
}

function contourPoint(cx, cy, radius, angle, phase, wobble) {
  const r = radius * (1 + wobble * Math.sin(3 * angle + phase) + wobble * 0.45 * Math.sin(5 * angle - phase * 1.7));
  return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
}

const HERO_THEMES = {
  dark: {
    bg: INK,
    fg: PAPER,
    accent: VERMILION_ON_INK,
    border: BORDER_ON_INK,
  },
  light: {
    bg: PAPER,
    fg: INK,
    accent: VERMILION_ON_PAPER,
    border: BORDER_ON_PAPER,
  },
};

function buildHero(themeName) {
  const t = HERO_THEMES[themeName];
  const cx = 1004;
  const cy = 168;
  const loops = [
    { r: 128, phase: 0.3, wobble: 0.10, opacity: 0.28, width: 1.2, accent: false },
    { r: 113, phase: 1.2, wobble: 0.11, opacity: 0.46, width: 1.4, accent: false },
    { r: 97, phase: 2.0, wobble: 0.12, opacity: 0.34, width: 1.2, accent: false },
    { r: 81, phase: 0.7, wobble: 0.13, opacity: 1, width: 1.8, accent: true },
    { r: 65, phase: 2.7, wobble: 0.13, opacity: 0.42, width: 1.3, accent: false },
    { r: 49, phase: 1.7, wobble: 0.12, opacity: 0.72, width: 1.5, accent: false },
    { r: 34, phase: 0.2, wobble: 0.11, opacity: 0.50, width: 1.3, accent: false },
    { r: 20, phase: 2.2, wobble: 0.10, opacity: 0.85, width: 1.5, accent: false },
  ];
  const accentLoop = loops.find((loop) => loop.accent);
  const marker = contourPoint(cx, cy, accentLoop.r, 0.72, accentLoop.phase, accentLoop.wobble);

  const paths = loops
    .map((loop) => {
      const stroke = loop.accent ? t.accent : t.fg;
      const opacity = loop.accent ? 1 : loop.opacity;
      return `<path d="${contourPath(cx, cy, loop.r, loop.phase, loop.wobble)}" fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="${loop.width}" stroke-linejoin="round"/>`;
    })
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="340" viewBox="0 0 1200 340" role="img" aria-label="Fajrizky: desktop plugins, Rust tools, and 3D web apps.">
<style>
${fontCss(['regular', 'italic'])}
.serif{font-family:${SERIF_STACK};font-weight:400;}
</style>
<rect width="1200" height="340" fill="${t.bg}"/>
${paths}
<circle cx="${marker[0].toFixed(1)}" cy="${marker[1].toFixed(1)}" r="5.5" fill="${t.accent}"/>
<text x="64" y="190" class="serif" font-size="176" fill="${t.fg}">Fajrizky</text>
<text x="64" y="280" class="serif" font-size="44" font-style="italic" fill="${t.fg}">Desktop plugins, Rust tools, and 3D web apps<tspan fill="${t.accent}">.</tspan></text>
<rect x="0.6" y="0.6" width="1198.8" height="338.8" fill="none" stroke="${t.border}" stroke-width="1.2"/>
</svg>`;
}

/* -------------------------------------------------------------------------- */
/*  Project plates                                                             */
/* -------------------------------------------------------------------------- */

function buildPlateMobile() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="280" viewBox="0 0 1200 280" role="img" aria-label="Line illustration of a phone showing an OpenCode session with an approve button.">
<style>
${fontCss(['regular'])}
.serif{font-family:${SERIF_STACK};font-weight:400;}
</style>
<rect width="1200" height="280" fill="${INK}"/>

<text x="64" y="122" class="serif" font-size="92" fill="${PAPER}">opencode-</text>
<text x="64" y="216" class="serif" font-size="92" fill="${PAPER}">mobile-control<tspan fill="${VERMILION_ON_INK}">.</tspan></text>

<g>
  <rect x="916" y="26" width="138" height="228" rx="22" fill="none" stroke="${PAPER}" stroke-width="2"/>
  <rect x="925" y="35" width="120" height="210" rx="17" fill="none" stroke="${PAPER}" stroke-opacity="0.38" stroke-width="1.1"/>
  <line x1="968" y1="42" x2="1002" y2="42" stroke="${PAPER}" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round"/>

  <circle cx="939" cy="59" r="4" fill="none" stroke="${PAPER}" stroke-opacity="0.6" stroke-width="1.2"/>
  <rect x="949" y="56.5" width="34" height="2.5" rx="1.25" fill="${PAPER}" fill-opacity="0.55"/>
  <line x1="934" y1="72" x2="1036" y2="72" stroke="${PAPER}" stroke-opacity="0.2" stroke-width="1"/>

  <rect x="934" y="84" width="102" height="54" rx="6" fill="none" stroke="${PAPER}" stroke-opacity="0.38" stroke-width="1.1"/>
  <rect x="943" y="93" width="58" height="3" rx="1.5" fill="${PAPER}" fill-opacity="0.45"/>
  <rect x="943" y="101" width="40" height="3" rx="1.5" fill="${PAPER}" fill-opacity="0.25"/>
  <rect x="943" y="114" width="40" height="15" rx="3" fill="${VERMILION_ON_INK}"/>
  <path d="M953 121.5l4 4 7-8" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="989" y="114" width="38" height="15" rx="3" fill="none" stroke="${PAPER}" stroke-opacity="0.35" stroke-width="1.1"/>

  <rect x="934" y="150" width="102" height="32" rx="6" fill="none" stroke="${PAPER}" stroke-opacity="0.28" stroke-width="1.1"/>
  <circle cx="947" cy="166" r="5" fill="none" stroke="${PAPER}" stroke-opacity="0.5" stroke-width="1.2"/>
  <rect x="958" y="160" width="44" height="3" rx="1.5" fill="${PAPER}" fill-opacity="0.35"/>
  <rect x="958" y="168" width="30" height="3" rx="1.5" fill="${PAPER}" fill-opacity="0.22"/>

  <rect x="934" y="194" width="102" height="20" rx="10" fill="none" stroke="${PAPER}" stroke-opacity="0.3" stroke-width="1.1"/>
  <rect x="944" y="202.5" width="38" height="2.5" rx="1.25" fill="${PAPER}" fill-opacity="0.25"/>
  <circle cx="1023" cy="204" r="5.5" fill="none" stroke="${PAPER}" stroke-opacity="0.45" stroke-width="1.2"/>

  <rect x="934" y="223" width="102" height="14" rx="7" fill="none" stroke="${PAPER}" stroke-opacity="0.22" stroke-width="1"/>
  <rect x="944" y="228.5" width="26" height="3" rx="1.5" fill="${PAPER}" fill-opacity="0.25"/>
</g>

<path d="M1074 82a28 28 0 0 1 28 28" fill="none" stroke="${PAPER}" stroke-opacity="0.35" stroke-width="1.4" stroke-linecap="round"/>
<path d="M1066 70a40 40 0 0 1 40 40" fill="none" stroke="${PAPER}" stroke-opacity="0.18" stroke-width="1.4" stroke-linecap="round"/>

<rect x="0.6" y="0.6" width="1198.8" height="278.8" fill="none" stroke="${BORDER_ON_INK}" stroke-width="1.2"/>
</svg>`;
}

function buildPlateBlokm() {
  const cx = 930;
  const cy = 178;
  const hw = 33;
  const hh = 16;
  const hScale = 1.2;
  const fmt = (n) => Number(n.toFixed(1));
  const P = (u, v, z = 0) => [cx + (u - v) * hw, cy + (u + v) * hh - z];
  const poly = (points) => points.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ');

  const heights = {
    '-2,-2': 26, '-1,-2': 42, '0,-2': 64, '1,-2': 46, '2,-2': 20,
    '-2,-1': 32, '-1,-1': 56, '0,-1': 80, '1,-1': 50, '2,-1': 24,
    '-2,0': 38, '-1,0': 66, '0,0': 98, '1,0': 70, '2,0': 30,
    '-2,1': 24, '-1,1': 50, '0,1': 60, '1,1': 42, '2,1': 18,
    '-1,2': 26, '0,2': 32, '1,2': 22,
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
      const isCentre = u === 0 && v === 0;
      const topFill = isCentre ? VERMILION_ON_PAPER : INK;
      return `<g>
    <polygon points="${poly([[wx, wy], [sx, sy], sT, wT])}" fill="${INK}" fill-opacity="0.62"/>
    <polygon points="${poly([[sx, sy], [ex, ey], eT, sT])}" fill="${INK}" fill-opacity="0.42"/>
    <polygon points="${poly([nT, eT, sT, wT])}" fill="${topFill}"/>
  </g>`;
    })
    .join('\n  ');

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
    streets += `<line x1="${fmt(a1[0])}" y1="${fmt(a1[1])}" x2="${fmt(b1[0])}" y2="${fmt(b1[1])}" stroke="${INK}" stroke-opacity="0.22" stroke-width="1.1"/>
  <line x1="${fmt(c1[0])}" y1="${fmt(c1[1])}" x2="${fmt(d1[0])}" y2="${fmt(d1[1])}" stroke="${INK}" stroke-opacity="0.22" stroke-width="1.1"/>
  `;
  }

  const park = (u, v) => {
    const ps = 0.31;
    const pts = [P(u - ps, v - ps), P(u + ps, v - ps), P(u + ps, v + ps), P(u - ps, v + ps)];
    const [mx, my] = P(u, v);
    return `<g>
    <polygon points="${poly(pts)}" fill="${PAPER}" stroke="${INK}" stroke-opacity="0.45" stroke-width="1"/>
    <circle cx="${fmt(mx - 4)}" cy="${fmt(my - 1)}" r="2.4" fill="${INK}" fill-opacity="0.55"/>
    <circle cx="${fmt(mx + 4)}" cy="${fmt(my + 2)}" r="1.8" fill="${INK}" fill-opacity="0.40"/>
  </g>`;
  };
  const parks = `${park(2, 2)}\n  ${park(-2, 2)}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="280" viewBox="0 0 1200 280" role="img" aria-label="Isometric illustration of city blocks with one landmark tower highlighted in red.">
<style>
${fontCss(['regular'])}
.serif{font-family:${SERIF_STACK};font-weight:400;}
</style>
<rect width="1200" height="280" fill="${PAPER}"/>

<text x="64" y="176" class="serif" font-size="108" fill="${INK}">blok-m-3d<tspan fill="${VERMILION_ON_PAPER}">.</tspan></text>

<polygon points="${poly([N, E, S, W])}" fill="${PAPER_DIM}" stroke="${INK}" stroke-opacity="0.55" stroke-width="1.2" stroke-linejoin="round"/>
${streets}${parks}
  ${buildings}

<rect x="0.6" y="0.6" width="1198.8" height="278.8" fill="none" stroke="${BORDER_ON_PAPER}" stroke-width="1.2"/>
</svg>`;
}

/* -------------------------------------------------------------------------- */
/*  Open source block                                                          */
/* -------------------------------------------------------------------------- */

const START = '<!-- SIGNALS:START -->';
const END = '<!-- SIGNALS:END -->';

function cleanTitle(value) {
  return String(value ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\\/g, '\\\\')
    .replace(/([`*_\[\]])/g, '\\$1')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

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
    throw new Error(payload.errors.map((error) => error.message).join('; '));
  }
  const nodes = payload.data?.search?.nodes ?? [];
  return nodes
    .filter(Boolean)
    .filter((pr) => pr.state === 'OPEN' || pr.state === 'MERGED')
    .filter((pr) => String(pr.url).startsWith('https://github.com/'))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)) || b.number - a.number);
}

function renderSignals(prs, isoDate) {
  const lines = [`Last synced: ${isoDate}`, ''];
  const recent = prs.slice(0, 3);
  if (recent.length === 0) {
    lines.push('No open public pull requests right now.');
  } else {
    for (const pr of recent) {
      const repo = `${pr.repository.owner.login}/${pr.repository.name}`;
      const state = pr.state === 'MERGED' ? 'merged' : 'open';
      lines.push(`- [${esc(repo)} #${pr.number}](${pr.url}): ${cleanTitle(pr.title)} (${state})`);
    }
  }
  return lines.join('\n');
}

function updateReadmeSignals(prs, isoDate) {
  const readme = fs.readFileSync(README, 'utf8');
  const start = readme.indexOf(START);
  const end = readme.indexOf(END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error('README.md is missing SIGNALS markers');
  }
  const block = `${START}\n${renderSignals(prs, isoDate)}\n${END}`;
  const next = readme.slice(0, start) + block + readme.slice(end + END.length);
  if (next !== readme) {
    fs.writeFileSync(README, next, 'utf8');
    console.log('updated README.md open-source block');
  } else {
    console.log('README.md open-source block already current');
  }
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
  writeAsset('plate-mobile.svg', buildPlateMobile());
  writeAsset('plate-blokm.svg', buildPlateBlokm());

  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const isAction = process.env.GITHUB_ACTIONS === 'true';
  if (!token) {
    if (isAction) throw new Error('GITHUB_TOKEN is required in GitHub Actions');
    console.log('no GITHUB_TOKEN or GH_TOKEN: README open-source block left untouched');
    return;
  }

  const prs = await fetchPullRequests(token);
  const isoDate = new Date().toISOString().slice(0, 10);
  updateReadmeSignals(prs, isoDate);
}

main().catch((error) => {
  console.error(`asset generation failed: ${error.message}`);
  process.exitCode = 1;
});
