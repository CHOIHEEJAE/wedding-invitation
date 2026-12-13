import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { useScrollLock } from '../../hooks/useScrollLock';
import envelopeFlap from './envelope-flap.webp';
import envelopePaper from './envelope-paper.webp';
import './opening-letter.css';

const STORAGE_KEY = 'wedding:opening-seen';
/** 위 플랩이 접힌 선(화면 위)을 축으로 들어 올려지는 시간(초) */
const FLAP_DURATION = 1.35;
/** 안쪽 카드 문구가 떠오르는 시점·시간(초) */
const TEXT_DELAY = 0.55;
const TEXT_DURATION = 0.9;
/** 문구를 잠깐 보여준 뒤 오프닝 전체가 사라진다 */
const FADE_DELAY = 2.15;
const FADE_DURATION = 0.6;
const OPEN_DURATION = FADE_DELAY + FADE_DURATION;
/** 버튼을 누르지 않아도 이 시간(ms)이 지나면 자동으로 열린다 */
const AUTO_OPEN_DELAY = 1500;
/** 봉투 이미지 원본 크기와 플랩(하트 매듭 아래 가장자리까지) 높이 */
const IMG_W = 1586;
const IMG_H = 992;
const FLAP_H = 716;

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
  const { w: vw, h: vh } = useViewport();

  // 세로 화면에선 봉투 가운데(매듭·WEDDING)가 보이도록 화면보다 넓게, 가로 화면에선 꽉 차게
  const imgW = Math.min(vw * 1.6, Math.max(vw, vh * (IMG_W / IMG_H)));
  const scale = imgW / IMG_W;
  const imgH = IMG_H * scale;
  const imgLeft = (vw - imgW) / 2;
  const imgTop = (vh - imgH) / 2;
  const flapBottom = imgTop + FLAP_H * scale;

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

  const paperStyle = {
    backgroundImage: `url(${envelopePaper})`,
    // 봉투 종이결을 이어 붙인 타일(800×400 원본 픽셀)을 이미지와 같은 배율로
    backgroundSize: `${800 * scale}px ${400 * scale}px`,
    backgroundPosition: `${imgLeft}px ${imgTop}px`,
  };

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="청첩장 오프닝"
      tabIndex={-1}
      className="knot-envelope fixed inset-0 z-[90] isolate overflow-hidden focus:outline-none"
      style={paperStyle}
      initial={false}
      animate={{ opacity: opening ? 0 : 1 }}
      transition={{ duration: FADE_DURATION, delay: opening ? FADE_DELAY : 0, ease: 'easeInOut' }}
    >
      {/* 안쪽 카드: 플랩이 들리면 문구가 떠오른다 */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        initial={false}
        animate={opening ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{ duration: TEXT_DURATION, delay: opening ? TEXT_DELAY : 0, ease: 'easeOut' }}
      >
        <svg width="30" height="22" viewBox="0 0 30 22" fill="none" stroke="#b5a688" strokeWidth="1.1" aria-hidden="true">
          <circle cx="11" cy="11" r="8.2" />
          <circle cx="19" cy="11" r="8.2" />
        </svg>
        <p className="mt-5 font-latin text-[11px] tracking-[0.32em] text-[#8c8478]">{weddingConfig.opening.subtitle}</p>
        <p className="mt-4 font-serif text-[clamp(21px,6vw,28px)] tracking-[0.08em] text-[#4a4540]">
          {weddingConfig.opening.title}
        </p>
        <span className="mt-6 block h-px w-10 bg-[#cfc7ba]" />
      </motion.div>

      {/* 위 플랩: WEDDING 은박과 하트 매듭 밧줄이 있는 덮개 */}
      <div className="knot-envelope-stage">
        <motion.div
          aria-hidden="true"
          className="knot-envelope-flap"
          style={{ height: flapBottom + 2 }}
          initial={false}
          animate={opening ? { rotateX: [0, 1.5, -92], opacity: [1, 1, 1, 0] } : { rotateX: 0, opacity: 1 }}
          transition={{
            rotateX: { duration: FLAP_DURATION, times: [0, 0.16, 1], ease: ['easeOut', [0.55, 0, 0.3, 1]] },
            opacity: { duration: FLAP_DURATION, times: [0, 0.6, 0.9, 1] },
          }}
        >
          {/* 들릴수록 빛을 덜 받아 살짝 어두워진다 */}
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{ filter: opening ? ['brightness(1)', 'brightness(0.99)', 'brightness(0.84)'] : 'brightness(1)' }}
            transition={{ duration: FLAP_DURATION, times: [0, 0.16, 1] }}
          >
            {/* 이미지 위쪽 빈 종이(이미지 윗부분의 흐려지는 구간까지만 깔아 다이컷 모양을 살린다) */}
            <div className="knot-envelope-flap-top absolute inset-x-0 top-0" style={{ height: imgTop + FLAP_H * scale * 0.2, ...paperStyle }} />
            <img
              src={envelopeFlap}
              width={IMG_W}
              height={FLAP_H}
              alt=""
              draggable={false}
              className="knot-envelope-flap-img"
              style={{ left: imgLeft, top: imgTop, width: imgW, height: FLAP_H * scale }}
            />
          </motion.div>
        </motion.div>
      </div>

      {closed && (
        <button
          ref={buttonRef}
          type="button"
          onClick={open}
          className="group absolute inset-0 z-10 cursor-pointer focus-visible:outline-none"
        >
          <span className="absolute inset-x-0 bottom-[max(8svh,40px)] text-center font-serif text-[13px] tracking-[0.12em] text-[#8a8378] underline-offset-4 group-focus-visible:underline">
            {weddingConfig.opening.buttonLabel}
          </span>
        </button>
      )}
    </motion.div>
  );
}
