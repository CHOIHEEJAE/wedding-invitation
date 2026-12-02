import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useId, useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import type { CeremonyStep } from '../../types/wedding';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';

/** 순서지 한 항목. steps(세부 식순)가 있으면 제목 줄 전체가 펼치기 버튼이 된다. */
function ProgramItem({ item }: { item: CeremonyStep }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const hasSteps = !!item.steps?.length;

  const titleRow = (
    <>
      <span className="font-latin text-[15px] tracking-wider text-gold tabular-nums">{item.time}</span>
      <span className="mx-2.5 h-3.5 w-px bg-gold/50" aria-hidden="true" />
      <span className="font-serif text-[17px] font-medium text-ink">{item.title}</span>
    </>
  );

  return (
    <li className="py-7 first:pt-0 last:pb-0">
      {hasSteps ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="mx-auto flex min-h-11 items-center justify-center rounded-full px-3 hover:bg-hanji-light/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
        >
          {titleRow}
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`ml-2 text-gold transition-transform duration-300 ${open ? 'rotate-180' : '-rotate-90'}`}
          />
          <span className="sr-only">{open ? ' 세부 식순 접기' : ' 세부 식순 펼치기'}</span>
        </button>
      ) : (
        <p className="flex min-h-11 items-center justify-center">{titleRow}</p>
      )}

      {item.lines && item.lines.length > 0 && (
        <div className="mt-3 font-serif text-[14.5px] leading-[2] text-ink-soft">
          {item.lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}

      {hasSteps && (
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={panelId}
              key="steps"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <ol className="mx-auto mt-5 max-w-[260px] rounded-sm border border-gold/40 bg-hanji-light/60 px-5 py-4 text-left">
                {item.steps!.map((step, i) => (
                  <li key={i} className="flex items-baseline gap-3 py-1.5 font-serif text-[15px] text-ink">
                    <span className="w-5 shrink-0 text-right font-latin text-[13px] text-gold tabular-nums">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </li>
  );
}

/** 미니 순서지 — 예식 장소 및 시간 안내 바로 아래. 혼례식 항목의 화살표를 누르면 세부 식순이 펼쳐진다. */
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
