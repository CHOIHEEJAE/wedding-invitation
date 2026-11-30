import { useEffect, useState } from 'react';

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calc(target: number): Countdown {
  const diff = target - Date.now();
  const abs = Math.max(0, diff);
  return {
    days: Math.floor(abs / 86_400_000),
    hours: Math.floor((abs / 3_600_000) % 24),
    minutes: Math.floor((abs / 60_000) % 60),
    seconds: Math.floor((abs / 1000) % 60),
    isPast: diff <= 0,
  };
}

export function useCountdown(target: Date, enabled = true): Countdown {
  const t = target.getTime();
  const [state, setState] = useState(() => calc(t));
  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => setState(calc(t)), 1000);
    return () => window.clearInterval(id);
  }, [t, enabled]);
  return state;
}
