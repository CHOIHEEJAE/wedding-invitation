import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { weddingConfig } from "../../config/wedding.config";
import { useScrollLock } from "../../hooks/useScrollLock";
import { knotEnvelopeGeometry } from "./knotEnvelope";
import "./opening-letter.css";

const STORAGE_KEY = "wedding:opening-seen";
/** 아래 플랩이 앞으로 젖혀져 내려가는 시간(초) */
const FLAP_DURATION = 1.0;
/** 플랩이 열린 뒤 봉투 전체가 사라지는 시간(초) */
const FADE_DURATION = 0.55;
const OPEN_DURATION = FLAP_DURATION + FADE_DURATION * 0.7;
/** 버튼을 누르지 않아도 이 시간(ms)이 지나면 자동으로 열린다 */
const AUTO_OPEN_DELAY = 1500;

type Phase = "closed" | "opening" | "done";

function initialPhase(): Phase {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "1" ? "done" : "closed";
  } catch {
    return "closed";
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const onResize = () => setSize(read());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}

export function OpeningLetter({ onReveal }: { onReveal: () => void }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const dialogRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closed = phase === "closed";
  const opening = phase === "opening";
  const { w: vw } = useViewport();
  // 가로 봉투(실물 비율 약 1.65:1)
  const cardW = Math.min(vw * 0.9, 540);
  const cardH = cardW / 1.65;
  const geo = useMemo(
    () =>
      knotEnvelopeGeometry(cardH, cardW, {
        rope: cardH * 0.042,
        knotRadius: cardH * 0.17,
      }),
    [cardW, cardH],
  );

  useScrollLock(phase !== "done");

  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (phase === "done") {
      onReveal();
      return;
    }
    if (phase !== "opening") return;
    const timer = window.setTimeout(
      () => setPhase("done"),
      reduce ? 0 : OPEN_DURATION * 1000 + 40,
    );
    return () => window.clearTimeout(timer);
  }, [phase, reduce, onReveal]);

  function open() {
    markSeen();
    if (reduce) {
      setPhase("done");
      return;
    }
    dialogRef.current?.focus({ preventScroll: true });
    setPhase("opening");
  }

  // 1.5초 뒤 자동으로 열기 (그 전에 누르면 바로 열림)
  useEffect(() => {
    if (phase !== "closed") return;
    const timer = window.setTimeout(open, AUTO_OPEN_DELAY);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === "done") return null;

  const bx = geo.rope * 0.6;
  const by = geo.rope * 0.27;
  // 세로로 계산한 좌표를 -90° 돌려 가로로: (x, y) → (y, cardH - x)
  const toLandscape = `translate(0 ${cardH.toFixed(1)}) rotate(-90)`;
  const knotX = geo.knot.cy;

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="청첩장 오프닝"
      tabIndex={-1}
      className="knot-envelope fixed inset-0 z-[90] isolate flex items-center justify-center overflow-hidden focus:outline-none"
      initial={false}
      animate={{ opacity: opening ? 0 : 1 }}
      transition={{
        duration: FADE_DURATION,
        delay: opening ? FLAP_DURATION * 0.75 : 0,
        ease: "easeOut",
      }}
    >
      <div className="flex flex-col items-center">
        <motion.div
          className="knot-envelope-card"
          style={{ width: cardW, height: cardH }}
          initial={false}
          animate={opening ? { y: [0, 0, -8] } : { y: 0 }}
          transition={{ duration: FLAP_DURATION, times: [0, 0.5, 1] }}
        >
          {/* 봉투 몸판 */}
          <div className="knot-envelope-paper knot-envelope-base" />
          <p
            className="knot-envelope-foil absolute"
            style={{ left: knotX, top: cardH * 0.3 }}
          >
            WEDDING
          </p>

          {/* 아래 플랩: 아래쪽 접힌 선을 축으로 앞으로 젖혀진다 */}
          <motion.div
            aria-hidden="true"
            className="knot-envelope-flap"
            initial={false}
            animate={
              opening
                ? { rotateX: [0, 8, -118], opacity: [1, 1, 0.15] }
                : { rotateX: 0, opacity: 1 }
            }
            transition={{
              duration: FLAP_DURATION,
              times: [0, 0.18, 1],
              ease: ["easeOut", [0.5, 0, 0.25, 1]],
            }}
          >
            <svg
              className="absolute inset-0 h-full w-full overflow-visible"
              viewBox={`0 0 ${cardW.toFixed(1)} ${cardH.toFixed(1)}`}
            >
              <defs>
                <radialGradient id="rope-strand" cx="42%" cy="38%" r="70%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="45%" stopColor="#f6f2e8" />
                  <stop offset="100%" stopColor="#cbc0ab" />
                </radialGradient>
                <linearGradient id="flap-paper" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fdfcf8" />
                  <stop offset="100%" stopColor="#f2eee5" />
                </linearGradient>
                <filter
                  id="flap-shadow"
                  x="-10%"
                  y="-20%"
                  width="120%"
                  height="140%"
                >
                  <feDropShadow
                    dx="0"
                    dy="-1"
                    stdDeviation="1"
                    floodColor="#5e5038"
                    floodOpacity="0.32"
                  />
                  <feDropShadow
                    dx="0"
                    dy="-3"
                    stdDeviation="4"
                    floodColor="#5e5038"
                    floodOpacity="0.14"
                  />
                </filter>
                <clipPath id="card-clip">
                  <rect width={cardW} height={cardH} />
                </clipPath>
              </defs>
              <g clipPath="url(#card-clip)">
                <g filter="url(#flap-shadow)">
                  <g transform={toLandscape}>
                    <path d={geo.flapPath} fill="url(#flap-paper)" />
                    <g
                      fill="none"
                      stroke="#d6ccba"
                      strokeWidth={geo.rope}
                      strokeLinecap="round"
                    >
                      {geo.ropePaths.map((d) => (
                        <path key={d} d={d} />
                      ))}
                    </g>
                    <g
                      fill="url(#rope-strand)"
                      stroke="#c2b6a0"
                      strokeWidth={0.4}
                    >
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
                  </g>
                </g>
              </g>
            </svg>
          </motion.div>
        </motion.div>

        <p className="mt-10 whitespace-nowrap font-serif text-[clamp(15px,4.2vw,18px)] tracking-[0.2em] text-[#5f574b]">
          {weddingConfig.groom.name}
          <span className="mx-[0.5em] text-[#a59a88]">·</span>
          {weddingConfig.bride.name}
        </p>
      </div>

      {closed && (
        <button
          ref={buttonRef}
          type="button"
          onClick={open}
          className="group absolute inset-0 z-10 cursor-pointer focus-visible:outline-none"
        >
          <span className="absolute inset-x-0 bottom-[max(8svh,40px)] text-center font-serif text-[13px] tracking-[0.12em] text-[#7a7062] underline-offset-4 group-focus-visible:underline">
            {weddingConfig.opening.buttonLabel}
          </span>
        </button>
      )}
    </motion.div>
  );
}
