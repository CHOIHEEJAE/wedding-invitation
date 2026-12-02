/**
 * 외부 지도 앱 길찾기 연결.
 * - 카카오맵: 공식 웹 링크(map.kakao.com/link/to)가 앱 설치 시 앱으로, 미설치 시 웹으로 열린다.
 * - 네이버지도: 모바일은 nmap:// 스킴 시도 → 실패 시 웹 검색 페이지.
 * - 티맵: 웹 길찾기가 없어 모바일에서 tmap:// 스킴 시도 → 실패 시 스토어 페이지.
 * 출발지는 각 앱이 현재 위치로 자동 설정한다. (경로 데이터를 직접 만들지 않음)
 * 좌표가 없으면 길찾기 대신 각 앱의 장소 검색 화면을 연다. (검색 결과에서 길찾기 1번 더 누르면 됨)
 */

export interface MapTarget {
  name: string;
  lat?: number;
  lng?: number;
}

const hasCoords = (t: MapTarget): t is MapTarget & { lat: number; lng: number } => t.lat != null && t.lng != null;

export type Platform = 'ios' | 'android' | 'desktop';

export function detectPlatform(ua: string = typeof navigator !== 'undefined' ? navigator.userAgent : ''): Platform {
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && typeof document !== 'undefined' && 'ontouchend' in document)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

export function kakaoMapLinks(t: MapTarget) {
  const name = encodeURIComponent(t.name);
  if (!hasCoords(t)) {
    const search = `https://map.kakao.com/link/search/${name}`;
    return { route: search, view: search };
  }
  return {
    route: `https://map.kakao.com/link/to/${name},${t.lat},${t.lng}`,
    view: `https://map.kakao.com/link/map/${name},${t.lat},${t.lng}`,
  };
}

/**
 * 카카오맵 대중교통 길찾기 결과를 바로 연다. (공식 URL 패턴: /link/by/traffic/출발지,위도,경도/도착지,위도,경도)
 * 모바일 브라우저에서도 카카오맵 웹 길찾기가 열리고, 앱이 있으면 화면에서 앱으로 이어 볼 수 있다.
 */
export function kakaoTransitLink(from: Required<MapTarget>, to: Required<MapTarget>) {
  const p = (t: Required<MapTarget>) => `${encodeURIComponent(t.name)},${t.lat},${t.lng}`;
  return `https://map.kakao.com/link/by/traffic/${p(from)}/${p(to)}`;
}

export function naverMapLinks(t: MapTarget, appName: string) {
  const name = encodeURIComponent(t.name);
  if (!hasCoords(t)) {
    return {
      app: `nmap://search?query=${name}&appname=${encodeURIComponent(appName)}`,
      web: `https://map.naver.com/p/search/${name}`,
    };
  }
  return {
    app: `nmap://route/public?dlat=${t.lat}&dlng=${t.lng}&dname=${name}&appname=${encodeURIComponent(appName)}`,
    web: `https://map.naver.com/p/search/${name}`,
  };
}

export function tmapLinks(t: MapTarget) {
  return {
    app: hasCoords(t)
      ? `tmap://route?goalname=${encodeURIComponent(t.name)}&goalx=${t.lng}&goaly=${t.lat}`
      : `tmap://search?name=${encodeURIComponent(t.name)}`,
    // 스토어 ID 는 배포 전 실제 링크로 한 번 확인 권장
    ios: 'https://apps.apple.com/kr/app/id431589174',
    android: 'https://play.google.com/store/apps/details?id=com.skt.tmap.ku',
  };
}

/**
 * 앱 스킴을 시도하고, 일정 시간 안에 페이지가 숨겨지지 않으면(=앱이 열리지 않으면) fallback 으로 이동.
 * 브라우저 정책상 앱 설치 여부를 직접 알 수 없으므로 visibilitychange 로 추정한다.
 */
export function openAppWithFallback(appUrl: string, fallbackUrl: string, timeout = 1500): void {
  let hidden = false;
  const onVisibility = () => {
    if (document.hidden) hidden = true;
  };
  document.addEventListener('visibilitychange', onVisibility);
  window.location.href = appUrl;
  window.setTimeout(() => {
    document.removeEventListener('visibilitychange', onVisibility);
    if (!hidden) window.location.href = fallbackUrl;
  }, timeout);
}
