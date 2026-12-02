import type { Env } from './env';
import { HttpError } from './http';

/**
 * 스키마. 첫 요청 때 한 번 CREATE TABLE IF NOT EXISTS 로 만들어
 * 별도의 마이그레이션 명령 없이도 동작하게 한다. (컬럼을 바꿀 일이 생기면 그때 wrangler d1 migrations 로 전환)
 */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS rsvp (
    id               TEXT PRIMARY KEY,
    side             TEXT    NOT NULL CHECK (side IN ('groom', 'bride')),
    name             TEXT    NOT NULL,
    attending        INTEGER NOT NULL CHECK (attending IN (0, 1)),
    companion_count  INTEGER NOT NULL DEFAULT 0,
    total_count      INTEGER NOT NULL DEFAULT 0,
    meal             TEXT    CHECK (meal IN ('yes', 'no', 'undecided')),
    shuttle          TEXT    CHECK (shuttle IN ('iksan', 'yeouido', 'giheung')),
    message          TEXT,
    edit_token_hash  TEXT    NOT NULL,
    ip_hash          TEXT,
    created_at       TEXT    NOT NULL,
    updated_at       TEXT    NOT NULL
  )`,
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
];

/**
 * 이미 만들어진 테이블에 컬럼을 더하는 마이그레이션.
 * SQLite 의 ALTER TABLE ADD COLUMN 은 IF NOT EXISTS 를 지원하지 않으므로, PRAGMA table_info 로 있는지 먼저 확인한다.
 * (새 DB 는 위 CREATE TABLE 에 이미 컬럼이 있어 건너뛴다)
 */
const COLUMN_MIGRATIONS: { table: string; column: string; ddl: string }[] = [
  // 2026-12-02 셔틀버스 탑승 지역 (NULL = 미이용)
  { table: 'rsvp', column: 'shuttle', ddl: `ALTER TABLE rsvp ADD COLUMN shuttle TEXT CHECK (shuttle IN ('iksan', 'yeouido', 'giheung'))` },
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
