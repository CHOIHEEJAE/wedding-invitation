/**
 * 샘플(임시) 사진 생성 스크립트 — 실제 사진이 준비되기 전 레이아웃 확인용.
 * 실행: npm run generate:placeholders
 *
 * ⚠️ 이미 실제 사진이 있는 파일은 덮어쓰지 않는다. (--force 옵션으로 강제 재생성)
 */
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const force = process.argv.includes('--force');

// 한지 · 연지 · 청록 · 금빛 톤을 순환
const PALETTES = [
  ['#e9dcc6', '#c9ae8a', '#8a6f52'],
  ['#e8d3cf', '#c98f8f', '#913D40'],
  ['#d8ddd2', '#93a597', '#243D35'],
  ['#efe4cf', '#d2b98e', '#B69B71'],
  ['#d9d4dc', '#9a93a8', '#4a4560'],
];

const MOTIFS = {
  // 두 사람 실루엣 (아치형 창 안)
  couple: (w, h, c) => {
    const cx = w / 2;
    const base = h * 0.86;
    const s = Math.min(w, h) / 900;
    return `
      <path d="M${cx - 240 * s} ${base} V${h * 0.42} A${240 * s} ${240 * s} 0 0 1 ${cx + 240 * s} ${h * 0.42} V${base} Z" fill="${c[0]}" opacity="0.55"/>
      <g fill="${c[2]}" opacity="0.55">
        <circle cx="${cx - 62 * s}" cy="${base - 470 * s}" r="${46 * s}"/>
        <path d="M${cx - 140 * s} ${base} C ${cx - 150 * s} ${base - 260 * s}, ${cx - 120 * s} ${base - 400 * s}, ${cx - 62 * s} ${base - 410 * s} C ${cx - 10 * s} ${base - 400 * s}, ${cx + 6 * s} ${base - 260 * s}, ${cx - 4 * s} ${base} Z"/>
        <circle cx="${cx + 66 * s}" cy="${base - 440 * s}" r="${42 * s}"/>
        <path d="M${cx - 20 * s} ${base} C ${cx + 10 * s} ${base - 200 * s}, ${cx + 20 * s} ${base - 370 * s}, ${cx + 66 * s} ${base - 384 * s} C ${cx + 112 * s} ${base - 370 * s}, ${cx + 130 * s} ${base - 200 * s}, ${cx + 170 * s} ${base} Z"/>
      </g>`;
  },
  // 산수화 능선
  landscape: (w, h, c) => `
      <circle cx="${w * 0.72}" cy="${h * 0.3}" r="${Math.min(w, h) * 0.09}" fill="#fff6e0" opacity="0.8"/>
      <path d="M0 ${h * 0.62} C ${w * 0.15} ${h * 0.48}, ${w * 0.28} ${h * 0.4}, ${w * 0.42} ${h * 0.5} C ${w * 0.55} ${h * 0.58}, ${w * 0.68} ${h * 0.36}, ${w * 0.84} ${h * 0.46} C ${w * 0.92} ${h * 0.5}, ${w} ${h * 0.56}, ${w} ${h * 0.56} V${h} H0 Z" fill="${c[1]}" opacity="0.55"/>
      <path d="M0 ${h * 0.78} C ${w * 0.2} ${h * 0.66}, ${w * 0.4} ${h * 0.7}, ${w * 0.55} ${h * 0.74} C ${w * 0.72} ${h * 0.78}, ${w * 0.86} ${h * 0.64}, ${w} ${h * 0.7} V${h} H0 Z" fill="${c[2]}" opacity="0.55"/>`,
  // 매화 가지
  plum: (w, h, c) => {
    const s = Math.min(w, h) / 900;
    const flowers = [
      [0.62, 0.3, 30], [0.48, 0.42, 36], [0.36, 0.55, 26], [0.74, 0.22, 20], [0.55, 0.5, 22],
    ]
      .map(([x, y, r]) =>
        [0, 72, 144, 216, 288]
          .map((a) => `<ellipse cx="${w * x}" cy="${h * y - r * s * 0.6}" rx="${r * s * 0.5}" ry="${r * s * 0.6}" transform="rotate(${a} ${w * x} ${h * y})" fill="${c[1]}" opacity="0.8"/>`)
          .join('') + `<circle cx="${w * x}" cy="${h * y}" r="${r * s * 0.3}" fill="${c[2]}"/>`,
      )
      .join('');
    return `<path d="M${w * 0.1} ${h * 0.85} C ${w * 0.3} ${h * 0.7}, ${w * 0.45} ${h * 0.5}, ${w * 0.8} ${h * 0.15}" stroke="#4a3b31" stroke-width="${10 * s}" fill="none" stroke-linecap="round" opacity="0.7"/>${flowers}`;
  },
  // 한옥 지붕
  hanok: (w, h, c) => `
      <path d="M${w * 0.08} ${h * 0.5} C ${w * 0.3} ${h * 0.58}, ${w * 0.7} ${h * 0.58}, ${w * 0.92} ${h * 0.5} L ${w * 0.84} ${h * 0.44} H ${w * 0.16} Z" fill="${c[2]}" opacity="0.65"/>
      <rect x="${w * 0.2}" y="${h * 0.56}" width="${w * 0.6}" height="${h * 0.26}" fill="${c[1]}" opacity="0.5"/>
      <g stroke="${c[2]}" stroke-width="${Math.max(2, w / 400)}" opacity="0.45">
        ${Array.from({ length: 7 }, (_, i) => `<line x1="${w * (0.2 + i * 0.1)}" y1="${h * 0.56}" x2="${w * (0.2 + i * 0.1)}" y2="${h * 0.82}"/>`).join('')}
        <line x1="${w * 0.2}" y1="${h * 0.69}" x2="${w * 0.8}" y2="${h * 0.69}"/>
      </g>`,
};

function svg({ w, h, label, palette, motif }) {
  const c = PALETTES[palette % PALETTES.length];
  const fs = Math.round(Math.min(w, h) * 0.032);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stop-color="${c[0]}"/>
        <stop offset="1" stop-color="${c[1]}"/>
      </linearGradient>
      <radialGradient id="vig" cx="0.5" cy="0.45" r="0.75">
        <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity="0.22"/>
      </radialGradient>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.3 0 0 0 0 0.25 0 0 0 0 0.2 0 0 0 0.08 0"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    ${MOTIFS[motif](w, h, c)}
    <rect width="${w}" height="${h}" filter="url(#grain)"/>
    <rect width="${w}" height="${h}" fill="url(#vig)"/>
    <text x="${w / 2}" y="${h * 0.12}" text-anchor="middle" font-family="DejaVu Serif, serif" font-size="${fs}" letter-spacing="${fs * 0.3}" fill="#ffffff" fill-opacity="0.85">SAMPLE PHOTO</text>
    <text x="${w / 2}" y="${h * 0.12 + fs * 1.6}" text-anchor="middle" font-family="DejaVu Sans Mono, monospace" font-size="${Math.round(fs * 0.7)}" fill="#ffffff" fill-opacity="0.7">${label}</text>
  </svg>`;
}

const W = 'images/wedding';
const jobs = [
  { file: `${W}/hero.webp`, w: 1080, h: 1620, motif: 'couple', palette: 3 },
  { file: `${W}/groom.webp`, w: 720, h: 960, motif: 'couple', palette: 2 },
  { file: `${W}/bride.webp`, w: 720, h: 960, motif: 'couple', palette: 1 },
  { file: `${W}/story-01.webp`, w: 1200, h: 900, motif: 'plum', palette: 3 },
  { file: `${W}/story-02.webp`, w: 1200, h: 900, motif: 'landscape', palette: 1 },
  ...[
    [1080, 1350, 'couple'], [900, 1200, 'plum'], [900, 1200, 'hanok'], [1200, 800, 'landscape'], [900, 1200, 'couple'],
    [900, 1200, 'plum'], [1080, 1350, 'hanok'], [900, 1200, 'couple'], [900, 1200, 'landscape'], [1200, 800, 'couple'],
  ].map(([w, h, motif], i) => ({ file: `${W}/gallery-${String(i + 1).padStart(2, '0')}.webp`, w, h, motif, palette: i })),
  { file: `${W}/ending.webp`, w: 900, h: 1200, motif: 'couple', palette: 4 },
  { file: 'images/venue/venue.webp', w: 1200, h: 750, motif: 'hanok', palette: 0 },
];

let created = 0;
for (const job of jobs) {
  const out = join(root, job.file);
  if (existsSync(out) && !force) continue;
  mkdirSync(dirname(out), { recursive: true });
  const label = job.file.split('/').pop();
  await sharp(Buffer.from(svg({ ...job, label }))).webp({ quality: 80 }).toFile(out);
  created++;
  console.log('created', job.file);
}
console.log(`done (${created} created, ${jobs.length - created} kept)`);
