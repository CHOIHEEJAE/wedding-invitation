import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { weddingText } from '../../config/derived';
import { useScrollLock } from '../../hooks/useScrollLock';
import { Decor } from '../decorations/Decor';
import { Knot } from '../decorations/Knot';
import { GoldCorner } from '../decorations/GoldCorner';
import { PlumBranch } from '../decorations/PlumBranch';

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
          <div className="bg-paper relative flex h-full w-full max-w-[480px] flex-col items-center justify-center overflow-hidden px-6">
            <div className="bg-lattice pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
            <Decor name="plum" fallback={<PlumBranch className="pointer-events-none absolute -left-6 top-6 w-48 opacity-80" />} className="absolute -left-6 top-6 w-48" />
            <Decor name="plum" fallback={<PlumBranch flip className="pointer-events-none absolute -right-8 bottom-10 w-40 rotate-180 opacity-60" />} className="absolute -right-8 bottom-10 w-40 rotate-180" />

            <button
              type="button"
              onClick={skip}
              className="absolute right-3 top-[max(12px,env(safe-area-inset-top))] min-h-11 rounded-full px-4 text-[13px] tracking-wider text-ink-soft transition hover:text-ink active:scale-95"
            >
              건너뛰기
            </button>

            <motion.div
              className="relative z-10 mb-8 text-center"
              animate={{ opacity: untied ? 0 : 1, y: untied ? -10 : 0 }}
              transition={{ duration: 0.5 }}
            >
              <p className="font-latin text-[15px] tracking-[0.5em] text-gold">{opening.subtitle}</p>
              <p className="mt-2 font-serif text-[22px] tracking-[0.12em] text-ink">{opening.title}</p>
            </motion.div>

            {/* 봉투 */}
            <motion.div
              className="relative z-10 aspect-[3/4] w-[min(76vw,300px)] [perspective:1200px]"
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
                className="pointer-events-none absolute inset-x-0 bottom-[9%] z-[6] text-center"
                animate={{ opacity: untied ? 0 : 1 }}
                transition={{ duration: 0.4 }}
              >
                <p className="font-serif text-[18px] tracking-[0.14em] text-ink">
                  {groom.name} <span className="text-gold">·</span> {bride.name}
                </p>
                <p className="mt-2 font-latin text-[13px] tracking-[0.3em] text-ink-soft">{weddingText.dotDate}</p>
              </motion.div>
              <GoldCorner position="bl" className="pointer-events-none absolute bottom-2 left-2 z-[6] h-7 w-7 opacity-70" />
              <GoldCorner position="br" className="pointer-events-none absolute bottom-2 right-2 z-[6] h-7 w-7 opacity-70" />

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

              {/* 매듭 */}
              <div className="pointer-events-none absolute left-1/2 top-[56%] z-[8] w-[92px] -translate-x-1/2 -translate-y-[47%]">
                <Decor name="knot" fallback={<Knot untie={untied} compact className="w-full drop-shadow-[0_3px_4px_rgba(48,43,38,0.25)]" />} className="w-full" />
              </div>
            </motion.div>

            <motion.div className="relative z-10 mt-12" animate={{ opacity: untied ? 0 : 1 }} transition={{ duration: 0.4 }}>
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
