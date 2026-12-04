import { weddingConfig } from '../src/config/wedding.config';
import { CONTENT_LIMITS as L, MAX_SHUTTLE_STOPS, normalizeContent, SHUTTLE_NONE, type SiteContent } from '../src/config/siteContent';
import type { Side } from '../src/types/wedding';
import { assertAdmin } from './admin';
import { getDb } from './db';
import type { Env } from './env';
import { clean, HttpError, ok, readJson, type FieldError } from './http';

/**
 * 관리자 입력 내용 (연락처 · 계좌 · 셔틀버스)
 *  GET /api/v1/wedding/content  → { content, updatedAt }  (저장값이 없으면 wedding.config.ts 값)
 *  PUT /api/v1/admin/content    → 전체를 통째로 저장 (관리자 토큰 필요)
 * 저장: site_content 테이블의 'main' 행 하나에 JSON 으로 둔다. (항목이 적고 늘 한꺼번에 읽고 쓰므로)
 */

const KEY = 'main';
const SIDE_LABEL: Record<Side, string> = { groom: '신랑', bride: '신부' };
const PHONE_LABEL = { self: '', father: ' 아버지', mother: ' 어머니' } as const;

export async function loadContent(env: Env) {
  const db = await getDb(env);
  const row = await db.prepare('SELECT value, updated_at FROM site_content WHERE key = ?').bind(KEY).first<{ value: string; updated_at: string }>();
  let stored: unknown = null;
  try {
    stored = row ? JSON.parse(row.value) : null;
  } catch {
    /* 깨진 값이면 설정 파일 값으로 */
  }
  return { content: normalizeContent(weddingConfig, stored), updatedAt: row?.updated_at ?? null };
}

/** 관리자에서 올린 공유썸네일의 버전 (없으면 null). 공유 이미지 주소에 ?v= 로 붙인다 */
export async function shareImageVersion(env: Env): Promise<string | null> {
  const db = await getDb(env);
  const row = await db.prepare(`SELECT etag FROM photo WHERE slot = 'og'`).first<{ etag: string }>();
  return row?.etag ?? null;
}

export async function getContent(env: Env) {
  return ok({ ...(await loadContent(env)), shareImageVersion: await shareImageVersion(env) });
}

/** 010-1234-5678 / 01012345678 / 02-123-4567 등. 하이픈이 없으면 붙여서 저장 */
function normalizePhone(v: string): string | null {
  if (!v) return '';
  const compact = v.replace(/[\s.]/g, '');
  if (!/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(compact)) return null;
  if (compact.includes('-')) return compact;
  const d = compact;
  if (d.startsWith('02')) return d.length === 9 ? `02-${d.slice(2, 5)}-${d.slice(5)}` : `02-${d.slice(2, 6)}-${d.slice(6)}`;
  return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

const len = (s: string) => [...s].length;

function validate(body: unknown): SiteContent {
  if (typeof body !== 'object' || body === null) throw new HttpError(400, { code: 'INVALID_REQUEST', message: '요청 형식이 올바르지 않습니다.' });
  // 계좌 관계는 설정 파일 기준으로 맞추고, 값만 검증한다. 셔틀은 목록째 받는다
  const c = normalizeContent(weddingConfig, body);
  const errors: FieldError[] = [];
  const err = (field: string, message: string) => errors.push({ field, message });

  for (const side of ['groom', 'bride'] as const) {
    for (const k of ['self', 'father', 'mother'] as const) {
      const v = clean(c.contacts[side][k]);
      const phone = normalizePhone(v);
      if (phone === null) err(`contacts.${side}.${k}`, `${SIDE_LABEL[side]}${PHONE_LABEL[k]} 연락처 형식을 확인해 주세요. (예: 010-1234-5678)`);
      c.contacts[side][k] = phone ?? v;
    }
    c.accounts[side] = c.accounts[side].map((a, i) => {
      const holder = clean(a.holder);
      const bank = clean(a.bank);
      const number = clean(a.number).replace(/\s/g, '');
      const f = `accounts.${side}.${i}`;
      if (len(holder) > L.holder) err(`${f}.holder`, `${a.relation} 예금주는 ${L.holder}자 이내로 입력해 주세요.`);
      if (len(bank) > L.bank) err(`${f}.bank`, `${a.relation} 은행 이름은 ${L.bank}자 이내로 입력해 주세요.`);
      if (number && !/^\d[\d-]*\d$/.test(number)) err(`${f}.number`, `${a.relation} 계좌번호는 숫자와 하이픈(-)만 입력해 주세요.`);
      else if (number && (number.replace(/-/g, '').length < 6 || len(number) > L.number)) err(`${f}.number`, `${a.relation} 계좌번호 길이를 확인해 주세요.`);
      if (number && !bank) err(`${f}.bank`, `${a.relation} 계좌의 은행을 입력해 주세요.`);
      if (bank && !number) err(`${f}.number`, `${a.relation} 계좌번호를 입력해 주세요.`);
      return { relation: a.relation, holder, bank, number };
    });
  }
  const rawShuttle = (body as { shuttle?: unknown }).shuttle;
  if (Array.isArray(rawShuttle) && rawShuttle.length > MAX_SHUTTLE_STOPS) err('shuttle', `셔틀 출발 지역은 ${MAX_SHUTTLE_STOPS}곳까지 넣을 수 있습니다.`);
  const seen = new Set<string>();
  c.shuttle = c.shuttle.map((s, i) => {
    const region = clean(s.region).replace(/\s+/g, ' ');
    const time = clean(s.time);
    const place = clean(s.place);
    const note = clean(s.note).replace(/\s*\n\s*/g, ' ');
    const name = region || `${i + 1}번째 셔틀`;
    if (!region) err(`shuttle.${i}.region`, `${i + 1}번째 셔틀의 출발 지역 이름을 입력해 주세요.`);
    else if (len(region) > L.region) err(`shuttle.${i}.region`, `셔틀 출발 지역 이름은 ${L.region}자 이내로 입력해 주세요.`);
    else if (region === SHUTTLE_NONE) err(`shuttle.${i}.region`, `'${SHUTTLE_NONE}'은 지역 이름으로 쓸 수 없습니다.`);
    else if (seen.has(region)) err(`shuttle.${i}.region`, `셔틀 출발 지역 '${region}'이 두 번 들어 있습니다.`);
    seen.add(region);
    if (len(time) > L.time) err(`shuttle.${i}.time`, `${name} 출발 시간은 ${L.time}자 이내로 입력해 주세요.`);
    if (len(place) > L.place) err(`shuttle.${i}.place`, `${name} 출발 장소는 ${L.place}자 이내로 입력해 주세요.`);
    if (len(note) > L.note) err(`shuttle.${i}.note`, `${name} 비고는 ${L.note}자 이내로 입력해 주세요.`);
    return { region, time, place, note };
  });

  // 공유 미리보기 문구. 비우면 설정 파일 문구로 (normalizeContent 가 채움)
  const title = clean(c.share.title).replace(/\s+/g, ' ');
  const description = clean(c.share.description).replace(/\s+/g, ' ');
  if (len(title) > L.shareTitle) err('share.title', `공유 제목은 ${L.shareTitle}자 이내로 입력해 주세요.`);
  if (len(description) > L.shareDescription) err('share.description', `공유 설명은 ${L.shareDescription}자 이내로 입력해 주세요.`);
  c.share = { title: title || weddingConfig.share.title, description: description || weddingConfig.share.description };

  if (errors.length > 0) throw new HttpError(400, { code: 'VALIDATION_FAILED', message: errors[0].message, fieldErrors: errors });
  return c;
}

export async function putContent(req: Request, env: Env) {
  await assertAdmin(req, env);
  const content = validate(await readJson(req, 16 * 1024));
  const db = await getDb(env);
  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO site_content (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    )
    .bind(KEY, JSON.stringify(content), now)
    .run();
  return ok(await loadContent(env));
}
