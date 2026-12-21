import { motion, useReducedMotion } from 'framer-motion';
import { ENDING_PINK, rampColor } from './sceneTone';

interface Props {
  /** 장면 위에 얹을 문구 (줄 단위) */
  caption?: string[];
}

/**
 * 본문 → 엔딩 색 전환.
 * 마지막 섹션의 분홍에서 엔딩 분홍으로 조금 더 짙어지는 그라데이션만 둔다 (보라·남색 없음).
 * 첫 색은 마지막 섹션의 아래 색과 같은 반투명 값(rampColor(1))이라 경계선 없이 이어진다.
 * 마지막 섹션과의 간격이 너무 벌어지지 않게 화면 높이의 약 60% 안에서, 처음엔 천천히 → 점점 짙어지게 색을 잘게 나눴다.
 */
export function CinematicTransition({ caption }: Props) {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden={caption ? undefined : true}
      className="relative isolate flex h-[58svh] min-h-[400px] max-h-[500px] items-end justify-center overflow-hidden pb-[11svh]"
      style={{ background: `linear-gradient(to bottom, ${rampColor(1)} 0%, ${ENDING_PINK} 100%)` }}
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
