interface EavesProps {
  className?: string;
  /** 지붕 색 */
  roof?: string;
  /** 서까래/단청 포인트 색 */
  accent?: string;
  /** 단청 띠 표시 */
  dancheong?: boolean;
}

/**
 * 한옥 처마 — 양 끝이 들린 곡선(앙곡)과 기와골, 서까래 마구리를 단순화.
 * 화면 상단에 걸쳐 놓아 '처마 밑에서 바라보는' 구도를 만든다.
 */
export function Eaves({ className, roof = '#2b2a2c', accent = '#B69B71', dancheong = true }: EavesProps) {
  const tiles = Array.from({ length: 30 }, (_, i) => -10 + i * 14.5);
  const rafters = Array.from({ length: 24 }, (_, i) => 12 + i * 16.3);
  // 처마선: y = 아래로 처진 곡선 (양끝 들림)
  const curveY = (x: number) => 38 + 34 * Math.sin((Math.PI * Math.min(Math.max(x, 0), 400)) / 400);
  return (
    <svg viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice" className={className} aria-hidden="true">
      <defs>
        <clipPath id="eaves-roof">
          <path d="M-10 0 H410 V30 C 330 70, 260 74, 200 74 C 140 74, 70 70, -10 30 Z" />
        </clipPath>
      </defs>
      {/* 기와 지붕 */}
      <path d="M-10 0 H410 V30 C 330 70, 260 74, 200 74 C 140 74, 70 70, -10 30 Z" fill={roof} />
      <g clipPath="url(#eaves-roof)" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="5">
        {tiles.map((x) => (
          <line key={x} x1={x} y1="0" x2={x + (x - 200) * 0.04} y2="80" />
        ))}
      </g>
      {/* 막새 (기와 끝) */}
      <g fill={roof}>
        {tiles.map((x) => (
          <circle key={x} cx={x + (x - 200) * 0.04} cy={curveY(x) - 1} r="5" />
        ))}
      </g>
      <g fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="0.8">
        {tiles.map((x) => (
          <circle key={x} cx={x + (x - 200) * 0.04} cy={curveY(x) - 1} r="2.6" />
        ))}
      </g>
      {/* 단청 띠 */}
      {dancheong && (
        <path
          d="M-10 36 C 70 76, 140 80, 200 80 C 260 80, 330 76, 410 36"
          fill="none"
          stroke="#243D35"
          strokeWidth="6"
        />
      )}
      {/* 서까래 마구리 */}
      <g fill={accent} fillOpacity="0.85">
        {rafters.map((x) => (
          <rect key={x} x={x - 3} y={curveY(x) + 8} width="6" height="6" rx="1" />
        ))}
      </g>
    </svg>
  );
}
