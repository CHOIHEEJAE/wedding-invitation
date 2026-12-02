import { AnimatePresence, motion } from 'framer-motion';
import { BusFront, CarFront, ExternalLink, MapPin, TrainFront, type LucideIcon } from 'lucide-react';
import { useId, useState, type KeyboardEvent } from 'react';
import { useWeddingConfig } from '../../hooks/useWeddingConfig';
import type { TransitRouteSearch, TransportBlock, TransportInfo } from '../../types/wedding';
import { cn } from '../../utils/cn';
import { kakaoTransitLink } from '../../utils/mapLinks';
import { splitSentences } from '../../utils/sentences';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';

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
        {block.lines.flatMap(splitSentences).map((line, i) => (
          <li key={i} className="break-keep text-[14px] leading-[1.8] text-ink-soft">
            {line}
          </li>
        ))}
      </ul>
      {block.link && (
        <a
          href={encodeURI(block.link.url)}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-3.5 mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-crimson/60 px-4 text-[13px] text-crimson transition hover:bg-crimson/5 active:scale-[0.97]"
        >
          <MapPin size={14} strokeWidth={1.5} aria-hidden="true" />
          {block.link.label}
          <ExternalLink size={12} strokeWidth={1.5} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

/** 출발지별 대중교통 길찾기 버튼 — 카카오맵 대중교통 경로 결과를 새 창으로 연다 */
function RouteSearch({ search }: { search: TransitRouteSearch }) {
  return (
    <div className="py-5 first:pt-0 last:pb-0">
      <div className="mb-3 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rotate-45 bg-crimson" aria-hidden="true" />
        <h3 className="font-serif text-[16px] text-ink">출발지별 길찾기</h3>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {search.origins.map((o) => (
          <a
            key={o.label}
            href={kakaoTransitLink(o, search.destination)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${o.label}에서 ${search.destination.name}까지 대중교통 길찾기 (카카오맵, 새 창)`}
            className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl border border-hanji-deep bg-white/60 px-1 text-ink transition hover:border-gold/70 active:scale-[0.97]"
          >
            <span className="text-[14px] font-medium">{o.label}</span>
            <span className="flex items-center gap-0.5 text-[11px] text-ink-soft">
              출발 <ExternalLink size={10} strokeWidth={1.5} aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>
      <p className="mt-2 pl-0.5 text-[12px] text-ink-soft">누르면 카카오맵에서 {search.destination.name}까지 대중교통 경로가 열립니다.</p>
    </div>
  );
}

/** SECTION 10. 교통편 안내 — 탭 (비활성화된 탭은 숨김, 내용이 빈 탭은 '추후 안내' 문구) */
export function TransportSection() {
  const { transport } = useWeddingConfig();
  const tabs = TABS.filter((t) => transport[t.key].enabled);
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
    <Section id="transport">
      <SectionHeading eyebrow="오시는 방법" title="교통편 안내" />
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
              {transport[active].blocks.length === 0 ? (
                <p className="py-6 text-center text-[14px] text-ink-soft">확정되는 대로 안내드리겠습니다.</p>
              ) : (
                transport[active].blocks.map((b) => <Block key={b.title} block={b} />)
              )}
              {active === 'publicTransport' && transport.publicTransport.routeSearch && <RouteSearch search={transport.publicTransport.routeSearch} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </Section>
  );
}
