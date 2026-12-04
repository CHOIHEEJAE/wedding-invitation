/**
 * 글자 수 (서버와 같은 기준: 유니코드 코드 포인트 단위).
 * 이모지 😊 는 String.length 로는 2 지만 여기서는 1 로 센다. → 서버 검증과 숫자가 어긋나지 않는다.
 */
export function charLength(input: string): number {
  return [...input].length;
}

/** 코드 포인트 단위로 자르기 (이모지를 반쪽으로 잘라 깨진 글자가 생기지 않게) */
export function clipChars(input: string, maxLength: number): string {
  const chars = [...input];
  return chars.length > maxLength ? chars.slice(0, maxLength).join('') : input;
}

/** 사용자 입력 정리: 제어문자 제거 + 앞뒤 공백 제거 + 길이 제한 */
export function sanitizeText(input: string, maxLength: number): string {
  // eslint-disable-next-line no-control-regex
  return clipChars(input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim(), maxLength);
}

export const LIMITS = {
  name: 20,
  rsvpMessage: 200,
  guestbookMessage: 300,
  guestbookPasswordMin: 4,
  guestbookPasswordMax: 20,
} as const;

export interface RsvpFormValues {
  side: 'groom' | 'bride' | null;
  name: string;
  attending: boolean | null;
  companions: number;
  meal: 'yes' | 'no' | 'undecided' | null;
  /** 셔틀버스 이용 여부 (기본 미이용) */
  shuttleUse: boolean;
  /** 탑승 지역 이름 (관리자에서 정한 출발 지역) */
  shuttleRegion: string | null;
  message: string;
}

export type RsvpErrors = Partial<Record<'side' | 'name' | 'attending' | 'meal' | 'companions' | 'shuttleRegion', string>>;

export function validateRsvp(v: RsvpFormValues, maxCompanions: number): RsvpErrors {
  const errors: RsvpErrors = {};
  if (!v.side) errors.side = '신랑 측 / 신부 측을 선택해 주세요.';
  const name = v.name.trim();
  if (!name) errors.name = '성함을 입력해 주세요.';
  else if (charLength(name) > LIMITS.name) errors.name = `성함은 ${LIMITS.name}자 이내로 입력해 주세요.`;
  if (v.attending === null) errors.attending = '참석 여부를 선택해 주세요.';
  if (v.attending) {
    if (!v.meal) errors.meal = '식사 여부를 선택해 주세요.';
    if (v.companions < 0 || v.companions > maxCompanions || !Number.isInteger(v.companions))
      errors.companions = `동반 인원은 0~${maxCompanions}명까지 가능합니다.`;
    if (v.shuttleUse && !v.shuttleRegion) errors.shuttleRegion = '셔틀버스 탑승 지역을 선택해 주세요.';
  }
  return errors;
}

export interface GuestbookFormValues {
  name: string;
  message: string;
  password: string;
}

export function validateGuestbook(v: GuestbookFormValues): Partial<Record<keyof GuestbookFormValues, string>> {
  const errors: Partial<Record<keyof GuestbookFormValues, string>> = {};
  const name = v.name.trim();
  const message = v.message.trim();
  if (!name) errors.name = '이름을 입력해 주세요.';
  else if (charLength(name) > LIMITS.name) errors.name = `이름은 ${LIMITS.name}자 이내로 입력해 주세요.`;
  if (!message) errors.message = '축하 메시지를 입력해 주세요.';
  else if (charLength(message) > LIMITS.guestbookMessage) errors.message = `메시지는 ${LIMITS.guestbookMessage}자 이내로 입력해 주세요.`;
  else if (/(https?:\/\/|www\.)/i.test(message)) errors.message = '링크는 남길 수 없습니다.';
  const pw = [...v.password].length;
  if (pw < LIMITS.guestbookPasswordMin || pw > LIMITS.guestbookPasswordMax)
    errors.password = `비밀번호는 ${LIMITS.guestbookPasswordMin}~${LIMITS.guestbookPasswordMax}자로 입력해 주세요.`;
  return errors;
}
