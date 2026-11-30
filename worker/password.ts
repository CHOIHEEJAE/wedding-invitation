/**
 * 방명록 비밀번호 해시 (PBKDF2-SHA256 + 글마다 다른 소금값).
 * 저장 형식: pbkdf2$<반복 횟수>$<salt base64url>$<hash base64url>
 *
 * 왜 SHA-256 한 번이 아니라 PBKDF2 인가:
 *  - 하객 비밀번호는 "1234" 처럼 짧은 경우가 많아, 단순 해시는 DB 가 유출되면 사전 대입으로 금방 풀린다.
 *  - PBKDF2 는 해시를 수천 번 반복해 대입 비용을 키우고, 소금값으로 같은 비밀번호도 다른 해시가 되게 한다.
 * 반복 횟수: Workers 무료 플랜의 요청당 CPU 시간(10ms)을 넘기지 않도록 낮게 잡았다.
 *  (방명록 삭제용 비밀번호라 이 정도로 충분하다고 판단. 형식에 횟수를 넣어 두었으니 나중에 올려도 기존 해시는 그대로 검증된다.)
 */
const ITERATIONS = 10_000;
const enc = new TextEncoder();

const b64url = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function derive(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITERATIONS}$${b64url(salt)}$${b64url(await derive(password, salt, ITERATIONS))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, iter, salt, hash] = stored.split('$');
  const iterations = Number(iter);
  if (algo !== 'pbkdf2' || !Number.isInteger(iterations) || iterations < 1 || !salt || !hash) return false;
  const expected = fromB64url(hash);
  const actual = new Uint8Array(await derive(password, fromB64url(salt), iterations));
  // 상수 시간 비교 (길이가 다르면 바로 false — 길이는 비밀이 아님)
  return actual.byteLength === expected.byteLength && crypto.subtle.timingSafeEqual(actual, expected);
}
