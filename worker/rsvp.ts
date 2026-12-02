import { getDb } from './db';
import type { Env } from './env';
import { clean, HttpError, ipHash, ok, randomToken, readJson, safeEqual, sha256Hex, type FieldError } from './http';

/**
 * RSVP API
 *  POST /api/v1/wedding/rsvp        → 응답 저장, editToken 1회 발급
 *  PUT  /api/v1/wedding/rsvp/{id}   → X-Rsvp-Edit-Token 헤더가 맞을 때만 수정
 *
 * 프론트 계약: src/types/api.ts (RsvpRequest / RsvpResponse)
 */

// 프론트의 src/utils/validation.ts LIMITS, wedding.config.ts rsvp.maxCompanions 와 맞춘다.
const LIMITS = { name: 20, message: 200, maxCompanions: 5 } as const;
// 같은 IP 에서 10분에 새 응답 5건까지 (가족이 한 폰으로 여러 명 제출하는 경우를 고려한 여유값)
const RATE_LIMIT = { windowMinutes: 10, max: 5 } as const;

type Side = 'groom' | 'bride';
type Meal = 'yes' | 'no' | 'undecided';
type Shuttle = 'iksan' | 'yeouido' | 'giheung';
const SHUTTLES: readonly Shuttle[] = ['iksan', 'yeouido', 'giheung'];

interface RsvpInput {
  side: Side;
  name: string;
  attending: boolean;
  companionCount: number;
  totalCount: number;
  meal: Meal | null;
  shuttle: Shuttle | null;
  message: string | null;
}

interface RsvpRow {
  id: string;
  side: Side;
  name: string;
  attending: number;
  companion_count: number;
  total_count: number;
  meal: Meal | null;
  shuttle: Shuttle | null;
  message: string | null;
  edit_token_hash: string;
  created_at: string;
  updated_at: string;
}

export const toDto = (r: RsvpRow) => ({
  id: r.id,
  side: r.side,
  name: r.name,
  attending: r.attending === 1,
  companionCount: r.companion_count,
  totalCount: r.total_count,
  meal: r.meal,
  shuttle: r.shuttle ?? null,
  message: r.message ?? undefined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/** Bean Validation 역할. 클라이언트 검증은 우회될 수 있으므로 서버에서 다시 검사한다. */
function validate(body: unknown): RsvpInput {
  if (typeof body !== 'object' || body === null) {
    throw new HttpError(400, { code: 'INVALID_REQUEST', message: '요청 형식이 올바르지 않습니다.' });
  }
  const b = body as Record<string, unknown>;

  // 허니팟: 화면에 보이지 않는 입력란. 사람은 비워 두고, 폼을 자동으로 채우는 봇은 값을 넣는다.
  if (clean(b.website)) {
    throw new HttpError(400, { code: 'INVALID_REQUEST', message: '요청을 처리할 수 없습니다.' });
  }

  const errors: FieldError[] = [];
  const side = b.side;
  if (side !== 'groom' && side !== 'bride') errors.push({ field: 'side', message: '신랑 측 / 신부 측을 선택해 주세요.' });

  const name = clean(b.name);
  if (!name) errors.push({ field: 'name', message: '성함을 입력해 주세요.' });
  else if ([...name].length > LIMITS.name) errors.push({ field: 'name', message: `성함은 ${LIMITS.name}자 이내로 입력해 주세요.` });

  if (typeof b.attending !== 'boolean') errors.push({ field: 'attending', message: '참석 여부를 선택해 주세요.' });
  const attending = b.attending === true;

  let companionCount = 0;
  let meal: Meal | null = null;
  let shuttle: Shuttle | null = null;
  if (attending) {
    // 생략·null = 미이용
    if (b.shuttle != null) {
      if (!SHUTTLES.includes(b.shuttle as Shuttle)) errors.push({ field: 'shuttleRegion', message: '셔틀버스 탑승 지역을 다시 선택해 주세요.' });
      else shuttle = b.shuttle as Shuttle;
    }
    const c = b.companionCount;
    if (typeof c !== 'number' || !Number.isInteger(c) || c < 0 || c > LIMITS.maxCompanions) {
      errors.push({ field: 'companions', message: `동반 인원은 0~${LIMITS.maxCompanions}명까지 가능합니다.` });
    } else companionCount = c;
    if (b.meal !== 'yes' && b.meal !== 'no' && b.meal !== 'undecided') errors.push({ field: 'meal', message: '식사 여부를 선택해 주세요.' });
    else meal = b.meal;
  }

  const message = clean(b.message);
  if ([...message].length > LIMITS.message) errors.push({ field: 'message', message: `메시지는 ${LIMITS.message}자 이내로 입력해 주세요.` });

  if (errors.length > 0) {
    throw new HttpError(400, { code: 'VALIDATION_FAILED', message: errors[0].message, fieldErrors: errors });
  }

  return {
    side: side as Side,
    name,
    attending,
    companionCount,
    // 총 인원은 클라이언트 값을 믿지 않고 서버에서 다시 계산
    totalCount: attending ? companionCount + 1 : 0,
    meal,
    shuttle,
    message: message || null,
  };
}

export async function createRsvp(req: Request, env: Env) {
  const input = validate(await readJson(req));
  const db = await getDb(env);
  const ip = await ipHash(req, env);

  const since = new Date(Date.now() - RATE_LIMIT.windowMinutes * 60_000).toISOString();
  const recent = await db
    .prepare('SELECT COUNT(*) AS n FROM rsvp WHERE ip_hash = ? AND created_at > ?')
    .bind(ip, since)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= RATE_LIMIT.max) {
    throw new HttpError(
      429,
      { code: 'TOO_MANY_REQUESTS', message: '짧은 시간에 너무 많이 제출되었습니다. 잠시 후 다시 시도해 주세요.' },
      { 'Retry-After': String(RATE_LIMIT.windowMinutes * 60) },
    );
  }

  const id = crypto.randomUUID();
  const editToken = randomToken();
  const now = new Date().toISOString();
  // 토큰 원문은 응답으로 한 번만 내려주고, DB 에는 해시만 저장 (비밀번호 저장과 같은 원리)
  const row = await db
    .prepare(
      `INSERT INTO rsvp (id, side, name, attending, companion_count, total_count, meal, shuttle, message, edit_token_hash, ip_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
    )
    .bind(id, input.side, input.name, input.attending ? 1 : 0, input.companionCount, input.totalCount, input.meal, input.shuttle, input.message, await sha256Hex(editToken), ip, now, now)
    .first<RsvpRow>();

  return ok({ ...toDto(row!), editToken }, 201);
}

export async function updateRsvp(req: Request, env: Env, id: string) {
  const token = req.headers.get('X-Rsvp-Edit-Token') ?? '';
  const input = validate(await readJson(req));
  const db = await getDb(env);

  const prev = await db.prepare('SELECT edit_token_hash FROM rsvp WHERE id = ?').bind(id).first<{ edit_token_hash: string }>();
  // 존재 여부를 흘리지 않도록, 없거나 토큰이 틀리면 같은 403 으로 응답
  if (!prev || !token || !(await safeEqual(await sha256Hex(token), prev.edit_token_hash))) {
    throw new HttpError(403, { code: 'FORBIDDEN', message: '수정 권한이 없습니다. 새로고침했다면 새로 응답해 주세요.' });
  }

  const row = await db
    .prepare(
      `UPDATE rsvp SET side = ?, name = ?, attending = ?, companion_count = ?, total_count = ?, meal = ?, shuttle = ?, message = ?, updated_at = ?
       WHERE id = ? RETURNING *`,
    )
    .bind(input.side, input.name, input.attending ? 1 : 0, input.companionCount, input.totalCount, input.meal, input.shuttle, input.message, new Date().toISOString(), id)
    .first<RsvpRow>();

  return ok(toDto(row!));
}

export type { RsvpRow };
