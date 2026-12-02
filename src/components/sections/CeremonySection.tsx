import { weddingConfig } from '../../config/wedding.config';
import type { CeremonyStep } from '../../types/wedding';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';

/** 순서지 한 항목: 시간 | 제목, 그 아래 설명 */
function ProgramItem({ item }: { item: CeremonyStep }) {
  return (
    <li className="py-7 first:pt-0 last:pb-0">
      <p className="flex min-h-11 items-center justify-center">
        <span className="font-latin text-[15px] tracking-wider text-gold tabular-nums">{item.time}</span>
        <span className="mx-2.5 h-3.5 w-px bg-gold/50" aria-hidden="true" />
        <span className="font-serif text-[17px] font-medium text-ink">{item.title}</span>
      </p>
      {item.lines && item.lines.length > 0 && (
        <div className="mt-3 font-serif text-[14.5px] leading-[2] text-ink-soft">
          {item.lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}
    </li>
  );
}

/** 미니 순서지 — 예식 장소 및 시간 안내 바로 아래. */
export function CeremonySection() {
  const { ceremony } = weddingConfig;
  return (
    <Section id="ceremony">
      <SectionHeading eyebrow="혼례 순서" title="미니 순서지" />
      {ceremony.length === 0 ? (
        <p className="text-center font-serif text-[16px] leading-relaxed text-ink-soft">순서는 확정되는 대로 안내드리겠습니다.</p>
      ) : (
        <Reveal delay={0.1}>
          <ol className="mx-auto max-w-[340px] divide-y divide-gold/25 text-center">
            {ceremony.map((item, i) => (
              <ProgramItem key={i} item={item} />
            ))}
          </ol>
        </Reveal>
      )}
    </Section>
  );
}
