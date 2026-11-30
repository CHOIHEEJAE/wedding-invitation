import { weddingConfig } from '../../config/wedding.config';
import { AccordionItem } from '../common/Accordion';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { DecorImage } from '../decorations/DecorImage';

/** SECTION 14. 자주 묻는 질문 */
export function FAQSection() {
  const { faq } = weddingConfig;
  if (faq.length === 0) return null;
  return (
    <Section id="faq" className="pb-[clamp(110px,34vw,160px)]">
      {/* 산수화 → 바로 아래 엔딩의 해 질 녘 그라데이션으로 이어지는 낮/밤 전환점 */}
      <DecorImage name="ink-footer" className="bottom-0 left-0 w-full" />
      <SectionHeading eyebrow="Q & A" title="자주 묻는 질문" />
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
