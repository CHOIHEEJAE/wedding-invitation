import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { weddingText } from '../../config/derived';
import { cinematicAssets } from '../../config/decoration.config';
import { asset } from '../../utils/asset';
import { SmartImage } from '../common/SmartImage';

/**
 * 사진 가장자리의 열린 대문 프레임.
 * courtyard-day 를 화면 높이에 맞춰(가로 = 높이×2/3) 그린 뒤 왼쪽/오른쪽 끝(열린 문짝)과 위쪽(상인방)만 보여 준다.
 * 같은 배율이라 세 조각의 나뭇결이 자연스럽게 이어진다.
 */
function GateFrame({ show, reduce }: { show: boolean; reduce: boolean }) {
  const bg = `url("${asset(cinematicAssets.courtyardDay.src)}")`;
  const common = 'pointer-events-none absolute bg-no-repeat [background-size:auto_100%]';
  const edge = (from: 'left' | 'right') => ({
    initial: reduce ? false : { x: from === 'left' ? '-30%' : '30%', opacity: 0 },
    animate: show ? { x: 0, opacity: 1 } : undefined,
    transition: { duration: 1.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] as const },
  });
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <motion.div {...edge('left')} className={`${common} inset-y-0 left-0 w-[11%] bg-left-top shadow-[8px_0_18px_-6px_rgba(20,12,6,0.55)]`} style={{ backgroundImage: bg }} />
      <motion.div {...edge('right')} className={`${common} inset-y-0 right-0 w-[11%] bg-right-top shadow-[-8px_0_18px_-6px_rgba(20,12,6,0.55)]`} style={{ backgroundImage: bg }} />
      <motion.div
        initial={reduce ? false : { y: '-6%' }}
        animate={show ? { y: 0 } : undefined}
        transition={{ duration: 1.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0"
      >
        {/* 상인방: 섹션 전체 높이 기준으로 그린 뒤 위쪽 5.2%만 남긴다 → 문짝과 같은 배율 */}
        <div className={`${common} inset-0 bg-top [clip-path:inset(0_0_94.8%_0)]`} style={{ backgroundImage: bg }} />
        <div className="absolute inset-x-0 top-[5.2%] h-4 bg-gradient-to-b from-[#140c06]/45 to-transparent" />
      </motion.div>
    </div>
  );
}

/**
 * SECTION 02. 메인 커버
 * 대문 너머 마당에서 이어지는 첫 장면. 실제 커플 사진이 주인공이며,
 * 문구는 위·아래의 얕은 그라데이션 위에만 둔다. 스크롤하면 사진이 살짝 멀어지고 문구가 옅어진다.
 */
export function HeroSection({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { groom, bride, hero } = weddingConfig;
  const show = ready || reduce;

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 24]);
  const textO = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: show ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 1.2, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  const headline = hero.headline.split(/,\s*/);

  return (
    <section ref={ref} id="hero" className="relative h-[100svh] min-h-[580px] max-h-[980px] w-full overflow-hidden bg-[#2a2019]" aria-label="메인 커버">
      <motion.div className="absolute -inset-y-6 inset-x-0" style={reduce ? undefined : { y: photoY }}>
        <motion.div
          className="h-full w-full"
          initial={reduce ? false : { scale: 1.1, opacity: 0.6 }}
          animate={show ? { scale: 1, opacity: 1 } : undefined}
          transition={{ duration: 2.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <SmartImage src={hero.photo} alt={`${groom.name}과 ${bride.name}의 웨딩 사진`} priority className="h-full w-full object-cover" />
        </motion.div>
      </motion.div>

      {/* 최소한의 그라데이션: 위(제목)·아래(이름/일시) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-[#1e150e]/55 via-[#1e150e]/18 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-[#1e150e]/75 via-[#1e150e]/30 to-transparent" />
      {/* 아침 햇살 한 줄기 */}
      <div aria-hidden="true" className="sun-shafts pointer-events-none absolute inset-0 opacity-60 mix-blend-soft-light" />
      {/* 방금 열고 들어온 대문이 사진을 감싼다 (courtyard-day 의 좌·우 문짝과 상인방만 잘라 쓴다) */}
      <GateFrame show={Boolean(show)} reduce={Boolean(reduce)} />

      <motion.div className="absolute inset-x-0 top-[max(48px,calc(env(safe-area-inset-top)+30px))] text-center text-[#fbf3e2]" style={reduce ? undefined : { opacity: textO }}>
        <motion.p {...fade(0.15)} className="font-latin text-[12px] tracking-[0.5em] text-[#fbf3e2]/80">
          THE WEDDING DAY
        </motion.p>
        <motion.h1 {...fade(0.3)} className="mt-5 font-serif text-[clamp(32px,9.4vw,40px)] font-medium leading-[1.35] tracking-[0.1em] [text-shadow:0_2px_18px_rgba(0,0,0,0.45)]">
          {headline.map((part, i) => (
            <span key={i} className="block">
              {part}
              {i < headline.length - 1 ? ',' : ''}
            </span>
          ))}
        </motion.h1>
      </motion.div>

      <motion.div className="absolute inset-x-0 bottom-[max(86px,calc(env(safe-area-inset-bottom)+74px))] px-6 text-center text-[#fbf3e2]" style={reduce ? undefined : { opacity: textO }}>
        <motion.div {...fade(0.5)} className="flex items-center justify-center gap-4">
          <span className="font-serif text-[22px] tracking-[0.16em] [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]">{groom.name}</span>
          <span className="seal h-7 w-7 bg-crimson/90 text-[14px] text-[#fbe9d6]" aria-hidden="true">
            囍
          </span>
          <span className="font-serif text-[22px] tracking-[0.16em] [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]">{bride.name}</span>
        </motion.div>
        <motion.div {...fade(0.62)} className="mx-auto mt-5 h-px w-14 bg-gold-soft/70" />
        <motion.p {...fade(0.72)} className="mt-5 text-[14px] leading-[1.9] tracking-[0.06em] text-[#fbf3e2]/92">
          {weddingText.date} {weddingText.time}
          <br />
          {weddingText.venueLine}
        </motion.p>
      </motion.div>

      {/* 스크롤 유도 */}
      <a href="#invitation" className="absolute inset-x-0 bottom-5 mx-auto flex w-24 flex-col items-center gap-1.5 text-[#fbf3e2]/80" aria-label="아래로 스크롤">
        <span className="font-latin text-[10.5px] tracking-[0.4em]">SCROLL</span>
        <span className="relative h-7 w-px overflow-hidden bg-[#fbf3e2]/25">
          <span className="absolute left-0 top-0 h-2.5 w-px bg-[#fbf3e2]" style={{ animation: 'scroll-hint 2s ease-in-out infinite' }} />
        </span>
      </a>
    </section>
  );
}
