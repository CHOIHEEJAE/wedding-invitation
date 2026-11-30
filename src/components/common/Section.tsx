import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Reveal } from './Reveal';

interface SectionProps {
  id?: string;
  children: ReactNode;
  className?: string;
  tone?: 'paper' | 'paper-light' | 'none';
  /** 섹션 상하 여백 (기본 80px) */
  padded?: boolean;
}

export function Section({ id, children, className, tone = 'paper', padded = true }: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        'relative isolate overflow-hidden px-6',
        padded && 'py-20',
        // paper: 고정 한지 배경(PaperBackdrop)이 그대로 비침 / paper-light: 밝은 한지 톤을 한 겹 더함
        tone === 'paper-light' && 'bg-[linear-gradient(to_bottom,transparent,rgb(250_247_240/0.5)_96px,rgb(250_247_240/0.5)_calc(100%-96px),transparent)]',
        className,
      )}
    >
      {children}
    </section>
  );
}

interface HeadingProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  className?: string;
  light?: boolean;
}

/** 섹션 제목: 영문 라벨 + 명조 제목 + 금빛 마름모 구분선 */
export function SectionHeading({ eyebrow, title, description, className, light }: HeadingProps) {
  return (
    <Reveal className={cn('mb-10 text-center', className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className={cn('mt-3 font-serif text-[26px] font-medium tracking-[0.04em]', light ? 'text-hanji-light' : 'text-ink')}>{title}</h2>
      <div className="mx-auto mt-4 flex items-center justify-center gap-2" aria-hidden="true">
        <span className="h-px w-8 bg-gold/60" />
        <span className="h-1.5 w-1.5 rotate-45 border border-gold" />
        <span className="h-px w-8 bg-gold/60" />
      </div>
      {description && <div className={cn('mt-5 text-[14px] leading-[1.8]', light ? 'text-hanji/70' : 'text-ink-soft')}>{description}</div>}
    </Reveal>
  );
}
