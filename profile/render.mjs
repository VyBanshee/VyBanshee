import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(__dirname, 'cards');
const README_PATH = path.join(ROOT_DIR, 'README.md');

const FONT_REGULAR_PATH = path.join(
  ROOT_DIR,
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'
);
const FONT_BOLD_PATH = path.join(
  ROOT_DIR,
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2'
);

const THEMES = {
  light: {
    bg: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#CBD5E1',
    text: '#0F172A',
    secondary: '#475569',
    squares: ['#E2E8F0', '#BFDBFE', '#60A5FA', '#2563EB', '#1D4ED8'],
    avatarShades: ['#DBEAFE', '#BFDBFE', '#93C5FD', '#60A5FA', '#3B82F6', '#2563EB', '#1E3A8A'],
    highlight: '#1D4ED8',
    accent: '#2563EB',
    pillBg: '#EFF6FF',
    pillBorder: '#BFDBFE'
  },
  dark: {
    bg: '#0B0F17',
    surface: '#111827',
    border: '#1E293B',
    text: '#F8FAFC',
    secondary: '#94A3B8',
    squares: ['#151C2C', '#1E3A8A', '#1D4ED8', '#3B82F6', '#60A5FA'],
    avatarShades: ['#DBEAFE', '#93C5FD', '#60A5FA', '#3B82F6', '#2563EB', '#1D4ED8', '#172554'],
    highlight: '#60A5FA',
    accent: '#3B82F6',
    pillBg: '#172554',
    pillBorder: '#1E40AF'
  }
};

// 5x7 pixel font for Header name
const PIXEL_FONT_5X7 = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  a: ['00000', '00000', '01110', '00001', '01111', '10001', '01111'],
  b: ['10000', '10000', '11110', '10001', '10001', '10001', '11110'],
  c: ['00000', '00000', '01111', '10000', '10000', '10000', '01111'],
  d: ['00001', '00001', '01111', '10001', '10001', '10001', '01111'],
  e: ['00000', '00000', '01110', '10001', '11111', '10000', '01111'],
  f: ['00110', '01001', '01000', '11100', '01000', '01000', '01000'],
  g: ['00000', '01111', '10001', '10001', '01111', '00001', '01110'],
  h: ['10000', '10000', '11110', '10001', '10001', '10001', '10001'],
  i: ['00100', '00000', '01100', '00100', '00100', '00100', '01110'],
  j: ['00010', '00000', '00110', '00010', '00010', '10010', '01100'],
  k: ['10000', '10000', '10010', '10100', '11000', '10100', '10010'],
  l: ['01100', '00100', '00100', '00100', '00100', '00100', '01110'],
  m: ['00000', '00000', '11010', '10101', '10101', '10001', '10001'],
  n: ['00000', '00000', '11110', '10001', '10001', '10001', '10001'],
  o: ['00000', '00000', '01110', '10001', '10001', '10001', '01110'],
  p: ['00000', '11110', '10001', '10001', '11110', '10000', '10000'],
  q: ['00000', '01111', '10001', '10001', '01111', '00001', '00001'],
  r: ['00000', '00000', '10110', '11001', '10000', '10000', '10000'],
  s: ['00000', '00000', '01111', '10000', '01110', '00001', '11110'],
  t: ['01000', '01000', '11100', '01000', '01000', '01001', '00110'],
  u: ['00000', '00000', '10001', '10001', '10001', '10011', '01101'],
  v: ['00000', '00000', '10001', '10001', '10001', '01010', '00100'],
  w: ['00000', '00000', '10001', '10001', '10101', '11011', '10001'],
  x: ['00000', '00000', '10001', '01010', '00100', '01010', '10001'],
  y: ['00000', '10001', '10001', '01111', '00001', '10001', '01110'],
  z: ['00000', '00000', '11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '_': ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
  ' ': ['000', '000', '000', '000', '000', '000', '000']
};

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function deterministicHash(text) {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 7);
}

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function getSimpleIconPath(slug) {
  if (!slug) return null;
  const key = 'si' + slug.charAt(0).toUpperCase() + slug.slice(1).toLowerCase();
  const icon = simpleIcons[key];
  return icon ? icon.path : null;
}

function renderIconSvg(slug, x, y, size, color) {
  const siPath = getSimpleIconPath(slug);
  if (siPath) {
    const scale = size / 24;
    return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})"><path d="${siPath}" fill="${color}"/></g>`;
  }

  // Fallback simple line icons for missing slugs (e.g., linkedin, email)
  if (slug === 'linkedin') {
    const s = size / 24;
    return `<g transform="translate(${x}, ${y}) scale(${s.toFixed(4)})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="3"/>
      <path d="M8 11v5"/>
      <path d="M8 8v.01"/>
      <path d="M12 16v-5"/>
      <path d="M16 16v-3a2 2 0 0 0-4 0"/>
    </g>`;
  }
  if (slug === 'email' || slug === 'mail') {
    const s = size / 24;
    return `<g transform="translate(${x}, ${y}) scale(${s.toFixed(4)})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2"/>
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
    </g>`;
  }

  // Generic square-code line icon
  const s = size / 24;
  return `<g transform="translate(${x}, ${y}) scale(${s.toFixed(4)})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="3"/>
    <path d="m9 9-3 3 3 3"/>
    <path d="m15 9 3 3-3 3"/>
  </g>`;
}

async function buildFontCss(fontBuffers, text) {
  const uniqueChars = Array.from(new Set(text + ' 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.-_/:()[]->@#$%&*+,')).join('');
  const [regSubset, boldSubset] = await Promise.all([
    subsetFont(fontBuffers.regular, uniqueChars, { targetFormat: 'woff2' }),
    subsetFont(fontBuffers.bold, uniqueChars, { targetFormat: 'woff2' })
  ]);

  return `
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 400;
      src: url(data:font/woff2;base64,${regSubset.toString('base64')}) format('woff2');
    }
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 700;
      src: url(data:font/woff2;base64,${boldSubset.toString('base64')}) format('woff2');
    }
  `;
}

function wrapSvg({ width, height, fontCss, extraCss = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  <style>
    ${fontCss}
    svg {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      shape-rendering: geometricPrecision;
    }
    ${extraCss}
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
        opacity: 1 !important;
        transform: none !important;
      }
    }
  </style>
  ${body}
</svg>`;
}

async function processAvatarGrid(photoPath) {
  const absPath = path.resolve(ROOT_DIR, photoPath);
  const meta = await sharp(absPath).metadata();
  const w = meta.width || 736;
  const h = meta.height || 736;
  const gridSize = 48;

  // Tightly crop to the character's face
  const cropSize = Math.round(Math.min(w, h) * 0.54);
  const left = Math.max(0, Math.round(w * 0.53 - cropSize / 2));
  const top = Math.max(0, Math.round(h * 0.44 - cropSize / 2));

  const cropOpts = {
    left: Math.min(left, w - cropSize),
    top: Math.min(top, h - cropSize),
    width: cropSize,
    height: cropSize
  };

  // Color pass for background flood-fill detection, grayscale+contrast pass for 7-shade detail
  const [{ data: colorData }, { data: grayData }] = await Promise.all([
    sharp(absPath)
      .extract(cropOpts)
      .resize(gridSize, gridSize, { fit: 'cover', kernel: 'lanczos3' })
      .raw()
      .toBuffer({ resolveWithObject: true }),
    sharp(absPath)
      .extract(cropOpts)
      .grayscale()
      .normalise()
      .linear(1.25, -15)
      .resize(gridSize, gridSize, { fit: 'cover', kernel: 'lanczos3' })
      .raw()
      .toBuffer({ resolveWithObject: true })
  ]);

  // Flood-fill background from the outer edges to keep plain background empty
  const totalCells = gridSize * gridSize;
  const isBg = new Uint8Array(totalCells);
  const getRgb = (idx) => [colorData[idx * 3], colorData[idx * 3 + 1], colorData[idx * 3 + 2]];

  const cornerSamples = [
    getRgb(0),
    getRgb(gridSize - 1),
    getRgb((gridSize - 1) * gridSize),
    getRgb(totalCells - 1)
  ];
  const avgCorner = cornerSamples.reduce(
    (acc, c) => [acc[0] + c[0] / 4, acc[1] + c[1] / 4, acc[2] + c[2] / 4],
    [0, 0, 0]
  );

  const colorDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const queue = [];
  const visited = new Uint8Array(totalCells);

  for (let x = 0; x < gridSize; x++) {
    queue.push(x, (gridSize - 1) * gridSize + x);
  }
  for (let y = 0; y < gridSize; y++) {
    queue.push(y * gridSize, y * gridSize + (gridSize - 1));
  }

  while (queue.length > 0) {
    const idx = queue.pop();
    if (visited[idx]) continue;
    visited[idx] = 1;
    const rgb = getRgb(idx);
    const lum = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
    const isPinkishBg = rgb[0] > 180 && rgb[2] > 150 && colorDist(rgb, avgCorner) < 28 && lum > 130;
    if (!isPinkishBg) continue;

    isBg[idx] = 1;
    const x = idx % gridSize;
    const y = Math.floor(idx / gridSize);
    if (x > 0) queue.push(idx - 1);
    if (x < gridSize - 1) queue.push(idx + 1);
    if (y > 0) queue.push(idx - gridSize);
    if (y < gridSize - 1) queue.push(idx + gridSize);
  }

  // Quantile / percentile bucketing across foreground pixels so all 7 shades of blue are evenly used
  const fgPixels = [];
  for (let i = 0; i < totalCells; i++) {
    if (isBg[i]) continue;
    fgPixels.push({ idx: i, val: grayData[i] });
  }
  // Sort descending: brightest (skin highlights) -> rank 0, darkest (eyes/outlines) -> rank 6
  fgPixels.sort((a, b) => b.val - a.val);

  const shadeMap = new Int8Array(totalCells).fill(-1);
  const fgCount = Math.max(1, fgPixels.length);
  for (let rank = 0; rank < fgPixels.length; rank++) {
    const shade = Math.min(6, Math.floor((rank / fgCount) * 7));
    shadeMap[fgPixels[rank].idx] = shade;
  }

  const grid = [];
  for (let y = 0; y < gridSize; y++) {
    const row = [];
    for (let x = 0; x < gridSize; x++) {
      row.push(shadeMap[y * gridSize + x]);
    }
    grid.push(row);
  }
  return grid;
}

function buildSampleData() {
  const weeks = [];
  const rand = seededRandom(20261224);
  const today = new Date('2026-12-24T00:00:00Z');
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - 52 * 7);

  let total = 0;
  for (let w = 0; w < 53; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const cur = new Date(start);
      cur.setUTCDate(start.getUTCDate() + w * 7 + d);
      if (cur > today) break;
      let count = 0;
      // Create a realistic 14-day streak in the middle and active recent days
      if (w >= 30 && w <= 32) {
        count = Math.floor(rand() * 8) + 2;
      } else if (w === 52 && d <= 4) {
        count = Math.floor(rand() * 6) + 1;
      } else if (rand() > 0.42) {
        count = Math.floor(rand() * 7) + 1;
      }
      total += count;
      days.push({
        date: cur.toISOString().slice(0, 10),
        contributionCount: count
      });
    }
    weeks.push({ contributionDays: days });
  }

  return {
    isSampleData: true,
    stats: {
      commits: 412,
      prs: 28,
      issues: 19,
      stars: 47,
      repos: 16
    },
    calendar: {
      totalContributions: total,
      weeks
    },
    languages: [
      { name: 'TypeScript', size: 420000 },
      { name: 'JavaScript', size: 310000 },
      { name: 'Python', size: 140000 },
      { name: 'CSS', size: 80000 },
      { name: 'HTML', size: 50000 }
    ]
  };
}

function computeStreaks(calendar) {
  const days = [];
  for (const w of calendar?.weeks || []) {
    for (const d of w.contributionDays || []) {
      days.push({ date: d.date, count: d.contributionCount || 0 });
    }
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  let longest = 0;
  let longestStart = '';
  let longestEnd = '';
  let curLen = 0;
  let curStart = '';

  for (const day of days) {
    if (day.count > 0) {
      if (curLen === 0) curStart = day.date;
      curLen++;
      if (curLen > longest) {
        longest = curLen;
        longestStart = curStart;
        longestEnd = day.date;
      }
    } else {
      curLen = 0;
    }
  }

  // Current streak: count backwards from last day (allow today to be 0 if yesterday > 0)
  let current = 0;
  let currentStart = '';
  let currentEnd = '';
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0) idx--;
  if (idx >= 0) currentEnd = days[idx].date;
  while (idx >= 0 && days[idx].count > 0) {
    current++;
    currentStart = days[idx].date;
    idx--;
  }

  return {
    days,
    total: calendar?.totalContributions ?? 0,
    longest: { count: longest, start: longestStart, end: longestEnd },
    current: { count: current, start: currentStart, end: currentEnd }
  };
}

function sampleBadge(theme, x, y) {
  return `<g transform="translate(${x}, ${y})">
    <rect x="0" y="0" width="84" height="20" rx="4" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
    <text x="42" y="13.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="${theme.accent}">SAMPLE DATA</text>
  </g>`;
}

// 1. HEADER CARD (1280x420)
async function renderHeader(config, avatarGrid, themeName, fontBuffers) {
  const theme = THEMES[themeName];
  const width = 1280;
  const height = 420;
  const name = (config.headerName || config.username || 'VyBanshee').trim();
  const role = config.role || 'Full-stack developer';
  const location = config.location || 'TP.Ho Chi Minh, VietNam';
  const textUsed = `${name}${role}${location}@${config.githubLogin || ''} `;
  const fontCss = await buildFontCss(fontBuffers, textUsed);

  // Avatar 48x48 grid on left
  const gridSize = avatarGrid.length;
  const avStep = +(360 / gridSize).toFixed(2);
  const avGap = 1;
  const avCell = +(avStep - avGap).toFixed(2);
  const avOriginX = 32;
  const avOriginY = 30;
  let avatarRects = '';

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const shadeIdx = avatarGrid[y][x];
      const fill = shadeIdx === -1 ? theme.squares[0] : theme.avatarShades[shadeIdx];
      const opacity = shadeIdx === -1 ? (themeName === 'dark' ? '0.25' : '0.3') : '1';
      const delay = ((x + y) * 0.015).toFixed(3);
      const rx = +(avOriginX + x * avStep).toFixed(2);
      const ry = +(avOriginY + y * avStep).toFixed(2);
      avatarRects += `<rect class="av-sq" x="${rx}" y="${ry}" width="${avCell}" height="${avCell}" rx="1.5" fill="${fill}" opacity="${opacity}" style="animation-delay:${delay}s"/>`;
    }
  }

  // Pixel name 5x7 grid on right — auto-fit inside 824x204 box at (424, 30)
  const nameCols = [];
  for (let i = 0; i < name.length; i++) {
    const ch = name[i];
    const glyph = PIXEL_FONT_5X7[ch] || PIXEL_FONT_5X7[ch.toUpperCase()] || PIXEL_FONT_5X7[' '];
    const charW = glyph[0].length;
    for (let c = 0; c < charW; c++) {
      const colBits = [];
      for (let r = 0; r < 7; r++) {
        colBits.push(glyph[r][c] === '1');
      }
      nameCols.push(colBits);
    }
    if (i < name.length - 1) {
      nameCols.push([false, false, false, false, false, false, false]);
    }
  }

  const boxX = 424;
  const boxY = 30;
  const boxW = 824;
  const boxH = 204;
  const availW = boxW - 48;
  const availH = boxH - 36;

  const gridCols = nameCols.length + 4;
  const gridRows = 11;
  const padX = 2;
  const padY = 2;
  const pxStep = Math.min(14, Math.floor(availW / gridCols), Math.floor(availH / gridRows));
  const pxGap = Math.max(1.5, +(pxStep * 0.2).toFixed(2));
  const pxCell = +(pxStep - pxGap).toFixed(2);
  const totalGridW = gridCols * pxStep - pxGap;
  const totalGridH = gridRows * pxStep - pxGap;
  const pxOriginX = +(boxX + (boxW - totalGridW) / 2).toFixed(2);
  const pxOriginY = +(boxY + (boxH - totalGridH) / 2).toFixed(2);

  const rand = seededRandom(1337);
  let pixelRects = '';
  for (let c = 0; c < gridCols; c++) {
    for (let r = 0; r < gridRows; r++) {
      const nc = c - padX;
      const nr = r - padY;
      const isName = nc >= 0 && nc < nameCols.length && nr >= 0 && nr < 7 && nameCols[nc][nr];
      const bgShade = theme.squares[Math.floor(rand() * 3)];
      const x = +(pxOriginX + c * pxStep).toFixed(2);
      const y = +(pxOriginY + r * pxStep).toFixed(2);
      if (isName) {
        const delay = (0.4 + c * 0.025).toFixed(3);
        const sweepDelay = (1.8 + c * 0.02).toFixed(3);
        pixelRects += `<rect x="${x}" y="${y}" width="${pxCell}" height="${pxCell}" rx="2" fill="${bgShade}" opacity="0.5"/>`;
        pixelRects += `<rect class="px-on" x="${x}" y="${y}" width="${pxCell}" height="${pxCell}" rx="2" fill="${theme.squares[4]}" style="animation-delay:${delay}s"/>`;
        pixelRects += `<rect class="px-sweep" x="${x}" y="${y}" width="${pxCell}" height="${pxCell}" rx="2" fill="#93C5FD" style="animation-delay:${sweepDelay}s"/>`;
      } else {
        pixelRects += `<rect class="px-bg" x="${x}" y="${y}" width="${pxCell}" height="${pxCell}" rx="2" fill="${bgShade}" opacity="0.55"/>`;
      }
    }
  }

  const extraCss = `
    .av-sq {
      animation: sqPop 12s ease-in-out infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    .px-on {
      animation: pxBuild 12s ease-in-out infinite;
    }
    .px-sweep {
      animation: pxSweep 12s ease-in-out infinite;
      opacity: 0;
    }
    @keyframes sqPop {
      0%, 4% { opacity: 0; transform: scale(0.3); }
      14%, 84% { opacity: 1; transform: scale(1); }
      93%, 100% { opacity: 0; transform: scale(0.3); }
    }
    @keyframes pxBuild {
      0%, 6% { opacity: 0; }
      16%, 84% { opacity: 1; }
      93%, 100% { opacity: 0; }
    }
    @keyframes pxSweep {
      0%, 18% { opacity: 0; }
      23% { opacity: 0.9; }
      30%, 100% { opacity: 0; }
    }
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
    ${avatarRects}
    <rect x="424" y="30" width="824" height="204" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    ${pixelRects}
    <g transform="translate(428, 266)">
      <rect x="0" y="0" width="8" height="26" rx="2" fill="${theme.accent}"/>
      <text x="20" y="21" font-size="24" font-weight="700" fill="${theme.text}">${escapeXml(role)}</text>
      <text x="20" y="54" font-size="16" font-weight="400" fill="${theme.secondary}">${escapeXml(location)}  •  @${escapeXml(config.githubLogin || name)}</text>
      <g transform="translate(20, 76)">
        <rect x="0" y="0" width="12" height="12" rx="2.5" fill="${theme.squares[0]}"/>
        <rect x="17" y="0" width="12" height="12" rx="2.5" fill="${theme.squares[1]}"/>
        <rect x="34" y="0" width="12" height="12" rx="2.5" fill="${theme.squares[2]}"/>
        <rect x="51" y="0" width="12" height="12" rx="2.5" fill="${theme.squares[3]}"/>
        <rect x="68" y="0" width="12" height="12" rx="2.5" fill="${theme.squares[4]}"/>
        <text x="92" y="10" font-size="12" fill="${theme.secondary}">${escapeXml(config.username || name)} // git-profile-cards</text>
      </g>
    </g>
  `;

  return wrapSvg({ width, height, fontCss, extraCss, body });
}

// 2. ABOUT CARD (1280x248)
async function renderAbout(config, themeName, fontBuffers) {
  const theme = THEMES[themeName];
  const width = 1280;
  const height = 248;
  const commits = (config.about || []).slice(0, 4);
  const headerCmd = '$ git log --graph --oneline -n 4';
  const allText = headerCmd + '(HEAD -> main)' + commits.map((c) => c.message + c.date + deterministicHash(c.message)).join('');
  const fontCss = await buildFontCss(fontBuffers, allText);

  const startY = 74;
  const rowH = 42;
  const lineLen = Math.max(0, (commits.length - 1) * rowH);

  let rowsXml = '';
  commits.forEach((c, idx) => {
    const y = startY + idx * rowH;
    const hash = deterministicHash(c.message);
    const delay = (0.15 + idx * 0.22).toFixed(2);
    const isHead = idx === 0;
    const headTag = isHead
      ? `<text x="176" y="${y + 5}" font-size="13.5" font-weight="700" fill="${theme.accent}">(HEAD -&gt; main)</text>`
      : '';
    const msgX = isHead ? 306 : 176;

    rowsXml += `
      <g class="commit-row" style="animation-delay:${delay}s">
        <rect x="44" y="${y - 6}" width="12" height="12" rx="2.5" fill="${isHead ? theme.squares[4] : theme.squares[2]}" stroke="${theme.bg}" stroke-width="2"/>
        <text x="74" y="${y + 5}" font-size="13.5" font-weight="700" fill="${theme.highlight}">${hash}</text>
        ${headTag}
        <text x="${msgX}" y="${y + 5}" font-size="14" font-weight="400" fill="${theme.text}">${escapeXml(c.message)}</text>
        <text x="1244" y="${y + 5}" text-anchor="end" font-size="13" font-weight="400" fill="${theme.secondary}">${escapeXml(c.date)}</text>
      </g>
    `;
  });

  const extraCss = `
    .branch-line {
      stroke-dasharray: ${lineLen};
      animation: drawLine 12s ease-in-out infinite;
    }
    .commit-row {
      animation: rowReveal 12s ease-in-out infinite;
    }
    @keyframes drawLine {
      0%, 3% { stroke-dashoffset: ${lineLen}; opacity: 0; }
      18%, 85% { stroke-dashoffset: 0; opacity: 1; }
      93%, 100% { stroke-dashoffset: ${lineLen}; opacity: 0; }
    }
    @keyframes rowReveal {
      0%, 3% { opacity: 0; transform: translateX(-8px); }
      14%, 85% { opacity: 1; transform: translateX(0); }
      93%, 100% { opacity: 0; transform: translateX(-8px); }
    }
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
    <rect x="0.5" y="0.5" width="${width - 1}" height="38" rx="10" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <circle cx="24" cy="19.5" r="5" fill="${theme.squares[2]}"/>
    <circle cx="42" cy="19.5" r="5" fill="${theme.squares[3]}"/>
    <circle cx="60" cy="19.5" r="5" fill="${theme.squares[4]}"/>
    <text x="82" y="24" font-size="13" font-weight="700" fill="${theme.secondary}">${headerCmd}</text>
    <line class="branch-line" x1="50" y1="${startY}" x2="50" y2="${startY + lineLen}" stroke="${theme.squares[3]}" stroke-width="2.5" stroke-linecap="round"/>
    ${rowsXml}
  `;

  return wrapSvg({ width, height, fontCss, extraCss, body });
}

// 3. STACK CARD (1280x284)
async function renderStack(config, themeName, fontBuffers) {
  const theme = THEMES[themeName];
  const width = 1280;
  const height = 284;
  const tools = (config.stack || []).slice(0, 16);
  const headerCmd = '$ cat tech-stack.json';
  const allText = headerCmd + tools.map((t) => t.name).join('');
  const fontCss = await buildFontCss(fontBuffers, allText);

  const cols = 8;
  const tileW = 142;
  const tileH = 98;
  const gapX = 12;
  const gapY = 12;
  const startX = 28;
  const startY = 58;

  let tilesXml = '';
  tools.forEach((tool, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = startX + col * (tileW + gapX);
    const y = startY + row * (tileH + gapY);
    const delay = (0.08 + idx * 0.065).toFixed(3);
    const iconColor = themeName === 'dark' ? '#93C5FD' : '#1D4ED8';

    tilesXml += `
      <g class="stack-tile" style="animation-delay:${delay}s">
        <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
        <rect x="${x + 8}" y="${y + 8}" width="8" height="8" rx="2" fill="${theme.squares[(idx % 4) + 1]}"/>
        ${renderIconSvg(tool.icon, x + tileW / 2 - 16, y + 20, 32, iconColor)}
        <text x="${x + tileW / 2}" y="${y + 80}" text-anchor="middle" font-size="13" font-weight="700" fill="${theme.text}">${escapeXml(tool.name)}</text>
      </g>
    `;
  });

  const extraCss = `
    .stack-tile {
      animation: tileFlip 12s ease-in-out infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    @keyframes tileFlip {
      0%, 3% { opacity: 0; transform: scaleX(0.15) scaleY(0.9); }
      14%, 85% { opacity: 1; transform: scaleX(1) scaleY(1); }
      93%, 100% { opacity: 0; transform: scaleX(0.15) scaleY(0.9); }
    }
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
    <text x="28" y="36" font-size="14" font-weight="700" fill="${theme.secondary}">${headerCmd}</text>
    ${tilesXml}
  `;

  return wrapSvg({ width, height, fontCss, extraCss, body });
}

// 4. STATS CARD (630x290)
async function renderStats(data, themeName, fontBuffers) {
  const theme = THEMES[themeName];
  const width = 630;
  const height = 290;
  const s = data.stats;
  const items = [
    { label: 'Commits', value: s.commits },
    { label: 'PRs', value: s.prs },
    { label: 'Issues', value: s.issues },
    { label: 'Stars', value: s.stars },
    { label: 'Repos', value: s.repos }
  ];

  const title = '$ gh stats --log-scale';
  const allText = title + 'SAMPLE DATA' + items.map((i) => `${i.label}${i.value}`).join('');
  const fontCss = await buildFontCss(fontBuffers, allText);

  const maxLog = Math.max(...items.map((i) => Math.log10(i.value + 1)), 1);
  const maxBlocks = 10;
  const blockW = 64;
  const blockH = 12;
  const blockGap = 4;
  const colStep = 112;
  const baseX = 58;
  const baseY = 234;

  let towersXml = '';
  items.forEach((item, colIdx) => {
    const cx = baseX + colIdx * colStep;
    const blocks = item.value === 0 ? 1 : Math.max(2, Math.round((Math.log10(item.value + 1) / maxLog) * maxBlocks));

    for (let b = 0; b < blocks; b++) {
      const by = baseY - (b + 1) * (blockH + blockGap);
      const shadeIdx = Math.min(4, 1 + Math.floor((b / maxBlocks) * 4));
      const delay = (0.1 + colIdx * 0.12 + b * 0.05).toFixed(3);
      towersXml += `<rect class="stat-blk" x="${cx}" y="${by}" width="${blockW}" height="${blockH}" rx="3" fill="${theme.squares[shadeIdx]}" style="animation-delay:${delay}s"/>`;
    }

    const topY = baseY - blocks * (blockH + blockGap) - 10;
    const numDelay = (0.1 + colIdx * 0.12 + blocks * 0.05).toFixed(3);
    towersXml += `
      <text class="stat-num" x="${cx + blockW / 2}" y="${topY}" text-anchor="middle" font-size="15" font-weight="700" fill="${theme.text}" style="animation-delay:${numDelay}s">${item.value}</text>
      <text x="${cx + blockW / 2}" y="262" text-anchor="middle" font-size="12.5" font-weight="400" fill="${theme.secondary}">${item.label}</text>
    `;
  });

  const extraCss = `
    .stat-blk {
      animation: blkDrop 12s ease-out infinite;
    }
    .stat-num {
      animation: numFade 12s ease-out infinite;
    }
    @keyframes blkDrop {
      0%, 2% { opacity: 0; transform: translateY(-18px); }
      14%, 85% { opacity: 1; transform: translateY(0); }
      93%, 100% { opacity: 0; transform: translateY(6px); }
    }
    @keyframes numFade {
      0%, 4% { opacity: 0; }
      16%, 85% { opacity: 1; }
      93%, 100% { opacity: 0; }
    }
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
    <text x="24" y="34" font-size="14" font-weight="700" fill="${theme.secondary}">${title}</text>
    ${data.isSampleData ? sampleBadge(theme, width - 108, 18) : ''}
    <line x1="24" y1="240" x2="${width - 24}" y2="240" stroke="${theme.border}" stroke-width="1"/>
    ${towersXml}
  `;

  return wrapSvg({ width, height, fontCss, extraCss, body });
}

// 5. LANGUAGES CARD (630x290)
async function renderLanguages(data, themeName, fontBuffers) {
  const theme = THEMES[themeName];
  const width = 630;
  const height = 290;

  const rawLangs = (data.languages || []).slice(0, 4);
  const totalSize = rawLangs.reduce((acc, l) => acc + l.size, 0) || 1;
  const langs = rawLangs.map((l, idx) => ({
    name: l.name,
    pct: Math.round((l.size / totalSize) * 100),
    color: theme.squares[4 - idx] || theme.squares[1]
  }));

  // Ensure percentages sum to 100 for the 10x10 matrix
  const sumPct = langs.reduce((acc, l) => acc + l.pct, 0);
  if (langs.length > 0 && sumPct !== 100) {
    langs[0].pct += 100 - sumPct;
  }

  const cells = [];
  for (const l of langs) {
    for (let i = 0; i < l.pct && cells.length < 100; i++) {
      cells.push(l.color);
    }
  }
  while (cells.length < 100) cells.push(theme.squares[0]);

  const title = '$ linguist --breakdown';
  const allText = title + 'SAMPLE DATA' + langs.map((l) => `${l.name}${l.pct}%`).join('');
  const fontCss = await buildFontCss(fontBuffers, allText);

  const cellSz = 17;
  const cellGap = 3;
  const step = cellSz + cellGap;
  const gridX = 28;
  const gridY = 62;

  let matrixXml = '';
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const x = gridX + c * step;
    const y = gridY + r * step;
    const delay = (0.05 + i * 0.015).toFixed(3);
    matrixXml += `<rect class="lang-sq" x="${x}" y="${y}" width="${cellSz}" height="${cellSz}" rx="3" fill="${cells[i]}" style="animation-delay:${delay}s"/>`;
  }

  let legendXml = '';
  langs.forEach((l, idx) => {
    const ly = 82 + idx * 44;
    const delay = (0.2 + idx * 0.14).toFixed(2);
    legendXml += `
      <g class="lang-leg" style="animation-delay:${delay}s">
        <rect x="268" y="${ly - 12}" width="14" height="14" rx="3" fill="${l.color}"/>
        <text x="292" y="${ly}" font-size="14.5" font-weight="700" fill="${theme.text}">${escapeXml(l.name)}</text>
        <text x="594" y="${ly}" text-anchor="end" font-size="14.5" font-weight="700" fill="${theme.highlight}">${l.pct}%</text>
        <rect x="268" y="${ly + 10}" width="326" height="4" rx="2" fill="${theme.squares[0]}"/>
        <rect x="268" y="${ly + 10}" width="${Math.round((l.pct / 100) * 326)}" height="4" rx="2" fill="${l.color}"/>
      </g>
    `;
  });

  const extraCss = `
    .lang-sq {
      animation: langPop 12s ease-in-out infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    .lang-leg {
      animation: legFade 12s ease-in-out infinite;
    }
    @keyframes langPop {
      0%, 3% { opacity: 0; transform: scale(0.4); }
      14%, 85% { opacity: 1; transform: scale(1); }
      93%, 100% { opacity: 0; transform: scale(0.4); }
    }
    @keyframes legFade {
      0%, 4% { opacity: 0; transform: translateX(8px); }
      16%, 85% { opacity: 1; transform: translateX(0); }
      93%, 100% { opacity: 0; transform: translateX(8px); }
    }
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
    <text x="24" y="34" font-size="14" font-weight="700" fill="${theme.secondary}">${title}</text>
    ${data.isSampleData ? sampleBadge(theme, width - 108, 18) : ''}
    ${matrixXml}
    ${legendXml}
  `;

  return wrapSvg({ width, height, fontCss, extraCss, body });
}

// 6. STREAK CARD (1280x230)
async function renderStreak(data, themeName, fontBuffers) {
  const theme = THEMES[themeName];
  const width = 1280;
  const height = 230;
  const streaks = computeStreaks(data.calendar);
  const weeks = (data.calendar?.weeks || []).slice(-53);
  const title = '$ git activity --streak';

  const rangeStr = (s) => (s.start && s.end ? `${s.start} .. ${s.end}` : 'No active streak');
  const curRange = rangeStr(streaks.current);
  const longRange = rangeStr(streaks.longest);
  const allText = `${title}SAMPLE DATATotal ContributionsCurrent StreakLongest Streak${streaks.total}${streaks.current.count}${streaks.longest.count}${curRange}${longRange}days`;
  const fontCss = await buildFontCss(fontBuffers, allText);

  const cell = 11;
  const gap = 3;
  const step = cell + gap;
  const originX = 28;
  const originY = 64;

  let calXml = '';
  let streakDayIdx = 0;
  weeks.forEach((week, wIdx) => {
    (week.contributionDays || []).forEach((day, dIdx) => {
      const count = day.contributionCount || 0;
      const inLongest =
        streaks.longest.count > 0 &&
        day.date >= streaks.longest.start &&
        day.date <= streaks.longest.end;

      let shade = 0;
      if (count >= 8) shade = 4;
      else if (count >= 5) shade = 3;
      else if (count >= 2) shade = 2;
      else if (count >= 1) shade = 1;

      const x = originX + wIdx * step;
      const y = originY + dIdx * step;
      if (inLongest) {
        const delay = (0.35 + streakDayIdx * 0.06).toFixed(3);
        streakDayIdx++;
        calXml += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${theme.squares[1]}"/>`;
        calXml += `<rect class="streak-hi" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${theme.squares[4]}" style="animation-delay:${delay}s"/>`;
      } else {
        const delay = (0.04 + wIdx * 0.012).toFixed(3);
        calXml += `<rect class="cal-sq" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${theme.squares[shade]}" style="animation-delay:${delay}s"/>`;
      }
    });
  });

  const statBoxes = [
    { label: 'Total Contributions', value: `${streaks.total}`, sub: 'Past 12 months' },
    { label: 'Current Streak', value: `${streaks.current.count} days`, sub: curRange },
    { label: 'Longest Streak', value: `${streaks.longest.count} days`, sub: longRange }
  ];

  let boxesXml = '';
  statBoxes.forEach((box, idx) => {
    const bx = 796;
    const by = 46 + idx * 56;
    const delay = (0.18 + idx * 0.14).toFixed(2);
    boxesXml += `
      <g class="stat-box" style="animation-delay:${delay}s">
        <rect x="${bx}" y="${by}" width="456" height="48" rx="7" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
        <text x="${bx + 16}" y="${by + 21}" font-size="12" font-weight="700" fill="${theme.secondary}">${box.label}</text>
        <text x="${bx + 16}" y="${by + 39}" font-size="11" font-weight="400" fill="${theme.secondary}">${escapeXml(box.sub)}</text>
        <text x="${bx + 440}" y="${by + 31}" text-anchor="end" font-size="18" font-weight="700" fill="${theme.highlight}">${escapeXml(box.value)}</text>
      </g>
    `;
  });

  const extraCss = `
    .cal-sq {
      animation: calFade 12s ease-in-out infinite;
    }
    .streak-hi {
      animation: streakPop 12s ease-in-out infinite;
      transform-box: fill-box;
      transform-origin: center;
    }
    .stat-box {
      animation: boxSlide 12s ease-in-out infinite;
    }
    @keyframes calFade {
      0%, 2% { opacity: 0; }
      12%, 85% { opacity: 1; }
      93%, 100% { opacity: 0; }
    }
    @keyframes streakPop {
      0%, 4% { opacity: 0; transform: scale(0.4); }
      16%, 85% { opacity: 1; transform: scale(1); }
      93%, 100% { opacity: 0; transform: scale(0.4); }
    }
    @keyframes boxSlide {
      0%, 3% { opacity: 0; transform: translateX(10px); }
      15%, 85% { opacity: 1; transform: translateX(0); }
      93%, 100% { opacity: 0; transform: translateX(10px); }
    }
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
    <text x="28" y="36" font-size="14" font-weight="700" fill="${theme.secondary}">${title}</text>
    ${data.isSampleData ? sampleBadge(theme, 684, 20) : ''}
    ${calXml}
    ${boxesXml}
  `;

  return wrapSvg({ width, height, fontCss, extraCss, body });
}

// 7A. PROJECTS HEADER (1280x56)
async function renderProjectsHeader(count, themeName, fontBuffers) {
  const theme = THEMES[themeName];
  const width = 1280;
  const height = 56;
  const title = '$ ls projects/';
  const countLabel = `${count} ${count === 1 ? 'repository' : 'repositories'}`;
  const fontCss = await buildFontCss(fontBuffers, title + countLabel);

  const extraCss = `
    .hdr-sq { animation: hdrPulse 12s ease-in-out infinite; }
    @keyframes hdrPulse {
      0%, 3% { opacity: 0; }
      12%, 86% { opacity: 1; }
      94%, 100% { opacity: 0; }
    }
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="8" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
    <rect class="hdr-sq" x="20" y="21" width="14" height="14" rx="3" fill="${theme.squares[4]}"/>
    <text x="46" y="33" font-size="15" font-weight="700" fill="${theme.text}">${title}</text>
    <text x="1256" y="33" text-anchor="end" font-size="12.5" font-weight="400" fill="${theme.secondary}">${countLabel}</text>
  `;

  return wrapSvg({ width, height, fontCss, extraCss, body });
}

// 7B. PROJECT CARD (630x186)
async function renderProjectCard(project, idx, themeName, fontBuffers) {
  const theme = THEMES[themeName];
  const width = 630;
  const height = 186;
  const tags = (project.tags || []).slice(0, 3);
  const rawName = project.name || '';
  const displayName = rawName.length > 34 ? rawName.slice(0, 31) + '...' : rawName;
  const rawDesc = project.description || '';
  const displayDesc = rawDesc.length > 68 ? rawDesc.slice(0, 65) + '...' : rawDesc;
  const lang = project.language || '';
  const allText = `${displayName}${displayDesc}${lang}${tags.join('')}`;
  const fontCss = await buildFontCss(fontBuffers, allText);

  let tagsXml = '';
  let tagX = 24;
  tags.forEach((tag) => {
    const tagW = tag.length * 8 + 20;
    tagsXml += `
      <rect x="${tagX}" y="136" width="${tagW}" height="24" rx="4" fill="${theme.pillBg}" stroke="${theme.pillBorder}" stroke-width="1"/>
      <text x="${tagX + tagW / 2}" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="${theme.accent}">${escapeXml(tag)}</text>
    `;
    tagX += tagW + 8;
  });

  const langWidth = lang.length * 7.8;
  const langDotX = Math.round(606 - langWidth - 18);
  const delay = (0.08 + idx * 0.1).toFixed(2);
  const extraCss = `
    .proj-body { animation: projIn 12s ease-in-out infinite; }
    @keyframes projIn {
      0%, 3% { opacity: 0; transform: translateY(6px); }
      14%, 85% { opacity: 1; transform: translateY(0); }
      93%, 100% { opacity: 0; transform: translateY(6px); }
    }
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
    <g class="proj-body" style="animation-delay:${delay}s">
      <rect x="24" y="26" width="12" height="12" rx="2.5" fill="${theme.squares[4]}"/>
      <text x="46" y="37" font-size="16" font-weight="700" fill="${theme.text}">${escapeXml(displayName)}</text>
      <rect x="${langDotX}" y="23" width="11" height="11" rx="2.5" fill="${theme.squares[3]}"/>
      <text x="606" y="33" text-anchor="end" font-size="12.5" font-weight="700" fill="${theme.secondary}">${escapeXml(lang)}</text>
      <text x="24" y="78" font-size="13.5" font-weight="400" fill="${theme.secondary}">${escapeXml(displayDesc)}</text>
      ${tagsXml}
    </g>
  `;

  return wrapSvg({ width, height, fontCss, extraCss, body });
}

// 8. LINK BUTTON CARD (300x92)
async function renderLinkCard(link, idx, themeName, fontBuffers) {
  const theme = THEMES[themeName];
  const width = 300;
  const height = 92;
  const allText = `${link.label}${link.sublabel || ''}`;
  const fontCss = await buildFontCss(fontBuffers, allText);
  const iconColor = themeName === 'dark' ? '#93C5FD' : '#1D4ED8';
  const delay = (0.08 + idx * 0.1).toFixed(2);

  const extraCss = `
    .lnk-inner { animation: lnkIn 12s ease-in-out infinite; }
    @keyframes lnkIn {
      0%, 3% { opacity: 0; transform: scale(0.95); }
      14%, 85% { opacity: 1; transform: scale(1); }
      93%, 100% { opacity: 0; transform: scale(0.95); }
    }
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
    <g class="lnk-inner" style="animation-delay:${delay}s">
      <rect x="18" y="22" width="48" height="48" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
      ${renderIconSvg(link.icon, 30, 34, 24, iconColor)}
      <text x="80" y="42" font-size="16" font-weight="700" fill="${theme.text}">${escapeXml(link.label)}</text>
      <text x="80" y="63" font-size="12" font-weight="400" fill="${theme.secondary}">${escapeXml(link.sublabel || '')}</text>
    </g>
  `;

  return wrapSvg({ width, height, fontCss, extraCss, body });
}

// 9. FOOTER CARD (1280x96)
async function renderFooter(themeName, fontBuffers) {
  const theme = THEMES[themeName];
  const width = 1280;
  const height = 96;
  const cmd = '$ git push origin main';
  const done = 'Everything up-to-date';
  const fontCss = await buildFontCss(fontBuffers, cmd + done);

  const numSq = 28;
  const sqSize = 14;
  const sqGap = 4;
  const barX = 280;
  const barY = 41;
  let barXml = '';

  for (let i = 0; i < numSq; i++) {
    const shade = theme.squares[Math.min(4, 1 + Math.floor((i / numSq) * 4))];
    const delay = (0.1 + i * 0.035).toFixed(3);
    const x = barX + i * (sqSize + sqGap);
    barXml += `<rect x="${x}" y="${barY}" width="${sqSize}" height="${sqSize}" rx="2.5" fill="${theme.squares[0]}"/>`;
    barXml += `<rect class="ft-sq" x="${x}" y="${barY}" width="${sqSize}" height="${sqSize}" rx="2.5" fill="${shade}" style="animation-delay:${delay}s"/>`;
  }

  const extraCss = `
    .ft-sq { animation: ftFill 12s ease-in-out infinite; }
    .ft-done { animation: ftDone 12s ease-in-out infinite; }
    @keyframes ftFill {
      0%, 3% { opacity: 0; }
      14%, 85% { opacity: 1; }
      93%, 100% { opacity: 0; }
    }
    @keyframes ftDone {
      0%, 10% { opacity: 0; }
      20%, 85% { opacity: 1; }
      93%, 100% { opacity: 0; }
    }
  `;

  const body = `
    <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
    <text x="28" y="53" font-size="14" font-weight="700" fill="${theme.text}">${cmd}</text>
    ${barXml}
    <text class="ft-done" x="1252" y="53" text-anchor="end" font-size="14" font-weight="700" fill="${theme.highlight}">${done}</text>
  `;

  return wrapSvg({ width, height, fontCss, extraCss, body });
}

function pictureTag(name, alt, widthAttr) {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg">
  <img alt="${escapeXml(alt)}" src="profile/cards/${name}-dark.svg" width="${widthAttr}">
</picture>`;
}

function buildReadme(config) {
  const projects = (config.projects || []).slice(0, 4);
  const links = (config.links || []).slice(0, 4);

  const projLink = (idx) => {
    const p = projects[idx];
    return `<a href="${escapeXml(p.url)}">${pictureTag(`project-${idx}`, `${p.name} - ${p.description}`, '49%')}</a>`;
  };

  const projectRows = [];
  for (let i = 0; i < projects.length; i += 2) {
    const pair = [projLink(i)];
    if (i + 1 < projects.length) pair.push(projLink(i + 1));
    projectRows.push(`<p>\n${pair.join('\n')}\n</p>`);
  }

  const socialLink = (idx) => {
    const l = links[idx];
    return `<a href="${escapeXml(l.url)}">${pictureTag(`link-${idx}`, `${l.label}: ${l.sublabel || l.url}`, '23%')}</a>`;
  };

  return `<div align="center">

${pictureTag('header', `${config.headerName || config.username} - ${config.role}`, '100%')}

${pictureTag('about', 'About me git log', '100%')}

${pictureTag('stack', 'Tech stack grid', '100%')}

<p>
${pictureTag('stats', 'GitHub stats', '49%')}
${pictureTag('languages', 'Top languages', '49%')}
</p>

${pictureTag('streak', 'GitHub contribution streak', '100%')}

${pictureTag('projects-header', 'Projects header', '100%')}

${projectRows.join('\n')}

<p>
${links.map((_, i) => socialLink(i)).join('\n')}
</p>

${pictureTag('footer', 'git push origin main - Everything up-to-date', '100%')}

</div>
`;
}

async function main() {
  const [configRaw, regularFont, boldFont] = await Promise.all([
    fs.readFile(CONFIG_PATH, 'utf8'),
    fs.readFile(FONT_REGULAR_PATH),
    fs.readFile(FONT_BOLD_PATH)
  ]);

  const config = JSON.parse(configRaw);
  const fontBuffers = { regular: regularFont, bold: boldFont };

  let data;
  try {
    const dataRaw = await fs.readFile(DATA_PATH, 'utf8');
    data = { ...JSON.parse(dataRaw), isSampleData: false };
    console.log('Loaded fetched GitHub data from profile/data/github.json');
  } catch {
    data = buildSampleData();
    console.log('No profile/data/github.json found. Using sample data.');
  }

  const avatarGrid = await processAvatarGrid(config.photo || 'profile/avatar.jpg');
  await fs.mkdir(CARDS_DIR, { recursive: true });

  const projects = (config.projects || []).slice(0, 4);
  const outputs = {};
  for (const themeName of ['light', 'dark']) {
    outputs[`header-${themeName}.svg`] = await renderHeader(config, avatarGrid, themeName, fontBuffers);
    outputs[`about-${themeName}.svg`] = await renderAbout(config, themeName, fontBuffers);
    outputs[`stack-${themeName}.svg`] = await renderStack(config, themeName, fontBuffers);
    outputs[`stats-${themeName}.svg`] = await renderStats(data, themeName, fontBuffers);
    outputs[`languages-${themeName}.svg`] = await renderLanguages(data, themeName, fontBuffers);
    outputs[`streak-${themeName}.svg`] = await renderStreak(data, themeName, fontBuffers);
    outputs[`projects-header-${themeName}.svg`] = await renderProjectsHeader(projects.length, themeName, fontBuffers);

    for (let i = 0; i < projects.length; i++) {
      outputs[`project-${i}-${themeName}.svg`] = await renderProjectCard(projects[i], i, themeName, fontBuffers);
    }

    const links = (config.links || []).slice(0, 4);
    for (let i = 0; i < links.length; i++) {
      outputs[`link-${i}-${themeName}.svg`] = await renderLinkCard(links[i], i, themeName, fontBuffers);
    }

    outputs[`footer-${themeName}.svg`] = await renderFooter(themeName, fontBuffers);
  }

  await Promise.all(
    Object.entries(outputs).map(([filename, svg]) =>
      fs.writeFile(path.join(CARDS_DIR, filename), svg, 'utf8')
    )
  );

  const readme = buildReadme(config);
  await fs.writeFile(README_PATH, readme, 'utf8');

  console.log(`Rendered ${Object.keys(outputs).length} SVG cards to profile/cards/ and updated README.md`);
}

main().catch((err) => {
  console.error('Failed to render cards:', err);
  process.exit(1);
});
