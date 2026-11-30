import { describe, expect, it } from 'vitest';
import { buildMonthGrid, daysUntil, formatDday, formatKoreanTime, getZonedParts } from './date';

const TZ = 'Asia/Seoul';
const wedding = new Date('2027-04-17T12:30:00+09:00');

describe('date utils', () => {
  it('KST 기준 날짜 파츠', () => {
    const p = getZonedParts(wedding, TZ);
    expect(p).toMatchObject({ year: 2027, month: 4, day: 17, hour: 12, minute: 30, weekday: 6 });
  });

  it('D-Day 는 시각이 아닌 한국 달력 날짜 기준', () => {
    // 전날 23:59 KST → D-1
    expect(daysUntil(wedding, new Date('2027-04-16T23:59:00+09:00'), TZ)).toBe(1);
    // 당일 00:01 KST → D-Day
    expect(daysUntil(wedding, new Date('2027-04-17T00:01:00+09:00'), TZ)).toBe(0);
    // UTC 로는 16일이지만 KST 로는 17일 → D-Day
    expect(daysUntil(wedding, new Date('2027-04-16T16:00:00Z'), TZ)).toBe(0);
    expect(daysUntil(wedding, new Date('2027-04-20T10:00:00+09:00'), TZ)).toBe(-3);
  });

  it('D-Day 표기', () => {
    expect(formatDday(10)).toBe('D-10');
    expect(formatDday(0)).toBe('D-Day');
    expect(formatDday(-2)).toBe('D+2');
  });

  it('오전/오후 시간 표기', () => {
    expect(formatKoreanTime({ year: 0, month: 1, day: 1, hour: 12, minute: 30, weekday: 0 })).toBe('오후 12시 30분');
    expect(formatKoreanTime({ year: 0, month: 1, day: 1, hour: 0, minute: 0, weekday: 0 })).toBe('오전 12시');
    expect(formatKoreanTime({ year: 0, month: 1, day: 1, hour: 15, minute: 0, weekday: 0 })).toBe('오후 3시');
  });

  it('월간 달력 그리드 (2027년 4월은 목요일 시작, 30일)', () => {
    const weeks = buildMonthGrid(2027, 4);
    expect(weeks[0].slice(0, 5)).toEqual([null, null, null, null, 1]);
    expect(weeks.flat().filter(Boolean)).toHaveLength(30);
    weeks.forEach((w) => expect(w).toHaveLength(7));
  });
});
