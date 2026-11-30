import { useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { cn } from '../../utils/cn';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { SmartImage } from '../common/SmartImage';
import { GalleryModal } from '../modals/GalleryModal';

/** SECTION 06. 웨딩 갤러리 — 비대칭 매거진형 그리드 */
export function GallerySection() {
  const { gallery } = weddingConfig;
  const [index, setIndex] = useState<number | null>(null);
  if (gallery.length === 0) return null;

  return (
    <Section id="gallery" tone="paper-light" className="px-4">
      <SectionHeading eyebrow="Gallery" title="웨딩 갤러리" description="사진을 누르면 크게 보실 수 있습니다" />
      <div className="grid grid-cols-2 gap-2">
        {gallery.map((img, i) => (
          <Reveal key={img.src} delay={(i % 2) * 0.06} y={16} className={cn(img.layout === 'full' && 'col-span-2')}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${img.alt} 크게 보기`}
              className="group block w-full overflow-hidden bg-hanji-deep"
              style={{ aspectRatio: String(img.aspectRatio) }}
            >
              <SmartImage src={img.src} alt={img.alt} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] group-active:scale-[0.99]" />
            </button>
          </Reveal>
        ))}
      </div>
      <GalleryModal images={gallery} index={index} onClose={() => setIndex(null)} />
    </Section>
  );
}
