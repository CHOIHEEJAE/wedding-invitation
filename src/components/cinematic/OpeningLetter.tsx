import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { useScrollLock } from '../../hooks/useScrollLock';

const STORAGE_KEY = 'wedding:opening-seen';
const EASE = [0.22, 1, 0.36, 1] as const;

type Phase = 'closed' | 'untying' | 'unfolding' | 'leaving' | 'done';

const NEXT_PHASE: Partial<Record<Phase, [Phase, number]>> = {
  untying: ['unfolding', 520],
  unfolding: ['leaving', 1500],
  leaving: ['done', 420],
};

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

const CORDS = [
  {
    tied: 'M 63 77 C 63 63 62 51 78 37 C 92 25 84 13 73 17 C 60 22 52 46 36 49 C 20 52 12 36 21 26 C 32 13 50 24 61 35',
    loose: 'M 27 91 C 32 77 28 68 36 61 C 44 54 50 59 55 55 C 60 51 56 46 48 46 C 40 46 34 53 27 49 C 20 45 17 40 16 34',
  },
  {
    tied: 'M 73 77 C 73 63 75 49 58 35 C 43 22 50 13 61 17 C 73 21 82 46 98 49 C 114 52 122 36 113 26 C 102 13 84 24 73 35',
    loose: 'M 109 0 C 104 14 108 23 100 30 C 92 37 86 32 81 36 C 76 40 80 45 88 45 C 96 45 102 38 109 42 C 116 46 119 51 120 57',
  },
];

function Dongsimgyeol({ untying }: { untying: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 136 92"
      className="pointer-events-none absolute left-1/2 top-1/2 z-20 w-[39%] -translate-x-1/2 -translate-y-[35%] overflow-visible drop-shadow-[0_3px_2px_#2c211c55]"
      aria-hidden="true"
      initial={false}
      animate={{ opacity: untying ? [1, 1, 0] : 1 }}
      transition={{ duration: 0.5, times: [0, 0.56, 1] }}
    >
      {CORDS.map(({ tied, loose }) => (
        <motion.path
          key={tied}
          initial={false}
          animate={{ d: untying ? loose : tied }}
          transition={{ duration: 0.52, ease: EASE }}
          fill="none"
          stroke="#292420"
          strokeWidth="7"
          strokeLinecap="round"
        />
      ))}
      <motion.path
        d="M 57 41 Q 66 35 74 25"
        fill="none"
        stroke="#3e3530"
        strokeWidth="6.5"
        strokeLinecap="round"
        animate={{ opacity: untying ? 0 : 1 }}
        transition={{ duration: 0.12 }}
      />
    </motion.svg>
  );
}

export function OpeningLetter({ onReveal }: { onReveal: () => void }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const dialogRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closed = phase === 'closed';
  const unfolded = phase === 'unfolding' || phase === 'leaving';

  useScrollLock(phase !== 'done');

  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (phase === 'done') {
      onReveal();
      return;
    }
    const next = NEXT_PHASE[phase];
    if (!next) return;
    const timer = window.setTimeout(() => setPhase(next[0]), reduce ? 0 : next[1]);
    return () => window.clearTimeout(timer);
  }, [phase, reduce, onReveal]);

  const skip = () => {
    markSeen();
    setPhase('done');
  };

  const open = () => {
    markSeen();
    if (reduce) {
      setPhase('done');
      return;
    }
    dialogRef.current?.focus({ preventScroll: true });
    setPhase('untying');
  };

  if (phase === 'done') return null;

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="청첩장 오프닝"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === 'Escape') skip();
      }}
      className="fixed inset-0 z-[90] grid place-items-center overflow-hidden bg-[#332a24] bg-[radial-gradient(ellipse_at_40%_28%,#5a4a3c,transparent_75%)] focus:outline-none"
      initial={false}
      animate={{ opacity: phase === 'leaving' ? 0 : 1 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      <div
        className="relative isolate aspect-[4/7] w-[min(69vw,25svh,270px)] [perspective:900px]"
      >
        <div className="bg-paper absolute inset-0 grid place-items-center border border-[#d7c8b3] shadow-[0_18px_48px_#170e0a80]">
          <motion.p
            aria-hidden={!unfolded}
            className="px-3 text-center font-serif text-[clamp(15px,4.5vw,23px)] tracking-[0.08em] text-ink"
            initial={false}
            animate={{ opacity: unfolded ? 1 : 0, y: unfolded ? 0 : 5 }}
            transition={{ duration: 0.4, delay: unfolded ? 0.36 : 0 }}
          >
            {weddingConfig.opening.title}
          </motion.p>
        </div>
        {(['top', 'bottom'] as const).map((edge) => (
          <motion.div
            key={edge}
            className={`bg-paper absolute inset-x-0 z-10 h-1/2 border border-[#d7c8b3] ${edge === 'top' ? 'top-0 origin-top border-b-[#9f907e]' : 'bottom-0 origin-bottom border-t-0'}`}
            initial={false}
            animate={{ rotateX: unfolded ? (edge === 'top' ? 180 : -180) : 0 }}
            transition={{ duration: 0.82, ease: [0.55, 0.08, 0.24, 1] }}
          />
        ))}
        {(closed || phase === 'untying') && <Dongsimgyeol untying={!closed} />}
      </div>

      {closed && (
        <button
          ref={buttonRef}
          type="button"
          onClick={open}
          className="absolute left-1/2 top-1/2 z-30 flex aspect-[4/7] w-[min(69vw,25svh,270px)] -translate-x-1/2 -translate-y-1/2 items-end justify-center group focus-visible:outline-none"
        >
          <span className="absolute top-full mt-5 flex min-h-11 items-center whitespace-nowrap rounded-full border border-[#f4e8d1]/45 px-5 text-sm text-[#fff7e8] group-focus-visible:ring-2 group-focus-visible:ring-gold group-focus-visible:ring-offset-3 group-focus-visible:ring-offset-[#332a24]">
            {weddingConfig.opening.buttonLabel}
          </span>
        </button>
      )}
      <button
        type="button"
        onClick={skip}
        className="absolute right-4 top-[max(12px,env(safe-area-inset-top))] min-h-11 px-3 text-sm text-[#fff7e8]/85 hover:text-[#fff7e8]"
      >
        건너뛰기
      </button>
    </motion.div>
  );
}
