import { describe, expect, it } from 'vitest';
import { buildIcs, escapeIcsText, googleCalendarUrl, toIcsUtc } from './calendar';

const event = {
  title: '최희재 ♥ 이혜진 결혼식',
  start: new Date('2027-04-17T12:30:00+09:00'),
  durationMinutes: 90,
  location: '예원당 웨딩홀, 3층; 연지홀',
  description: '첫 줄\n둘째 줄',
};

describe('calendar', () => {
  it('UTC 변환', () => {
    expect(toIcsUtc(event.start)).toBe('20270417T033000Z');
  });

  it('ICS 텍스트 이스케이프', () => {
    expect(escapeIcsText('a,b;c\nd\\')).toBe('a\\,b\;c\\nd\\\\');
  });

  it('ICS 본문', () => {
    const ics = buildIcs(event, new Date('2026-01-01T00:00:00Z'));
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART:20270417T033000Z');
    expect(ics).toContain('DTEND:20270417T050000Z');
    expect(ics).toContain('LOCATION:예원당 웨딩홀\\, 3층\; 연지홀');
    expect(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });

  it('Google Calendar 링크', () => {
    const url = new URL(googleCalendarUrl(event));
    expect(url.searchParams.get('action')).toBe('TEMPLATE');
    expect(url.searchParams.get('dates')).toBe('20270417T033000Z/20270417T050000Z');
  });
});
