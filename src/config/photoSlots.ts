/**
 * 관리자 페이지(/admin/)에서 바꿀 수 있는 사진칸.
 * 사진을 올리면 Worker 가 같은 주소(path)로 들어오는 요청에 올린 사진을 대신 돌려준다. (worker/photos.ts)
 * 그래서 청첩장 코드·설정 파일은 그대로 두고, 올린 사진이 없으면 public/ 의 기본 파일이 나간다.
 * 이 파일은 Worker 와 함께 쓴다 (DOM·Workers 전용 API 사용 금지). 주소를 더하면 wrangler.jsonc run_worker_first 도 맞출 것.
 */
export interface PhotoSlot {
  /** API 경로에 쓰는 이름 */
  key: string;
  /** 사진칸 이름 (사용자와 주고받는 이름) */
  label: string;
  /** public/ 기준 경로 = 청첩장이 실제로 부르는 주소 */
  path: string;
  /** 관리자 화면 안내 */
  hint: string;
  /** 지정하면 이 크기로 가운데를 잘라 저장한다 (공유 썸네일) */
  crop?: { width: number; height: number };
}

const W = 'images/wedding';

export const PHOTO_SLOTS: PhotoSlot[] = [
  { key: 'hero', label: '커버', path: `${W}/hero.webp`, hint: '맨 위 첫 화면 · 세로 2:3' },
  { key: 'groom', label: '신랑', path: `${W}/groom.webp`, hint: '신랑·신부 소개 · 세로 3:4' },
  { key: 'bride', label: '신부', path: `${W}/bride.webp`, hint: '신랑·신부 소개 · 세로 3:4' },
  ...Array.from({ length: 10 }, (_, i): PhotoSlot => {
    const n = String(i + 1).padStart(2, '0');
    return { key: `gallery-${n}`, label: `갤러리-${i + 1}`, path: `${W}/gallery-${n}.webp`, hint: i < 3 ? '우리의 계절 · 미리보기에도 보임' : '우리의 계절 · 모두 보기 안' };
  }),
  { key: 'ending', label: '감사합니다', path: `${W}/ending.webp`, hint: '맨 아래 감사 인사 · 세로 3:4 (위가 둥근 아치)' },
  { key: 'venue', label: '예식장', path: 'images/venue/venue.webp', hint: '예식 안내 · 지금은 김해한옥체험관 실제 사진' },
  { key: 'og', label: '공유썸네일', path: 'og-image.jpg', hint: '카카오톡·링크 미리보기 · 1200×630으로 가운데를 잘라 저장', crop: { width: 1200, height: 630 } },
];

/** 올린 사진 최대 크기 (관리자 화면에서 줄인 뒤의 크기). D1 에는 조각으로 나눠 저장한다 */
export const MAX_PHOTO_BYTES = 6 * 1024 * 1024;
