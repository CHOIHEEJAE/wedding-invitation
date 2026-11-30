import { Link2, MessageCircle, Share2 } from 'lucide-react';
import { useMemo } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { weddingText } from '../../config/derived';
import { useShare } from '../../hooks/useShare';
import { Button } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { SmartImage } from '../common/SmartImage';
import { DecorImage } from '../decorations/DecorImage';
import { FullMoon } from '../decorations/FullMoon';
import { Landscape } from '../decorations/Landscape';
import { Petals } from '../decorations/Petals';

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
      <div className="h-48 bg-[linear-gradient(to_bottom,#F5F0E5_0%,#ead3bd_28%,#b9978f_52%,#5f5a6e_76%,#202B3C_100%)]" aria-hidden="true" />

      {/* 야간 배경은 별도 이미지 없이 CSS 남색 그라데이션 */}
      <div className="relative isolate bg-gradient-to-b from-night via-night to-night-deep pb-[calc(120px+env(safe-area-inset-bottom))]">
        <Stars />
        <FullMoon className="pointer-events-none absolute -right-[4%] top-4 -z-10 w-[40%] max-w-48 opacity-95" />

        {/* 등불: 좌측 상단에서 늘어뜨림. 은은한 빛 번짐 + 느린 흔들림(동작 줄이기 설정 시 정지) */}
        <div className="relative h-[clamp(176px,50vw,224px)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[6%] top-[22%] -z-10 h-[46%] w-[34%] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,196,120,0.32) 0%, rgba(255,170,90,0.08) 45%, transparent 70%)', animation: 'lantern-glow 5s ease-in-out infinite' }}
          />
          <div className="absolute left-[3%] top-0 h-[clamp(160px,46vw,206px)] w-[46%] origin-top" style={{ animation: 'lantern-sway 7s ease-in-out infinite' }}>
            <DecorImage name="lanterns" sizing="height" className="inset-y-0 left-0" />
          </div>
        </div>

        <Petals count={5} color="#e8b9bb" />

        <div className="relative px-6 pt-4">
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
          {/* 매화: 원본(우측 상단)을 상하 반전 → 우측 하단에서 피어오르는 구도 */}
          <DecorImage name="plum-corner" flip="y" className="-right-[8%] bottom-0 z-0 w-[42%] opacity-90" behind={false} />
        </div>
        <p className="relative mt-6 text-center font-latin text-[11px] tracking-[0.3em] text-hanji/30">THANK YOU</p>
      </div>
    </section>
  );
}
