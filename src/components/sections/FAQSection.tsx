import { weddingConfig } from '../../config/wedding.config';
import { AccordionItem } from '../common/Accordion';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';

/** SECTION 14. Q&A */
export function FAQSection() {
  const { faq } = weddingConfig;
  if (faq.length === 0) return null;
  return (
    <Section id="faq">
      <SectionHeading eyebrow="Questions & Answers" title="Q&A" />
      <Reveal className="divide-y divide-hanji-deep border-y border-hanji-deep">
        {faq.map((item) => (
          <AccordionItem
            key={item.question}
            header={
              <span className="flex gap-3 py-1 text-[15px] text-ink">
                <span className="font-latin text-[17px] leading-tight text-crimson">Q.</span>
                <span className="leading-snug">{item.question}</span>
              </span>
            }
          >
            <div className="flex gap-3 pb-5 pr-6">
              <span className="font-latin text-[17px] leading-tight text-gold">A.</span>
              <p className="text-[14px] leading-[1.8] text-ink-soft">{item.answer}</p>
            </div>
          </AccordionItem>
        ))}
      </Reveal>
    </Section>
  );
}
