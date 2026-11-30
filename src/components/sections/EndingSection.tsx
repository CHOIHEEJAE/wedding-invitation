import { motion, useReducedMotion } from 'framer-motion';
import { Link2, MessageCircle, Share2 } from 'lucide-react';
import { cinematicAssets } from '../../config/decoration.config';
import { weddingConfig } from '../../config/wedding.config';
import { weddingText } from '../../config/derived';
import { useShare } from '../../hooks/useShare';
import { asset } from '../../utils/asset';
import { Button } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { SmartImage } from '../common/SmartImage';
import { DecorImage } from '../decorations/DecorImage';
import { Landscape } from '../decorations/Landscape';
import { Petals } from '../decorations/Petals';

/**
 * courtyard-night.webp(512×768) 안의 등불 위치(%). 이미지 비율 그대로(2:3) 그리므로 좌표가 어긋나지 않는다.
 * 등불 이미지는 그대로 두고, 위에 얹은 빛 레이어만 opacity 0.85↔1 로 천천히 숨쉰다.
 */
const LANTERNS = [
  { x: 6.6, y: 33.5, r: 24 },
  { x: 23.6, y: 45, r: 18 },
  { x: 18.5, y: 66.5, r: 10 },
  { x: 25.6, y: 64.5, r: 9 },
  { x: 93, y: 66.5, r: 9 },
];
const MOON = { x: 75.5, y: 8.4 };

/** SECTION 15. 엔딩 — 달빛이 비치는 한옥 마당에서 전하는 감사 인사 */
export function EndingSection() {
  const reduce = useReducedMotion();
  const { groom, bride, ending } = weddingConfig;
  const { kakaoShare, copyLink, webShare, canWebShare } = useShare();

  return (
    <section id="ending" className="relative isolate overflow-hidden bg-[linear-gradient(to_bottom,#1f2c3f_0%,#1f2c3f_65%,#131b28_100%)] pb-[calc(76px+env(safe-area-inset-bottom))] text-hanji-light" aria-label="감사 인사">
      {/* ── 달빛 마당 장면 ── */}
      <div className="relative aspect-[2/3] w-full overflow-hidden">
        <motion.img
          src={asset(cinematicAssets.courtyardNight.src)}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          initial={reduce ? false : { scale: 1.06, opacity: 0.4 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
        />
        {/* 달무리 */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-[44%] w-[66%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(243,230,196,0.28)_0%,rgba(243,230,196,0.08)_35%,transparent_65%)]"
          style={{ left: `${MOON.x}%`, top: `${MOON.y}%` }}
        />
        {/* 등불 광원 */}
        {LANTERNS.map((l, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="lantern-light pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
            style={{ left: `${l.x}%`, top: `${l.y}%`, width: `${l.r * 2}%`, animationDelay: `${-i * 1.3}s` }}
          />
        ))}
        {/* 위: 황혼 장면에서 이어지는 남색 / 아래: 본문 남색으로 */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[34%] bg-gradient-to-b from-night via-night/55 to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-night via-night/70 to-transparent" />

        <Reveal className="absolute inset-x-0 top-[9%] px-6 text-center">
          <p className="font-latin text-[12px] tracking-[0.5em] text-gold-soft/90">THANK YOU</p>
          <h2 className="mt-4 font-serif text-[32px] font-medium tracking-[0.2em] text-moon [text-shadow:0_2px_18px_rgba(10,16,30,0.9)]">{ending.title}</h2>
          <div className="mx-auto mt-5 flex items-center justify-center gap-2.5" aria-hidden="true">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/80" />
            <span className="h-[5px] w-[5px] rotate-45 bg-gold" />
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/80" />
          </div>
        </Reveal>

        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <Reveal y={0} className="w-[min(43%,200px)]">
            <div className="rounded-t-full border border-gold/65 bg-night/20 p-1.5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
              <div className="aspect-[3/4] overflow-hidden rounded-t-full">
                <SmartImage src={ending.photo} alt={`${groom.name}과 ${bride.name}`} className="h-full w-full object-cover" width={480} height={640} />
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      <Petals count={4} color="#e8b9bb" />

      <div className="relative -mt-8 px-6">
        <Reveal className="text-center">
          <div className="space-y-1 font-serif text-[15.5px] leading-[2.05] text-hanji/85">
            {ending.lines.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </div>
          <p className="mt-7 font-serif text-[20px] tracking-[0.16em] text-hanji-light">
            {groom.name} <span className="text-gold">·</span> {bride.name}
          </p>
          <p className="mt-2 font-latin text-[13px] tracking-[0.3em] text-hanji/55">{weddingText.dotDate}</p>
        </Reveal>

        <Reveal className="mx-auto mt-8 flex max-w-[340px] flex-col gap-3">
          <Button variant="kakao" block icon={<MessageCircle size={16} strokeWidth={1.5} />} onClick={kakaoShare}>
            카카오톡으로 공유하기
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="night" icon={<Link2 size={16} strokeWidth={1.5} />} onClick={copyLink} className={canWebShare ? '' : 'col-span-2'}>
              링크 복사
            </Button>
            {canWebShare && (
              <Button variant="night" icon={<Share2 size={16} strokeWidth={1.5} />} onClick={webShare}>
                공유하기
              </Button>
            )}
          </div>
        </Reveal>
      </div>

      <div className="pointer-events-none relative mt-8 h-24" aria-hidden="true">
        <Landscape tone="night" className="absolute inset-x-0 bottom-0 h-24 w-full" />
        <DecorImage name="plum-corner" flip="y" className="-right-[8%] bottom-0 z-0 w-[42%] opacity-80" behind={false} />
      </div>
      <p className="relative mt-6 text-center font-latin text-[11px] tracking-[0.3em] text-hanji/35">WITH LOVE · {weddingText.dotDate}</p>
    </section>
  );
}
