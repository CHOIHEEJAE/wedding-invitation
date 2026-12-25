import { motion, useReducedMotion } from 'framer-motion';

interface Props {
  /** 장면 위에 얹을 문구 (줄 단위) */
  caption?: string[];
}

/** 본문과 엔딩 사이에서 한 박자 쉬어 가는 문구 (흰 바탕) */
export function CinematicTransition({ caption }: Props) {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden={caption ? undefined : true}
      className="relative isolate flex justify-center pb-6 pt-14"
    >
      {caption && caption.length > 0 && (
        <motion.div
          className="px-6 text-center font-serif text-[17px] leading-[2.1] tracking-[0.08em] [word-break:keep-all] text-ink/85"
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
