/**
 * public/ 기준 경로를 배포 base 경로에 맞춰 변환한다.
 * (GitHub Pages 처럼 하위 경로에 배포되어도 이미지가 깨지지 않게)
 */
export function asset(path: string | undefined): string {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/?$/, '/')}${path.replace(/^\.?\//, '')}`;
}

/** 공유/OG 용 절대 URL */
export function absoluteUrl(path: string, siteUrl: string): string {
  if (/^https?:/.test(path)) return path;
  return new URL(path.replace(/^\.?\//, ''), siteUrl.replace(/\/?$/, '/')).toString();
}
