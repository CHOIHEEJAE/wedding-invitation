import { useMemo, useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import type { GalleryImage } from '../../types/wedding';
import { cn } from '../../utils/cn';
import { Reveal } from '../common/Reveal';
import { Section } from '../common/Section';
import { SmartImage } from '../common/SmartImage';
import { GalleryModal } from '../modals/GalleryModal';

type Row = { kind: 'full'; i: number } | { kind: 'pair'; i: number[] };

/** 설정 순서를 지키며 half 두 장씩 묶어 행을 만든다 (홀수로 남은 half 는 단독 행) */
function toRows(images: GalleryImage[]): Row[] {
  const rows: Row[] = [];
  let pending: number[] = [];
  const flush = () => {
    if (pending.length) rows.push({ kind: 'pair', i: pending });
    pending = [];
  };
  images.forEach((img, i) => {
    if (img.layout === 'full') {
      flush();
      rows.push({ kind: 'full', i });
    } else {
      pending.push(i);
      if (pending.length === 2) flush();
    }
  });
  flush();
  return rows;
}

const pad = (n: number) => String(n).padStart(2, '0');

function Tile({ img, i, onOpen, className }: { img: GalleryImage; i: number; onOpen: (i: number) => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(i)}
      aria-label={`${img.alt} 크게 보기`}
      className={cn('group relative block w-full overflow-hidden bg-hanji-deep', className)}
      style={{ aspectRatio: String(img.aspectRatio) }}
    >
      <SmartImage src={img.src} alt={img.alt} className="h-full w-full object-cover transition duration-[1200ms] ease-out group-hover:scale-[1.04] group-active:scale-[0.99]" />
      <span aria-hidden="true" className="absolute bottom-2.5 left-3 font-latin text-[11px] tracking-[0.25em] text-white/85 [text-shadow:0_1px_6px_rgba(0,0,0,0.45)]">
        No.{pad(i + 1)}
      </span>
    </button>
  );
}

/** SECTION 06. 갤러리 — 전면 사진과 어긋난 2열을 섞은 매거진 레이아웃 */
export function GallerySection() {
  const { gallery } = weddingConfig;
  const [index, setIndex] = useState<number | null>(null);
  const rows = useMemo(() => toRows(gallery), [gallery]);
  if (gallery.length === 0) return null;

  return (
    <Section id="gallery">
      <div aria-hidden="true" className="sun-shafts pointer-events-none absolute inset-0 -z-10 opacity-70" />
      <Reveal className="mb-12 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Gallery</p>
          <h2 className="mt-4 font-serif text-[28px] font-medium tracking-[0.1em] text-ink">우리의 계절</h2>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">사진을 누르면 크게 보실 수 있습니다</p>
        </div>
        <p className="shrink-0 pb-1 text-right font-latin text-[12px] leading-relaxed tracking-[0.25em] text-gold">
          {pad(gallery.length)}
          <br />
          PHOTOS
        </p>
      </Reveal>

      <div className="space-y-3">
        {rows.map((row, r) =>
          row.kind === 'full' ? (
            <Reveal key={r} className={cn(r === 0 && '-mx-6')}>
              <Tile img={gallery[row.i]} i={row.i} onOpen={setIndex} />
            </Reveal>
          ) : (
            <div key={r} className={cn('grid gap-3', row.i.length === 2 ? 'grid-cols-2' : 'grid-cols-1')}>
              {row.i.map((i, k) => (
                <Reveal key={i} delay={k * 0.08} className={cn(row.i.length === 2 && k === 1 && 'mt-10', row.i.length === 2 && k === 0 && 'mb-10')}>
                  <Tile img={gallery[i]} i={i} onOpen={setIndex} />
                </Reveal>
              ))}
            </div>
          ),
        )}
      </div>
      <GalleryModal images={gallery} index={index} onClose={() => setIndex(null)} />
    </Section>
  );
}
