/**
 * Cloudflare Worker 진입점.
 * wrangler.jsonc 의 run_worker_first 설정으로 /api/* 요청만 이 코드로 들어오고,
 * 나머지(HTML·JS·이미지)는 Worker 를 거치지 않고 정적 에셋으로 바로 응답된다.
 */
import { listRsvp } from './admin';
import { getContent, putContent } from './content';
import type { Env } from './env';
import { adminDeleteGuestbook, adminListGuestbook, createGuestbook, deleteGuestbook, listGuestbook } from './guestbook';
import { assertSameOrigin, fail, HttpError, ok } from './http';
import { servePage } from './page';
import { deleteMenuPhoto, getMenu, menuPhotoIdOf, putMenu, putMenuPhoto, serveMenuPhoto } from './menu';
import { deletePhoto, isPhotoPath, listPhotos, putPhoto, servePhoto } from './photos';
import { createRsvp, listMyRsvp, updateRsvp } from './rsvp';
import { assertPublished, closedPage, getSettings, isPublished, putSettings } from './settings';

export type { Env };

type Handler = (req: Request, env: Env, params: URLSearchParams, pathParams: string[]) => Promise<Response> | Response;
/** visitor: 방문자용 API. 청첩장이 비공개면 403 */
type Route = { method: string; pattern: RegExp; handler: Handler; visitor?: boolean };

/** Spring 의 @RequestMapping 대신 쓰는 아주 작은 라우터. 캡처 그룹이 path variable 이 된다. */
const routes: Route[] = [
  // 배포·Worker 동작 확인용
  { method: 'GET', pattern: /^\/api\/v1\/health$/, handler: () => ok({ status: 'UP', time: new Date().toISOString() }) },

  { method: 'POST', pattern: /^\/api\/v1\/wedding\/rsvp$/, handler: (req, env) => createRsvp(req, env), visitor: true },
  { method: 'GET', pattern: /^\/api\/v1\/wedding\/rsvp\/mine$/, handler: (req, env) => listMyRsvp(req, env), visitor: true },
  { method: 'PUT', pattern: /^\/api\/v1\/wedding\/rsvp\/([0-9a-f-]{36})$/, handler: (req, env, _q, [id]) => updateRsvp(req, env, id), visitor: true },
  { method: 'GET', pattern: /^\/api\/v1\/admin\/rsvp$/, handler: (req, env, q) => listRsvp(req, env, q) },

  // 연락처·계좌·셔틀 (관리자 입력값, 없으면 설정 파일 값)
  { method: 'GET', pattern: /^\/api\/v1\/wedding\/content$/, handler: (_req, env) => getContent(env), visitor: true },
  { method: 'PUT', pattern: /^\/api\/v1\/admin\/content$/, handler: (req, env) => putContent(req, env) },

  // 청첩장 공개 스위치
  { method: 'GET', pattern: /^\/api\/v1\/admin\/settings$/, handler: (req, env) => getSettings(req, env) },
  { method: 'PUT', pattern: /^\/api\/v1\/admin\/settings$/, handler: (req, env) => putSettings(req, env) },

  // 청첩장 사진 (관리자 업로드). 사진 파일 주소 자체는 fetch 맨 앞에서 servePhoto 가 받는다
  { method: 'GET', pattern: /^\/api\/v1\/admin\/photos$/, handler: (req, env) => listPhotos(req, env) },
  { method: 'PUT', pattern: /^\/api\/v1\/admin\/photos\/([a-z0-9-]{1,20})$/, handler: (req, env, _q, [slot]) => putPhoto(req, env, slot) },
  { method: 'DELETE', pattern: /^\/api\/v1\/admin\/photos\/([a-z0-9-]{1,20})$/, handler: (req, env, _q, [slot]) => deletePhoto(req, env, slot) },

  // 식사 안내(메인 메뉴 슬라이드)
  { method: 'GET', pattern: /^\/api\/v1\/wedding\/menu$/, handler: (_req, env) => getMenu(env), visitor: true },
  { method: 'PUT', pattern: /^\/api\/v1\/admin\/menu$/, handler: (req, env) => putMenu(req, env) },
  { method: 'PUT', pattern: /^\/api\/v1\/admin\/menu\/([a-z0-9]{6,16})\/photo$/, handler: (req, env, _q, [id]) => putMenuPhoto(req, env, id) },
  { method: 'DELETE', pattern: /^\/api\/v1\/admin\/menu\/([a-z0-9]{6,16})\/photo$/, handler: (req, env, _q, [id]) => deleteMenuPhoto(req, env, id) },

  { method: 'GET', pattern: /^\/api\/v1\/wedding\/guestbook$/, handler: (_req, env, q) => listGuestbook(env, q), visitor: true },
  { method: 'POST', pattern: /^\/api\/v1\/wedding\/guestbook$/, handler: (req, env) => createGuestbook(req, env), visitor: true },
  { method: 'DELETE', pattern: /^\/api\/v1\/wedding\/guestbook\/([0-9a-f-]{36})$/, handler: (req, env, _q, [id]) => deleteGuestbook(req, env, id), visitor: true },
  { method: 'GET', pattern: /^\/api\/v1\/admin\/guestbook$/, handler: (req, env) => adminListGuestbook(req, env) },
  { method: 'DELETE', pattern: /^\/api\/v1\/admin\/guestbook\/([0-9a-f-]{36})$/, handler: (req, env, _q, [id]) => adminDeleteGuestbook(req, env, id) },
];

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    // 사진 주소(wrangler.jsonc run_worker_first): 관리자에서 올린 사진이 있으면 그것, 없으면 정적 파일
    if (isPhotoPath(url.pathname)) return servePhoto(request, env, url.pathname);
    // 식사 메뉴 사진(/images/menu/{id}.webp): 관리자에서 올린 사진
    const menuId = menuPhotoIdOf(url.pathname);
    if (menuId) return serveMenuPhoto(request, env, menuId);
    if (!url.pathname.startsWith('/api/')) {
      // 관리자 화면은 공개 여부와 상관없이
      if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return env.ASSETS.fetch(request);
      // 청첩장 페이지(/, SPA 경로)와 나머지 파일: 비공개면 '준비 중' 화면
      if (!(await isPublished(env))) return closedPage();
      // HTML 이면 공유 미리보기 문구를 관리자 입력값으로 바꿔서
      return servePage(request, env);
    }

    const path = url.pathname.replace(/\/$/, '');

    let match: { route: Route; params: string[] } | null = null;
    let pathMatched = false;
    for (const route of routes) {
      const m = route.pattern.exec(path);
      if (!m) continue;
      pathMatched = true;
      if (route.method === request.method) {
        match = { route, params: m.slice(1) };
        break;
      }
    }

    if (!match) {
      return pathMatched
        ? fail(405, { code: 'METHOD_NOT_ALLOWED', message: '허용되지 않은 메서드입니다.' })
        : fail(404, { code: 'NOT_FOUND', message: '요청한 API 를 찾을 수 없습니다.' });
    }

    try {
      if (request.method !== 'GET') assertSameOrigin(request);
      if (match.route.visitor) await assertPublished(request, env);
      return await match.route.handler(request, env, url.searchParams, match.params);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.status, e.body, e.headers);
      console.error(e);
      return fail(500, { code: 'INTERNAL_ERROR', message: '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.' });
    }
  },
} satisfies ExportedHandler<Env>;
