/**
 * 청첩장 설정 타입.
 * src/config/wedding.config.ts 가 이 타입을 따르므로, 설정 파일에서 오타/누락이 나면 타입 검사에서 바로 잡힌다.
 */

export type Side = 'groom' | 'bride';

export interface Contact {
  /** 화면에 표시할 관계 (예: 신랑, 신랑 아버지) */
  relation: string;
  name: string;
  /** 하이픈 포함 가능. tel:/sms: 링크 생성 시 숫자만 추출해 사용 */
  phone?: string;
}

export interface Parent {
  name: string;
  phone?: string;
  /** 고인인 경우 이름 앞에 故 표기 */
  deceased?: boolean;
}

export interface Person {
  name: string;
  /** 영문 이름 (선택) */
  englishName?: string;
  /** 서열 표기 (예: 장남, 차녀). 비우면 '아들'/'딸' */
  birthOrder?: string;
  phone?: string;
  /** 프로필 소개 문구 */
  introduction: string;
  /** 프로필 사진 경로 (public 기준) */
  photo: string;
  father?: Parent;
  mother?: Parent;
}

export interface StoryItem {
  date: string;
  title: string;
  description: string;
  photo?: string;
}

export type GalleryLayout = 'full' | 'half';

export interface GalleryImage {
  src: string;
  alt: string;
  /** full: 전체 너비 / half: 2열 */
  layout: GalleryLayout;
  /** 썸네일 비율 (width / height). 레이아웃 이동(CLS) 방지용 */
  aspectRatio: number;
}

export interface Venue {
  name: string;
  hall: string;
  floor?: string;
  roadAddress: string;
  jibunAddress: string;
  tel?: string;
  lat: number;
  lng: number;
  photo?: string;
  /** 내비게이션 검색 키워드 */
  navigationKeyword: string;
}

export interface TransportBlock {
  title: string;
  /** 줄 단위 안내 */
  lines: string[];
  /** 지하철 호선 색상 배지 등에 사용 (선택) */
  badges?: { label: string; color: string }[];
}

export interface TransportInfo {
  publicTransport: { enabled: boolean; blocks: TransportBlock[] };
  car: { enabled: boolean; blocks: TransportBlock[] };
  shuttle: { enabled: boolean; blocks: TransportBlock[] };
}

export interface CeremonyStep {
  time: string;
  title: string;
  description?: string;
}

export interface BankAccount {
  relation: string;
  holder: string;
  bank: string;
  number: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface SectionToggles {
  opening: boolean;
  invitation: boolean;
  profile: boolean;
  story: boolean;
  gallery: boolean;
  schedule: boolean;
  rsvp: boolean;
  location: boolean;
  transport: boolean;
  ceremony: boolean;
  account: boolean;
  guestbook: boolean;
  faq: boolean;
  ending: boolean;
}

/** 디자인 리소스 교체용 경로. 값이 비어 있으면 내장 SVG 장식이 사용된다. */
export interface DecorationAssets {
  knot?: string;
  plum?: string;
  eaves?: string;
  landscape?: string;
  lantern?: string;
  moon?: string;
  nightHanok?: string;
  goldFrame?: string;
}

export interface WeddingConfig {
  groom: Person;
  bride: Person;
  /** ISO 8601, 반드시 타임존 오프셋 포함 (예: 2027-04-17T12:30:00+09:00) */
  dateTime: string;
  /** 캘린더 일정 길이(분) */
  durationMinutes: number;
  timeZone: string;
  venue: Venue;
  hero: {
    photo: string;
    headline: string;
  };
  opening: {
    title: string;
    subtitle: string;
    buttonLabel: string;
  };
  invitation: {
    title: string;
    /** 빈 문자열은 문단 구분(빈 줄)으로 렌더링 */
    lines: string[];
  };
  story: StoryItem[];
  gallery: GalleryImage[];
  transport: TransportInfo;
  ceremony: CeremonyStep[];
  accounts: Record<Side, BankAccount[]>;
  faq: FAQItem[];
  ending: {
    photo: string;
    title: string;
    lines: string[];
  };
  share: {
    title: string;
    description: string;
    /** public 기준 경로 — 카카오 공유/OG 용 (절대 URL로 변환됨) */
    image: string;
    /** 비우면 VITE_SITE_URL → 현재 주소 순으로 사용 */
    siteUrl?: string;
  };
  bgm: {
    src: string;
    title: string;
  };
  rsvp: {
    /** 동반 인원 최대값 (본인 제외) */
    maxCompanions: number;
    /** 응답 마감 안내 문구 (선택) */
    deadlineText?: string;
  };
  sections: SectionToggles;
  decorations: DecorationAssets;
  /** 사진 누락 시 표시할 대체 이미지 */
  fallbackImage: string;
}
