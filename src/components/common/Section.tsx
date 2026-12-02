import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Reveal } from './Reveal';
import { useSceneBackground } from '../cinematic/sceneTone';

interface SectionProps {
  id?: string;
  children: ReactNode;
  className?: string;
  tone?: 'paper' | 'paper-light' | 'none';
  /** 섹션 상하 여백 (기본 56px) */
  padded?: boolean;
}

export function Section({ id, children, className, tone = 'paper', padded = true }: SectionProps) {
  // 낮→황혼 색 램프 위 이 섹션의 구간 (WeddingInvitation 에서 순서대로 배정)
  const sceneBg = useSceneBackground();
  return (
    <section
      id={id}
      style={tone === 'none' || !sceneBg ? undefined : { backgroundImage: sceneBg }}
      className={cn(
        'relative isolate overflow-hidden px-6',
        padded && 'py-14',
        // paper: 고정 한지 배경(PaperBackdrop)이 그대로 비침 / paper-light: 밝은 한지 톤을 한 겹 더함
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
  /** 제목이 길 때 글자 크기 등을 덮어쓴다 */
  titleClassName?: string;
  light?: boolean;
}

/** 섹션 제목: 영문 라벨 + 명조 제목 + 금빛 마름모 구분선 */
export function SectionHeading({ eyebrow, title, description, className, titleClassName, light }: HeadingProps) {
  return (
    <Reveal className={cn('mb-8 text-center', className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className={cn('mt-4 font-serif text-[28px] font-medium tracking-[0.1em] [word-break:keep-all]', light ? 'text-hanji-light' : 'text-ink', titleClassName)}>{title}</h2>
      <div className="mx-auto mt-5 flex items-center justify-center gap-2.5" aria-hidden="true">
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/70" />
        <span className="h-[5px] w-[5px] rotate-45 bg-gold/80" />
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/70" />
      </div>
      {description && <div className={cn('mt-5 text-[14px] leading-[1.8]', light ? 'text-hanji/70' : 'text-ink-soft')}>{description}</div>}
    </Reveal>
  );
}
