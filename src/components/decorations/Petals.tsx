import { useReducedMotion } from 'framer-motion';
import { memo, useMemo } from 'react';

/**
 * 매화 꽃잎이 천천히 떨어지는 효과. 섹션 내부 absolute 레이어로만 사용하고(전역 fixed X)
 * transform/opacity 만 애니메이션해 저사양 기기에서도 부담을 줄인다.
 */
export const Petals = memo(function Petals({ count = 7, color = '#d79a9c' }: { count?: number; color?: string }) {
  const reduce = useReducedMotion();
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: `${(i * 97) % 100}%`,
        size: 8 + ((i * 37) % 7),
        duration: 14 + ((i * 53) % 10),
        delay: -((i * 29) % 18),
        drift: `${((i * 41) % 80) - 30}px`,
        spin: `${180 + ((i * 67) % 240)}deg`,
      })),
    [count],
  );
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p, i) => (
        <svg
          key={i}
          viewBox="0 0 10 10"
          className="absolute -top-4 will-change-transform"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            animation: `petal-fall ${p.duration}s linear ${p.delay}s infinite`,
            ['--drift' as string]: p.drift,
            ['--spin' as string]: p.spin,
          }}
        >
          <path d="M5 0 C 8 2, 9 6, 5 10 C 1 6, 2 2, 5 0 Z" fill={color} opacity="0.75" />
        </svg>
      ))}
    </div>
  );
});
