import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, ClipboardCheck, MapPin, Music, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { useBgm } from '../../hooks/useBgm';
import { cn } from '../../utils/cn';

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * 하단 플로팅 메뉴 — 커버를 지난 뒤 나타나고, 아래로 스크롤하는 동안엔 숨어서 콘텐츠를 가리지 않는다.
 */
export function FloatingMenu() {
  const { playing, toggle } = useBgm();
  const { sections } = weddingConfig;
  const [visible, setVisible] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const pastHero = y > window.innerHeight * 0.7;
        const goingUp = y < lastY.current - 4;
        const nearBottom = window.innerHeight + y > document.documentElement.scrollHeight - 40;
        if (!pastHero) setVisible(false);
        else if (goingUp || nearBottom) setVisible(true);
        else if (y > lastY.current + 4) setVisible(false);
        lastY.current = y;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const items = [
    sections.rsvp && { key: 'rsvp', label: '참석 전달', icon: ClipboardCheck, onClick: () => scrollToId('rsvp') },
    sections.location && { key: 'map', label: '오시는 길', icon: MapPin, onClick: () => scrollToId('location') },
    weddingConfig.bgm?.src && { key: 'bgm', label: playing ? '음악 끄기' : '음악 켜기', icon: playing ? Music : VolumeX, onClick: toggle, active: playing },
    { key: 'top', label: '맨 위로', icon: ArrowUp, onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
  ].filter(Boolean) as { key: string; label: string; icon: typeof ArrowUp; onClick: () => void; active?: boolean }[];

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="빠른 메뉴"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 z-[60] -translate-x-1/2"
        >
          <ul className="flex items-center gap-0.5 rounded-full border border-gold/40 bg-hanji-light/90 p-1 shadow-[0_8px_28px_-10px_rgba(48,43,38,0.45)] backdrop-blur-md">
            {items.map(({ key, label, icon: Icon, onClick, active }) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={onClick}
                  aria-label={label}
                  aria-pressed={key === 'bgm' ? Boolean(active) : undefined}
                  className={cn(
                    'flex h-11 min-w-11 flex-col items-center justify-center rounded-full px-3 text-[10px] leading-none transition active:scale-90',
                    active ? 'bg-crimson text-hanji-light' : 'text-ink hover:bg-hanji-deep/60',
                  )}
                >
                  <Icon size={16} strokeWidth={1.6} className={cn(key === 'bgm' && active && 'animate-pulse')} />
                  <span className="mt-1 whitespace-nowrap">{label}</span>
                </button>
              </li>
            ))}
          </ul>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
