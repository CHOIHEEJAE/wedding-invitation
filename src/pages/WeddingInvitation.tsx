import { MotionConfig } from 'framer-motion';
import { useCallback, useState } from 'react';
import { weddingConfig } from '../config/wedding.config';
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
import { LocationSection } from '../components/sections/LocationSection';
import { OpeningSection } from '../components/sections/OpeningSection';
import { OurStorySection } from '../components/sections/OurStorySection';
import { RSVPSection } from '../components/sections/RSVPSection';
import { TransportSection } from '../components/sections/TransportSection';
import { WeddingScheduleSection } from '../components/sections/WeddingScheduleSection';

/**
 * 청첩장 전체 구성. 섹션 순서 = 이야기 흐름 (낮 → 밤)
 * 각 섹션 노출 여부는 wedding.config.ts 의 sections 에서 제어한다.
 */
export function WeddingInvitation() {
  const s = weddingConfig.sections;
  const [openingDone, setOpeningDone] = useState(!s.opening);
  const handleOpeningDone = useCallback(() => setOpeningDone(true), []);

  return (
    <MotionConfig reducedMotion="user">
      {s.opening && <OpeningSection onDone={handleOpeningDone} />}
      {/* 한지 배경: 스크롤과 무관하게 고정된 한 장 → 반복 이음새가 생기지 않음 (iOS 에서도 동작하는 position:fixed 레이어) */}
      <div aria-hidden="true" className="bg-paper paper-backdrop pointer-events-none fixed left-1/2 top-0 z-0 w-full max-w-[480px] -translate-x-1/2" />
      <main className="relative z-[1] mx-auto w-full max-w-[480px] overflow-x-hidden shadow-[0_0_60px_-20px_rgba(48,43,38,0.35)]">
        <HeroSection ready={openingDone} />
        {s.invitation && <InvitationSection />}
        {s.profile && <CoupleProfileSection />}
        {s.story && <OurStorySection />}
        {s.gallery && <GallerySection />}
        {s.schedule && <WeddingScheduleSection />}
        {s.rsvp && <RSVPSection />}
        {s.location && <LocationSection />}
        {s.transport && <TransportSection />}
        {s.ceremony && <CeremonySection />}
        {s.account && <AccountSection />}
        {s.guestbook && <GuestbookSection />}
        {s.faq && <FAQSection />}
        {s.ending && <EndingSection />}
      </main>
      <FloatingMenu />
    </MotionConfig>
  );
}
