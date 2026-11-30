import { weddingConfig } from './wedding.config';
import { env } from './env';
import { formatDotDate, formatKoreanDate, formatKoreanTime, getZonedParts, WEEKDAYS_KO } from '../utils/date';

/** 설정값에서 계산되는 파생 데이터 (여러 섹션에서 공통 사용) */
export const weddingDate = new Date(weddingConfig.dateTime);
export const weddingParts = getZonedParts(weddingDate, weddingConfig.timeZone);

export const weddingText = {
  date: formatKoreanDate(weddingParts),
  time: formatKoreanTime(weddingParts),
  dotDate: formatDotDate(weddingParts),
  weekday: `${WEEKDAYS_KO[weddingParts.weekday]}요일`,
  venueLine: [weddingConfig.venue.name, weddingConfig.venue.floor, weddingConfig.venue.hall].filter(Boolean).join(' '),
};

export function getSiteUrl(): string {
  const configured = weddingConfig.share.siteUrl || env.siteUrl;
  if (configured) return configured.replace(/\/?$/, '/');
  if (typeof window !== 'undefined') return window.location.href.split('#')[0].split('?')[0];
  return '/';
}

/** 세 글자 한국 이름이면 성을 뺀 이름, 그 외는 그대로 (예: 최희재 → 희재) */
export const givenName = (name: string) => (name.length === 3 ? name.slice(1) : name);
