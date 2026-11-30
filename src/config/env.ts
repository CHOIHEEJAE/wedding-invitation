/** 환경변수 단일 진입점. 컴포넌트에서 import.meta.env 를 직접 읽지 않는다. */
const raw = import.meta.env;

export const env = {
  kakaoJsKey: (raw.VITE_KAKAO_JS_KEY ?? '').trim(),
  /** 기본값 true: 서버 주소가 없으면 안전하게 Mock 으로 동작 */
  useMockApi: raw.VITE_USE_MOCK_API !== 'false' || !(raw.VITE_API_BASE_URL ?? '').trim(),
  apiBaseUrl: (raw.VITE_API_BASE_URL ?? '').trim().replace(/\/$/, ''),
  mockFailRate: Math.min(1, Math.max(0, Number(raw.VITE_MOCK_FAIL_RATE ?? 0) || 0)),
  siteUrl: (raw.VITE_SITE_URL ?? '').trim(),
} as const;
