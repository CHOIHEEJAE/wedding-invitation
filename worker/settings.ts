import { assertAdmin } from './admin';
import { getDb } from './db';
import type { Env } from './env';
import { HttpError, ok, readJson } from './http';

/**
 * 청첩장 공개 스위치.
 *  GET /api/v1/admin/settings  → { published, updatedAt }
 *  PUT /api/v1/admin/settings  → { published: boolean }
 * 저장: site_content 테이블의 'settings' 행 (JSON). 저장값이 없으면 공개.
 * 비공개면 링크·QR 로 들어온 방문자에게 '준비 중' 화면만 보여 주고(closedPage), 공개 API·올린 사진도 막는다. /admin/ 은 그대로.
 */

const KEY = 'settings';

export async function loadSettings(env: Env) {
  const db = await getDb(env);
  const row = await db.prepare('SELECT value, updated_at FROM site_content WHERE key = ?').bind(KEY).first<{ value: string; updated_at: string }>();
  let published = true;
  try {
    const v = row ? JSON.parse(row.value) : null;
    if (v && typeof v.published === 'boolean') published = v.published;
  } catch {
    /* 깨진 값이면 공개 */
  }
  return { published, updatedAt: row?.updated_at ?? null };
}

/** 공개 여부. DB 를 못 읽으면 청첩장이 통째로 막히지 않도록 공개로 본다 */
export async function isPublished(env: Env) {
  try {
    return (await loadSettings(env)).published;
  } catch (e) {
    console.error(e);
    return true;
  }
}

/** 비공개일 때 방문자용 API 를 막는다. 관리자 토큰이 있으면 통과 (관리자 화면이 청첩장 내용을 읽을 때) */
export async function assertPublished(req: Request, env: Env) {
  if (await isPublished(env)) return;
  try {
    await assertAdmin(req, env);
  } catch {
    throw new HttpError(403, { code: 'NOT_PUBLISHED', message: '청첩장을 준비하고 있습니다. 조금만 기다려 주세요.' });
  }
}

export async function getSettings(req: Request, env: Env) {
  await assertAdmin(req, env);
  return ok(await loadSettings(env));
}

export async function putSettings(req: Request, env: Env) {
  await assertAdmin(req, env);
  const body = (await readJson(req)) as { published?: unknown } | null;
  if (!body || typeof body.published !== 'boolean') {
    throw new HttpError(400, { code: 'VALIDATION_FAILED', message: '공개 여부(published)를 true/false 로 보내 주세요.' });
  }
  const db = await getDb(env);
  await db
    .prepare(
      `INSERT INTO site_content (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    )
    .bind(KEY, JSON.stringify({ published: body.published }), new Date().toISOString())
    .run();
  return ok(await loadSettings(env));
}

/**
 * 비공개일 때 보여 주는 '준비 중' 화면. 이름·날짜 등 청첩장 내용은 넣지 않는다.
 * 외부 리소스 없이 이 HTML 하나로 그린다 (한지 배경 · 버건디 · 금색 가는 선 = 시네마틱 한옥 톤).
 */
const CLOSED_HTML = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="robots" content="noindex, nofollow, noarchive" />
<meta name="theme-color" content="#131b28" />
<title>모바일 청첩장</title>
<meta property="og:title" content="모바일 청첩장" />
<meta property="og:description" content="청첩장을 준비하고 있습니다." />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<style>
  :root { --night:#131b28; --night2:#1f2c3f; --moon:#f3e6c4; --gold:#b89a6a; --gold-soft:#d9c6a0; --lantern:#ffc47a; }
  * { box-sizing:border-box; }
  html, body { height:100%; margin:0; }
  body {
    display:flex; align-items:center; justify-content:center; padding:24px 16px;
    background: radial-gradient(120% 80% at 50% 10%, var(--night2) 0%, var(--night) 70%);
    color:var(--moon); font-family:"Noto Serif KR","Apple SD Gothic Neo",serif; text-align:center; overflow:hidden;
  }
  .moon { position:fixed; top:12vh; left:50%; width:120px; height:120px; margin-left:-60px; border-radius:50%;
    background:radial-gradient(circle at 40% 40%, #fff6dc 0%, var(--moon) 55%, rgba(243,230,196,0) 72%); opacity:.85; filter:blur(.3px); animation:glow 6s ease-in-out infinite; }
  .card { position:relative; max-width:340px; width:100%; margin-top:14vh; padding:40px 28px 34px; border:1px solid rgba(184,154,106,.55); border-radius:160px 160px 14px 14px;
    background:linear-gradient(180deg, rgba(31,44,63,.65), rgba(19,27,40,.85)); box-shadow:0 0 0 6px rgba(19,27,40,.6), 0 0 0 7px rgba(184,154,106,.25); }
  .eyebrow { font-size:11px; letter-spacing:.4em; color:var(--gold-soft); margin:0 0 18px; }
  h1 { font-size:22px; font-weight:500; margin:0 0 14px; letter-spacing:.06em; line-height:1.5; word-break:keep-all; }
  p { font-size:14px; line-height:1.9; color:rgba(243,230,196,.78); margin:0; word-break:keep-all; }
  .line { width:56px; height:1px; margin:22px auto; background:linear-gradient(90deg, transparent, var(--gold), transparent); }
  .lantern { display:inline-block; width:8px; height:8px; border-radius:50%; background:var(--lantern); box-shadow:0 0 14px 4px rgba(255,196,122,.55); animation:flicker 3s ease-in-out infinite; }
  @keyframes glow { 50% { opacity:.65; } }
  @keyframes flicker { 50% { opacity:.6; box-shadow:0 0 8px 2px rgba(255,196,122,.4); } }
  @media (prefers-reduced-motion: reduce) { .moon, .lantern { animation:none; } }
</style>
</head>
<body>
  <div class="moon" aria-hidden="true"></div>
  <main class="card">
    <p class="eyebrow">INVITATION</p>
    <h1>청첩장을<br />준비하고 있습니다</h1>
    <p>소중한 분들께 전해 드릴 이야기를<br />정성껏 다듬는 중입니다.</p>
    <div class="line" aria-hidden="true"></div>
    <p>조금만 기다려 주세요.</p>
    <p style="margin-top:22px"><span class="lantern" aria-hidden="true"></span></p>
  </main>
</body>
</html>`;

export const closedPage = () =>
  new Response(CLOSED_HTML, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
