import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cinematicAssets } from '../../config/decoration.config';
import { givenName, weddingText } from '../../config/derived';
import { weddingConfig } from '../../config/wedding.config';
import { useScrollLock } from '../../hooks/useScrollLock';
import { asset } from '../../utils/asset';

const STORAGE_KEY = 'wedding:opening-seen';

/**
 * idle      닫힌 대문. 카메라가 천천히 다가서며 문틈 빛이 숨쉰다
 * opening   문틈 빛이 번지고 좌우 문짝이 바깥으로 밀려나며 마당이 드러난다 (1.5s)
 * courtyard 햇살 드는 마당에서 잠시 머문다
 * entering  마당 안으로 걸어 들어가듯 확대 + 페이드 → 아래의 메인 커버가 이어받는다
 * leaving   건너뛰기 / reduced-motion: 짧은 페이드
 */
type Phase = 'idle' | 'opening' | 'courtyard' | 'entering' | 'leaving' | 'done';

const EASE_DOOR = [0.62, 0, 0.28, 1] as const;
const EASE_SOFT = [0.22, 1, 0.36, 1] as const;

function hasSeen(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false; // 개인정보 보호 모드 등
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(STORAGE_KEY, '1'); // 실행 여부만 저장 (개인정보 없음)
  } catch {
    /* noop */
  }
}

/** 이미지가 실패해도 진입은 막지 않는다: 실패한 레이어만 숨기고 나무색 배경이 대신한다 */
function SceneImg({ src, className, onLoad }: { src: string; className?: string; onLoad?: () => void }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={asset(src)}
      alt=""
      draggable={false}
      decoding="async"
      fetchPriority="high"
      onLoad={onLoad}
      onError={() => {
        setFailed(true);
        onLoad?.();
      }}
      className={className}
    />
  );
}

interface OpeningGateProps {
  /** 메인 커버가 등장을 시작해야 하는 시점 (마당으로 들어서는 순간) */
  onReveal: () => void;
}

/** SECTION 01. 한옥 대문 오프닝 */
export function OpeningGate({ onReveal }: OpeningGateProps) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(() => (hasSeen() ? 'done' : 'idle'));
  const [loaded, setLoaded] = useState(0);
  const [settled, setSettled] = useState(false);
  const revealed = useRef(false);
  const { groom, bride, opening, venue, scenes } = weddingConfig;

  useScrollLock(phase !== 'done');

  // 대문 좌·우 두 장이 준비되면(또는 2.5초가 지나면) 인트로 카메라 무브 시작
  useEffect(() => {
    if (loaded >= 2) setSettled(true);
    const t = window.setTimeout(() => setSettled(true), 2500);
    return () => window.clearTimeout(t);
  }, [loaded]);

  useEffect(() => {
    if (!revealed.current && (phase === 'entering' || phase === 'leaving' || phase === 'done')) {
      revealed.current = true;
      onReveal();
    }
    const timings: Partial<Record<Phase, [Phase, number]>> = reduce
      ? { opening: ['leaving', 0], courtyard: ['leaving', 0], entering: ['leaving', 0], leaving: ['done', 350] }
      : { opening: ['courtyard', 1750], courtyard: ['entering', 1100], entering: ['done', 1100], leaving: ['done', 650] };
    const next = timings[phase];
    if (!next) return;
    const t = window.setTimeout(() => setPhase(next[0]), next[1]);
    return () => window.clearTimeout(t);
  }, [phase, reduce, onReveal]);

  useEffect(() => {
    if (phase === 'done') window.scrollTo(0, 0);
  }, [phase]);

  const open = useCallback(() => {
    markSeen();
    setPhase('opening');
  }, []);

  const skip = useCallback(() => {
    markSeen();
    setPhase('leaving');
  }, []);

  const onImgLoad = useCallback(() => setLoaded((n) => n + 1), []);

  const doorsOpen = phase === 'opening' || phase === 'courtyard' || phase === 'entering';
  const idle = phase === 'idle';
  const doorDur = 1.6;

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          key="opening-gate"
          role="dialog"
          aria-modal="true"
          aria-label="청첩장 오프닝"
          className="fixed inset-0 z-[90] flex justify-center bg-[#1b140f]"
          initial={false}
          animate={{ opacity: phase === 'leaving' || phase === 'entering' ? 0 : 1 }}
          transition={{
            duration: phase === 'entering' ? 1.05 : reduce ? 0.3 : 0.6,
            ease: phase === 'entering' ? [0.55, 0, 0.75, 0.4] : EASE_SOFT,
          }}
        >
          <div className="relative isolate h-full w-full max-w-[480px] overflow-hidden bg-[linear-gradient(180deg,#3b2a1f,#6e4e3a_40%,#4a3426)]">
            {/* ── 1. 대문 너머 낮의 마당 ── */}
            <motion.div
              className="absolute inset-0 -z-20"
              initial={false}
              animate={{ scale: phase === 'entering' ? 1.16 : doorsOpen ? 1 : 1.06 }}
              transition={{ duration: phase === 'entering' ? 1.1 : doorDur + 0.4, ease: phase === 'entering' ? [0.4, 0, 0.6, 1] : EASE_SOFT }}
            >
              <SceneImg src={cinematicAssets.courtyardDay.src} className="h-full w-full object-cover object-center" />
              {/* 문이 열릴 때 마당에서 쏟아지는 햇빛 */}
              <motion.div
                className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_45%,rgba(255,236,196,0.95),rgba(255,214,150,0.35)_45%,transparent_75%)]"
                initial={false}
                animate={{ opacity: phase === 'opening' ? [0, 1, 0.2] : 0 }}
                transition={{ duration: doorDur + 0.2, times: [0, 0.3, 1], ease: 'easeOut' }}
              />
            </motion.div>

            {/* ── 2. 대문 좌·우 레이어: 하나의 가상 이미지(2:3)를 반으로 나눈 위치에 정확히 맞춘다 ── */}
            <motion.div
              className="absolute left-1/2 top-1/2 -z-10 aspect-[2/3] -translate-x-1/2 -translate-y-1/2 [perspective:1400px]"
              style={{ width: 'max(100%, calc(100svh * 2 / 3))' }}
              initial={reduce ? false : { scale: 1.07 }}
              animate={{ scale: settled ? 1 : 1.07 }}
              transition={{ duration: 3.2, ease: EASE_SOFT }}
            >
              {(['left', 'right'] as const).map((side) => {
                const left = side === 'left';
                return (
                  <motion.div
                    key={side}
                    className="absolute top-0 h-full w-1/2 will-change-transform"
                    style={{ left: left ? 0 : '50%', transformOrigin: left ? 'left center' : 'right center' }}
                    initial={false}
                    animate={
                      doorsOpen
                        ? { x: left ? '-58%' : '58%', rotateY: left ? 30 : -30, opacity: 0 }
                        : { x: 0, rotateY: 0, opacity: 1 }
                    }
                    transition={{
                      duration: doorDur,
                      ease: EASE_DOOR,
                      opacity: { duration: doorDur * 0.5, delay: doorDur * 0.5, ease: 'easeIn' },
                    }}
                  >
                    <SceneImg
                      src={left ? cinematicAssets.gateLeft.src : cinematicAssets.gateRight.src}
                      onLoad={onImgLoad}
                      className="block h-full w-full select-none"
                    />
                    {/* 문짝이 돌아갈수록 짙어지는 그림자 (깊이감) */}
                    <motion.div
                      className={left ? 'absolute inset-0 bg-gradient-to-l from-black/70 to-black/20' : 'absolute inset-0 bg-gradient-to-r from-black/70 to-black/20'}
                      initial={false}
                      animate={{ opacity: doorsOpen ? 1 : 0 }}
                      transition={{ duration: doorDur * 0.6, ease: 'easeIn' }}
                    />
                  </motion.div>
                );
              })}

              {/* 문틈으로 새어 나오는 빛: 대기 중엔 은은하게 숨쉬고, 열리는 순간 번진다 */}
              <motion.div
                className="absolute left-1/2 top-[22%] h-[64%] w-[3px] -translate-x-1/2 rounded-full bg-[linear-gradient(to_bottom,transparent,rgba(255,222,160,0.95)_20%,rgba(255,236,190,1)_60%,transparent)] shadow-[0_0_18px_6px_rgba(255,206,130,0.55)]"
                style={reduce || !idle ? undefined : { animation: 'seam-glow 3.6s ease-in-out infinite' }}
                initial={false}
                animate={phase === 'opening' ? { scaleX: 24, opacity: 0 } : { scaleX: 1, opacity: idle ? 1 : 0 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
            </motion.div>

            {/* 문이 갈라지는 순간 마당의 햇빛이 화면 쪽으로 번진다 (문짝 위 레이어) */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-[6] bg-[radial-gradient(ellipse_38%_60%_at_50%_50%,rgba(255,240,205,0.9),rgba(255,214,150,0.35)_50%,transparent_80%)]"
              initial={false}
              animate={phase === 'opening' && !reduce ? { opacity: [0, 0.85, 0], scaleX: [0.2, 1.4, 2] } : { opacity: 0, scaleX: 0.2 }}
              transition={{ duration: 1.3, times: [0, 0.3, 1], ease: 'easeOut' }}
            />

            {/* 대문 위를 한 번 스치는 햇살 (최초 1회) */}
            {!reduce && settled && idle && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[5] overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,226,170,0.22),transparent)]"
                  style={{ animation: 'light-sweep 3.4s cubic-bezier(0.4,0,0.2,1) 0.6s 1 both' }}
                />
              </div>
            )}

            {/* 가독성용 비네트: 문짝 위 문구 영역만 살짝 어둡게 */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-[4] bg-[radial-gradient(ellipse_75%_30%_at_50%_38%,rgba(20,12,6,0.55),transparent_75%),linear-gradient(to_bottom,transparent_55%,rgba(20,12,6,0.55)_100%)]"
              initial={false}
              animate={{ opacity: idle ? 1 : 0 }}
              transition={{ duration: 0.5 }}
            />

            {/* ── 3. 문구 ── */}
            <motion.div
              className="absolute inset-x-0 top-[29%] px-6 text-center text-[#f8ecd2]"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: idle && settled ? 1 : 0, y: idle ? 0 : -10 }}
              transition={{ duration: idle ? 1.2 : 0.45, delay: idle ? 0.5 : 0, ease: EASE_SOFT }}
            >
              <GoldKnot className="mx-auto h-7 w-7 text-gold-soft" />
              <p className="mt-3 font-latin text-[12px] tracking-[0.55em] text-gold-soft/90">{opening.subtitle}</p>
              <h1 className="mt-3 font-serif text-[clamp(32px,9.6vw,40px)] font-medium leading-tight tracking-[0.14em] [text-shadow:0_2px_14px_rgba(0,0,0,0.6)]">
                {opening.title}
              </h1>
            </motion.div>

            <motion.div
              className="absolute inset-x-0 bottom-[max(30px,calc(env(safe-area-inset-bottom)+18px))] px-6 text-center text-[#f8ecd2]"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: idle && settled ? 1 : 0, y: 0 }}
              transition={{ duration: idle ? 1.2 : 0.4, delay: idle ? 0.9 : 0, ease: EASE_SOFT }}
            >
              <p className="font-serif text-[18px] tracking-[0.2em] [text-shadow:0_1px_10px_rgba(0,0,0,0.7)]">
                {givenName(groom.name)} <span className="text-gold-soft">·</span> {givenName(bride.name)}
              </p>
              <p className="mt-2 text-[12.5px] tracking-[0.12em] text-[#f8ecd2]/85 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)]">
                {weddingText.dotDate} {weddingText.time} · {venue.name}
              </p>
              <button
                type="button"
                onClick={open}
                disabled={!idle}
                data-autofocus
                className="mt-7 inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[#e9d6ae]/80 bg-[#f6ecd8]/95 py-3 pl-9 pr-7 font-serif text-[15px] tracking-[0.2em] text-wood shadow-[0_10px_30px_-10px_rgba(0,0,0,0.7)] transition active:scale-[0.97]"
              >
                {opening.buttonLabel}
                <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </motion.div>

            {/* 마당에 들어선 순간의 한 줄 — 밝은 하늘 위에서도 읽히도록 얕은 그늘 띠를 함께 */}
            {scenes?.courtyardCaption && (
              <motion.div
                className="pointer-events-none absolute inset-x-0 top-0 h-[38%] bg-gradient-to-b from-[#24180e]/80 via-[#24180e]/45 to-transparent"
                initial={false}
                animate={{ opacity: phase === 'courtyard' ? 1 : 0 }}
                transition={{ duration: 0.6 }}
              >
                <motion.p
                  aria-live="polite"
                  className="absolute inset-x-0 top-[38%] px-8 text-center font-serif text-[19px] leading-relaxed tracking-[0.16em] text-[#fff7e8] [text-shadow:0_2px_14px_rgba(40,25,10,0.8)]"
                  initial={false}
                  animate={{ y: phase === 'courtyard' ? 0 : 10 }}
                  transition={{ duration: 0.7, ease: EASE_SOFT }}
                >
                  {scenes.courtyardCaption}
                </motion.p>
              </motion.div>
            )}

            <button
              type="button"
              onClick={skip}
              className="absolute right-3 top-[max(12px,env(safe-area-inset-top))] min-h-11 rounded-full px-4 text-[12.5px] tracking-[0.15em] text-[#f8ecd2]/75 transition hover:text-white active:scale-95"
            >
              건너뛰기
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** 금빛 매듭 문양 (작은 장식) */
export function GoldKnot({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M20 4 L26 10 L20 16 L14 10 Z" />
      <path d="M20 24 L26 30 L20 36 L14 30 Z" />
      <path d="M4 20 L10 14 L16 20 L10 26 Z" />
      <path d="M24 20 L30 14 L36 20 L30 26 Z" />
      <circle cx="20" cy="20" r="3" />
    </svg>
  );
}
