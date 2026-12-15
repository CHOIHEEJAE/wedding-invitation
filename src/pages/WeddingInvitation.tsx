import { MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { weddingConfig } from '../config/wedding.config';
import type { SectionToggles } from '../types/wedding';
import { CinematicTransition } from '../components/cinematic/CinematicTransition';
import { OpeningLetter } from '../components/cinematic/OpeningLetter';
import { SceneToneProvider } from '../components/cinematic/sceneTone';
import { FloatingMenu } from '../components/common/FloatingMenu';
import { AccountSection } from '../components/sections/AccountSection';
import { CeremonySection } from '../components/sections/CeremonySection';
import { CoupleProfileSection } from '../components/sections/CoupleProfileSection';
import { EndingSection } from '../components/sections/EndingSection';
import { FAQSection } from '../components/sections/FAQSection';
import { GallerySection } from '../components/sections/GallerySection';
import { GuestbookSection } from '../components/sections/GuestbookSection';
import { HeroSection } from '../components/sections/HeroSection';
import { InvitationSection } from '../components/sections/InvitationSection';
import { MenuSection } from '../components/sections/MenuSection';
import { LocationSection } from '../components/sections/LocationSection';
import { OurStorySection } from '../components/sections/OurStorySection';
import { RSVPSection } from '../components/sections/RSVPSection';
import { TransportSection } from '../components/sections/TransportSection';
import { useMenu } from '../hooks/useMenu';
import { WeddingScheduleSection } from '../components/sections/WeddingScheduleSection';

/** 커버와 엔딩 사이에 놓이는 본문 섹션 (이야기 순서 = 낮 → 해 질 녘) */
const STORY_FLOW: [keyof SectionToggles, ComponentType][] = [
  ['invitation', InvitationSection],
  ['profile', CoupleProfileSection],
  ['story', OurStorySection],
  ['gallery', GallerySection],
  ['schedule', WeddingScheduleSection], // 예식 장소 및 시간 안내
  ['ceremony', CeremonySection], // 미니 순서지
  ['menu', MenuSection], // 식사 안내 (메인 메뉴 슬라이드, 관리자 입력)
  ['location', LocationSection],
  ['transport', TransportSection],
  ['rsvp', RSVPSection],
  ['guestbook', GuestbookSection],
  ['faq', FAQSection],
  ['account', AccountSection], // 마음 전하실 곳 (맨 아래)
];

/**
 * 청첩장 전체 구성 — 한 편의 세로 스크롤 영화
 *  편지지 오프닝 → 메인 커버 → 초대의 글 → … → 황혼 → 달빛 엔딩
 * 각 섹션 노출 여부는 wedding.config.ts 의 sections 에서 제어한다.
 * 켜진 섹션 수에 맞춰 낮→황혼 색 램프를 균등 분배하므로, 섹션을 꺼도 색 흐름이 끊기지 않는다.
 */
export function WeddingInvitation() {
  const s = weddingConfig.sections;
  const [revealed, setRevealed] = useState(!s.opening);
  const handleReveal = useCallback(() => setRevealed(true), []);
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (revealed && s.opening) mainRef.current?.focus({ preventScroll: true });
  }, [revealed, s.opening]);
  // 메뉴는 관리자에서 하나라도 넣었을 때만 (빈 섹션이 색 램프 구간을 차지하지 않게)
  const hasMenu = useMenu().length > 0;
  const flow = STORY_FLOW.filter(([key]) => s[key] && (key !== 'menu' || hasMenu));

  return (
    <MotionConfig reducedMotion="user">
      {s.opening && <OpeningLetter onReveal={handleReveal} />}
      {/* 한지 배경: 스크롤과 무관하게 고정된 한 장 → 섹션 색은 이 위에 반투명으로 얹힌다 */}
      <div aria-hidden="true" className="bg-paper paper-backdrop pointer-events-none fixed left-1/2 top-0 z-0 w-full max-w-[480px] -translate-x-1/2" />
      <main ref={mainRef} tabIndex={-1} inert={!revealed} className="relative focus:outline-none z-[1] mx-auto w-full max-w-[480px] overflow-x-clip shadow-[0_0_80px_-24px_rgba(48,36,26,0.45)]">
        <HeroSection ready />
        {flow.map(([key, Comp], i) => (
          <SceneToneProvider key={key} tone={{ from: i / flow.length, to: (i + 1) / flow.length }}>
            <Comp />
          </SceneToneProvider>
        ))}
        {s.ending && (
          <>
            <CinematicTransition caption={weddingConfig.scenes?.duskCaption} />
            <EndingSection />
          </>
        )}
      </main>
      {revealed && <FloatingMenu />}
    </MotionConfig>
  );
}
