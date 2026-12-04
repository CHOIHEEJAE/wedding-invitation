import type { Env } from './env';
import { HttpError } from './http';

/**
 * 스키마. 첫 요청 때 한 번 CREATE TABLE IF NOT EXISTS 로 만들어
 * 별도의 마이그레이션 명령 없이도 동작하게 한다. (컬럼을 바꿀 일이 생기면 그때 wrangler d1 migrations 로 전환)
 */
// RSVP 값은 D1 콘솔에서 바로 읽히도록 한글로 저장한다. (API 는 영어 코드 그대로, 변환은 worker/rsvp.ts)
// shuttle 은 탑승 지역 이름 그대로('익산' 등) 또는 '미이용'. 지역은 관리자에서 바뀌므로 CHECK 없이 Worker 가 검증한다.
const RSVP_COLUMNS = `
    id               TEXT PRIMARY KEY,
    side             TEXT    NOT NULL CHECK (side IN ('신랑측', '신부측')),
    name             TEXT    NOT NULL,
    attending        TEXT    NOT NULL CHECK (attending IN ('참석', '불참')),
    companion_count  INTEGER NOT NULL DEFAULT 0,
    total_count      INTEGER NOT NULL DEFAULT 0,
    meal             TEXT    CHECK (meal IN ('예정', '안 함', '미정')),
    shuttle          TEXT    NOT NULL DEFAULT '미이용',
    message          TEXT,
    edit_token_hash  TEXT    NOT NULL,
    ip_hash          TEXT,
    created_at       TEXT    NOT NULL,
    updated_at       TEXT    NOT NULL
`;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS rsvp (${RSVP_COLUMNS})`,
  `CREATE INDEX IF NOT EXISTS idx_rsvp_ip_created ON rsvp (ip_hash, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_rsvp_created ON rsvp (created_at)`,

  // 방명록. 비밀번호는 PBKDF2 해시(소금 포함)만 저장한다.
  `CREATE TABLE IF NOT EXISTS guestbook (
    id             TEXT PRIMARY KEY,
    name           TEXT NOT NULL,
    message        TEXT NOT NULL,
    password_hash  TEXT NOT NULL,
    ip_hash        TEXT,
    created_at     TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_guestbook_created ON guestbook (created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_guestbook_ip_created ON guestbook (ip_hash, created_at)`,

  // 비밀번호 틀린 삭제 시도 기록 (무차별 대입 방지용 레이트 리밋). 오래된 행은 쓰기 때 정리한다.
  `CREATE TABLE IF NOT EXISTS auth_failure (
    ip_hash     TEXT NOT NULL,
    created_at  TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_auth_failure_ip_created ON auth_failure (ip_hash, created_at)`,

  // 관리자 페이지에서 고치는 청첩장 내용(연락처·계좌·셔틀). key 'main' 한 행에 JSON 으로 저장 (worker/content.ts)
  `CREATE TABLE IF NOT EXISTS site_content (
    key         TEXT PRIMARY KEY,
    value       TEXT NOT NULL,
    updated_at  TEXT NOT NULL
  )`,

  // 관리자에서 올린 청첩장 사진 (worker/photos.ts). D1 행 하나는 2MB 까지라 사진 바이트는 조각(photo_chunk)으로 나눠 둔다
  `CREATE TABLE IF NOT EXISTS photo (
    slot          TEXT PRIMARY KEY,
    content_type  TEXT    NOT NULL,
    size          INTEGER NOT NULL,
    width         INTEGER,
    height        INTEGER,
    chunks        INTEGER NOT NULL,
    etag          TEXT    NOT NULL,
    updated_at    TEXT    NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS photo_chunk (
    slot  TEXT    NOT NULL,
    idx   INTEGER NOT NULL,
    data  BLOB    NOT NULL,
    PRIMARY KEY (slot, idx)
  )`,
];

/**
 * 이미 만들어진 테이블에 컬럼을 더하는 마이그레이션.
 * SQLite 의 ALTER TABLE ADD COLUMN 은 IF NOT EXISTS 를 지원하지 않으므로, PRAGMA table_info 로 있는지 먼저 확인한다.
 * (새 DB 는 위 CREATE TABLE 에 이미 컬럼이 있어 건너뛴다)
 */
const COLUMN_MIGRATIONS: { table: string; column: string; ddl: string }[] = [
  // 2026-12-02 셔틀버스 탑승 지역. 영어 코드 시절 테이블에만 해당하고, 아래 한글 변환에서 '미이용' 등으로 바뀐다
  { table: 'rsvp', column: 'shuttle', ddl: `ALTER TABLE rsvp ADD COLUMN shuttle TEXT CHECK (shuttle IN ('iksan', 'yeouido', 'giheung'))` },
];

/**
 * 2026-12-02 RSVP 값을 영어 코드 → 한글로 변환.
 * SQLite 는 CHECK 제약을 바꿀 수 없어 새 테이블에 변환해 복사한 뒤 바꿔 끼운다. D1 batch 는 하나의 트랜잭션이라 중간에 실패하면 전부 되돌아간다.
 */
const RSVP_TO_KOREAN = [
  `DROP TABLE IF EXISTS rsvp_ko`,
  `CREATE TABLE rsvp_ko (${RSVP_COLUMNS})`,
  `INSERT INTO rsvp_ko (id, side, name, attending, companion_count, total_count, meal, shuttle, message, edit_token_hash, ip_hash, created_at, updated_at)
   SELECT id,
          CASE side WHEN 'groom' THEN '신랑측' ELSE '신부측' END,
          name,
          CASE attending WHEN 1 THEN '참석' ELSE '불참' END,
          companion_count, total_count,
          CASE meal WHEN 'yes' THEN '예정' WHEN 'no' THEN '안 함' WHEN 'undecided' THEN '미정' END,
          CASE shuttle WHEN 'iksan' THEN '익산' WHEN 'yeouido' THEN '여의도' WHEN 'giheung' THEN '기흥' ELSE '미이용' END,
          message, edit_token_hash, ip_hash, created_at, updated_at
   FROM rsvp`,
  `DROP TABLE rsvp`,
  `ALTER TABLE rsvp_ko RENAME TO rsvp`,
  `CREATE INDEX IF NOT EXISTS idx_rsvp_ip_created ON rsvp (ip_hash, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_rsvp_created ON rsvp (created_at)`,
];

/** 2026-12-04 셔틀 지역을 관리자에서 추가·삭제하게 되어 shuttle 의 CHECK 제약을 뺀다. 값은 그대로 복사 */
const RSVP_DROP_SHUTTLE_CHECK = [
  `DROP TABLE IF EXISTS rsvp_new`,
  `CREATE TABLE rsvp_new (${RSVP_COLUMNS})`,
  `INSERT INTO rsvp_new (id, side, name, attending, companion_count, total_count, meal, shuttle, message, edit_token_hash, ip_hash, created_at, updated_at)
   SELECT id, side, name, attending, companion_count, total_count, meal, COALESCE(shuttle, '미이용'), message, edit_token_hash, ip_hash, created_at, updated_at
   FROM rsvp`,
  `DROP TABLE rsvp`,
  `ALTER TABLE rsvp_new RENAME TO rsvp`,
  `CREATE INDEX IF NOT EXISTS idx_rsvp_ip_created ON rsvp (ip_hash, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_rsvp_created ON rsvp (created_at)`,
];

async function migrate(db: D1Database) {
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
  for (const m of COLUMN_MIGRATIONS) {
    const { results } = await db.prepare(`PRAGMA table_info(${m.table})`).all<{ name: string }>();
    if (results.some((c) => c.name === m.column)) continue;
    try {
      await db.prepare(m.ddl).run();
    } catch (e) {
      // 동시에 다른 isolate 가 먼저 추가한 경우(duplicate column)는 성공으로 본다
      if (!String(e).includes('duplicate column')) throw e;
    }
  }
  // 예전(영어 코드) 스키마로 만들어진 테이블이면 한글로 변환
  const rsvp = await db.prepare(`SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'rsvp'`).first<{ sql: string }>();
  if (rsvp?.sql.includes("'groom'")) {
    await db.batch(RSVP_TO_KOREAN.map((sql) => db.prepare(sql)));
  } else if (rsvp && /shuttle\s+IN\s*\(/i.test(rsvp.sql)) {
    await db.batch(RSVP_DROP_SHUTTLE_CHECK.map((sql) => db.prepare(sql)));
  }
}

// isolate(Worker 인스턴스) 하나당 한 번만 실행. 실패하면 다음 요청에서 다시 시도한다.
let ready: Promise<void> | null = null;

export async function getDb(env: Env): Promise<D1Database> {
  const db = env.DB;
  if (!db) {
    throw new HttpError(503, { code: 'STORAGE_NOT_CONFIGURED', message: '지금은 응답을 받을 수 없습니다. 잠시 후 다시 시도해 주세요.' });
  }
  ready ??= migrate(db).catch((e) => {
      ready = null;
      throw e;
    });
  await ready;
  return db;
}
