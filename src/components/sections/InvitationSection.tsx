import { weddingConfig } from '../../config/wedding.config';
import type { Person } from '../../types/wedding';
import { Reveal } from '../common/Reveal';
import { Section } from '../common/Section';
import { DecorImage } from '../decorations/DecorImage';
import { Petals } from '../decorations/Petals';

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

/** SECTION 03. 초대의 글 */
export function InvitationSection() {
  const { invitation, groom, bride } = weddingConfig;
  return (
    <Section id="invitation" className="pb-0 pt-24">
      <Petals count={6} />
      <DecorImage name="plum-corner" className="-right-[6%] -top-1 w-[46%]" />
      {/* 상단 매듭: 높이 기준(가시 폭 약 40~50px) */}
      <Reveal className="relative mx-auto h-[clamp(104px,30vw,128px)] w-24">
        <DecorImage name="maedeup-knot" sizing="height" className="inset-y-0 left-1/2 -translate-x-1/2" />
      </Reveal>

      <Reveal className="mt-8 text-center">
        <p className="eyebrow">Invitation</p>
        <h2 className="mt-3 font-serif text-[26px] font-medium tracking-[0.08em]">{invitation.title}</h2>
      </Reveal>

      <Reveal delay={0.1} className="mx-auto mt-12 max-w-[320px] text-center font-serif text-[15px] leading-[2.1] text-ink">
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
      <div className="relative mt-10 h-[clamp(112px,34vw,160px)]">
        <DecorImage name="ink-footer" className="-left-6 bottom-0 w-[calc(100%+48px)]" />
      </div>
    </Section>
  );
}
