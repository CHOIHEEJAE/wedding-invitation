interface Blossom {
  x: number;
  y: number;
  r: number;
  rot?: number;
  bud?: boolean;
}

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

/** 한 송이 매화 (구분선 장식용) */
export function PlumFlower({ className, size = 18 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} className={className} aria-hidden="true">
      <Flower x={0} y={0} r={10} />
    </svg>
  );
}
