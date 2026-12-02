/**
 * 프론트엔드 ↔ 백엔드(Spring Boot) API 계약 (임시).
 * 백엔드 DTO 와 1:1 로 맞추면 된다. 날짜는 ISO-8601 문자열(OffsetDateTime 직렬화).
 */

/** 공통 응답 포맷 */
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ApiErrorBody | null;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  /** 필드 검증 오류 (Bean Validation 결과 매핑) */
  fieldErrors?: { field: string; message: string }[];
}

/** Spring Data Page 를 단순화한 형태 */
export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  hasNext: boolean;
}

// ── RSVP ────────────────────────────────────
export type RsvpSide = 'groom' | 'bride';
export type MealOption = 'yes' | 'no' | 'undecided';
/** 셔틀버스 탑승 지역. null 이면 미이용 */
export type ShuttleRegion = 'iksan' | 'yeouido' | 'giheung';
export const SHUTTLE_REGION_LABEL: Record<ShuttleRegion, string> = { iksan: '익산', yeouido: '여의도', giheung: '기흥' };

/** POST /api/v1/wedding/rsvp , PUT /api/v1/wedding/rsvp/{id} */
export interface RsvpRequest {
  side: RsvpSide;
  name: string;
  attending: boolean;
  /** 본인 제외 동반 인원. 불참이면 0 */
  companionCount: number;
  /** 본인 포함 총 인원. 불참이면 0 (서버에서 재계산 권장) */
  totalCount: number;
  meal: MealOption | null;
  /** 셔틀버스 탑승 지역. null(또는 생략)이면 미이용. 불참이면 null */
  shuttle?: ShuttleRegion | null;
  message?: string;
  /** 스팸 방지용 허니팟 — 사람은 비워두는 숨김 필드. 값이 있으면 서버에서 거부 */
  website?: string;
}

export interface RsvpResponse extends RsvpRequest {
  id: string;
  /**
   * 응답 수정 권한 토큰. 서버가 POST 응답에서만 한 번 발급하며 (PUT 응답에는 없음) PUT 요청 시 X-Rsvp-Edit-Token 헤더로 보낸다.
   * (로그인 없는 하객이 '자기 응답만' 수정하도록 하기 위한 구조. 메모리에만 보관)
   */
  editToken?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Guestbook ───────────────────────────────
export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

/** POST /api/v1/wedding/guestbook */
export interface GuestbookCreateRequest {
  name: string;
  message: string;
  /** 본인 삭제용 비밀번호 4~20자 (서버에서 PBKDF2 해시로만 저장) */
  password: string;
  /** 스팸 방지용 허니팟 — 사람은 비워두는 숨김 필드. 값이 있으면 서버에서 거부 */
  website?: string;
}

/** DELETE /api/v1/wedding/guestbook/{id} */
export interface GuestbookDeleteRequest {
  password: string;
}

/** GET /api/v1/wedding/guestbook?page=0&size=5 (size 최대 20) */
export interface GuestbookListParams {
  page: number;
  size: number;
}
