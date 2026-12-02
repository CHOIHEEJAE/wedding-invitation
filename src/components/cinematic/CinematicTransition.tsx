import { motion, useReducedMotion } from 'framer-motion';
import { DUSK_START } from './sceneTone';

interface Props {
  /** 장면 위에 얹을 문구 (줄 단위) */
  caption?: string[];
}

/**
 * 낮 → 밤 색 전환.
 * 그림 없이 장밋빛 황혼에서 달빛 남색으로 이어지는 그라데이션만 둔다.
 * 본문 섹션의 느린 색 변화와 결이 맞도록 화면보다 길게(약 1.3배) 펼치고, 처음엔 천천히 → 점점 짙어지게 색을 나눴다.
 */
export function CinematicTransition({ caption }: Props) {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden={caption ? undefined : true}
      className="relative isolate flex h-[130svh] min-h-[760px] max-h-[1100px] items-end justify-center overflow-hidden pb-[16svh]"
      style={{ background: `linear-gradient(to bottom, ${DUSK_START} 0%, #cba8a6 10%, #bb9a9e 20%, #a48b98 31%, #88798d 43%, #6b687f 55%, #4f566f 67%, #39445f 79%, #29364d 90%, #1f2c3f 100%)` }}
    >
      {caption && caption.length > 0 && (
        <motion.div
          className="px-6 text-center font-serif text-[17px] leading-[2.1] tracking-[0.08em] [word-break:keep-all] text-hanji-light/90"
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
