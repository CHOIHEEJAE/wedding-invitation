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
  /** 위도·경도 (선택). 비우면 지도는 roadAddress → navigationKeyword 순으로 위치를 검색한다 */
  lat?: number;
  lng?: number;
  photo?: string;
  /** 내비게이션 검색 키워드 */
  navigationKeyword: string;
}

/** 지도 '관광지/음식' 탭에 표시할 주변 장소 */
export interface NearbyPlace {
  name: string;
  /** 짧은 분류 (예: 복국, 카페). 비우면 표시하지 않음 */
  category?: string;
  /** 한두 줄 소개 (선택). 비우면 표시하지 않음 */
  description?: string;
  address: string;
  tel?: string;
  /** 위도·경도 — 지도 마커와 카카오맵 링크에 사용 */
  lat: number;
  lng: number;
  /** 상세 정보 페이지 (선택) */
  link?: string;
}

export interface NearbyInfo {
  enabled: boolean;
  /** 거리 계산 기준점 (예식장 좌표) */
  origin: { lat: number; lng: number };
  attractions: NearbyPlace[];
  food: NearbyPlace[];
  /** 출처 표시 (선택) */
  source?: { label: string; url: string };
}

export interface TransportBlock {
  title: string;
  /** 줄 단위 안내 */
  lines: string[];
  /** 지하철 호선 색상 배지 등에 사용 (선택) */
  badges?: { label: string; color: string }[];
  /** 안내 아래에 붙는 외부 링크 버튼 (선택). 예: 근처 주차장 지도 */
  link?: { label: string; url: string };
}

/** 대중교통 탭의 '출발지별 길찾기' 버튼 */
export interface TransitRouteSearch {
  /** 도착지(예식장). 좌표 필수 */
  destination: { name: string; lat: number; lng: number };
  origins: { label: string; name: string; lat: number; lng: number }[];
}

export interface TransportInfo {
  publicTransport: { enabled: boolean; blocks: TransportBlock[]; routeSearch?: TransitRouteSearch };
  car: { enabled: boolean; blocks: TransportBlock[] };
  /** regions: 참석 여부(RSVP)의 셔틀 탑승 지역 선택지. 관리자 입력값에서 채워진다 (없으면 기본 지역) */
  shuttle: { enabled: boolean; blocks: TransportBlock[]; regions?: string[] };
}

/** 미니 순서지 한 항목 */
export interface CeremonyStep {
  /** '12:00' 또는 '12:10 ~ 14:30' 같은 시간 표기 */
  time?: string;
  title: string;
  /** 설명 문구. 한 줄씩 그대로 줄바꿈해서 보여 준다 */
  lines?: string[];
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
  /** 식사 안내(메인 메뉴 슬라이드) */
  menu: boolean;
  account: boolean;
  guestbook: boolean;
  faq: boolean;
  ending: boolean;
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
  /** 오시는 길 지도의 '관광지/음식' 탭 (선택). 없거나 enabled: false 면 탭 없이 예식장 지도만 */
  nearby?: NearbyInfo;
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
  /** 비우면 배경음악 버튼을 숨긴다 */
  bgm?: {
    src: string;
    title: string;
  };
  rsvp: {
    /** 동반 인원 최대값 (본인 제외) */
    maxCompanions: number;
    /** 응답 마감 안내 문구 (선택) */
    deadlineText?: string;
  };
  /** 시네마틱 장면 전환 문구 (선택). 비우면 문구 없이 장면만 전환된다 */
  scenes?: {
    /** 대문이 열린 뒤 마당에서 잠시 보이는 한 줄 */
    courtyardCaption?: string;
    /** 낮 → 밤 전환 장면의 문구 (줄 단위) */
    duskCaption?: string[];
  };
  sections: SectionToggles;
  /** 사진 누락 시 표시할 대체 이미지 */
  fallbackImage: string;
}
