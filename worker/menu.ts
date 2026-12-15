import { MAX_MENU_ITEMS, MENU_ID_PATTERN, MENU_LIMITS as L, menuPhotoKey, menuPhotoPath, type MenuItem } from '../src/config/menu';
import { assertAdmin } from './admin';
import { getDb } from './db';
import type { Env } from './env';
import { clean, HttpError, ok, readJson, type FieldError } from './http';
import { removePhotos, serveStoredPhoto, storePhoto } from './photos';

/**
 * 식사 안내 (메인 메뉴 슬라이드)
 *  GET    /api/v1/wedding/menu               → { items: [{ id, name, description, image }], updatedAt }
 *  PUT    /api/v1/admin/menu                 → { items: [{ id, name, description }] } 목록 통째로 저장 (순서 = 화면 순서)
 *  PUT    /api/v1/admin/menu/{id}/photo      → 본문 = 사진 바이트 (저장된 메뉴에만)
 *  DELETE /api/v1/admin/menu/{id}/photo      → 사진 지우기
 *  GET    /images/menu/{id}.webp             → 올린 사진 (없으면 404)
 * 저장: 목록은 site_content 'menu' 행 JSON, 사진은 photos.ts 와 같은 photo/photo_chunk (slot 'menu-{id}').
 * 목록에서 뺀 메뉴의 사진은 저장할 때 같이 지운다.
 */

const KEY = 'menu';
const PATH_RE = /^\/images\/menu\/([a-z0-9]{6,16})\.webp$/;

type StoredItem = Omit<MenuItem, 'image'>;

async function loadStored(env: Env): Promise<{ items: StoredItem[]; updatedAt: string | null }> {
  const db = await getDb(env);
  const row = await db.prepare('SELECT value, updated_at FROM site_content WHERE key = ?').bind(KEY).first<{ value: string; updated_at: string }>();
  let items: StoredItem[] = [];
  try {
    const v = row ? JSON.parse(row.value) : null;
    if (v && Array.isArray(v.items)) {
      items = v.items
        .filter((x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && MENU_ID_PATTERN.test(String((x as { id?: unknown }).id)))
        .map((x: Record<string, unknown>) => ({ id: String(x.id), name: typeof x.name === 'string' ? x.name : '', description: typeof x.description === 'string' ? x.description : '' }));
    }
  } catch {
    /* 깨진 값이면 빈 목록 */
  }
  return { items, updatedAt: row?.updated_at ?? null };
}

/** 저장된 목록 + 사진 주소(버전 붙임) */
async function loadMenu(env: Env) {
  const { items, updatedAt } = await loadStored(env);
  const db = await getDb(env);
  const { results } = await db.prepare(`SELECT slot, etag FROM photo WHERE slot LIKE 'menu-%'`).all<{ slot: string; etag: string }>();
  const etags = new Map(results.map((r) => [r.slot, r.etag]));
  const out: MenuItem[] = items.map((i) => {
    const etag = etags.get(menuPhotoKey(i.id));
    return { ...i, image: etag ? `${menuPhotoPath(i.id)}?v=${etag}` : null };
  });
  return { items: out, updatedAt };
}

export async function getMenu(env: Env) {
  return ok(await loadMenu(env));
}

const len = (s: string) => [...s].length;

function validate(body: unknown): StoredItem[] {
  const raw = (body as { items?: unknown } | null)?.items;
  if (!Array.isArray(raw)) throw new HttpError(400, { code: 'INVALID_REQUEST', message: '요청 형식이 올바르지 않습니다.' });
  if (raw.length > MAX_MENU_ITEMS) throw new HttpError(400, { code: 'VALIDATION_FAILED', message: `메뉴는 ${MAX_MENU_ITEMS}개까지 넣을 수 있습니다.` });
  const errors: FieldError[] = [];
  const seen = new Set<string>();
  const items = raw.map((x, i) => {
    const o = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>;
    const id = String(o.id ?? '');
    if (!MENU_ID_PATTERN.test(id) || seen.has(id)) throw new HttpError(400, { code: 'INVALID_REQUEST', message: '메뉴 목록 형식이 올바르지 않습니다. 새로고침 후 다시 시도해 주세요.' });
    seen.add(id);
    const name = clean(typeof o.name === 'string' ? o.name : '').replace(/\s+/g, ' ');
    const description = clean(typeof o.description === 'string' ? o.description : '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n');
    if (!name) errors.push({ field: `menu.${i}.name`, message: `${i + 1}번째 메뉴의 이름을 입력해 주세요.` });
    else if (len(name) > L.name) errors.push({ field: `menu.${i}.name`, message: `메뉴 이름은 ${L.name}자 이내로 입력해 주세요.` });
    if (len(description) > L.description) errors.push({ field: `menu.${i}.description`, message: `${name || `${i + 1}번째 메뉴`} 설명은 ${L.description}자 이내로 입력해 주세요.` });
    return { id, name, description };
  });
  if (errors.length > 0) throw new HttpError(400, { code: 'VALIDATION_FAILED', message: errors[0].message, fieldErrors: errors });
  return items;
}

export async function putMenu(req: Request, env: Env) {
  await assertAdmin(req, env);
  const items = validate(await readJson(req, 16 * 1024));
  const before = await loadStored(env);
  const db = await getDb(env);
  await db
    .prepare(
      `INSERT INTO site_content (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    )
    .bind(KEY, JSON.stringify({ items }), new Date().toISOString())
    .run();
  // 목록에서 빠진 메뉴의 사진 정리
  const keep = new Set(items.map((i) => i.id));
  await removePhotos(env, before.items.filter((i) => !keep.has(i.id)).map((i) => menuPhotoKey(i.id)));
  return ok(await loadMenu(env));
}

async function assertSaved(env: Env, id: string) {
  const { items } = await loadStored(env);
  if (!items.some((i) => i.id === id)) throw new HttpError(404, { code: 'MENU_NOT_FOUND', message: '저장되지 않은 메뉴입니다. 목록을 먼저 저장해 주세요.' });
}

export async function putMenuPhoto(req: Request, env: Env, id: string) {
  await assertAdmin(req, env);
  await assertSaved(env, id);
  await storePhoto(req, env, menuPhotoKey(id));
  return ok(await loadMenu(env));
}

export async function deleteMenuPhoto(req: Request, env: Env, id: string) {
  await assertAdmin(req, env);
  await removePhotos(env, [menuPhotoKey(id)]);
  return ok(await loadMenu(env));
}

/** 메뉴 사진 주소인지 (index.ts 가 API 라우터보다 먼저 확인) */
export const menuPhotoIdOf = (path: string) => PATH_RE.exec(path)?.[1] ?? null;

export function serveMenuPhoto(req: Request, env: Env, id: string) {
  return serveStoredPhoto(req, env, menuPhotoKey(id), () => new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } }));
}
