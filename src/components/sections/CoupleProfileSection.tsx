import { MessageSquare, Phone, Users } from 'lucide-react';
import { useState } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import type { Person } from '../../types/wedding';
import { smsHref, telHref } from '../../utils/phone';
import { Button } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { SmartImage } from '../common/SmartImage';
import { ParentContactModal } from '../modals/ParentContactModal';
import { DecorImage } from '../decorations/DecorImage';

function Profile({ person, label, accent, delay }: { person: Person; label: string; accent: string; delay: number }) {
  return (
    <Reveal delay={delay} className="flex min-w-0 flex-col items-center text-center">
      {/* 창호(아치형 창) 프레임 */}
      <div className="relative w-full max-w-[168px] rounded-t-full border border-gold/60 p-1.5">
        <div className="aspect-[3/4] overflow-hidden rounded-t-full">
          <SmartImage src={person.photo} alt={`${label} ${person.name}`} className="h-full w-full object-cover" width={336} height={448} />
        </div>
      </div>
      <p className={`mt-5 text-[12px] tracking-[0.3em] ${accent}`}>{label}</p>
      <p className="mt-1 font-serif text-[20px] tracking-[0.08em] text-ink">{person.name}</p>
      {person.englishName && <p className="font-latin text-[13px] italic text-ink-soft">{person.englishName}</p>}
      <p className="mt-3 whitespace-pre-line text-[13px] leading-[1.75] text-ink-soft">{person.introduction}</p>
      {person.phone && (
        <div className="mt-4 flex gap-2">
          <a href={telHref(person.phone)} aria-label={`${label}에게 전화하기`} className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/50 bg-hanji-light text-pine transition active:scale-95">
            <Phone size={17} strokeWidth={1.5} />
          </a>
          <a href={smsHref(person.phone)} aria-label={`${label}에게 문자 보내기`} className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/50 bg-hanji-light text-crimson transition active:scale-95">
            <MessageSquare size={17} strokeWidth={1.5} />
          </a>
        </div>
      )}
    </Reveal>
  );
}

/** SECTION 04. 신랑·신부 소개 */
export function CoupleProfileSection() {
  const { groom, bride } = weddingConfig;
  const [open, setOpen] = useState(false);
  return (
    <Section id="profile" tone="paper-light">
      <DecorImage name="lattice-tl" className="left-2 top-3 w-[clamp(44px,14vw,64px)] opacity-80" />
      <DecorImage name="lattice-tr" className="right-2 top-3 w-[clamp(44px,14vw,64px)] opacity-80" />
      <SectionHeading eyebrow="Groom & Bride" title="신랑 · 신부" />
      <div className="grid grid-cols-2 gap-4 min-[380px]:gap-6">
        <Profile person={groom} label="신랑" accent="text-pine" delay={0} />
        <Profile person={bride} label="신부" accent="text-crimson" delay={0.1} />
      </div>
      <Reveal className="mt-12 flex justify-center">
        <Button icon={<Users size={16} strokeWidth={1.5} />} onClick={() => setOpen(true)}>
          혼주에게 연락하기
        </Button>
      </Reveal>
      <ParentContactModal open={open} onClose={() => setOpen(false)} />
    </Section>
  );
}
