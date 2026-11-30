import { weddingConfig } from '../../config/wedding.config';
import type { Person } from '../../types/wedding';
import { Reveal } from '../common/Reveal';
import { Section } from '../common/Section';
import { DecorImage } from '../decorations/DecorImage';
import { Petals } from '../decorations/Petals';
import { useContext } from 'react';
import { cinematicAssets } from '../../config/decoration.config';
import { asset } from '../../utils/asset';
import { DecorativeLayer } from '../cinematic/DecorativeLayer';
import { rampColor, SceneToneContext } from '../cinematic/sceneTone';

function ParentLine({ person, role }: { person: Person; role: '아들' | '딸' }) {
  const parents = [person.father, person.mother].filter(Boolean).map((p) => (
    <span key={p!.name}>
      {p!.deceased && <span className="mr-0.5 text-ink-soft">故</span>}
      {p!.name}
    </span>
  ));
  return (
    <p className="flex flex-wrap items-baseline justify-center gap-x-1.5 font-serif text-[15px] text-ink">
      {parents.length > 0 && (
        <>
          {parents.reduce<React.ReactNode[]>((acc, el, i) => (i ? [...acc, <span key={`d${i}`} className="text-gold">·</span>, el] : [el]), [])}
          <span className="text-[13px] text-ink-soft">의 {person.birthOrder ?? role}</span>
        </>
      )}
      <strong className="ml-1 text-[17px] font-semibold tracking-[0.06em] text-crimson">{person.name}</strong>
    </p>
  );
}

/** SECTION 03. 초대의 글 — 창호 사이로 드는 빛과 그림자 위의 한지 */
export function InvitationSection() {
  const { invitation, groom, bride } = weddingConfig;
  const tone = useContext(SceneToneContext);
  const endColor = rampColor(tone?.to ?? 0.1, 1);
  return (
    <Section id="invitation" tone="none" className="bg-hanji pb-0 pt-[clamp(150px,44vw,200px)]">
      {/* 창호 빛·그림자 (명세: changho-light.webp) — 글자를 가리지 않도록 중앙은 한지로 한 겹 덮는다 */}
      <DecorativeLayer className="-inset-y-6 inset-x-0" parallax={20}>
        <img src={asset(cinematicAssets.changhoLight.src)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[60%_center]" />
      </DecorativeLayer>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(ellipse 72% 46% at 50% 52%, rgb(247 241 228 / 0.82) 0%, rgb(247 241 228 / 0.5) 60%, rgb(247 241 228 / 0.08) 100%), linear-gradient(to bottom, transparent 70%, ${endColor} 100%)`,
        }}
      />
      <Petals count={5} />
      {/* 처마 끝에 매달린 등 — 공간 안으로 들어선 느낌 */}
      <DecorativeLayer className="-right-[16%] -top-[2px] w-[80%]" parallax={-12}>
        <DecorImage name="hanok-eaves" behind={false} className="inset-x-0 top-0 w-full drop-shadow-[0_10px_14px_rgba(60,40,20,0.25)]" style={{ position: 'relative' }} />
      </DecorativeLayer>

      <Reveal className="text-center">
        <p className="eyebrow">Invitation</p>
        <h2 className="mt-4 font-serif text-[28px] font-medium tracking-[0.14em]">{invitation.title}</h2>
        <div className="mx-auto mt-5 flex items-center justify-center gap-2.5" aria-hidden="true">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/70" />
          <span className="h-[5px] w-[5px] rotate-45 bg-gold/80" />
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/70" />
        </div>
      </Reveal>

      <Reveal delay={0.1} className="mx-auto mt-12 max-w-[320px] text-center font-serif text-[15.5px] leading-[2.15] tracking-[0.02em] text-ink">
        {invitation.lines.map((line, i) => (line ? <p key={i}>{line}</p> : <div key={i} className="h-6" aria-hidden="true" />))}
      </Reveal>

      <Reveal delay={0.15} className="mx-auto mt-14 max-w-[340px]">
        <div className="hairline" />
        <div className="space-y-3 py-7">
          <ParentLine person={groom} role="아들" />
          <ParentLine person={bride} role="딸" />
        </div>
        <div className="hairline" />
      </Reveal>

      {/* 산수화 하단 — 텍스트와 겹치지 않도록 전용 여백 안에 배치 */}
      <div className="relative mt-12 h-[clamp(112px,34vw,160px)]">
        <DecorImage name="ink-footer" className="-left-6 bottom-0 w-[calc(100%+48px)] opacity-80" />
      </div>
    </Section>
  );
}
