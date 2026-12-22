import type { Env } from './env';

/** 공통 응답 헬퍼. 형식은 프론트의 src/types/api.ts (ApiResponse<T>) 계약을 따른다. */

export type FieldError = { field: string; message: string };
export type ApiErrorBody = { code: string; message: string; fieldErrors?: FieldError[] };

export const json = (status: number, body: unknown, extraHeaders?: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });

export const ok = <T>(data: T, status = 200, extraHeaders?: Record<string, string>) =>
  json(status, { success: true, data, error: null }, extraHeaders);
export const fail = (status: number, error: ApiErrorBody, extraHeaders?: Record<string, string>) =>
  json(status, { success: false, data: null, error }, extraHeaders);

/** 핸들러 안에서 throw 하면 index.ts 가 그대로 응답으로 바꿔 준다. (Spring 의 ResponseStatusException 느낌) */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody,
    readonly headers?: Record<string, string>,
  ) {
    super(body.message);
  }
}

const MAX_BODY_BYTES = 4 * 1024;

/** JSON 본문 읽기: Content-Type·크기 제한을 먼저 확인한다. */
export async function readJson(req: Request, maxBytes = MAX_BODY_BYTES): Promise<unknown> {
  if (!(req.headers.get('Content-Type') ?? '').includes('application/json')) {
    throw new HttpError(415, { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'JSON 형식으로 보내 주세요.' });
  }
  const text = await req.text();
  if (new TextEncoder().encode(text).byteLength > maxBytes) {
    throw new HttpError(413, { code: 'PAYLOAD_TOO_LARGE', message: '요청 내용이 너무 깁니다.' });
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, { code: 'INVALID_JSON', message: '요청 형식이 올바르지 않습니다.' });
  }
}

/**
 * 쓰기 요청은 같은 출처(이 사이트)에서 온 것만 받는다.
 * 브라우저는 fetch POST/PUT 에 Origin 헤더를 붙이므로, 다른 사이트에서 대신 제출시키는 시도를 막는다.
 * (curl 같은 비브라우저 클라이언트는 Origin 을 위조할 수 있으므로 이것만으로 스팸이 막히지는 않는다 → 레이트 리밋 병행)
 */
export function assertSameOrigin(req: Request) {
  const origin = req.headers.get('Origin');
  if (origin && origin !== new URL(req.url).origin) {
    throw new HttpError(403, { code: 'FORBIDDEN_ORIGIN', message: '허용되지 않은 요청입니다.' });
  }
}

const enc = new TextEncoder();

export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** 길이가 다를 수 있는 두 문자열을 해시해 같은 길이로 만든 뒤 상수 시간 비교 (타이밍 공격 방지) */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  return crypto.subtle.timingSafeEqual(ha, hb);
}

/** URL 에 안전한 랜덤 토큰 (기본 32바이트 = 256비트) */
export function randomToken(bytes = 32): string {
  const arr = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...arr)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** 제어문자 제거 + trim (프론트 sanitizeText 와 동일 규칙). 길이는 자르지 않고 검증에서 거절한다. */
export const clean = (v: unknown) =>
  // eslint-disable-next-line no-control-regex
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim() : '';

/** 원본 IP 는 저장하지 않고 소금 친 해시만 남긴다 (레이트 리밋 용도). */
export async function ipHash(req: Request, env: Env) {
  const ip = req.headers.get('CF-Connecting-IP') ?? 'unknown';
  return sha256Hex(`${env.IP_HASH_SALT ?? 'wedding-invitation'}:${ip}`);
}

/** 짧은 시간에 같은 IP 에서 너무 많이 요청하면 429 */
export function tooMany(windowMinutes: number, message = '짧은 시간에 너무 많이 요청했습니다. 잠시 후 다시 시도해 주세요.') {
  return new HttpError(429, { code: 'TOO_MANY_REQUESTS', message }, { 'Retry-After': String(windowMinutes * 60) });
}
