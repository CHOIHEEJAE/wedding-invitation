import { assertAdmin } from './admin';
import { getDb } from './db';
import type { Env } from './env';
import { clean, HttpError, ipHash, ok, readJson, tooMany, type FieldError } from './http';
import { hashPassword, verifyPassword } from './password';

/**
 * 방명록 API
 *  GET    /api/v1/wedding/guestbook?page=0&size=4  → PageResponse<GuestbookEntry> (최신순)
 *  POST   /api/v1/wedding/guestbook                → GuestbookEntry (201)
 *  DELETE /api/v1/wedding/guestbook/{id}           → 본문 { password } 가 맞을 때만 삭제
 *  GET    /api/v1/admin/guestbook                  → 전체 목록 (관리자)
 *  DELETE /api/v1/admin/guestbook/{id}             → 비밀번호 없이 삭제 (관리자)
 *
 * 프론트 계약: src/types/api.ts (GuestbookEntry / GuestbookCreateRequest / PageResponse)
 */

// 프론트 src/utils/validation.ts LIMITS 와 맞춘다.
export const LIMITS = { name: 20, message: 300, passwordMin: 4, passwordMax: 20, pageSizeMax: 20 } as const;
// 같은 IP 에서 10분에 글 3건까지
const WRITE_LIMIT = { windowMinutes: 10, max: 3 } as const;
// 같은 IP 가 10분 안에 비밀번호를 10번 틀리면 잠시 막는다 (4자리 숫자 비밀번호 무차별 대입 방지)
const DELETE_FAIL_LIMIT = { windowMinutes: 10, max: 10 } as const;
// 같은 사람(IP)이 같은 이름·내용으로 다시 올리는 경우(더블 탭, 새로고침 후 재전송) 차단 범위
const DUPLICATE_WINDOW_MINUTES = 60;

// 링크가 들어간 글은 거의 항상 광고 스팸이라 받지 않는다.
const LINK_PATTERN = /(https?:\/\/|www\.)|\b[a-z0-9-]+\.(com|net|kr|io|xyz|top|ly)\b/i;

interface GuestbookRow {
  id: string;
  name: string;
  message: string;
  password_hash: string;
  created_at: string;
}

// 존재하지 않는 글 삭제 시도에도 실제와 같은 비용의 검증을 돌리기 위한 가짜 해시 (어떤 비밀번호와도 일치하지 않음)
const DUMMY_HASH = 'pbkdf2$10000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

const toDto = (r: GuestbookRow) => ({ id: r.id, name: r.name, message: r.message, createdAt: r.created_at });

const badRequest = (message = '요청 형식이 올바르지 않습니다.') => new HttpError(400, { code: 'INVALID_REQUEST', message });

/** 줄바꿈은 3줄 이상 연속되지 않게 줄인다 (빈 줄로 화면을 밀어내는 글 방지) */
const tidyMessage = (s: string) => s.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n');

function validateCreate(body: unknown) {
  if (typeof body !== 'object' || body === null) throw badRequest();
  const b = body as Record<string, unknown>;

  // 허니팟: 사람은 비워 두는 숨김 입력란
  if (clean(b.website)) throw badRequest('요청을 처리할 수 없습니다.');

  const errors: FieldError[] = [];
  const name = clean(b.name);
  if (!name) errors.push({ field: 'name', message: '이름을 입력해 주세요.' });
  else if ([...name].length > LIMITS.name) errors.push({ field: 'name', message: `이름은 ${LIMITS.name}자 이내로 입력해 주세요.` });

  const message = tidyMessage(clean(b.message));
  if (!message) errors.push({ field: 'message', message: '축하 메시지를 입력해 주세요.' });
  else if ([...message].length > LIMITS.message) errors.push({ field: 'message', message: `메시지는 ${LIMITS.message}자 이내로 입력해 주세요.` });
  else if (LINK_PATTERN.test(message) || LINK_PATTERN.test(name)) errors.push({ field: 'message', message: '링크는 남길 수 없습니다.' });

  // 비밀번호는 공백 포함 그대로 쓴다 (trim 하지 않음)
  const password = typeof b.password === 'string' ? b.password : '';
  const pwLen = [...password].length;
  if (pwLen < LIMITS.passwordMin || pwLen > LIMITS.passwordMax) {
    errors.push({ field: 'password', message: `비밀번호는 ${LIMITS.passwordMin}~${LIMITS.passwordMax}자로 입력해 주세요.` });
  }

  if (errors.length > 0) throw new HttpError(400, { code: 'VALIDATION_FAILED', message: errors[0].message, fieldErrors: errors });
  return { name, message, password };
}

/** page/size 쿼리 파싱. 이상한 값은 기본값으로, size 는 상한을 둔다. */
function parsePage(params: URLSearchParams) {
  const int = (v: string | null, fallback: number) => {
    const n = Number(v);
    return v !== null && Number.isInteger(n) && n >= 0 ? n : fallback;
  };
  const page = Math.min(int(params.get('page'), 0), 10_000);
  const size = Math.min(Math.max(int(params.get('size'), 10), 1), LIMITS.pageSizeMax);
  return { page, size };
}

export async function listGuestbook(env: Env, params: URLSearchParams) {
  const { page, size } = parsePage(params);
  const db = await getDb(env);
  // 한 장 더 읽어서 다음 페이지 존재 여부를 판단하고, 전체 개수는 화면 표시용으로 함께 조회
  const [list, count] = await db.batch([
    db
      .prepare('SELECT id, name, message, created_at FROM guestbook ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?')
      .bind(size + 1, page * size),
    db.prepare('SELECT COUNT(*) AS n FROM guestbook'),
  ]);
  const rows = list.results as GuestbookRow[];
  const total = (count.results[0] as { n: number } | undefined)?.n ?? 0;
  return ok({
    items: rows.slice(0, size).map(toDto),
    page,
    size,
    totalElements: total,
    hasNext: rows.length > size,
  });
}

export async function createGuestbook(req: Request, env: Env) {
  const input = validateCreate(await readJson(req));
  const db = await getDb(env);
  const ip = await ipHash(req, env);
  const now = Date.now();

  const since = new Date(now - WRITE_LIMIT.windowMinutes * 60_000).toISOString();
  const dupSince = new Date(now - DUPLICATE_WINDOW_MINUTES * 60_000).toISOString();
  const [recent, dup] = await db.batch([
    db.prepare('SELECT COUNT(*) AS n FROM guestbook WHERE ip_hash = ? AND created_at > ?').bind(ip, since),
    db.prepare('SELECT 1 AS d FROM guestbook WHERE ip_hash = ? AND created_at > ? AND name = ? AND message = ? LIMIT 1').bind(ip, dupSince, input.name, input.message),
  ]);
  if (dup.results.length > 0) {
    throw new HttpError(409, { code: 'DUPLICATE', message: '같은 메시지가 이미 등록되어 있습니다.' });
  }
  if (((recent.results[0] as { n: number } | undefined)?.n ?? 0) >= WRITE_LIMIT.max) {
    throw tooMany(WRITE_LIMIT.windowMinutes, '짧은 시간에 너무 많이 작성했습니다. 잠시 후 다시 시도해 주세요.');
  }

  const row = await db
    .prepare('INSERT INTO guestbook (id, name, message, password_hash, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?) RETURNING *')
    .bind(crypto.randomUUID(), input.name, input.message, await hashPassword(input.password), ip, new Date(now).toISOString())
    .first<GuestbookRow>();
  return ok(toDto(row!), 201);
}

export async function deleteGuestbook(req: Request, env: Env, id: string) {
  const body = await readJson(req);
  const password = typeof body === 'object' && body !== null && typeof (body as Record<string, unknown>).password === 'string' ? ((body as Record<string, unknown>).password as string) : '';
  if (!password) throw new HttpError(400, { code: 'VALIDATION_FAILED', message: '비밀번호를 입력해 주세요.', fieldErrors: [{ field: 'password', message: '비밀번호를 입력해 주세요.' }] });

  const db = await getDb(env);
  const ip = await ipHash(req, env);
  const since = new Date(Date.now() - DELETE_FAIL_LIMIT.windowMinutes * 60_000).toISOString();
  const fails = await db.prepare('SELECT COUNT(*) AS n FROM auth_failure WHERE ip_hash = ? AND created_at > ?').bind(ip, since).first<{ n: number }>();
  if ((fails?.n ?? 0) >= DELETE_FAIL_LIMIT.max) throw tooMany(DELETE_FAIL_LIMIT.windowMinutes, '비밀번호를 여러 번 틀렸습니다. 잠시 후 다시 시도해 주세요.');

  const row = await db.prepare('SELECT password_hash FROM guestbook WHERE id = ?').bind(id).first<{ password_hash: string }>();
  // 글이 없을 때도 같은 응답을 줘서 존재 여부를 흘리지 않는다
  // 글이 없어도 같은 양의 해시 계산을 해서, 응답 시간으로 글 존재 여부를 알아낼 수 없게 한다
  const valid = await verifyPassword(password, row?.password_hash ?? DUMMY_HASH);
  if (!row || !valid) {
    await db.batch([
      db.prepare('INSERT INTO auth_failure (ip_hash, created_at) VALUES (?, ?)').bind(ip, new Date().toISOString()),
      db.prepare('DELETE FROM auth_failure WHERE created_at < ?').bind(new Date(Date.now() - 86_400_000).toISOString()),
    ]);
    throw new HttpError(403, { code: 'FORBIDDEN', message: '비밀번호가 일치하지 않습니다.' });
  }

  await db.prepare('DELETE FROM guestbook WHERE id = ?').bind(id).run();
  return ok({ id });
}

// ── 관리자 ─────────────────────────────────────
export async function adminListGuestbook(req: Request, env: Env) {
  await assertAdmin(req, env);
  const db = await getDb(env);
  const { results } = await db.prepare('SELECT id, name, message, created_at FROM guestbook ORDER BY created_at DESC, id DESC').all<GuestbookRow>();
  return ok({ items: results.map(toDto) });
}

export async function adminDeleteGuestbook(req: Request, env: Env, id: string) {
  await assertAdmin(req, env);
  const db = await getDb(env);
  const res = await db.prepare('DELETE FROM guestbook WHERE id = ?').bind(id).run();
  if (!res.meta.changes) throw new HttpError(404, { code: 'NOT_FOUND', message: '이미 삭제된 메시지입니다.' });
  return ok({ id });
}
