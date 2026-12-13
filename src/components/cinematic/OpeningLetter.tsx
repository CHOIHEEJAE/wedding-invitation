import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { useScrollLock } from '../../hooks/useScrollLock';
import { knotEnvelopeGeometry } from './knotEnvelope';
import './opening-letter.css';

const STORAGE_KEY = 'wedding:opening-seen';
/** 플랩이 왼쪽으로 젖혀지는 시간(초) */
const FLAP_DURATION = 1.05;
/** 플랩이 열린 뒤 봉투 전체가 사라지는 시간(초) */
const FADE_DURATION = 0.55;
const OPEN_DURATION = FLAP_DURATION + FADE_DURATION * 0.7;
/** 버튼을 누르지 않아도 이 시간(ms)이 지나면 자동으로 열린다 */
const AUTO_OPEN_DELAY = 1500;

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

function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const onResize = () => setSize(read());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

export function OpeningLetter({ onReveal }: { onReveal: () => void }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const dialogRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closed = phase === 'closed';
  const opening = phase === 'opening';
  const { w, h } = useViewport();
  const geo = useMemo(() => knotEnvelopeGeometry(w, h), [w, h]);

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

  const bx = geo.rope * 0.6;
  const by = geo.rope * 0.27;

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="청첩장 오프닝"
      tabIndex={-1}
      className="knot-envelope fixed inset-0 z-[90] isolate overflow-hidden focus:outline-none"
      initial={false}
      animate={{ opacity: opening ? 0 : 1 }}
      transition={{ duration: FADE_DURATION, delay: opening ? FLAP_DURATION * 0.7 : 0, ease: 'easeOut' }}
    >
      {/* 봉투 몸판(오른쪽) */}
      <div className="knot-envelope-paper knot-envelope-base" />
      <div
        className="knot-envelope-text absolute flex flex-col items-center"
        style={{ left: geo.knot.cx + geo.knot.r + (w - geo.knot.cx - geo.knot.r) * 0.5, top: '50%' }}
      >
        <p className="knot-envelope-foil" aria-label="WEDDING">
          WEDDING
        </p>
        <p className="mt-9 whitespace-nowrap font-serif text-[clamp(13px,3.6vw,15px)] tracking-[0.2em] text-[#6f6656]">
          {weddingConfig.groom.name}
          <span className="mx-[0.5em] text-[#a59a88]">·</span>
          {weddingConfig.bride.name}
        </p>
      </div>

      {/* 왼쪽 플랩: 왼쪽 끝을 축으로 젖혀진다 */}
      <motion.div
        aria-hidden="true"
        className="knot-envelope-flap"
        initial={false}
        animate={
          opening
            ? { rotateY: [0, -6, -112], opacity: [1, 1, 0.2] }
            : { rotateY: 0, opacity: 1 }
        }
        transition={{ duration: FLAP_DURATION, times: [0, 0.18, 1], ease: ['easeOut', [0.5, 0, 0.25, 1]] }}
      >
        <div className="knot-envelope-paper knot-envelope-flap-paper" style={{ clipPath: `path('${geo.flapPath}')` }} />
        <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
          <defs>
            <radialGradient id="rope-strand" cx="42%" cy="38%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#f6f2e8" />
              <stop offset="100%" stopColor="#cfc5b1" />
            </radialGradient>
          </defs>
          <g fill="none" stroke="#d9d0bf" strokeWidth={geo.rope} strokeLinecap="round">
            {geo.ropePaths.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          <g fill="url(#rope-strand)" stroke="#c4b9a3" strokeWidth={0.5}>
            {geo.beads.map((b, i) => (
              <ellipse
                key={i}
                cx={b.x}
                cy={b.y}
                rx={bx}
                ry={by}
                transform={`rotate(${(b.angle + 58).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)})`}
              />
            ))}
          </g>
        </svg>
      </motion.div>

      {closed && (
        <button
          ref={buttonRef}
          type="button"
          onClick={open}
          className="group absolute inset-0 z-10 cursor-pointer focus-visible:outline-none"
        >
          <span className="absolute inset-x-0 bottom-[max(7svh,40px)] text-center font-serif text-[13px] tracking-[0.12em] text-[#7a7062] underline-offset-4 group-focus-visible:underline">
            {weddingConfig.opening.buttonLabel}
          </span>
        </button>
      )}
    </motion.div>
  );
}
