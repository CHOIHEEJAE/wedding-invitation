import { env } from '../config/env';
import type { ApiErrorBody, ApiResponse } from '../types/api';

/** API 오류를 화면에서 일관되게 다루기 위한 에러 타입 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: ApiErrorBody['fieldErrors'];

  constructor(status: number, body: Partial<ApiErrorBody>) {
    super(body.message || '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code || 'UNKNOWN';
    this.fieldErrors = body.fieldErrors;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  headers?: Record<string, string>;
  timeoutMs?: number;
  signal?: AbortSignal;
}

/**
 * 공통 HTTP 클라이언트 (fetch 기반, 의존성 없음)
 * - Base URL / 타임아웃 / JSON 직렬화 / 공통 응답(ApiResponse) 언래핑 / 에러 정규화
 * - 인증 정보는 다루지 않는다. (하객용 공개 API 이므로 비밀키를 프론트에 두지 않음)
 */
export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, headers, timeoutMs = 10_000, signal } = opts;

  const url = new URL(`${env.apiBaseUrl}${path}`, window.location.origin);
  if (query) {
    for (const [k, v] of Object.entries(query)) if (v !== undefined) url.searchParams.set(k, String(v));
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  signal?.addEventListener('abort', () => controller.abort(), { once: true });

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    const aborted = (e as Error).name === 'AbortError';
    throw new ApiError(0, {
      code: aborted ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: aborted ? '응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.' : '네트워크 연결을 확인해 주세요.',
    });
  } finally {
    window.clearTimeout(timer);
  }

  let json: ApiResponse<T> | null = null;
  try {
    json = (await res.json()) as ApiResponse<T>;
  } catch {
    /* 본문 없음 또는 JSON 아님 */
  }

  if (!res.ok || !json || json.success === false) {
    throw new ApiError(res.status, json?.error ?? { code: `HTTP_${res.status}` });
  }
  return json.data as T;
}
