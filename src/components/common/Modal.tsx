import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useScrollLock } from '../../hooks/useScrollLock';
import { cn } from '../../utils/cn';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  /** 제목을 시각적으로 숨기고 스크린리더에만 노출 */
  hideTitle?: boolean;
  children: ReactNode;
  variant?: 'sheet' | 'fullscreen';
  /** 제출 중 등 닫기를 막아야 할 때 */
  dismissible?: boolean;
  className?: string;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * 공통 모달: 포털 렌더링, 배경 스크롤 잠금, ESC 닫기, 포커스 트랩, 닫힌 뒤 포커스 복원.
 */
export function Modal({ open, onClose, title, hideTitle, children, variant = 'sheet', dismissible = true, className }: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => {
      const first = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panelRef.current;
      first?.focus({ preventScroll: true });
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissible) {
        e.stopPropagation();
        onClose();
      }
      if (e.key === 'Tab' && panelRef.current) {
        const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      restoreRef.current?.focus?.({ preventScroll: true });
    };
  }, [open, dismissible, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={cn('fixed inset-0 z-[70] flex justify-center', variant === 'sheet' ? 'items-end sm:items-center' : 'items-stretch')}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div
            className={cn('absolute inset-0', variant === 'fullscreen' ? 'bg-black/95' : 'bg-ink/50 backdrop-blur-[2px]')}
            onClick={dismissible ? onClose : undefined}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            className={cn(
              'relative outline-none',
              variant === 'sheet' &&
                'bg-paper-light max-h-[88svh] w-full max-w-[480px] overflow-y-auto rounded-t-2xl px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-7 shadow-2xl sm:mx-4 sm:rounded-2xl',
              variant === 'fullscreen' && 'h-full w-full',
              className,
            )}
            initial={variant === 'sheet' ? { y: 40, opacity: 0 } : { scale: 0.98, opacity: 0 }}
            animate={variant === 'sheet' ? { y: 0, opacity: 1 } : { scale: 1, opacity: 1 }}
            exit={variant === 'sheet' ? { y: 40, opacity: 0 } : { scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            {title && (
              <h2 id={titleId} className={cn(hideTitle ? 'sr-only' : 'mb-5 pr-8 text-center font-serif text-lg text-ink')}>
                {title}
              </h2>
            )}
            {variant === 'sheet' && dismissible && (
              <button
                type="button"
                onClick={onClose}
                aria-label="닫기"
                className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-ink-soft transition active:scale-95 hover:bg-hanji-deep/60"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
