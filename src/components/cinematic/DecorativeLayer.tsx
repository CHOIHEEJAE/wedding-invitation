import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import type { MotionStyle } from 'framer-motion';
import { cn } from '../../utils/cn';

interface DecorativeLayerProps {
  children: ReactNode;
  /** 위치·크기 (Tailwind). 부모는 relative + isolate */
  className?: string;
  style?: MotionStyle;
  /**
   * 스크롤 패럴랙스 이동량(px). 양수면 화면보다 느리게(멀리), 음수면 빠르게(가까이) 움직인다.
   * 명세상 최대 12~24px — transform 만 바꾸므로 레이아웃·페인트 비용이 없다.
   */
  parallax?: number;
  /** 콘텐츠 뒤에 둘지 (기본 true) */
  behind?: boolean;
}

/**
 * 장식 전용 레이어: aria-hidden + pointer-events:none 으로 입력 UI·지도 조작을 절대 가로채지 않는다.
 * reduced-motion 이면 패럴랙스 없이 정지.
 */
export function DecorativeLayer({ children, className, style, parallax = 0, behind = true }: DecorativeLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [-parallax, parallax]);
  const active = parallax !== 0 && !reduce;

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className={cn('pointer-events-none absolute select-none', behind && '-z-10', className)}
      style={{ ...style, ...(active ? { y } : null) }}
    >
      {children}
    </motion.div>
  );
}
