import { describe, expect, it } from 'vitest';
import { sanitizeText, validateGuestbook, validateRsvp, type RsvpFormValues } from './validation';

const base: RsvpFormValues = { side: 'groom', name: '홍길동', attending: true, companions: 1, meal: 'yes', shuttleUse: false, shuttleRegion: null, message: '' };

describe('validation', () => {
  it('정상 RSVP', () => expect(validateRsvp(base, 5)).toEqual({}));
  it('필수값 누락', () => {
    const e = validateRsvp({ ...base, side: null, name: '  ', attending: null }, 5);
    expect(Object.keys(e).sort()).toEqual(['attending', 'name', 'side']);
  });
  it('참석 시 식사 필수 / 불참 시 불필요', () => {
    expect(validateRsvp({ ...base, meal: null }, 5).meal).toBeDefined();
    expect(validateRsvp({ ...base, attending: false, meal: null }, 5)).toEqual({});
  });
  it('셔틀 이용을 고르면 지역이 필요하고, 미이용(기본)이면 필요 없다', () => {
    expect(validateRsvp(base, 5).shuttleRegion).toBeUndefined();
    expect(validateRsvp({ ...base, shuttleUse: true }, 5).shuttleRegion).toBeDefined();
    expect(validateRsvp({ ...base, shuttleUse: true, shuttleRegion: 'yeouido' }, 5)).toEqual({});
    // 식사와 별개: 식사를 안 해도 셔틀 이용 가능
    expect(validateRsvp({ ...base, meal: 'no', shuttleUse: true, shuttleRegion: 'iksan' }, 5)).toEqual({});
  });
  it('동반 인원 범위', () => {
    expect(validateRsvp({ ...base, companions: 6 }, 5).companions).toBeDefined();
  });
  it('방명록', () => {
    expect(validateGuestbook({ name: '', message: '', password: '1234' })).toHaveProperty('name');
    expect(validateGuestbook({ name: 'a', message: 'x'.repeat(301), password: '1234' })).toHaveProperty('message');
    expect(validateGuestbook({ name: 'a', message: 'b', password: '123' })).toHaveProperty('password');
    expect(validateGuestbook({ name: 'a', message: 'https://spam.example', password: '1234' })).toHaveProperty('message');
    expect(validateGuestbook({ name: 'a', message: 'b', password: '1234' })).toEqual({});
  });
  it('제어문자 제거 + 길이 제한', () => {
    expect(sanitizeText(' a\u0000b\u0007c ', 10)).toBe('abc');
    expect(sanitizeText('가나다라', 2)).toBe('가나');
  });
});
