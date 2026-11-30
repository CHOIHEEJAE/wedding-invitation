import { ChevronDown } from 'lucide-react';
import { weddingConfig } from '../../config/wedding.config';
import { Section, SectionHeading } from '../common/Section';
import { DecorImage } from '../decorations/DecorImage';

/** SECTION 11. 예식 순서 — 한지 위 세로 타임라인. 식순이 비어 있으면 '추후 안내' 문구를 보여 준다. */
export function CeremonySection() {
  const { ceremony } = weddingConfig;
  return (
    <Section id="ceremony">
      <DecorImage name="lattice-tl" className="left-2 top-2 w-[clamp(48px,15vw,68px)] opacity-80" />
      <DecorImage name="lattice-br" className="bottom-2 right-2 w-[clamp(48px,15vw,68px)] opacity-80" />
      <div className="relative">
        <SectionHeading eyebrow="Ceremony" title="예식 순서" />
        <details className="group mx-auto max-w-[340px] text-center">
          <summary className="mx-auto inline-flex min-h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-full border border-gold/70 bg-hanji-light/70 px-5 text-[14px] font-medium text-ink hover:bg-hanji-light [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">예식 순서 보기</span>
            <span className="hidden group-open:inline">예식 순서 접기</span>
            <ChevronDown size={16} aria-hidden="true" className="transition-transform group-open:rotate-180" />
          </summary>
          {ceremony.length === 0 ? (
            <p className="mt-6 font-serif text-[16px] leading-relaxed text-ink-soft">
              식순은 확정되는 대로 안내드리겠습니다.
            </p>
          ) : (
            <ol className="relative mt-6 text-left before:absolute before:bottom-3 before:left-[76.5px] before:top-3 before:w-px before:bg-gold/40">
              {ceremony.map((step, i) => (
                <li key={i} className="relative flex gap-6 pb-6 last:pb-0">
                  <span className="w-12 shrink-0 pt-0.5 text-right font-latin text-[17px] tracking-wider text-gold tabular-nums">{step.time}</span>
                  <span className="relative z-10 mt-2 h-2.5 w-2.5 shrink-0 rotate-45 border border-gold bg-hanji" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-serif text-[17px] text-ink">{step.title}</p>
                    {step.description && <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{step.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </details>
      </div>
    </Section>
  );
}
