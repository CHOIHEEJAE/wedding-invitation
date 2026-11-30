/**
 * 날짜 유틸. 예식일은 항상 config.timeZone(기본 Asia/Seoul) 기준 '달력 날짜'로 계산한다.
 * → 해외에서 접속해도 D-Day 와 달력 강조일이 한국 날짜 기준으로 일관되게 표시된다.
 */

export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number;
  minute: number;
  weekday: number; // 0(일)-6(토)
}

const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export function getZonedParts(date: Date, timeZone: string): DateParts {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    weekday: 'short',
    hourCycle: 'h23',
  });
  const map: Record<string, string> = {};
  for (const p of fmt.formatToParts(date)) map[p.type] = p.value;
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour) % 24,
    minute: Number(map.minute),
    weekday: WEEKDAY_INDEX[map.weekday] ?? 0,
  };
}

const dayNumber = (p: Pick<DateParts, 'year' | 'month' | 'day'>) => Date.UTC(p.year, p.month - 1, p.day) / 86_400_000;

/** 예식일까지 남은 일수. 0 = 당일, 음수 = 지난 날 */
export function daysUntil(target: Date, now: Date, timeZone: string): number {
  return Math.round(dayNumber(getZonedParts(target, timeZone)) - dayNumber(getZonedParts(now, timeZone)));
}

export function formatDday(days: number): string {
  if (days === 0) return 'D-Day';
  return days > 0 ? `D-${days}` : `D+${Math.abs(days)}`;
}

export const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];
export const WEEKDAYS_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export function formatKoreanDate(p: DateParts): string {
  return `${p.year}년 ${p.month}월 ${p.day}일 ${WEEKDAYS_KO[p.weekday]}요일`;
}

export function formatKoreanTime(p: DateParts): string {
  const period = p.hour < 12 ? '오전' : '오후';
  const h = p.hour % 12 === 0 ? 12 : p.hour % 12;
  return `${period} ${h}시${p.minute ? ` ${p.minute}분` : ''}`;
}

export function formatDotDate(p: DateParts): string {
  return `${p.year}. ${String(p.month).padStart(2, '0')}. ${String(p.day).padStart(2, '0')}`;
}

/** 월간 달력 그리드 (주 단위 배열, 빈칸은 null) */
export function buildMonthGrid(year: number, month: number): (number | null)[][] {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** 방명록 작성일 표시용 */
export function formatShortDate(iso: string, timeZone: string): string {
  const p = getZonedParts(new Date(iso), timeZone);
  return `${p.year}.${String(p.month).padStart(2, '0')}.${String(p.day).padStart(2, '0')}`;
}
