/**
 * Cloudflare Worker 진입점.
 * wrangler.jsonc 의 run_worker_first 설정으로 /api/* 요청만 이 코드로 들어오고,
 * 나머지(HTML·JS·이미지)는 Worker 를 거치지 않고 정적 에셋으로 바로 응답된다.
 *
 * 응답 형식은 프론트의 src/types/api.ts (ApiResponse<T>) 계약을 그대로 따른다.
 */

export interface Env {
  /** 정적 에셋(dist) 접근용 바인딩 */
  ASSETS: Fetcher;
  // DB: D1Database;  // D1 을 붙이면 주석 해제
}

type ApiErrorBody = { code: string; message: string; fieldErrors?: { field: string; message: string }[] };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });

const ok = <T>(data: T, status = 200) => json(status, { success: true, data, error: null });
const fail = (status: number, error: ApiErrorBody) => json(status, { success: false, data: null, error });

type Handler = (req: Request, env: Env, params: URLSearchParams) => Promise<Response> | Response;

/** "METHOD /path" → 핸들러. 엔드포인트가 늘어나면 여기에 추가한다. */
const routes: Record<string, Handler> = {
  // 예시 API: 배포·Worker 동작 확인용. GET /api/v1/health
  'GET /api/v1/health': () =>
    ok({ status: 'UP', time: new Date().toISOString() }),

  // TODO: RSVP (POST /api/v1/wedding/rsvp, PUT /api/v1/wedding/rsvp/{id})
  // TODO: 방명록 (GET/POST /api/v1/wedding/guestbook)
};

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    const handler = routes[`${request.method} ${url.pathname.replace(/\/$/, '')}`];

    if (!handler) {
      return fail(404, { code: 'NOT_FOUND', message: '요청한 API 를 찾을 수 없습니다.' });
    }
    try {
      return await handler(request, env, url.searchParams);
    } catch (e) {
      console.error(e);
      return fail(500, { code: 'INTERNAL_ERROR', message: '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.' });
    }
  },
} satisfies ExportedHandler<Env>;
