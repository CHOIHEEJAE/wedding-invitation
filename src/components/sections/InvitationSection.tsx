import { weddingConfig } from '../../config/wedding.config';
import type { Person } from '../../types/wedding';
import { Reveal } from '../common/Reveal';
import { Section } from '../common/Section';
import { Decor } from '../decorations/Decor';
import { Knot } from '../decorations/Knot';
import { Landscape } from '../decorations/Landscape';
import { Petals } from '../decorations/Petals';
import { PlumBranch } from '../decorations/PlumBranch';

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
      <Reveal className="mx-auto w-14">
        <Decor name="knot" fallback={<Knot compact className="w-full" />} className="w-full" />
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

      <div className="relative mt-16 h-44">
        <Decor name="landscape" fallback={<Landscape className="absolute inset-x-[-24px] bottom-0 h-40 w-[calc(100%+48px)]" />} className="absolute inset-x-0 bottom-0 w-full" />
        <Decor name="plum" fallback={<PlumBranch className="absolute -left-6 bottom-12 w-52" />} className="absolute -left-6 bottom-12 w-52" />
      </div>
    </Section>
  );
}
