import { AnimatePresence, motion } from 'framer-motion';
import { BusFront, CarFront, TrainFront, type LucideIcon } from 'lucide-react';
import { useId, useState, type KeyboardEvent } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import type { TransportBlock, TransportInfo } from '../../types/wedding';
import { cn } from '../../utils/cn';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { DecorImage } from '../decorations/DecorImage';

const TABS: { key: keyof TransportInfo; label: string; icon: LucideIcon }[] = [
  { key: 'publicTransport', label: '대중교통', icon: TrainFront },
  { key: 'car', label: '자가용', icon: CarFront },
  { key: 'shuttle', label: '셔틀버스', icon: BusFront },
];

function Block({ block }: { block: TransportBlock }) {
  return (
    <div className="py-5 first:pt-0 last:pb-0">
      <div className="mb-2 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rotate-45 bg-crimson" aria-hidden="true" />
        <h3 className="font-serif text-[16px] text-ink">{block.title}</h3>
        {block.badges?.map((b) => (
          <span key={b.label} className="rounded-full px-2 py-0.5 text-[11px] font-medium text-white" style={{ backgroundColor: b.color }}>
            {b.label}
          </span>
        ))}
      </div>
      <ul className="space-y-1 pl-3.5">
        {block.lines.map((line, i) => (
          <li key={i} className="text-[14px] leading-[1.8] text-ink-soft">
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** SECTION 10. 교통편 안내 — 탭 (비활성화된 탭은 숨김) */
export function TransportSection() {
  const { transport } = weddingConfig;
  const tabs = TABS.filter((t) => transport[t.key].enabled && transport[t.key].blocks.length > 0);
  const [active, setActive] = useState(tabs[0]?.key);
  const baseId = useId();
  if (tabs.length === 0 || !active) return null;

  // WAI-ARIA Tabs: 좌우 방향키 이동
  const onKeyDown = (e: KeyboardEvent) => {
    const idx = tabs.findIndex((t) => t.key === active);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      setActive(next.key);
      document.getElementById(`${baseId}-tab-${next.key}`)?.focus();
    }
  };

  return (
    <Section id="transport" tone="paper-light" className="pb-[clamp(120px,36vw,170px)]">
      <DecorImage name="ink-footer" className="bottom-0 left-0 w-full" />
      <SectionHeading eyebrow="Transportation" title="교통편 안내" />
      <Reveal>
        <div role="tablist" aria-label="교통수단" onKeyDown={onKeyDown} className="relative flex border-b border-hanji-deep">
          {tabs.map((t) => {
            const selected = t.key === active;
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                id={`${baseId}-tab-${t.key}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(t.key)}
                className={cn('relative flex min-h-12 flex-1 items-center justify-center gap-1.5 text-[14px] transition', selected ? 'text-crimson' : 'text-ink-soft')}
              >
                <Icon size={16} strokeWidth={1.5} />
                {t.label}
                {selected && <motion.span layoutId={`${baseId}-underline`} className="absolute inset-x-3 -bottom-px h-0.5 bg-crimson" />}
              </button>
            );
          })}
        </div>
        <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${active}`} className="min-h-[180px] pt-7">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="divide-y divide-hanji-deep">
              {transport[active].blocks.map((b) => (
                <Block key={b.title} block={b} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </Section>
  );
}
