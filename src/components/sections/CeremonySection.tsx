import { weddingConfig } from '../../config/wedding.config';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { DecorImage } from '../decorations/DecorImage';

/** SECTION 11. 예식 순서 — 전통 청록 배경 위 세로 타임라인. 식순이 비어 있으면 '추후 안내' 문구를 보여 준다. */
export function CeremonySection() {
  const { ceremony } = weddingConfig;
  return (
    <Section id="ceremony" tone="none" className="bg-pine text-hanji-light">
      <div className="bg-lattice pointer-events-none absolute inset-0 -z-10 opacity-[0.05]" aria-hidden="true" />
      <DecorImage name="lattice-tl" className="left-2 top-2 w-[clamp(48px,15vw,68px)] opacity-80" />
      <DecorImage name="lattice-br" className="bottom-2 right-2 w-[clamp(48px,15vw,68px)] opacity-80" />
      <div className="relative">
        <SectionHeading eyebrow="Ceremony" title="예식 순서" light />
        {ceremony.length === 0 ? (
          <Reveal as="p" className="text-center font-serif text-[16px] leading-relaxed text-hanji/80">
            식순은 확정되는 대로 안내드리겠습니다.
          </Reveal>
        ) : (
          <ol className="relative mx-auto max-w-[340px]">
            <span className="absolute bottom-3 left-[76.5px] top-3 w-px bg-gold/40" aria-hidden="true" />
            {ceremony.map((step, i) => (
              <Reveal as="li" key={i} delay={i * 0.06} className="relative flex gap-6 pb-9 last:pb-0">
                <span className="w-12 shrink-0 pt-0.5 text-right font-latin text-[17px] tracking-wider text-gold-soft tabular-nums">{step.time}</span>
                <span className="relative z-10 mt-2 h-2.5 w-2.5 shrink-0 rotate-45 border border-gold bg-pine" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-serif text-[17px] text-hanji-light">{step.title}</p>
                  {step.description && <p className="mt-1 text-[13px] leading-relaxed text-hanji/60">{step.description}</p>}
                </div>
              </Reveal>
            ))}
          </ol>
        )}
      </div>
    </Section>
  );
}
