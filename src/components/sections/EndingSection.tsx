import { Link2, MessageCircle, Share2 } from 'lucide-react';
import { useMemo } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { weddingText } from '../../config/derived';
import { useShare } from '../../hooks/useShare';
import { Button } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { SmartImage } from '../common/SmartImage';
import { Decor } from '../decorations/Decor';
import { Eaves } from '../decorations/Eaves';
import { FullMoon } from '../decorations/FullMoon';
import { Landscape } from '../decorations/Landscape';
import { Lantern } from '../decorations/Lantern';
import { Petals } from '../decorations/Petals';
import { PlumBranch } from '../decorations/PlumBranch';

function Stars() {
  const stars = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        left: `${(i * 47) % 100}%`,
        top: `${(i * 31) % 45}%`,
        size: i % 4 === 0 ? 2 : 1,
        delay: (i * 0.37) % 4,
      })),
    [],
  );
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-moon"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, animation: `twinkle 4s ease-in-out ${s.delay}s infinite` }}
        />
      ))}
    </div>
  );
}

/** SECTION 15. 엔딩 — 낮에서 시작한 이야기를 달밤으로 마무리 */
export function EndingSection() {
  const { groom, bride, ending } = weddingConfig;
  const { kakaoShare, copyLink, webShare, canWebShare } = useShare();

  return (
    <section id="ending" className="relative overflow-hidden text-hanji-light" aria-label="감사 인사">
      {/* 해 질 녘 전환 그라데이션 (낮 → 밤) */}
      <div className="h-40 bg-gradient-to-b from-hanji via-[#a59a95] to-night" aria-hidden="true" />

      <div className="relative bg-gradient-to-b from-night via-night to-night-deep pb-[calc(120px+env(safe-area-inset-bottom))]">
        <Stars />
        <Decor name="moon" fallback={<FullMoon className="absolute -right-4 top-[96px] w-40 opacity-95" />} className="absolute -right-4 top-[96px] w-40" />

        {/* 처마 + 청사초롱 */}
        <div className="relative h-60">
          <Decor name="nightHanok" fallback={<Eaves className="absolute inset-x-0 top-0 h-[110px] w-full" roof="#121925" accent="#B69B71" />} className="absolute inset-x-0 top-0 w-full" />
          <div className="absolute left-[12%] top-[84px] h-24 w-11">
            <Decor name="lantern" fallback={<Lantern className="h-full w-full" />} className="h-full w-full" />
          </div>
          <div className="absolute left-[34%] top-[92px] h-20 w-9">
            <Decor name="lantern" fallback={<Lantern className="h-full w-full" delay={1.3} />} className="h-full w-full" />
          </div>
        </div>

        <Petals count={5} color="#e8b9bb" />

        <div className="relative px-6 pt-6">
          <Reveal className="mx-auto w-[min(72%,280px)]">
            <div className="rounded-t-full border border-gold/50 p-2">
              <div className="aspect-[3/4] overflow-hidden rounded-t-full">
                <SmartImage src={ending.photo} alt={`${groom.name}과 ${bride.name}`} className="h-full w-full object-cover" width={560} height={746} />
              </div>
            </div>
          </Reveal>

          <Reveal className="mt-12 text-center">
            <p className="font-brush text-[40px] leading-none text-moon">{ending.title}</p>
            <div className="mt-8 space-y-1 font-serif text-[15px] leading-[2] text-hanji/80">
              {ending.lines.map((l, i) => (
                <p key={i}>{l}</p>
              ))}
            </div>
            <p className="mt-10 font-serif text-[20px] tracking-[0.14em] text-hanji-light">
              {groom.name} <span className="text-gold">·</span> {bride.name}
            </p>
            <p className="mt-2 font-latin text-[13px] tracking-[0.3em] text-hanji/50">{weddingText.dotDate}</p>
          </Reveal>

          <Reveal className="mx-auto mt-12 flex max-w-[340px] flex-col gap-3">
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

        <div className="pointer-events-none relative mt-16 h-32" aria-hidden="true">
          <Landscape tone="night" className="absolute inset-x-0 bottom-0 h-32 w-full" />
          <Decor name="plum" fallback={<PlumBranch flip className="absolute -right-4 bottom-6 w-44 opacity-70" />} className="absolute -right-4 bottom-6 w-44" />
        </div>
        <p className="relative mt-6 text-center font-latin text-[11px] tracking-[0.3em] text-hanji/30">THANK YOU</p>
      </div>
    </section>
  );
}
