import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface AccordionItemProps {
  header: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  headerClassName?: string;
}

/**
 * 접근성 속성(aria-expanded/controls)을 갖춘 아코디언 항목
 * 높이(height: auto)를 프레임마다 애니메이션하면 긴 페이지 전체가 매 프레임 다시 레이아웃되어
 * 모바일에서 화면이 덜컥거린다. 그래서 높이는 한 번에 바꾸고, 내용만 opacity/transform(GPU 합성)으로 부드럽게 보여 준다.
 */
export function AccordionItem({ header, children, defaultOpen = false, className, headerClassName }: AccordionItemProps) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={cn('flex min-h-14 w-full items-center justify-between gap-3 text-left transition active:opacity-70', headerClassName)}
      >
        <span className="flex-1">{header}</span>
        <ChevronDown size={18} strokeWidth={1.5} className={cn('shrink-0 text-gold transition-transform duration-300', open && 'rotate-180')} />
      </button>
      {open && (
        <motion.div
          id={id}
          initial={defaultOpen ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}
