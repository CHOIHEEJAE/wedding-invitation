import { SHUTTLE_NONE } from '../src/config/siteContent';
import { loadContent } from './content';
import { getDb } from './db';
import type { Env } from './env';
import { clean, HttpError, ipHash, ok, randomToken, readJson, safeEqual, sha256Hex, type FieldError } from './http';

/**
 * RSVP API
 *  POST /api/v1/wedding/rsvp        → 응답 저장, editToken 1회 발급
 *  GET  /api/v1/wedding/rsvp/mine   → 이 브라우저에서 보낸 응답 목록 (쿠키 기준)
 *  PUT  /api/v1/wedding/rsvp/{id}   → 쿠키 또는 X-Rsvp-Edit-Token 헤더의 토큰이 맞을 때만 수정
 *
 * 프론트 계약: src/types/api.ts (RsvpRequest / RsvpResponse)
 */

// 프론트의 src/utils/validation.ts LIMITS, wedding.config.ts rsvp.maxCompanions 와 맞춘다.
const LIMITS = { name: 20, message: 200, maxCompanions: 5 } as const;
// 같은 IP 에서 10분에 새 응답 5건까지 (가족이 한 폰으로 여러 명 제출하는 경우를 고려한 여유값)
const RATE_LIMIT = { windowMinutes: 10, max: 5 } as const;

type Side = 'groom' | 'bride';
type Meal = 'yes' | 'no' | 'undecided';
/** 셔틀 탑승 지역 이름 (관리자에서 정한 출발 지역 중 하나). DB 에도 이름 그대로 저장 */
type Shuttle = string;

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

// ── DB 저장값(한글) ↔ API 코드(영어) 변환. API·프론트·관리자 화면은 영어 코드 그대로 쓴다 ──
const SIDE_KO = { groom: '신랑측', bride: '신부측' } as const satisfies Record<Side, string>;
const MEAL_KO = { yes: '예정', no: '안 함', undecided: '미정' } as const satisfies Record<Meal, string>;
const ATTEND_KO = { yes: '참석', no: '불참' } as const;

type SideKo = (typeof SIDE_KO)[Side];
type MealKo = (typeof MEAL_KO)[Meal];

const fromKo = <K extends string, V extends string>(map: Record<K, V>, v: V) => (Object.keys(map) as K[]).find((k) => map[k] === v)!;

/** 입력값을 DB 저장용 한글 값으로 */
function toDbValues(i: RsvpInput) {
  return {
    side: SIDE_KO[i.side],
    attending: i.attending ? ATTEND_KO.yes : ATTEND_KO.no,
    meal: i.meal ? MEAL_KO[i.meal] : null,
    shuttle: i.shuttle ?? SHUTTLE_NONE,
  };
}

interface RsvpRow {
  id: string;
  side: SideKo;
  name: string;
  attending: typeof ATTEND_KO.yes | typeof ATTEND_KO.no;
  companion_count: number;
  total_count: number;
  meal: MealKo | null;
  shuttle: string | null;
  message: string | null;
  edit_token_hash: string;
  created_at: string;
  updated_at: string;
}

export const toDto = (r: RsvpRow) => ({
  id: r.id,
  side: fromKo(SIDE_KO, r.side),
  name: r.name,
  attending: r.attending === ATTEND_KO.yes,
  companionCount: r.companion_count,
  totalCount: r.total_count,
  meal: r.meal ? fromKo(MEAL_KO, r.meal) : null,
  shuttle: r.shuttle && r.shuttle !== SHUTTLE_NONE ? r.shuttle : null,
  message: r.message ?? undefined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/** Bean Validation 역할. 클라이언트 검증은 우회될 수 있으므로 서버에서 다시 검사한다. */
function validate(body: unknown, shuttleRegions: string[]): RsvpInput {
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
      if (typeof b.shuttle !== 'string' || !shuttleRegions.includes(b.shuttle)) errors.push({ field: 'shuttleRegion', message: '셔틀버스 탑승 지역을 다시 선택해 주세요.' });
      else shuttle = b.shuttle;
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

// ── 이 브라우저가 보낸 응답 기억하기 ──
// '응답 id.수정 토큰' 목록을 HttpOnly 쿠키로 둔다. 이름·참석 여부 같은 내용은 넣지 않는다.
// localStorage 가 아닌 이유: Safari 는 7일간 방문이 없으면 스크립트로 저장한 값을 지우지만, 서버가 내려준 쿠키는 그 대상이 아니다.
const COOKIE = {
  name: 'rsvp_keys',
  path: '/api/v1/wedding/rsvp',
  maxAge: 400 * 24 * 60 * 60, // Chrome 이 허용하는 최대 기간(400일)
  maxItems: 20, // 쿠키 4KB 제한 (항목당 약 80바이트)
} as const;

interface RsvpKey {
  id: string;
  token: string;
}

function readKeys(req: Request): RsvpKey[] {
  const raw = (req.headers.get('Cookie') ?? '')
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE.name}=`));
  if (!raw) return [];
  return raw
    .slice(COOKIE.name.length + 1)
    .split('~')
    .flatMap((item) => {
      const m = /^([0-9a-f-]{36})\.([\w-]{20,64})$/.exec(item);
      return m ? [{ id: m[1], token: m[2] }] : [];
    })
    .slice(-COOKIE.maxItems);
}

/** 기존 목록에 key 를 더한(같은 id 는 교체) Set-Cookie 헤더. 수정할 때도 불러 보관 기간을 늘린다. */
function rememberKey(req: Request, key: RsvpKey): Record<string, string> {
  const prev = readKeys(req);
  const keys = prev.some((k) => k.id === key.id) ? prev.map((k) => (k.id === key.id ? key : k)) : [...prev, key].slice(-COOKIE.maxItems);
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return {
    'Set-Cookie': `${COOKIE.name}=${keys.map((k) => `${k.id}.${k.token}`).join('~')}; Path=${COOKIE.path}; Max-Age=${COOKIE.maxAge}; HttpOnly; SameSite=Lax${secure}`,
  };
}

/** 이 브라우저에서 보낸 응답 목록 (보낸 순서). 삭제됐거나 토큰이 맞지 않는 항목은 뺀다. */
export async function listMyRsvp(req: Request, env: Env) {
  const keys = readKeys(req);
  if (keys.length === 0) return ok([]);
  const db = await getDb(env);
  const { results } = await db
    .prepare(`SELECT * FROM rsvp WHERE id IN (${keys.map(() => '?').join(', ')})`)
    .bind(...keys.map((k) => k.id))
    .all<RsvpRow>();
  const mine: ReturnType<typeof toDto>[] = [];
  for (const { id, token } of keys) {
    const row = results.find((r) => r.id === id);
    if (row && (await safeEqual(await sha256Hex(token), row.edit_token_hash))) mine.push(toDto(row));
  }
  return ok(mine);
}

/** 지금 관리자에 등록된 셔틀 출발 지역 이름들 */
async function shuttleRegions(env: Env) {
  const { content } = await loadContent(env);
  return content.shuttle.map((s) => s.region).filter(Boolean);
}

export async function createRsvp(req: Request, env: Env) {
  const input = validate(await readJson(req), await shuttleRegions(env));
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
  const v = toDbValues(input);
  // 토큰 원문은 응답으로 한 번만 내려주고, DB 에는 해시만 저장 (비밀번호 저장과 같은 원리)
  const row = await db
    .prepare(
      `INSERT INTO rsvp (id, side, name, attending, companion_count, total_count, meal, shuttle, message, edit_token_hash, ip_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
    )
    .bind(id, v.side, input.name, v.attending, input.companionCount, input.totalCount, v.meal, v.shuttle, input.message, await sha256Hex(editToken), ip, now, now)
    .first<RsvpRow>();

  return ok({ ...toDto(row!), editToken }, 201, rememberKey(req, { id, token: editToken }));
}

export async function updateRsvp(req: Request, env: Env, id: string) {
  const token = req.headers.get('X-Rsvp-Edit-Token') || readKeys(req).find((k) => k.id === id)?.token || '';
  const input = validate(await readJson(req), await shuttleRegions(env));
  const db = await getDb(env);

  const prev = await db.prepare('SELECT edit_token_hash FROM rsvp WHERE id = ?').bind(id).first<{ edit_token_hash: string }>();
  // 존재 여부를 흘리지 않도록, 없거나 토큰이 틀리면 같은 403 으로 응답
  if (!prev || !token || !(await safeEqual(await sha256Hex(token), prev.edit_token_hash))) {
    throw new HttpError(403, { code: 'FORBIDDEN', message: '수정 권한이 없습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요.' });
  }

  const v = toDbValues(input);
  const row = await db
    .prepare(
      `UPDATE rsvp SET side = ?, name = ?, attending = ?, companion_count = ?, total_count = ?, meal = ?, shuttle = ?, message = ?, updated_at = ?
       WHERE id = ? RETURNING *`,
    )
    .bind(v.side, input.name, v.attending, input.companionCount, input.totalCount, v.meal, v.shuttle, input.message, new Date().toISOString(), id)
    .first<RsvpRow>();

  return ok(toDto(row!), 200, rememberKey(req, { id, token }));
}

export type { RsvpRow };
