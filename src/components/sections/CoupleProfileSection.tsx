import { MessageSquare, Phone, Users } from 'lucide-react';
import { useState } from 'react';
import { useWeddingConfig } from '../../hooks/useWeddingConfig';
import type { Person } from '../../types/wedding';
import { cn } from '../../utils/cn';
import { smsHref, telHref } from '../../utils/phone';
import { Button } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { SmartImage } from '../common/SmartImage';
import { ParentContactModal } from '../modals/ParentContactModal';

function parentsLine(person: Person, fallback: string) {
  const names = [person.father, person.mother]
    .filter(Boolean)
    .map((p) => `${p!.deceased ? '故 ' : ''}${p!.name}`)
    .join(' · ');
  return names ? `${names}의 ${person.birthOrder ?? fallback}` : '';
}

/**
 * 매거진식 비대칭 프로필: 큰 사진 + 옆으로 비켜 선 이름 블록.
 * 신랑은 사진 왼쪽, 신부는 오른쪽 — 사진 뒤 금선 프레임이 서로 반대 방향으로 어긋난다.
 */
function Profile({ person, label, accent, reverse, fallback }: { person: Person; label: string; accent: string; reverse?: boolean; fallback: string }) {
  return (
    <div className={cn('relative flex items-end gap-4 min-[360px]:gap-5', reverse && 'flex-row-reverse')}>
      <Reveal className="relative w-[46%] shrink-0">
        {/* 어긋난 금선 프레임 (깊이감) */}
        <span aria-hidden="true" className={cn('absolute inset-0 border border-gold/55', reverse ? '-translate-x-3 translate-y-3' : 'translate-x-3 translate-y-3')} />
        <div className="relative aspect-[3/4] overflow-hidden bg-hanji-deep shadow-[0_24px_40px_-24px_rgba(60,40,20,0.55)]">
          <SmartImage src={person.photo} alt={`${label} ${person.name}`} className="h-full w-full object-cover" width={336} height={448} />
        </div>
        <span className={cn('vertical-label absolute top-3 font-serif text-[11px] text-[#fbf3e2]/90 [text-shadow:0_1px_4px_rgba(0,0,0,0.4)]', reverse ? 'left-2' : 'right-2')} aria-hidden="true">
          {label}
        </span>
      </Reveal>

      <Reveal delay={0.12} className={cn('@container min-w-0 flex-1 pb-1', reverse ? 'text-right' : 'text-left')}>
        <p className={cn('text-[12px] tracking-[0.35em]', accent)}>{label}</p>
        <p className="mt-2 font-serif text-[24px] leading-tight tracking-[0.08em] text-ink">{person.name}</p>
        <div className={cn('my-4 h-px w-8 bg-gold/70', reverse && 'ml-auto')} aria-hidden="true" />
        {/*
          소개 글은 config에서 \n으로 끊은 한 줄이 화면에서도 한 줄로 보이도록 한다.
          글 칸 폭(cqi)에 맞춰 글자 크기를 최대 13px까지만 줄여, 플립·폴드 커버처럼 좁은 화면에서
          "사람." 같은 한 단어가 홀로 다음 줄로 떨어지지 않게 한다. 그래도 넘치면 균형 있게 나뉜다.
        */}
        <p className="text-[min(13px,9.2cqi)] leading-[1.8] text-ink-soft">
          {person.introduction.split('\n').map((line, i) => (
            <span key={i} className="block [text-wrap:balance]">{line}</span>
          ))}
        </p>
        <p className="mt-3 text-[min(12px,8.6cqi)] leading-relaxed text-ink-soft [text-wrap:balance]">{parentsLine(person, fallback)}</p>
        {person.phone && (
          <div className={cn('mt-4 flex gap-2', reverse && 'justify-end')}>
            <a href={telHref(person.phone)} aria-label={`${label}에게 전화하기`} className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/50 bg-hanji-light/80 text-pine transition active:scale-95">
              <Phone size={16} strokeWidth={1.5} />
            </a>
            <a href={smsHref(person.phone)} aria-label={`${label}에게 문자 보내기`} className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/50 bg-hanji-light/80 text-crimson transition active:scale-95">
              <MessageSquare size={16} strokeWidth={1.5} />
            </a>
          </div>
        )}
      </Reveal>
    </div>
  );
}

/** SECTION 04. 신랑·신부 소개 — 오후 햇살이 비스듬히 드는 마루 */
export function CoupleProfileSection() {
  const { groom, bride } = useWeddingConfig();
  const [open, setOpen] = useState(false);
  return (
    <Section id="profile">
      <div aria-hidden="true" className="sun-shafts pointer-events-none absolute inset-0 -z-10" />
      <SectionHeading eyebrow="두 사람을 소개합니다" title="신랑 · 신부" />
      <div className="space-y-16">
        <Profile person={groom} label="신랑" accent="text-pine" fallback="아들" />
        <Profile person={bride} label="신부" accent="text-crimson" fallback="딸" reverse />
      </div>
      <Reveal className="mt-16 flex justify-center">
        <Button icon={<Users size={16} strokeWidth={1.5} />} onClick={() => setOpen(true)}>
          혼주에게 연락하기
        </Button>
      </Reveal>
      <ParentContactModal open={open} onClose={() => setOpen(false)} />
    </Section>
  );
}
