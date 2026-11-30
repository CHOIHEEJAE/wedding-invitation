import { Hand, MapPin, Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { env } from '../../config/env';
import { loadKakaoMaps } from '../../hooks/useKakaoSdk';
import { useInViewOnce } from '../../hooks/useInViewOnce';
import type { Venue } from '../../types/wedding';
import { cn } from '../../utils/cn';
import { DecorImage } from '../decorations/DecorImage';

type Status = 'idle' | 'loading' | 'ready' | 'error' | 'no-key';

type SearchFn = (query: string, cb: (result: { x: string; y: string }[], status: string) => void) => void;

function searchOne(search: SearchFn, query: string, ok: string): Promise<{ lat: number; lng: number } | null> {
  if (!query) return Promise.resolve(null);
  return new Promise((resolve) => {
    search(query, (result, status) => {
      const first = status === ok ? result[0] : undefined;
      resolve(first ? { lat: Number(first.y), lng: Number(first.x) } : null);
    });
  });
}

/** 좌표가 설정돼 있으면 그대로, 없으면 도로명 주소 → 지번 주소 → 내비 검색어(장소 검색) 순으로 찾는다. */
async function resolveCoords(maps: KakaoMapsNamespace, venue: Venue): Promise<{ lat: number; lng: number }> {
  if (venue.lat != null && venue.lng != null) return { lat: venue.lat, lng: venue.lng };
  const { Geocoder, Places, Status } = maps.services;
  const geocoder = new Geocoder();
  const places = new Places();
  const addr = (q: string) => searchOne(geocoder.addressSearch.bind(geocoder), q, Status.OK);
  const found =
    (await addr(venue.roadAddress)) ??
    (await addr(venue.jibunAddress)) ??
    (await searchOne(places.keywordSearch.bind(places), venue.navigationKeyword || venue.name, Status.OK));
  if (!found) throw new Error('VENUE_NOT_FOUND');
  return found;
}

/**
 * 카카오 지도
 * - 화면 근처에 왔을 때 SDK 지연 로딩
 * - 기본은 드래그/줌 잠금 → 페이지 스크롤을 방해하지 않음. '지도 조작하기'를 눌러야 이동 가능
 * - 확대/축소 버튼은 항상 사용 가능
 * - API 키가 없거나 로딩 실패 시 대체 UI
 */
export function KakaoMap({ venue }: { venue: Venue }) {
  const [wrapRef, inView] = useInViewOnce<HTMLDivElement>('300px');
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<KakaoMap | null>(null);
  const [status, setStatus] = useState<Status>(env.kakaoJsKey ? 'idle' : 'no-key');
  const [interactive, setInteractive] = useState(false);

  const startedRef = useRef(false);

  useEffect(() => {
    // 최초 1회만 로딩. status 를 의존성에 넣으면 setStatus('loading') 직후 cleanup 이 돌아
    // 로딩 결과가 버려지므로(지도가 영영 뜨지 않음) ref 로 중복 실행만 막는다.
    if (!inView || !env.kakaoJsKey || startedRef.current) return;
    startedRef.current = true;
    let cancelled = false;
    setStatus('loading');
    loadKakaoMaps()
      .then(async (maps) => {
        const coords = await resolveCoords(maps, venue);
        if (cancelled || !mapEl.current) return;
        const center = new maps.LatLng(coords.lat, coords.lng);
        const map = new maps.Map(mapEl.current, { center, level: 4, draggable: false, scrollwheel: false, disableDoubleClickZoom: true });
        map.setZoomable(false);
        new maps.Marker({ position: center, map });
        const label = document.createElement('div');
        label.className = 'rounded-full bg-crimson px-3 py-1 text-[12px] text-white shadow-md';
        label.textContent = venue.name;
        new maps.CustomOverlay({ position: center, content: label, yAnchor: 2.6, map });
        mapRef.current = map;
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
      startedRef.current = false;
    };
  }, [inView, venue]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setDraggable(interactive);
    map.setZoomable(interactive);
  }, [interactive]);

  const zoom = (delta: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.setLevel(Math.min(14, Math.max(1, map.getLevel() + delta)), { animate: true });
  };

  return (
    <div ref={wrapRef} className="gold-frame relative overflow-hidden p-1.5">
      <div className="relative aspect-[4/3] overflow-hidden bg-hanji-deep">
        <div ref={mapEl} className="absolute inset-0" aria-label={`${venue.name} 위치 지도`} role="application" />

        {status === 'ready' && (
          <>
            <div className="absolute right-2 top-2 z-10 flex flex-col overflow-hidden rounded-lg border border-hanji-deep bg-white/95 shadow">
              <button type="button" aria-label="지도 확대" onClick={() => zoom(-1)} className="flex h-10 w-10 items-center justify-center text-ink active:bg-hanji">
                <Plus size={18} strokeWidth={1.5} />
              </button>
              <div className="h-px bg-hanji-deep" />
              <button type="button" aria-label="지도 축소" onClick={() => zoom(1)} className="flex h-10 w-10 items-center justify-center text-ink active:bg-hanji">
                <Minus size={18} strokeWidth={1.5} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setInteractive((v) => !v)}
              aria-pressed={interactive}
              className={cn(
                'absolute bottom-2 left-2 z-10 flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[12px] shadow transition active:scale-95',
                interactive ? 'bg-pine text-white' : 'bg-white/95 text-ink',
              )}
            >
              <Hand size={14} strokeWidth={1.5} />
              {interactive ? '지도 고정하기' : '지도 움직이기'}
            </button>
          </>
        )}

        {status === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center text-[13px] text-ink-soft">
            <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-gold border-t-transparent" />
            지도를 불러오는 중
          </div>
        )}

        {(status === 'no-key' || status === 'error') && (
          <div className="bg-paper-light absolute inset-0 isolate flex flex-col items-center justify-center px-6 text-center">
            <DecorImage name="ink-footer" className="-bottom-[2%] left-0 w-full opacity-70" />
            <MapPin size={28} strokeWidth={1.3} className="relative text-crimson" />
            <p className="relative mt-3 font-serif text-[16px] text-ink">{venue.name}</p>
            <p className="relative mt-1 text-[12px] leading-relaxed text-ink-soft">
              {status === 'no-key' ? '지도를 표시하려면 카카오 API 키 설정이 필요합니다.' : '지도를 불러오지 못했습니다.'}
              <br />
              아래 지도 앱 버튼으로 길찾기를 이용해 주세요.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
