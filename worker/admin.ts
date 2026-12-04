import { loadContent } from './content';
import { getDb } from './db';
import type { Env } from './env';
import { HttpError, ok, safeEqual } from './http';
import { toDto, type RsvpRow } from './rsvp';

/**
 * 관리자 전용 RSVP 조회.
 *  GET /api/v1/admin/rsvp              → { summary, items }
 *  GET /api/v1/admin/rsvp?format=csv   → 엑셀에서 바로 열리는 CSV
 * 인증: Authorization: Bearer <ADMIN_TOKEN>  (Worker 시크릿)
 */
export async function assertAdmin(req: Request, env: Env) {
  if (!env.ADMIN_TOKEN) {
    throw new HttpError(503, { code: 'ADMIN_DISABLED', message: '관리자 토큰(ADMIN_TOKEN)이 설정되지 않았습니다.' });
  }
  const auth = req.headers.get('Authorization') ?? '';
  const given = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!given || !(await safeEqual(given, env.ADMIN_TOKEN))) {
    throw new HttpError(401, { code: 'UNAUTHORIZED', message: '관리자 토큰이 올바르지 않습니다.' }, { 'WWW-Authenticate': 'Bearer' });
  }
}

type Dto = ReturnType<typeof toDto>;

function summarize(items: Dto[], regions: string[]) {
  const side = (s: 'groom' | 'bride') => {
    const list = items.filter((i) => i.side === s);
    const going = list.filter((i) => i.attending);
    return {
      responses: list.length,
      attending: going.length,
      notAttending: list.length - going.length,
      totalGuests: going.reduce((n, i) => n + i.totalCount, 0),
      mealYes: going.filter((i) => i.meal === 'yes').reduce((n, i) => n + i.totalCount, 0),
      mealUndecided: going.filter((i) => i.meal === 'undecided').reduce((n, i) => n + i.totalCount, 0),
    };
  };
  // 셔틀은 지역별 탑승 인원(본인+동반) 합계. 지금 등록된 지역 순서대로, 그 뒤에 지금은 없어진 지역(예전 응답)
  const going = items.filter((i) => i.attending);
  const names = [...new Set([...regions, ...going.map((i) => i.shuttle).filter((r): r is string => Boolean(r))])];
  const shuttle = names.map((region) => {
    const list = going.filter((i) => i.shuttle === region);
    return { region, current: regions.includes(region), responses: list.length, guests: list.reduce((n, i) => n + i.totalCount, 0) };
  });
  const groom = side('groom');
  const bride = side('bride');
  return {
    groom,
    bride,
    shuttle,
    total: {
      responses: groom.responses + bride.responses,
      totalGuests: groom.totalGuests + bride.totalGuests,
      mealYes: groom.mealYes + bride.mealYes,
      mealUndecided: groom.mealUndecided + bride.mealUndecided,
    },
  };
}

const csvCell = (v: unknown) => {
  let s = v === null || v === undefined ? '' : String(v);
  // CSV 인젝션 방지: 엑셀이 수식으로 해석하는 시작 문자를 무력화
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

const MEAL: Record<string, string> = { yes: '예정', no: '안 함', undecided: '미정' };

function toCsv(items: Dto[]) {
  const header = ['구분', '성함', '참석', '동반', '총인원', '식사', '셔틀버스', '메시지', '제출시각', '수정시각'];
  const rows = items.map((i) => [
    i.side === 'groom' ? '신랑측' : '신부측',
    i.name,
    i.attending ? '참석' : '불참',
    i.companionCount,
    i.totalCount,
    i.meal ? MEAL[i.meal] : '',
    i.attending ? (i.shuttle ? `이용(${i.shuttle})` : '미이용') : '',
    i.message ?? '',
    i.createdAt,
    i.updatedAt,
  ]);
  // 엑셀이 UTF-8 한글을 깨지지 않게 읽도록 BOM 을 붙인다
  return '﻿' + [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export async function listRsvp(req: Request, env: Env, params: URLSearchParams) {
  await assertAdmin(req, env);
  const db = await getDb(env);
  const { results } = await db.prepare('SELECT * FROM rsvp ORDER BY created_at DESC').all<RsvpRow>();
  const items = results.map(toDto);

  if (params.get('format') === 'csv') {
    return new Response(toCsv(items), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="rsvp-${new Date().toISOString().slice(0, 10)}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  }
  const { content } = await loadContent(env);
  return ok({ summary: summarize(items, content.shuttle.map((s) => s.region).filter(Boolean)), items });
}
