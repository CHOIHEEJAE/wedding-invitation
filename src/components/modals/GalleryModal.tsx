import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useState } from 'react';
import { Keyboard, Zoom, A11y } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import 'swiper/css/zoom';
import type { GalleryImage } from '../../types/wedding';
import { Modal } from '../common/Modal';
import { SmartImage } from '../common/SmartImage';

interface GalleryModalProps {
  images: GalleryImage[];
  index: number | null;
  onClose: () => void;
}

/**
 * 전체 화면 사진 뷰어
 * - 좌우 스와이프, 이전/다음 버튼 (마지막 사진 다음은 첫 사진으로 이어지는 무한 반복), 키보드 방향키(Swiper Keyboard), ESC(Modal)
 * - 핀치 줌 / 더블탭 줌 (Swiper Zoom)
 * - 현재 위치 표시
 */
function ringDistance(a: number, b: number, n: number) {
  const d = Math.abs(a - b);
  return Math.min(d, n - d);
}

export function GalleryModal({ images, index, onClose }: GalleryModalProps) {
  const open = index !== null;
  const [current, setCurrent] = useState(0);
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);

  return (
    <Modal open={open} onClose={onClose} title="웨딩 갤러리" hideTitle variant="fullscreen">
      {open && (
        <div className="relative flex h-full w-full flex-col">
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-2 pt-[max(8px,env(safe-area-inset-top))] text-white">
            <p className="min-w-16 pl-3 font-latin text-[15px] tracking-[0.2em]" aria-live="polite">
              {current + 1} <span className="text-white/50">/ {images.length}</span>
            </p>
            <button type="button" onClick={onClose} aria-label="닫기" data-autofocus className="flex h-12 w-12 items-center justify-center rounded-full transition hover:bg-white/10 active:scale-95">
              <X size={24} strokeWidth={1.5} />
            </button>
          </div>

          <Swiper
            className="gallery-swiper h-full w-full"
            modules={[Keyboard, Zoom, A11y]}
            initialSlide={index ?? 0}
            keyboard={{ enabled: true }}
            zoom={{ maxRatio: 3, toggle: true }}
            spaceBetween={16}
            loop={images.length > 2}
            onSwiper={(s) => {
              setSwiper(s);
              setCurrent(s.realIndex);
            }}
            onSlideChange={(s) => setCurrent(s.realIndex)}
            a11y={{ prevSlideMessage: '이전 사진', nextSlideMessage: '다음 사진' }}
          >
            {images.map((img, i) => (
              <SwiperSlide key={img.src} className="!flex items-center justify-center">
                <div className="swiper-zoom-container h-full w-full">
                  {/* 현재 사진 ±1 장만 실제 로드 (반복 보기라 처음·끝 사진도 이웃으로 친다) */}
                  {ringDistance(i, current, images.length) <= 1 ? (
                    <SmartImage src={img.src} alt={img.alt} className="max-h-full max-w-full bg-transparent object-contain" />
                  ) : (
                    <div className="h-full w-full" />
                  )}
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          <button
            type="button"
            onClick={() => swiper?.slidePrev()}
            aria-label="이전 사진"
            className="absolute left-2 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white transition hover:bg-black/50 active:scale-95 disabled:opacity-0"
          >
            <ChevronLeft size={26} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => swiper?.slideNext()}
            aria-label="다음 사진"
            className="absolute right-2 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white transition hover:bg-black/50 active:scale-95 disabled:opacity-0"
          >
            <ChevronRight size={26} strokeWidth={1.5} />
          </button>
          <p className="pointer-events-none absolute inset-x-0 bottom-[max(16px,env(safe-area-inset-bottom))] text-center text-[12px] text-white/50">
            두 손가락으로 확대 · 두 번 탭하여 확대/축소
          </p>
        </div>
      )}
    </Modal>
  );
}
