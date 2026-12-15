/**
 * 식사 안내(메인 메뉴) — 관리자 페이지(/admin/)에서 메뉴 이름·설명·사진을 넣는다.
 * 저장: D1 site_content 의 'menu' 행(JSON), 사진은 photo/photo_chunk 의 slot 'menu-{id}'. (worker/menu.ts)
 * 이 파일은 프론트와 Worker 가 함께 쓴다 (DOM·Workers 전용 API 사용 금지).
 */

/** 메뉴 최대 개수 */
export const MAX_MENU_ITEMS = 10;
/** 글자 수 제한 (Worker 검증·관리자 화면 maxlength 공용) */
export const MENU_LIMITS = { name: 30, description: 120 } as const;
/** 메뉴 id: 관리자 화면에서 만든다. 사진 주소·저장 키에 쓰이므로 짧은 영숫자만 */
export const MENU_ID_PATTERN = /^[a-z0-9]{6,16}$/;

/** 청첩장이 부르는 메뉴 사진 주소 (Worker 가 D1 에서 꺼내 준다) */
export const menuPhotoPath = (id: string) => `/images/menu/${id}.webp`;
/** photo 테이블의 slot 이름 */
export const menuPhotoKey = (id: string) => `menu-${id}`;

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  /** 올린 사진 주소(?v=버전 포함). 없으면 null */
  image: string | null;
}
