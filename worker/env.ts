export interface Env {
  /** 정적 에셋(dist) 접근용 바인딩 */
  ASSETS: Fetcher;
  /** RSVP 저장소 (wrangler.jsonc 의 d1_databases). 바인딩이 없으면 RSVP API 는 503 을 돌려준다. */
  DB?: D1Database;
  /** 관리자 조회 API 토큰. `wrangler secret put ADMIN_TOKEN` 또는 대시보드 Secrets 로 등록. 없으면 관리자 API 비활성 */
  ADMIN_TOKEN?: string;
  /** IP 해시용 소금값(선택). 없으면 기본값 사용 */
  IP_HASH_SALT?: string;
}
