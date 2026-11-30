import { motion, useReducedMotion } from 'framer-motion';
import { weddingConfig } from '../../config/wedding.config';
import { weddingText } from '../../config/derived';
import { SmartImage } from '../common/SmartImage';

/** SECTION 02. 메인 커버 — 사진이 주인공이 되도록 장식은 얇은 금선 프레임만 */
export function HeroSection({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  const { groom, bride, hero } = weddingConfig;
  const show = ready || reduce;

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16 },
    animate: show ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section id="hero" className="relative h-[100svh] min-h-[560px] max-h-[960px] w-full overflow-hidden bg-ink" aria-label="메인 커버">
      <motion.div
        className="absolute inset-0"
        initial={reduce ? false : { scale: 1.08 }}
        animate={show ? { scale: 1 } : undefined}
        transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <SmartImage src={hero.photo} alt={`${groom.name}과 ${bride.name}의 웨딩 사진`} priority className="h-full w-full object-cover" />
      </motion.div>

      {/* 가독성용 그라데이션 */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/65" aria-hidden="true" />
      {/* 얇은 금선 프레임 */}
      <div className="pointer-events-none absolute inset-3 border border-hanji-light/35" aria-hidden="true" />

      <div className="absolute inset-x-0 top-[max(36px,calc(env(safe-area-inset-top)+20px))] text-center text-hanji-light">
        <motion.p {...fade(0.2)} className="font-latin text-[13px] tracking-[0.42em] text-hanji-light/85">
          {weddingText.dotDate}
        </motion.p>
      </div>

      <div className="absolute inset-x-0 bottom-[max(84px,calc(env(safe-area-inset-bottom)+72px))] px-6 text-center text-hanji-light">
        <motion.p {...fade(0.35)} className="font-brush text-[34px] leading-none text-[#f6e7c9] drop-shadow">
          {hero.headline}
        </motion.p>
        <motion.h1 {...fade(0.5)} className="mt-5 font-serif text-[34px] font-medium tracking-[0.12em] drop-shadow-sm min-[380px]:text-[38px]">
          {groom.name}
          <span className="mx-3 inline-block align-middle text-[18px] text-gold-soft">·</span>
          {bride.name}
        </motion.h1>
        <motion.div {...fade(0.65)} className="mx-auto mt-5 h-px w-16 bg-gold-soft/70" />
        <motion.p {...fade(0.75)} className="mt-5 text-[14px] leading-[1.8] tracking-wide text-hanji-light/90">
          {weddingText.date} {weddingText.time}
          <br />
          {weddingText.venueLine}
        </motion.p>
      </div>

      {/* 스크롤 유도 */}
      <a href="#invitation" className="absolute inset-x-0 bottom-5 mx-auto flex w-16 flex-col items-center gap-1 text-hanji-light/80" aria-label="아래로 스크롤">
        <span className="font-latin text-[11px] tracking-[0.35em]">SCROLL</span>
        <span className="relative h-6 w-px overflow-hidden bg-hanji-light/25">
          <span className="absolute left-0 top-0 h-2 w-px bg-hanji-light" style={{ animation: 'scroll-hint 1.8s ease-in-out infinite' }} />
        </span>
      </a>
    </section>
  );
}
