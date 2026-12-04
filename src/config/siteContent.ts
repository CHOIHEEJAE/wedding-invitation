import type { BankAccount, Side, TransportBlock, WeddingConfig } from '../types/wedding';

/**
 * 관리자 페이지(/admin/)에서 고치는 값: 연락처 · 계좌 · 셔틀버스.
 * D1 에 저장된 값이 있으면 그 값을, 없으면 wedding.config.ts 값을 쓴다.
 * 이 파일은 프론트와 Worker 가 함께 쓴다 (DOM·Workers 전용 API 사용 금지).
 */

/** 관리자에서 한 번도 저장하지 않았을 때의 셔틀 출발 지역 (관리자에서 추가·삭제 가능) */
export const DEFAULT_SHUTTLE_REGIONS = ['익산', '여의도', '기흥'] as const;
/** RSVP 에 '셔틀 미이용'으로 저장되는 값. 지역 이름으로 쓸 수 없다 */
export const SHUTTLE_NONE = '미이용';
/** 셔틀 출발 지역 최대 개수 */
export const MAX_SHUTTLE_STOPS = 10;

export interface ContactPhones {
  /** 신랑/신부 본인 */
  self: string;
  father: string;
  mother: string;
}

export interface ShuttleStop {
  /** 출발 지역 이름 (예: 익산). 참석 여부(RSVP)의 탑승 지역 선택지가 된다 */
  region: string;
  /** 예: 오전 8시 30분 */
  time: string;
  /** 예: 익산역 동부광장 */
  place: string;
  /** 비고 (선택) */
  note: string;
}

export interface SiteContent {
  contacts: Record<Side, ContactPhones>;
  /** 관계(relation)·순서는 설정 파일 기준으로 고정, 예금주·은행·계좌번호만 바뀐다 */
  accounts: Record<Side, BankAccount[]>;
  /** 셔틀 출발 지역 목록. 관리자에서 추가·삭제·순서 변경 */
  shuttle: ShuttleStop[];
  /** 카카오톡·링크 공유 미리보기(오픈그래프) 문구. 비우면 설정 파일 문구 */
  share: { title: string; description: string };
}

/** 관리자 입력 글자 수 제한 (Worker 검증·관리자 화면 maxlength 공용) */
export const CONTENT_LIMITS = { holder: 20, bank: 20, number: 30, region: 20, time: 40, place: 60, note: 120, shareTitle: 40, shareDescription: 100 } as const;

const SIDES: Side[] = ['groom', 'bride'];

/** 설정 파일 값으로 만든 기본 내용 */
export function contentFromConfig(c: WeddingConfig): SiteContent {
  const phones = (side: Side): ContactPhones => ({
    self: c[side].phone ?? '',
    father: c[side].father?.phone ?? '',
    mother: c[side].mother?.phone ?? '',
  });
  return {
    contacts: { groom: phones('groom'), bride: phones('bride') },
    accounts: { groom: c.accounts.groom.map((a) => ({ ...a })), bride: c.accounts.bride.map((a) => ({ ...a })) },
    shuttle: DEFAULT_SHUTTLE_REGIONS.map((region) => ({ region, time: '', place: '', note: '' })),
    share: { title: c.share.title, description: c.share.description },
  };
}

const str = (v: unknown) => (typeof v === 'string' ? v : '');

/**
 * 저장된 값(형식이 오래됐거나 일부만 있을 수 있음)을 설정 파일의 틀에 맞춰 채운다.
 * 계좌는 관계(relation)로 짝을 맞추고, 저장값에 없는 칸은 설정값 그대로.
 * 셔틀은 저장된 목록을 그대로 쓴다(관리자에서 추가·삭제). 저장값에 셔틀 목록이 아예 없을 때만 기본 지역.
 */
export function normalizeContent(c: WeddingConfig, stored: unknown): SiteContent {
  const base = contentFromConfig(c);
  if (typeof stored !== 'object' || stored === null) return base;
  const s = stored as Partial<Record<keyof SiteContent, unknown>>;

  const contacts = (s.contacts ?? {}) as Record<string, Record<string, unknown> | undefined>;
  const accounts = (s.accounts ?? {}) as Record<string, unknown>;
  const shuttle = Array.isArray(s.shuttle) ? (s.shuttle as Record<string, unknown>[]) : null;

  for (const side of SIDES) {
    const p = contacts[side];
    if (p && typeof p === 'object') {
      for (const k of ['self', 'father', 'mother'] as const) if (typeof p[k] === 'string') base.contacts[side][k] = p[k] as string;
    }
    const list = Array.isArray(accounts[side]) ? (accounts[side] as Record<string, unknown>[]) : [];
    base.accounts[side] = base.accounts[side].map((a) => {
      const hit = list.find((x) => x && x.relation === a.relation);
      return hit ? { relation: a.relation, holder: str(hit.holder), bank: str(hit.bank), number: str(hit.number) } : a;
    });
  }
  const share = (s.share ?? {}) as Record<string, unknown>;
  if (typeof share.title === 'string' && share.title.trim()) base.share.title = share.title;
  if (typeof share.description === 'string' && share.description.trim()) base.share.description = share.description;
  if (shuttle) {
    base.shuttle = shuttle
      .filter((x) => x && typeof x === 'object')
      .slice(0, MAX_SHUTTLE_STOPS)
      .map((x) => ({ region: str(x.region), time: str(x.time), place: str(x.place), note: str(x.note) }));
  }
  return base;
}

/** 셔틀 입력값 → 교통편 탭에 그릴 블록. 시간·장소·비고가 모두 빈 지역은 뺀다 */
export function shuttleBlocks(stops: ShuttleStop[]): TransportBlock[] {
  return stops
    .filter((s) => s.time || s.place || s.note)
    .map((s) => ({
      title: `${s.region} 출발`,
      lines: [s.time && `출발 시간: ${s.time}`, s.place && `출발 장소: ${s.place}`, s.note].filter(Boolean) as string[],
      link: s.place ? { label: '출발 장소 지도 보기', url: `https://map.kakao.com/link/search/${s.place}` } : undefined,
    }));
}

/** 설정에 관리자 입력값을 덮어쓴 새 설정 (원본은 바꾸지 않는다) */
export function applyContent(c: WeddingConfig, content: SiteContent): WeddingConfig {
  const person = (side: Side) => {
    const p = c[side];
    const ph = content.contacts[side];
    return {
      ...p,
      phone: ph.self,
      father: p.father && { ...p.father, phone: ph.father },
      mother: p.mother && { ...p.mother, phone: ph.mother },
    };
  };
  const blocks = shuttleBlocks(content.shuttle);
  const regions = content.shuttle.map((s) => s.region).filter(Boolean);
  return {
    ...c,
    share: { ...c.share, title: content.share.title, description: content.share.description },
    groom: person('groom'),
    bride: person('bride'),
    accounts: content.accounts,
    transport: {
      ...c.transport,
      // 셔틀을 하나도 입력하지 않았으면 설정 파일 내용(현재는 비어 있어 '확정되는 대로 안내' 문구) 유지
      shuttle: { ...c.transport.shuttle, blocks: blocks.length > 0 ? blocks : c.transport.shuttle.blocks, regions },
    },
  };
}
