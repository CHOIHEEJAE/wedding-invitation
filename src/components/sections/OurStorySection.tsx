import { weddingConfig } from '../../config/wedding.config';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { SmartImage } from '../common/SmartImage';
import { PlumFlower } from '../decorations/PlumBranch';

/** SECTION 05. 우리의 이야기 — 세로 타임라인 */
export function OurStorySection() {
  const { story } = weddingConfig;
  if (story.length === 0) return null;
  return (
    <Section id="story">
      <SectionHeading eyebrow="Our Story" title="우리의 이야기" />
      <ol className="relative ml-3 border-l border-gold/40 pl-8">
        {story.map((item, i) => (
          <Reveal as="li" key={i} delay={i * 0.05} className="relative pb-14 last:pb-0">
            <span className="absolute -left-[42px] top-0 flex h-5 w-5 items-center justify-center rounded-full bg-hanji" aria-hidden="true">
              <PlumFlower size={18} />
            </span>
            <p className="font-latin text-[14px] tracking-[0.2em] text-gold">{item.date}</p>
            <h3 className="mt-1 font-serif text-[19px] text-ink">{item.title}</h3>
            <p className="body-text mt-3 text-[14px] text-ink-soft">{item.description}</p>
            {item.photo && (
              <div className="gold-frame mt-5 p-1.5">
                <div className="aspect-[4/3] overflow-hidden">
                  <SmartImage src={item.photo} alt={item.title} className="h-full w-full object-cover" width={600} height={450} />
                </div>
              </div>
            )}
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
