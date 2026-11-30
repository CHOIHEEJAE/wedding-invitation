/** 보름달 — 은은한 달무리 + 표면 질감 */
export function FullMoon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="moon-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.45" stopColor="#f3e6c4" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f3e6c4" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="moon-body" cx="0.42" cy="0.38" r="0.65">
          <stop offset="0" stopColor="#fff8e4" />
          <stop offset="0.7" stopColor="#f1e1b8" />
          <stop offset="1" stopColor="#d9c38e" />
        </radialGradient>
        <filter id="moon-tex">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="11" />
          <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.47  0 0 0 0 0.3  0 0 0 0.9 -0.35" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <circle cx="100" cy="100" r="98" fill="url(#moon-halo)" />
      <circle cx="100" cy="100" r="52" fill="url(#moon-body)" />
      <circle cx="100" cy="100" r="52" fill="#000" filter="url(#moon-tex)" opacity="0.18" />
    </svg>
  );
}
