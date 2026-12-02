import { weddingConfig } from '../../config/wedding.config';
import { AccordionItem } from '../common/Accordion';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { splitSentences } from '../../utils/sentences';

/** 궁금하신 점 (자주 묻는 질문) */
export function FAQSection() {
  const { faq } = weddingConfig;
  if (faq.length === 0) return null;
  return (
    <Section id="faq">
      <SectionHeading eyebrow="자주 묻는 질문" title="궁금하신 점" />
      <Reveal className="divide-y divide-hanji-deep border-y border-hanji-deep">
        {faq.map((item) => (
          <AccordionItem
            key={item.question}
            header={
              <span className="block py-1 text-[15px] leading-snug text-ink">{item.question}</span>
            }
          >
            <div className="pb-5 pr-6">
              <div className="break-keep text-[14px] leading-[1.8] text-ink-soft">
                {splitSentences(item.answer).map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>
          </AccordionItem>
        ))}
      </Reveal>
    </Section>
  );
}
