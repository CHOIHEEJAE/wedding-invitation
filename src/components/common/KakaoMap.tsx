import { Hand, MapPin, Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { env } from '../../config/env';
import { loadKakaoMaps } from '../../hooks/useKakaoSdk';
import { useInViewOnce } from '../../hooks/useInViewOnce';
import type { Venue } from '../../types/wedding';
import { cn } from '../../utils/cn';
import { DecorImage } from '../decorations/DecorImage';

/** 예식장 외에 함께 표시할 장소 (관광지/음식 탭) */
export interface MapPlace {
  name: string;
  lat: number;
  lng: number;
}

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
const PIN_BASE =
  'flex h-7 min-w-7 items-center justify-center rounded-full border-2 px-1 font-serif text-[12px] leading-none shadow-md transition-transform';
const PIN_IDLE = 'border-white bg-pine text-white';
const PIN_ACTIVE = 'scale-125 border-white bg-crimson text-white';

interface KakaoMapProps {
  venue: Venue;
  /** 번호 마커로 함께 표시할 장소. 비어 있으면 예식장만 보여 준다 */
  places?: MapPlace[];
  /** 강조할 장소 인덱스 */
  selected?: number | null;
  onSelect?: (index: number) => void;
}

export function KakaoMap({ venue, places = [], selected = null, onSelect }: KakaoMapProps) {
  const [wrapRef, inView] = useInViewOnce<HTMLDivElement>('300px');
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<KakaoMap | null>(null);
  const mapsRef = useRef<KakaoMapsNamespace | null>(null);
  const centerRef = useRef<KakaoLatLng | null>(null);
  const pinsRef = useRef<{ overlay: KakaoCustomOverlay; el: HTMLButtonElement }[]>([]);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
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
        mapsRef.current = maps;
        centerRef.current = center;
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

  // 장소 마커: 목록이 바뀔 때마다 다시 그리고, 예식장과 함께 한 화면에 들어오도록 맞춘다
  useEffect(() => {
    const map = mapRef.current;
    const maps = mapsRef.current;
    const center = centerRef.current;
    if (status !== 'ready' || !map || !maps || !center) return;
    const pins = places.map((p, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `${PIN_BASE} ${PIN_IDLE}`;
      el.textContent = String(i + 1);
      el.setAttribute('aria-label', `${i + 1}. ${p.name}`);
      el.addEventListener('click', () => onSelectRef.current?.(i));
      const overlay = new maps.CustomOverlay({ position: new maps.LatLng(p.lat, p.lng), content: el, clickable: true, zIndex: 1, map });
      return { overlay, el };
    });
    pinsRef.current = pins;
    if (places.length === 0) {
      map.setLevel(4);
      map.setCenter(center);
    } else {
      const bounds = new maps.LatLngBounds();
      bounds.extend(center);
      places.forEach((p) => bounds.extend(new maps.LatLng(p.lat, p.lng)));
      map.setBounds(bounds, 40, 40, 40, 40);
    }
    return () => {
      pins.forEach((p) => p.overlay.setMap(null));
      pinsRef.current = [];
    };
  }, [status, places]);

  useEffect(() => {
    pinsRef.current.forEach(({ overlay, el }, i) => {
      const active = i === selected;
      el.className = `${PIN_BASE} ${active ? PIN_ACTIVE : PIN_IDLE}`;
      overlay.setZIndex(active ? 3 : 1);
    });
    const p = selected != null ? places[selected] : undefined;
    const maps = mapsRef.current;
    if (p && maps && mapRef.current) mapRef.current.panTo(new maps.LatLng(p.lat, p.lng));
  }, [selected, places, status]);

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
