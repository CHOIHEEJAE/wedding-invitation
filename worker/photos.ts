import { MAX_PHOTO_BYTES, PHOTO_SLOTS } from '../src/config/photoSlots';
import { assertAdmin } from './admin';
import { isPublished } from './settings';
import { getDb } from './db';
import type { Env } from './env';
import { HttpError, ok } from './http';

/**
 * 관리자에서 올린 청첩장 사진.
 *  GET    /images/wedding/hero.webp 등     → 올린 사진이 있으면 그 사진, 없으면 public/ 기본 파일 (servePhoto)
 *  GET    /api/v1/admin/photos             → 사진칸별 업로드 상태
 *  PUT    /api/v1/admin/photos/{slot}      → 본문 = 사진 바이트 (관리자 화면에서 줄이고 webp/jpeg 로 바꿔서 보낸다)
 *  DELETE /api/v1/admin/photos/{slot}      → 기본 사진으로 되돌리기
 * 저장: D1. 행 하나가 2MB 까지라 바이트는 CHUNK 단위로 photo_chunk 에 나눠 넣는다.
 * (R2 를 쓰면 버킷 생성·바인딩을 계정에서 따로 해야 해서, 사진 15장 정도인 청첩장은 이미 있는 D1 로 충분)
 */

const CHUNK = 1024 * 1024;
const BY_PATH = new Map(PHOTO_SLOTS.map((s) => ['/' + s.path, s]));
const BY_KEY = new Map(PHOTO_SLOTS.map((s) => [s.key, s]));

export interface PhotoRow {
  slot: string;
  content_type: string;
  size: number;
  width: number | null;
  height: number | null;
  chunks: number;
  etag: string;
  updated_at: string;
}

/** 사진 주소인지 (index.ts 가 API 라우터보다 먼저 확인) */
export const isPhotoPath = (path: string) => BY_PATH.has(path);

export async function servePhoto(req: Request, env: Env, path: string): Promise<Response> {
  const slot = BY_PATH.get(path)!;
  return serveStoredPhoto(req, env, slot.key, () => env.ASSETS.fetch(req));
}

/**
 * D1 에 올려 둔 사진(photo 의 slot = key)을 돌려준다. 없거나 못 읽으면 fallback.
 * 사진칸(servePhoto)과 식사 메뉴 사진(worker/menu.ts)이 함께 쓴다.
 */
export async function serveStoredPhoto(req: Request, env: Env, key: string, fallback: () => Response | Promise<Response>): Promise<Response> {
  if (req.method !== 'GET' && req.method !== 'HEAD') return fallback();
  let meta: PhotoRow | null = null;
  try {
    const db = await getDb(env);
    meta = await db.prepare('SELECT * FROM photo WHERE slot = ?').bind(key).first<PhotoRow>();
    if (!meta) return fallback();
    // 비공개 동안 올린 사진은 관리자(토큰)에게만. 방문자에게는 기본 사진
    let admin = false;
    if (!(await isPublished(env))) {
      try {
        await assertAdmin(req, env);
        admin = true;
      } catch {
        return fallback();
      }
    }

    const headers = new Headers({
      'Content-Type': meta.content_type,
      ETag: `"${meta.etag}"`,
      // 바뀐 사진이 1분 안에 보이도록 짧게. 그 뒤엔 ETag 로 304 (본문 다시 안 보냄)
      'Cache-Control': admin ? 'private, no-store' : 'public, max-age=60, must-revalidate',
      'Last-Modified': new Date(meta.updated_at).toUTCString(),
      'X-Content-Type-Options': 'nosniff',
    });
    const inm = req.headers.get('If-None-Match') ?? '';
    if (inm.split(',').some((t) => t.trim().replace(/^W\//, '') === `"${meta!.etag}"`)) {
      return new Response(null, { status: 304, headers });
    }
    headers.set('Content-Length', String(meta.size));
    if (req.method === 'HEAD') return new Response(null, { headers });

    const { results } = await db.prepare('SELECT data FROM photo_chunk WHERE slot = ? ORDER BY idx').bind(key).all<{ data: ArrayBuffer | number[] }>();
    const body = new Uint8Array(meta.size);
    let offset = 0;
    for (const r of results) {
      const part = new Uint8Array(r.data);
      body.set(part, offset);
      offset += part.byteLength;
    }
    if (results.length !== meta.chunks || offset !== meta.size) throw new Error(`photo ${key} chunks broken`);
    return new Response(body, { headers });
  } catch (e) {
    // DB 문제로 사진이 안 나오는 일은 없게: 기본 파일로
    console.error(e);
    return fallback();
  }
}

export const toDto = (r: PhotoRow) => ({
  slot: r.slot,
  contentType: r.content_type,
  size: r.size,
  width: r.width,
  height: r.height,
  version: r.etag,
  updatedAt: r.updated_at,
});

export async function listPhotos(req: Request, env: Env) {
  await assertAdmin(req, env);
  const db = await getDb(env);
  const { results } = await db.prepare('SELECT * FROM photo').all<PhotoRow>();
  const byKey = new Map(results.map((r) => [r.slot, r]));
  return ok({
    maxBytes: MAX_PHOTO_BYTES,
    items: PHOTO_SLOTS.map((s) => {
      const r = byKey.get(s.key);
      return { ...s, uploaded: r ? toDto(r) : null };
    }),
  });
}

/** 확장자가 아니라 파일 앞부분(매직 넘버)으로 실제 이미지 형식을 확인한다 */
function sniff(b: Uint8Array): string | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 12 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b.length > 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

const dim = (v: string | null) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n < 20000 ? n : null;
};

function slotOf(key: string) {
  const slot = BY_KEY.get(key);
  if (!slot) throw new HttpError(404, { code: 'PHOTO_SLOT_NOT_FOUND', message: '없는 사진칸입니다.' });
  return slot;
}

export async function putPhoto(req: Request, env: Env, key: string) {
  await assertAdmin(req, env);
  const slot = slotOf(key);
  const uploaded = await storePhoto(req, env, slot.key);
  return ok({ ...slot, uploaded });
}

/** 요청 본문(사진 바이트)을 검사해 photo/photo_chunk 의 key 로 저장한다. 관리자 확인은 부르는 쪽에서 */
export async function storePhoto(req: Request, env: Env, key: string) {
  const declared = Number(req.headers.get('Content-Length') ?? '0');
  if (declared > MAX_PHOTO_BYTES) throw new HttpError(413, { code: 'PAYLOAD_TOO_LARGE', message: '사진이 너무 큽니다.' });
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.byteLength === 0) throw new HttpError(400, { code: 'EMPTY_BODY', message: '사진 파일이 비어 있습니다.' });
  if (bytes.byteLength > MAX_PHOTO_BYTES) throw new HttpError(413, { code: 'PAYLOAD_TOO_LARGE', message: '사진이 너무 큽니다.' });
  const type = sniff(bytes);
  if (!type) throw new HttpError(415, { code: 'UNSUPPORTED_IMAGE', message: 'JPG·PNG·WEBP 사진만 올릴 수 있습니다.' });

  const db = await getDb(env);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const etag = [...digest.subarray(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const now = new Date().toISOString();
  const chunks: Uint8Array[] = [];
  for (let i = 0; i < bytes.byteLength; i += CHUNK) chunks.push(bytes.slice(i, i + CHUNK));

  // batch = 한 트랜잭션. 중간에 실패하면 예전 사진이 그대로 남는다
  await db.batch([
    db.prepare('DELETE FROM photo_chunk WHERE slot = ?').bind(key),
    ...chunks.map((c, i) => db.prepare('INSERT INTO photo_chunk (slot, idx, data) VALUES (?, ?, ?)').bind(key, i, c)),
    db
      .prepare(
        `INSERT INTO photo (slot, content_type, size, width, height, chunks, etag, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(slot) DO UPDATE SET content_type = excluded.content_type, size = excluded.size, width = excluded.width,
           height = excluded.height, chunks = excluded.chunks, etag = excluded.etag, updated_at = excluded.updated_at`,
      )
      .bind(key, type, bytes.byteLength, dim(req.headers.get('X-Image-Width')), dim(req.headers.get('X-Image-Height')), chunks.length, etag, now),
  ]);
  const row = await db.prepare('SELECT * FROM photo WHERE slot = ?').bind(key).first<PhotoRow>();
  return toDto(row!);
}

/** photo/photo_chunk 에서 key 들을 지운다 (한 트랜잭션) */
export async function removePhotos(env: Env, keys: string[]) {
  if (keys.length === 0) return;
  const db = await getDb(env);
  await db.batch(keys.flatMap((k) => [db.prepare('DELETE FROM photo_chunk WHERE slot = ?').bind(k), db.prepare('DELETE FROM photo WHERE slot = ?').bind(k)]));
}

export async function deletePhoto(req: Request, env: Env, key: string) {
  await assertAdmin(req, env);
  const slot = slotOf(key);
  await removePhotos(env, [slot.key]);
  return ok({ ...slot, uploaded: null });
}
