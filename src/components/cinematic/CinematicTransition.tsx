import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useRef } from 'react';
import { DecorImage } from '../decorations/DecorImage';
import { DUSK_START } from './sceneTone';

const STARS = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 53 + 7) % 100}%`,
  top: `${52 + ((i * 29) % 44)}%`,
  size: i % 5 === 0 ? 2 : 1,
}));

interface Props {
  /** 장면 위에 얹을 문구 (줄 단위) */
  caption?: string[];
}

/**
 * 낮 → 밤 장면 전환.
 * 스크롤 위치에 따라 해가 지고 달이 떠오르며, 배경은 장밋빛 황혼에서 달빛 남색으로 이어진다.
 * 스크롤을 가로채지 않고(sticky/snap 없음) transform·opacity 만 바꾼다.
 */
export function CinematicTransition({ caption }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const still = useTransform(p, () => 0);
  const m = (v: MotionValue<number>) => (reduce ? still : v);

  const sunY = useTransform(p, [0.15, 0.7], [0, 150]);
  const sunO = useTransform(p, [0.2, 0.62], [1, 0]);
  const moonY = useTransform(p, [0.35, 0.85], [70, 0]);
  const moonO = useTransform(p, [0.38, 0.75], [0, 1]);
  const starO = useTransform(p, [0.45, 0.85], [0, 1]);
  const ridgeY = useTransform(p, [0, 1], [18, -18]);

  return (
    <div
      ref={ref}
      aria-hidden={caption ? undefined : true}
      className="relative isolate h-[92svh] min-h-[600px] max-h-[860px] overflow-hidden"
      style={{ background: `linear-gradient(to bottom, ${DUSK_START} 0%, #d9b6a8 18%, #b48f94 36%, #7b6a82 54%, #424a66 74%, #1f2c3f 100%)` }}
    >
      {/* 지는 해 */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-[14%] top-[14%] h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(255,226,180,0.95)_0%,rgba(255,196,140,0.5)_30%,rgba(255,170,120,0)_68%)]"
        style={{ y: m(sunY), opacity: reduce ? 0.6 : sunO }}
      />
      {/* 떠오르는 달 */}
      <motion.div aria-hidden="true" className="pointer-events-none absolute right-[13%] top-[50%] h-16 w-16" style={{ y: m(moonY), opacity: reduce ? 1 : moonO }}>
        <span className="absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(243,230,196,0.35),transparent_65%)]" />
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_40%_38%,#fff8e4,#efdcae_70%,#d6bd86)]" />
      </motion.div>
      {/* 별 */}
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ opacity: reduce ? 1 : starO }}>
        {STARS.map((s, i) => (
          <span key={i} className="absolute rounded-full bg-moon/80" style={{ left: s.left, top: s.top, width: s.size, height: s.size }} />
        ))}
      </motion.div>
      {/* 먼 산 능선 */}
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[30%] aspect-[3/1] opacity-50 mix-blend-multiply" style={{ y: m(ridgeY) }}>
        <DecorImage name="ink-footer" behind={false} className="inset-x-0 top-0 w-full" />
      </motion.div>

      {caption && caption.length > 0 && (
        <motion.div
          className="absolute inset-x-0 top-[66%] px-8 text-center font-serif text-[17px] leading-[2.1] tracking-[0.12em] text-hanji-light/90"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {caption.map((l, i) => (
            <p key={i}>{l}</p>
          ))}
        </motion.div>
      )}
    </div>
  );
}
