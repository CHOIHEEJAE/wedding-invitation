import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { weddingText } from '../../config/derived';
import { useScrollLock } from '../../hooks/useScrollLock';
import { DecorImage } from '../decorations/DecorImage';
import { FullMoon } from '../decorations/FullMoon';

const STORAGE_KEY = 'wedding:opening-seen';

type Phase = 'idle' | 'untying' | 'opening' | 'leaving' | 'done';

function hasSeen(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false; // 사파리 개인정보 보호 모드 등에서 접근 불가
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(STORAGE_KEY, '1');
  } catch {
    /* noop */
  }
}

/**
 * SECTION 01. 전통 서찰 오프닝
 * idle → untying(띠지·매듭 풀림) → opening(봉투 덮개 열림, 서찰 올라옴) → leaving(화면 전환) → done
 */
export function OpeningSection({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(() => (hasSeen() ? 'done' : 'idle'));
  const { groom, bride, opening } = weddingConfig;

  useScrollLock(phase !== 'done');

  useEffect(() => {
    if (phase === 'done') onDone();
  }, [phase, onDone]);

  useEffect(() => {
    const timings: Partial<Record<Phase, [Phase, number]>> = reduce
      ? { untying: ['leaving', 0], opening: ['leaving', 0], leaving: ['done', 400] }
      : { untying: ['opening', 950], opening: ['leaving', 1300], leaving: ['done', 900] };
    const next = timings[phase];
    if (!next) return;
    const t = window.setTimeout(() => setPhase(next[0]), next[1]);
    return () => window.clearTimeout(t);
  }, [phase, reduce]);

  const open = useCallback(() => {
    markSeen();
    setPhase('untying');
  }, []);

  const skip = useCallback(() => {
    markSeen();
    setPhase('leaving');
  }, []);

  const untied = phase !== 'idle';
  const flapOpen = phase === 'opening' || phase === 'leaving';

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          key="opening"
          role="dialog"
          aria-modal="true"
          aria-label="청첩장 오프닝"
          className="fixed inset-0 z-[90] flex justify-center bg-[#e7dfcf]"
          animate={{ opacity: phase === 'leaving' ? 0 : 1 }}
          transition={{ duration: reduce ? 0.3 : 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="bg-paper relative isolate flex h-full w-full max-w-[480px] flex-col items-center justify-center overflow-hidden px-6 pt-[9svh]">
            {/* ── 장식 레이어 (모두 pointer-events:none, 콘텐츠 뒤) ── */}
            {/* 금빛 프레임: 고정 비율 커버 장식 — 화면 비율과 무관하게 원본 비율 유지 */}
            <DecorImage
              name="gold-frame"
              eager
              className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ width: 'min(94%, calc(94svh * 941 / 1672))' }}
            />
            <FullMoon className="pointer-events-none absolute right-[16%] top-[7%] -z-10 w-[24%] max-w-28 opacity-70" />
            {/* 한옥 처마(등불 포함) — 좌측 상단에서 걸쳐 들어오는 구도 */}
            <DecorImage name="hanok-eaves" eager className="-left-[18%] -top-[1%] w-[74%]" />
            {/* 매화: 원본이 우측 상단 방향 */}
            <DecorImage name="plum-corner" eager className="-right-[5%] -top-[2%] w-[54%]" />
            {/* 산수화: 하단 전체 폭, 버튼과 겹치지 않도록 투명 상단부가 위로 */}
            <DecorImage name="ink-footer" eager className="-bottom-[1%] left-0 w-full opacity-90" />

            <button
              type="button"
              onClick={skip}
              className="absolute bottom-[max(14px,env(safe-area-inset-bottom))] right-3 min-h-11 rounded-full border border-gold/40 bg-hanji-light/85 px-4 text-[13px] tracking-wider text-ink-soft shadow-sm backdrop-blur transition hover:text-ink active:scale-95"
            >
              건너뛰기
            </button>

            <motion.div
              className="relative z-10 mb-[3.5svh] text-center"
              animate={{ opacity: untied ? 0 : 1, y: untied ? -10 : 0 }}
              transition={{ duration: 0.5 }}
            >
              <p className="font-latin text-[15px] tracking-[0.5em] text-gold">{opening.subtitle}</p>
              <p className="mt-1 font-brush text-[clamp(34px,10vw,44px)] leading-tight text-ink">{opening.title}</p>
            </motion.div>

            {/* 봉투 */}
            <motion.div
              className="relative z-10 aspect-[3/4] w-[min(58vw,236px,calc(34svh*0.75))] [perspective:1200px]"
              animate={phase === 'leaving' && !reduce ? { scale: 1.08, y: -20 } : { scale: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* 뒷면 */}
              <div className="absolute inset-0 rounded-[3px] bg-[#e6dcc6] shadow-[0_24px_60px_-24px_rgba(48,43,38,0.55)]" />

              {/* 서찰 (봉투에서 올라옴) */}
              <motion.div
                className="bg-paper-light gold-frame absolute inset-x-[7%] top-[6%] bottom-[6%] flex flex-col items-center justify-center rounded-[2px] px-4 text-center"
                initial={false}
                animate={flapOpen ? { y: '-46%', opacity: 1, zIndex: 3 } : { y: '8%', opacity: 0, zIndex: 1 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: flapOpen ? 0.35 : 0 }}
              >
                <p className="font-brush text-[34px] leading-none text-crimson">囍</p>
                <p className="mt-3 font-serif text-[17px] tracking-[0.1em] text-ink">
                  {groom.name} <span className="text-gold">·</span> {bride.name}
                </p>
                <p className="mt-2 font-latin text-[14px] tracking-[0.25em] text-ink-soft">{weddingText.dotDate}</p>
              </motion.div>

              {/* 앞주머니 */}
              <svg viewBox="0 0 300 400" preserveAspectRatio="none" className="absolute inset-0 z-[4] h-full w-full" aria-hidden="true">
                <path d="M0 150 L150 236 L300 150 V400 H0 Z" fill="#efe7d6" />
                <path d="M0 150 L150 236 L300 150" fill="none" stroke="#B69B71" strokeOpacity="0.45" />
              </svg>

              {/* 덮개 */}
              <motion.div
                className="absolute inset-x-0 top-0 h-[60%] origin-top"
                style={{ transformStyle: 'preserve-3d' }}
                initial={false}
                animate={{ rotateX: flapOpen ? 180 : 0, zIndex: flapOpen ? 0 : 5 }}
                transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1], zIndex: { delay: flapOpen ? 0.4 : 0 } }}
              >
                <svg viewBox="0 0 300 240" preserveAspectRatio="none" className="h-full w-full drop-shadow-[0_4px_6px_rgba(48,43,38,0.12)]" aria-hidden="true">
                  <path d="M0 0 H300 L150 238 Z" fill="#f3ecdd" />
                  <path d="M0 0 L150 238 L300 0" fill="none" stroke="#B69B71" strokeOpacity="0.5" />
                </svg>
              </motion.div>

              {/* 앞면 문구 */}
              <motion.div
                className="pointer-events-none absolute inset-x-0 top-[13%] z-[6] text-center"
                animate={{ opacity: untied ? 0 : 1 }}
                transition={{ duration: 0.4 }}
              >
                <p className="font-serif text-[clamp(15px,4.6vw,18px)] tracking-[0.12em] text-ink">
                  {groom.name} <span className="text-gold">·</span> {bride.name}
                </p>
                <p className="mt-2 font-latin text-[13px] tracking-[0.3em] text-ink-soft">{weddingText.dotDate}</p>
              </motion.div>
              {/* 봉투 하단 창살 모서리 */}
              <DecorImage name="lattice-bl" eager behind={false} className="bottom-0 left-0 z-[6] w-[clamp(36px,11vw,46px)] opacity-80" />
              <DecorImage name="lattice-br" eager behind={false} className="bottom-0 right-0 z-[6] w-[clamp(36px,11vw,46px)] opacity-80" />

              {/* 띠지 (좌/우로 풀림) */}
              <motion.div
                className="absolute left-0 top-[56%] z-[7] h-[14px] w-1/2 -translate-y-1/2 bg-crimson shadow-sm"
                animate={untied ? { x: '-60%', opacity: 0 } : { x: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1], delay: 0.15 }}
              >
                <div className="absolute inset-x-0 top-[3px] h-px bg-gold/60" />
                <div className="absolute inset-x-0 bottom-[3px] h-px bg-gold/60" />
              </motion.div>
              <motion.div
                className="absolute right-0 top-[56%] z-[7] h-[14px] w-1/2 -translate-y-1/2 bg-crimson shadow-sm"
                animate={untied ? { x: '60%', opacity: 0 } : { x: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1], delay: 0.15 }}
              >
                <div className="absolute inset-x-0 top-[3px] h-px bg-gold/60" />
                <div className="absolute inset-x-0 bottom-[3px] h-px bg-gold/60" />
              </motion.div>

              {/* 매듭: 띠지 중앙. 높이 기준 크기(좌우 투명 여백 영향 없음), 풀릴 때 흔들리며 떨어짐 */}
              <div className="pointer-events-none absolute left-1/2 top-[56%] z-[8] h-[40%] w-[60%] -translate-x-1/2 -translate-y-[33%]">
                <motion.div
                  className="absolute inset-0"
                  style={{ transformOrigin: '50% 8%' }}
                  initial={false}
                  animate={untied ? { y: 70, rotate: -14, opacity: 0, scale: 0.9 } : { y: 0, rotate: 0, opacity: 1, scale: 1 }}
                  transition={{ duration: reduce ? 0.2 : 0.9, ease: [0.65, 0, 0.35, 1] }}
                >
                  <DecorImage name="maedeup-knot" eager behind={false} sizing="height" className="inset-y-0 left-1/2 -translate-x-1/2 drop-shadow-[0_4px_6px_rgba(48,43,38,0.3)]" />
                </motion.div>
              </div>
            </motion.div>

            <motion.div className="relative z-10 mt-[5svh]" animate={{ opacity: untied ? 0 : 1 }} transition={{ duration: 0.4 }}>
              <button
                type="button"
                onClick={open}
                disabled={untied}
                data-autofocus
                className="group relative inline-flex min-h-12 items-center gap-3 rounded-full border border-gold/70 bg-hanji-light/80 px-8 font-serif text-[15px] tracking-[0.18em] text-ink shadow-[0_8px_24px_-12px_rgba(145,61,64,0.45)] transition active:scale-[0.97]"
              >
                <span className="h-1.5 w-1.5 rotate-45 bg-crimson" aria-hidden="true" />
                {opening.buttonLabel}
                <span className="h-1.5 w-1.5 rotate-45 bg-crimson" aria-hidden="true" />
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
