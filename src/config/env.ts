/** 환경변수 단일 진입점. 컴포넌트에서 import.meta.env 를 직접 읽지 않는다. */
const raw = import.meta.env;

export const env = {
  kakaoJsKey: (raw.VITE_KAKAO_JS_KEY ?? '').trim(),
  /**
   * 기본값 true(Mock). 'false' 면 실제 API 로 요청한다.
   * VITE_API_BASE_URL 이 비어 있으면 같은 출처(/api/*, Cloudflare Worker)로 보낸다.
   */
  useMockApi: raw.VITE_USE_MOCK_API !== 'false',
  /** 기능별 덮어쓰기. 비우면 VITE_USE_MOCK_API 를 따른다. (방명록 API 가 아직 없어 따로 켜고 끄기 위함) */
  useMockRsvp: (raw.VITE_USE_MOCK_RSVP ?? raw.VITE_USE_MOCK_API) !== 'false',
  useMockGuestbook: (raw.VITE_USE_MOCK_GUESTBOOK ?? raw.VITE_USE_MOCK_API) !== 'false',
  apiBaseUrl: (raw.VITE_API_BASE_URL ?? '').trim().replace(/\/$/, ''),
  mockFailRate: Math.min(1, Math.max(0, Number(raw.VITE_MOCK_FAIL_RATE ?? 0) || 0)),
  siteUrl: (raw.VITE_SITE_URL ?? '').trim(),
} as const;
