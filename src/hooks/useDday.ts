import { useEffect, useState } from 'react';
import { daysUntil } from '../utils/date';

/** 현재 시각 기준 D-Day (자정을 넘기면 자동 갱신) */
export function useDday(target: Date, timeZone: string): number {
  const [days, setDays] = useState(() => daysUntil(target, new Date(), timeZone));
  useEffect(() => {
    const id = window.setInterval(() => setDays(daysUntil(target, new Date(), timeZone)), 60_000);
    return () => window.clearInterval(id);
  }, [target, timeZone]);
  return days;
}
