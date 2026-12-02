import { weddingConfig } from '../../config/wedding.config';
import type { Person } from '../../types/wedding';
import { Reveal } from '../common/Reveal';
import { Section } from '../common/Section';
import { useContext } from 'react';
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

/** SECTION 03. 초대의 글 — 장식 없이 한지 톤 위의 글 */
export function InvitationSection() {
  const { invitation, groom, bride } = weddingConfig;
  const tone = useContext(SceneToneContext);
  const endColor = rampColor(tone?.to ?? 0.1, 1);
  return (
    <Section id="invitation" tone="none" className="bg-hanji pt-24">
      {/* 아래쪽은 다음 섹션 색으로 자연스럽게 이어진다 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: `linear-gradient(to bottom, transparent 70%, ${endColor} 100%)` }} />

      <Reveal className="text-center">
        <p className="eyebrow">Invitation</p>
        <h2 className="mt-4 font-serif text-[28px] font-medium tracking-[0.14em]">{invitation.title}</h2>
        <div className="mx-auto mt-5 flex items-center justify-center gap-2.5" aria-hidden="true">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/70" />
          <span className="h-[5px] w-[5px] rotate-45 bg-gold/80" />
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/70" />
        </div>
      </Reveal>

      <Reveal delay={0.1} className="mx-auto mt-12 max-w-[400px] text-center font-serif text-[clamp(13px,3.5vw,15.5px)] leading-[2.15] [word-break:keep-all] text-ink">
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
    </Section>
  );
}
