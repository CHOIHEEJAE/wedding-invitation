import { Link2, MessageCircle, Share2 } from 'lucide-react';
import { weddingConfig } from '../../config/wedding.config';
import { weddingText } from '../../config/derived';
import { useShare } from '../../hooks/useShare';
import { Button } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { SmartImage } from '../common/SmartImage';
import { BowingCouple } from '../cinematic/BowingCouple';

/** SECTION 15. 엔딩 — 달빛 남색 위에서 전하는 감사 인사 (배경 그림 없이 단색 톤) */
export function EndingSection() {
  const { groom, bride, ending } = weddingConfig;
  const { kakaoShare, copyLink, webShare, canWebShare } = useShare();

  return (
    <section id="ending" className="relative isolate overflow-hidden bg-[linear-gradient(to_bottom,#1f2c3f_0%,#1f2c3f_65%,#131b28_100%)] pb-[calc(76px+env(safe-area-inset-bottom))] pt-16 text-hanji-light" aria-label="감사 인사">
      <Reveal className="px-6 text-center">
        <p className="font-serif text-[13px] tracking-[0.4em] text-gold-soft/90">마음을 담아</p>
        <h2 className="mt-4 font-serif text-[32px] font-medium tracking-[0.2em] text-moon">{ending.title}</h2>
        <div className="mx-auto mt-5 flex items-center justify-center gap-2.5" aria-hidden="true">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/80" />
          <span className="h-[5px] w-[5px] rotate-45 bg-gold" />
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/80" />
        </div>
      </Reveal>

      <Reveal y={0} className="mx-auto mt-10 w-[min(76%,320px)]">
        <div className="rounded-t-full border border-gold/65 p-1.5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
          <div className="aspect-[3/4] overflow-hidden rounded-t-full">
            <SmartImage src={ending.photo} alt={`${groom.name}과 ${bride.name}`} className="h-full w-full object-cover" width={480} height={640} />
          </div>
        </div>
      </Reveal>

      <div className="relative mt-12 px-6">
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

      <Reveal className="mx-auto mt-14 w-[min(62%,240px)]">
        <BowingCouple className="h-auto w-full" />
      </Reveal>

      <p className="relative mt-6 text-center font-latin text-[11px] tracking-[0.3em] text-hanji/35">사랑을 담아 · {weddingText.dotDate}</p>
    </section>
  );
}
