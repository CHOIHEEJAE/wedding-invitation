import { cn } from '../../utils/cn';

interface Blossom {
  x: number;
  y: number;
  r: number;
  rot?: number;
  bud?: boolean;
}

const BLOSSOMS: Blossom[] = [
  { x: 168, y: 36, r: 9, rot: 10 },
  { x: 128, y: 58, r: 11, rot: -20 },
  { x: 92, y: 88, r: 8, rot: 30 },
  { x: 206, y: 22, r: 6, rot: 0 },
  { x: 60, y: 104, r: 5, bud: true },
  { x: 148, y: 82, r: 7, rot: 45 },
  { x: 186, y: 54, r: 4, bud: true },
  { x: 110, y: 40, r: 4, bud: true },
];

function Flower({ x, y, r, rot = 0, bud }: Blossom) {
  if (bud) return <circle cx={x} cy={y} r={r} fill="#b4555a" />;
  const petals = [0, 72, 144, 216, 288];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {petals.map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.62} rx={r * 0.52} ry={r * 0.6} transform={`rotate(${a})`} fill="#c9787b" opacity="0.92" />
      ))}
      <circle r={r * 0.32} fill="#913D40" />
      {petals.map((a) => (
        <line key={`s${a}`} x1="0" y1="0" x2="0" y2={-r * 0.55} transform={`rotate(${a + 36})`} stroke="#B69B71" strokeWidth="0.7" />
      ))}
    </g>
  );
}

/** 매화 가지 — 수묵 느낌의 가지 + 연지색 꽃 */
export function PlumBranch({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 240 130" className={cn(className, flip && '-scale-x-100')} aria-hidden="true">
      <g fill="none" stroke="#4a3b31" strokeLinecap="round">
        <path d="M0 126 C 40 116, 70 100, 100 82 C 130 64, 160 46, 214 18" strokeWidth="3.2" />
        <path d="M100 82 C 108 70, 112 56, 110 40" strokeWidth="1.8" />
        <path d="M150 54 C 156 64, 152 76, 148 84" strokeWidth="1.6" />
        <path d="M60 104 C 56 96, 58 88, 64 80" strokeWidth="1.4" />
        <path d="M186 34 C 190 42, 188 50, 186 54" strokeWidth="1.2" />
      </g>
      {BLOSSOMS.map((b, i) => (
        <Flower key={i} {...b} />
      ))}
    </svg>
  );
}

/** 한 송이 매화 (구분선 장식용) */
export function PlumFlower({ className, size = 18 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} className={className} aria-hidden="true">
      <Flower x={0} y={0} r={10} />
    </svg>
  );
}
