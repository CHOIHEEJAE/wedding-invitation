import { motion, useReducedMotion } from 'framer-motion';
import { DUSK_START } from './sceneTone';

interface Props {
  /** 장면 위에 얹을 문구 (줄 단위) */
  caption?: string[];
}

/**
 * 낮 → 밤 색 전환.
 * 그림 없이 장밋빛 황혼에서 달빛 남색으로 이어지는 그라데이션만 둔다.
 */
export function CinematicTransition({ caption }: Props) {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden={caption ? undefined : true}
      className="relative isolate flex h-[44svh] min-h-[260px] max-h-[400px] items-end justify-center overflow-hidden pb-[12%]"
      style={{ background: `linear-gradient(to bottom, ${DUSK_START} 0%, #d9b6a8 18%, #b48f94 36%, #7b6a82 54%, #424a66 74%, #1f2c3f 100%)` }}
    >
      {caption && caption.length > 0 && (
        <motion.div
          className="px-8 text-center font-serif text-[17px] leading-[2.1] tracking-[0.12em] text-hanji-light/90"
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
