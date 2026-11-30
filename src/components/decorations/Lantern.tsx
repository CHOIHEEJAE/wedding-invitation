import { cn } from '../../utils/cn';

/** 청사초롱 — 위는 청(靑), 아래는 홍(紅). 뒤쪽 빛 번짐은 CSS 애니메이션으로 은은하게 */
export function Lantern({ className, glow = true, delay = 0 }: { className?: string; glow?: boolean; delay?: number }) {
  return (
    <div className={cn('relative origin-top', className)} style={{ animation: `lantern-sway 6s ease-in-out ${delay}s infinite` }} aria-hidden="true">
      {glow && (
        <div
          className="absolute left-1/2 top-[58%] h-[150%] w-[230%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(255,196,120,0.45) 0%, rgba(255,170,90,0.12) 40%, transparent 70%)',
            animation: `lantern-glow 4s ease-in-out ${delay}s infinite`,
          }}
        />
      )}
      <svg viewBox="0 0 60 130" className="relative h-full w-full">
        <defs>
          <linearGradient id="lantern-blue" x1="0" x2="1">
            <stop offset="0" stopColor="#1f3460" />
            <stop offset="0.5" stopColor="#35539a" />
            <stop offset="1" stopColor="#1f3460" />
          </linearGradient>
          <linearGradient id="lantern-red" x1="0" x2="1">
            <stop offset="0" stopColor="#8a2a2e" />
            <stop offset="0.5" stopColor="#d4534f" />
            <stop offset="1" stopColor="#8a2a2e" />
          </linearGradient>
          <radialGradient id="lantern-core" cx="0.5" cy="0.6" r="0.5">
            <stop offset="0" stopColor="#ffe2a8" stopOpacity="0.85" />
            <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <line x1="30" y1="0" x2="30" y2="16" stroke="#B69B71" strokeWidth="1.2" />
        <rect x="20" y="14" width="20" height="6" rx="1.5" fill="#B69B71" />
        <path d="M12 26 Q 30 18 48 26 L 50 52 H10 Z" fill="url(#lantern-blue)" />
        <path d="M10 52 H50 L 48 86 Q 30 94 12 86 Z" fill="url(#lantern-red)" />
        <ellipse cx="30" cy="56" rx="17" ry="26" fill="url(#lantern-core)" />
        <g stroke="#B69B71" strokeWidth="0.7" opacity="0.7">
          <path d="M20 22 Q 17 56 20 90" fill="none" />
          <path d="M40 22 Q 43 56 40 90" fill="none" />
          <line x1="10" y1="52" x2="50" y2="52" />
        </g>
        <rect x="20" y="88" width="20" height="5" rx="1.5" fill="#B69B71" />
        <path d="M27 93 L 25 126 H35 L 33 93 Z" fill="#913D40" />
      </svg>
    </div>
  );
}
