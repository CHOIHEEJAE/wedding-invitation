/** 산수화 — 겹겹의 산 능선과 안개를 수묵 담채 톤으로 */
export function Landscape({ className, tone = 'day' }: { className?: string; tone?: 'day' | 'night' }) {
  const mist = tone === 'day' ? '#F5F0E5' : '#151d2a';
  const c = tone === 'day' ? ['#243D35', '#3c5a4f', '#82776C'] : ['#0f1724', '#1a2536', '#2a3850'];
  return (
    <svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`mist-${tone}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={mist} stopOpacity="0" />
          <stop offset="1" stopColor={mist} stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <path d="M0 96 C 30 70, 52 52, 78 60 C 98 66, 112 38, 140 34 C 168 30, 180 64, 210 66 C 236 68, 256 40, 286 44 C 318 48, 340 76, 400 70 V150 H0 Z" fill={c[2]} opacity={tone === 'day' ? 0.18 : 0.8} />
      <path d="M0 116 C 40 96, 70 82, 104 90 C 130 96, 152 70, 184 72 C 214 74, 232 104, 262 102 C 296 100, 320 82, 352 86 C 372 88, 388 98, 400 100 V150 H0 Z" fill={c[1]} opacity={tone === 'day' ? 0.22 : 0.9} />
      <path d="M0 136 C 50 120, 90 112, 130 120 C 170 128, 200 108, 240 112 C 290 118, 330 132, 400 124 V150 H0 Z" fill={c[0]} opacity={tone === 'day' ? 0.28 : 1} />
      <rect y="70" width="400" height="80" fill={`url(#mist-${tone})`} />
    </svg>
  );
}
