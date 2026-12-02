import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { useScrollLock } from '../../hooks/useScrollLock';
import wovenKnot from './woven-knot.webp';
import coupleDolls from './couple-dolls.webp';
import './opening-letter.css';

const STORAGE_KEY = 'wedding:opening-seen';
const OPEN_DURATION = 1.12;
/** 버튼을 누르지 않아도 이 시간(ms)이 지나면 자동으로 열린다 */
const AUTO_OPEN_DELAY = 1500;
const PANEL_TRANSITION = {
  duration: OPEN_DURATION,
  times: [0, 0.22, 1],
  ease: ['easeInOut', [0.48, 0.02, 0.26, 1]],
} satisfies import('framer-motion').Transition;

type Phase = 'closed' | 'opening' | 'done';

function initialPhase(): Phase {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1' ? 'done' : 'closed';
  } catch {
    return 'closed';
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

export function OpeningLetter({ onReveal }: { onReveal: () => void }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const dialogRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closed = phase === 'closed';
  const opening = phase === 'opening';

  useScrollLock(phase !== 'done');

  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (phase === 'done') {
      onReveal();
      return;
    }
    if (phase !== 'opening') return;
    const timer = window.setTimeout(() => setPhase('done'), reduce ? 0 : OPEN_DURATION * 1000 + 40);
    return () => window.clearTimeout(timer);
  }, [phase, reduce, onReveal]);

  function open() {
    markSeen();
    if (reduce) {
      setPhase('done');
      return;
    }
    dialogRef.current?.focus({ preventScroll: true });
    setPhase('opening');
  }

  // 1.5초 뒤 자동으로 열기 (그 전에 누르면 바로 열림)
  useEffect(() => {
    if (phase !== 'closed') return;
    const timer = window.setTimeout(open, AUTO_OPEN_DELAY);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="청첩장 오프닝"
      tabIndex={-1}
      className="fixed inset-0 z-[90] isolate overflow-hidden focus:outline-none"
    >
      <motion.div
        className="opening-paper opening-paper-upper"
        initial={false}
        animate={{ y: opening ? ['0%', '-1.2%', '-108%'] : '0%' }}
        transition={PANEL_TRANSITION}
      >
        <div className="relative flex flex-col items-center gap-5 px-5 text-center font-serif">
          <p className="text-[clamp(15px,4vw,18px)] tracking-[0.12em] text-[#584f44]">
            {weddingConfig.opening.title}
          </p>
          <p className="flex items-baseline justify-center gap-[0.45em] whitespace-nowrap text-[clamp(28px,7.5vw,37px)] font-medium leading-tight tracking-[0.04em] text-[#342f29]">
            {weddingConfig.groom.name}
            <span className="self-center text-[0.5em] font-normal text-[#8a7967]">·</span>
            {weddingConfig.bride.name}
          </p>
        </div>
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="opening-paper opening-paper-lower"
        initial={false}
        animate={{ y: opening ? ['0%', '1.2%', '108%'] : '0%' }}
        transition={PANEL_TRANSITION}
      >
        {/* 매듭 아래 빈 자리: 혼례복 신랑·신부 인형 (아래 편지지와 함께 열린다) */}
        <img src={coupleDolls} width={526} height={560} alt="" draggable={false} decoding="async" className="opening-dolls" />
      </motion.div>
      <img
        src={wovenKnot}
        width={287}
        height={308}
        alt=""
        draggable={false}
        className="opening-knot"
        data-opening={opening}
      />

      {closed && (
        <button
          ref={buttonRef}
          type="button"
          onClick={open}
          className="group absolute inset-0 z-10 cursor-pointer focus-visible:outline-none"
        >
          <span className="opening-prompt absolute inset-x-0 text-center font-serif text-[13px] tracking-[0.12em] text-[#655d52] underline-offset-4 group-focus-visible:underline">
            {weddingConfig.opening.buttonLabel}
          </span>
        </button>
      )}
    </div>
  );
}
