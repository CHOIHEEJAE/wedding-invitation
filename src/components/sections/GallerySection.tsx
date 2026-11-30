import { useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { Button } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { SmartImage } from '../common/SmartImage';
import { GalleryModal } from '../modals/GalleryModal';

const PREVIEW_COUNT = 3;

export function GallerySection() {
  const { gallery } = weddingConfig;
  const [index, setIndex] = useState<number | null>(null);
  if (gallery.length === 0) return null;

  return (
    <Section id="gallery">
      <SectionHeading eyebrow="Gallery" title="우리의 계절" />

      <Reveal className="mx-auto max-w-[340px] text-center">
        <div className="flex justify-center gap-2.5">
          {gallery.slice(0, PREVIEW_COUNT).map((image, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${image.alt} 크게 보기`}
              className="group aspect-square w-[calc((100%-1.25rem)/3)] overflow-hidden rounded-lg border border-gold/35 bg-hanji-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
            >
              <SmartImage src={image.src} alt={image.alt} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
            </button>
          ))}
        </div>
        {gallery.length > PREVIEW_COUNT && (
          <Button className="mt-5" onClick={() => setIndex(0)}>
            사진 {gallery.length}장 모두 보기
          </Button>
        )}
      </Reveal>

      <GalleryModal images={gallery} index={index} onClose={() => setIndex(null)} />
    </Section>
  );
}
