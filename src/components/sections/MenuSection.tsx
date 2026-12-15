import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { A11y, Keyboard } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import { useMenu } from '../../hooks/useMenu';
import { cn } from '../../utils/cn';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { SmartImage } from '../common/SmartImage';

/**
 * 식사 안내 — 잔칫상의 메인 메뉴를 좌우로 넘겨 보는 슬라이드. (미니 순서지 바로 아래)
 * 메뉴 이름·설명·사진은 관리자(/admin/ '식사 메뉴')에서 넣는다. 하나도 없으면 섹션 자체를 숨긴다.
 */
export function MenuSection() {
  const items = useMenu();
  const [current, setCurrent] = useState(0);
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  if (items.length === 0) return null;
  const many = items.length > 1;

  return (
    <Section id="menu">
      <SectionHeading eyebrow="식사 안내" title="잔칫상 차림" description="정성껏 준비한 잔치 음식을 미리 소개합니다." />

      <Reveal delay={0.1} className="relative mx-auto max-w-[360px]">
        <Swiper
          className="menu-swiper !overflow-visible"
          modules={[Keyboard, A11y]}
          keyboard={{ enabled: true, onlyInViewport: true }}
          slidesPerView={1}
          spaceBetween={16}
          onSwiper={setSwiper}
          onSlideChange={(s) => setCurrent(s.activeIndex)}
          a11y={{ prevSlideMessage: '이전 메뉴', nextSlideMessage: '다음 메뉴', slideLabelMessage: '{{index}} / {{slidesLength}}' }}
        >
          {items.map((item, i) => (
            <SwiperSlide key={item.id} className={cn('transition-opacity duration-300', i === current ? 'opacity-100' : 'opacity-40')}>
              <figure className="text-center">
                <div className="aspect-[4/3] overflow-hidden rounded-lg border border-gold/35 bg-hanji-deep">
                  {item.image ? (
                    <SmartImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-serif text-[14px] text-ink-soft/70">사진 준비 중</div>
                  )}
                </div>
                <figcaption className="mt-5 px-2">
                  <p className="font-serif text-[18px] font-medium tracking-[0.06em] text-ink [word-break:keep-all]">{item.name}</p>
                  {item.description && (
                    <p className="mt-2.5 whitespace-pre-line font-serif text-[14.5px] leading-[1.9] text-ink-soft [word-break:keep-all]">{item.description}</p>
                  )}
                </figcaption>
              </figure>
            </SwiperSlide>
          ))}
        </Swiper>

        {many && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => swiper?.slidePrev()}
              disabled={current === 0}
              aria-label="이전 메뉴"
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft transition hover:text-ink active:scale-95 disabled:opacity-30"
            >
              <ChevronLeft size={20} strokeWidth={1.5} />
            </button>
            <div className="flex items-center gap-2" role="tablist" aria-label="메뉴 선택">
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={i === current}
                  aria-label={`${i + 1}번째 메뉴: ${item.name}`}
                  onClick={() => swiper?.slideTo(i)}
                  className="flex h-6 w-4 items-center justify-center"
                >
                  <span className={cn('block h-[6px] rounded-full transition-all duration-300', i === current ? 'w-4 bg-crimson/80' : 'w-[6px] bg-gold/50')} />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => swiper?.slideNext()}
              disabled={current === items.length - 1}
              aria-label="다음 메뉴"
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft transition hover:text-ink active:scale-95 disabled:opacity-30"
            >
              <ChevronRight size={20} strokeWidth={1.5} />
            </button>
          </div>
        )}
      </Reveal>
    </Section>
  );
}
