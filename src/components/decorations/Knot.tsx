import { motion } from 'framer-motion';

interface KnotProps {
  className?: string;
  /** true 가 되면 매듭이 풀리는 애니메이션 */
  untie?: boolean;
  /** 장식용 소형 매듭(술 짧게) */
  compact?: boolean;
  color?: string;
}

const ease = [0.65, 0, 0.35, 1] as const;

/**
 * 전통 매듭(나비매듭 + 술) SVG.
 * 고리(꽃잎) → 날개 → 술 순으로 그룹을 나눠, 풀릴 때 각 그룹이 다른 방향으로 흩어지게 한다.
 */
export function Knot({ className, untie = false, compact = false, color = '#913D40' }: KnotProps) {
  const gold = '#B69B71';
  const h = compact ? 150 : 230;
  return (
    <svg viewBox={`0 0 120 ${h}`} className={className} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id="knot-tassel" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor="#6e2a2d" />
        </linearGradient>
      </defs>

      {/* 걸이 끈 */}
      <motion.path initial={false}
        d="M60 0 V40"
        stroke={color}
        strokeWidth="3"
        animate={{ opacity: untie ? 0 : 1 }}
        transition={{ duration: 0.6, ease }}
      />

      {/* 날개 고리 (좌우) */}
      <motion.g initial={false}
        stroke={color}
        strokeWidth="3.4"
        animate={untie ? { x: -26, rotate: -35, opacity: 0 } : { x: 0, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease, delay: 0.1 }}
        style={{ originX: '60px', originY: '70px' }}
      >
        <path d="M52 70 C 34 50, 10 52, 12 70 C 14 88, 36 90, 52 72" />
        <path d="M50 74 C 38 92, 26 104, 34 108 C 42 110, 50 96, 54 80" />
      </motion.g>
      <motion.g initial={false}
        stroke={color}
        strokeWidth="3.4"
        animate={untie ? { x: 26, rotate: 35, opacity: 0 } : { x: 0, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease, delay: 0.1 }}
        style={{ originX: '60px', originY: '70px' }}
      >
        <path d="M68 70 C 86 50, 110 52, 108 70 C 106 88, 84 90, 68 72" />
        <path d="M70 74 C 82 92, 94 104, 86 108 C 78 110, 70 96, 66 80" />
      </motion.g>

      {/* 중심 매듭 (꽃 모양 고리) */}
      <motion.g initial={false}
        animate={untie ? { scale: 0.2, rotate: 120, opacity: 0 } : { scale: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease }}
        style={{ originX: '60px', originY: '70px' }}
      >
        <g stroke={color} strokeWidth="3.4">
          <path d="M60 70 C 50 58, 52 44, 60 42 C 68 44, 70 58, 60 70" />
          <path d="M60 70 C 50 82, 52 96, 60 98 C 68 96, 70 82, 60 70" />
        </g>
        <rect x="53" y="63" width="14" height="14" rx="3" transform="rotate(45 60 70)" fill={color} />
        <rect x="56.5" y="66.5" width="7" height="7" rx="1.5" transform="rotate(45 60 70)" fill={gold} />
      </motion.g>

      {/* 술 머리 + 술 */}
      <motion.g initial={false}
        animate={untie ? { y: 40, opacity: 0 } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease, delay: 0.25 }}
      >
        <path d="M60 98 V108" stroke={color} strokeWidth="3" />
        <rect x="52" y="106" width="16" height="12" rx="4" fill={gold} />
        <path d="M52 112 H68" stroke="#8c7550" strokeWidth="1" />
        {compact ? (
          <path d="M53 118 L49 146 H71 L67 118 Z" fill="url(#knot-tassel)" />
        ) : (
          <>
            <path d="M53 118 C 50 150, 44 190, 42 224 H78 C 76 190, 70 150, 67 118 Z" fill="url(#knot-tassel)" />
            <g stroke="#5e2326" strokeWidth="0.8" opacity="0.45">
              <path d="M56 124 L50 222" />
              <path d="M60 124 V222" />
              <path d="M64 124 L70 222" />
            </g>
            <path d="M50 132 H70" stroke={gold} strokeWidth="1.6" />
          </>
        )}
      </motion.g>
    </svg>
  );
}
