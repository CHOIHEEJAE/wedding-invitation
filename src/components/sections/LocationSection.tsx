import { motion } from 'framer-motion';
import { Copy, ExternalLink, Landmark, MapPin, Phone, UtensilsCrossed, type LucideIcon } from 'lucide-react';
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { copyText } from '../../utils/clipboard';
import { detectPlatform, kakaoMapLinks, naverMapLinks, openAppWithFallback, tmapLinks } from '../../utils/mapLinks';
import { telHref } from '../../utils/phone';
import { cn } from '../../utils/cn';
import { distanceMeters, formatDistance } from '../../utils/geo';
import type { NearbyPlace } from '../../types/wedding';
import { KakaoMap } from '../common/KakaoMap';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { useToast } from '../common/Toast';
import { DecorImage } from '../decorations/DecorImage';

function MapAppButton({ label, color, onClick }: { label: string; color: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-hanji-deep bg-hanji-light px-2 text-[13px] text-ink transition hover:border-gold/70 active:scale-[0.97]"
    >
      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
      {label}
    </button>
  );
}

function AddressRow({ label, value, onCopy }: { label: string; value: string; onCopy: () => void }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <span className="mt-0.5 w-12 shrink-0 text-[12px] text-ink-soft">{label}</span>
      <p className="min-w-0 flex-1 text-[14px] leading-relaxed text-ink">{value}</p>
      <button type="button" onClick={onCopy} aria-label={`${label} 주소 복사`} className="-my-1 flex h-9 shrink-0 items-center gap-1 rounded-full border border-gold/50 px-3 text-[12px] text-ink-soft transition active:scale-95">
        <Copy size={12} strokeWidth={1.5} />
        복사
      </button>
    </div>
  );
}

const EMPTY: PlaceWithDistance[] = [];

type MapTab = 'venue' | 'attractions' | 'food';

const MAP_TABS: { key: MapTab; label: string; icon: LucideIcon }[] = [
  { key: 'venue', label: '예식장', icon: MapPin },
  { key: 'attractions', label: '관광지', icon: Landmark },
  { key: 'food', label: '음식', icon: UtensilsCrossed },
];

type PlaceWithDistance = NearbyPlace & { distance: number };

function PlaceLinks({ place }: { place: NearbyPlace }) {
  const linkClass = 'flex min-h-8 items-center gap-1 rounded-full border border-gold/50 px-2.5 text-[11px] text-ink-soft transition active:scale-95';
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      <a href={kakaoMapLinks(place).view} target="_blank" rel="noopener noreferrer" className={linkClass}>
        <span className="h-2 w-2 rounded-full bg-[#FAE100]" aria-hidden="true" />
        카카오맵
      </a>
      <a href={kakaoMapLinks(place).route} target="_blank" rel="noopener noreferrer" className={linkClass}>
        길찾기
      </a>
      {place.tel && (
        <a href={telHref(place.tel)} className={linkClass} aria-label={`${place.name} 전화 ${place.tel}`}>
          <Phone size={11} strokeWidth={1.5} />
          전화
        </a>
      )}
      {place.link && (
        <a href={place.link} target="_blank" rel="noopener noreferrer" className={linkClass}>
          상세 정보
          <ExternalLink size={11} strokeWidth={1.5} />
        </a>
      )}
    </div>
  );
}

/** 지도 바로 아래: 선택한 장소 요약과 바로가기 (마커를 눌러도 여기서 확인) */
function SelectedPlace({ place, index }: { place?: PlaceWithDistance; index: number | null }) {
  if (!place || index == null) {
    return <p className="text-center text-[11px] text-ink-soft">번호를 누르면 장소 정보와 카카오맵 바로가기가 나타납니다</p>;
  }
  return (
    <motion.div key={place.name} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="rounded-xl border border-gold/40 bg-hanji-light/80 px-4 py-3" aria-live="polite">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-serif text-[12px] text-crimson">{index + 1}</span>
        <span className="font-serif text-[15px] text-ink">{place.name}</span>
        {place.category && <span className="text-[11px] text-ink-soft">{place.category}</span>}
        <span className="ml-auto text-[11px] text-crimson/80">직선 {formatDistance(place.distance)}</span>
      </div>
      <p className="mt-0.5 text-[12px] text-ink-soft">{place.address}</p>
      <PlaceLinks place={place} />
    </motion.div>
  );
}

function PlaceList({ places, selected, onSelect }: { places: PlaceWithDistance[]; selected: number | null; onSelect: (i: number) => void }) {
  if (places.length === 0) return <p className="py-8 text-center text-[14px] text-ink-soft">준비 중입니다.</p>;
  return (
    <ol className="divide-y divide-hanji-deep border-y border-hanji-deep">
      {places.map((p, i) => {
        const active = i === selected;
        return (
          <li key={`${p.name}-${i}`} className={cn('py-3.5 transition-colors', active && 'bg-hanji-light/70')}>
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-pressed={active}
                aria-label={`${p.name} 지도에서 보기`}
                className={cn(
                  'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-serif text-[12px] text-white transition',
                  active ? 'bg-crimson' : 'bg-pine',
                )}
              >
                {i + 1}
              </button>
              <div className="min-w-0 flex-1">
                <button type="button" onClick={() => onSelect(i)} className="flex w-full flex-wrap items-baseline gap-x-2 gap-y-0.5 text-left">
                  <span className="font-serif text-[15px] text-ink">{p.name}</span>
                  {p.category && <span className="rounded-full border border-gold/50 px-1.5 text-[10px] leading-[18px] text-ink-soft">{p.category}</span>}
                  <span className="ml-auto shrink-0 text-[11px] text-crimson/80">{formatDistance(p.distance)}</span>
                </button>
                {p.description && <p className="mt-1 text-[13px] leading-relaxed text-ink">{p.description}</p>}
                <p className="mt-0.5 text-[12px] leading-relaxed text-ink-soft">{p.address}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** SECTION 09. 오시는 길 */
export function LocationSection() {
  const { venue, nearby } = weddingConfig;
  const toast = useToast();
  const baseId = useId();
  const mapWrapRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<MapTab>('venue');
  const [selected, setSelected] = useState<number | null>(null);

  // 관광지/음식: 예식장에서 가까운 순으로 정렬
  const lists = useMemo(() => {
    const sortByDistance = (arr: NearbyPlace[] = []) =>
      nearby ? arr.map((p) => ({ ...p, distance: distanceMeters(nearby.origin, p) })).sort((a, b) => a.distance - b.distance) : [];
    return { attractions: sortByDistance(nearby?.attractions), food: sortByDistance(nearby?.food) };
  }, [nearby]);
  const tabs = nearby?.enabled ? MAP_TABS.filter((t) => t.key === 'venue' || lists[t.key].length > 0) : [];
  const places = tab === 'venue' ? EMPTY : lists[tab];

  const changeTab = (next: MapTab) => {
    setTab(next);
    setSelected(null);
  };

  const selectPlace = (i: number) => {
    setSelected(i);
    // 목록 아래쪽에서 눌렀다면 지도가 보이도록 올려 준다
    const el = mapWrapRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // WAI-ARIA Tabs: 좌우 방향키 이동
  const onTabKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const idx = tabs.findIndex((t) => t.key === tab);
    const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    changeTab(next.key);
    document.getElementById(`${baseId}-tab-${next.key}`)?.focus();
  };
  const target = { name: venue.navigationKeyword || venue.name, lat: venue.lat, lng: venue.lng };

  const copy = async (text: string) => {
    toast((await copyText(text)) ? '주소가 복사되었습니다.' : '복사에 실패했습니다.');
  };

  const openKakao = () => window.open(kakaoMapLinks(target).route, '_blank', 'noopener');

  const openNaver = () => {
    const links = naverMapLinks(target, window.location.hostname || 'wedding-invitation');
    if (detectPlatform() === 'desktop') window.open(links.web, '_blank', 'noopener');
    else openAppWithFallback(links.app, links.web);
  };

  const openTmap = () => {
    const platform = detectPlatform();
    const links = tmapLinks(target);
    if (platform === 'desktop') {
      toast('티맵은 모바일 앱에서 이용하실 수 있습니다.');
      return;
    }
    openAppWithFallback(links.app, platform === 'ios' ? links.ios : links.android);
  };

  return (
    <Section id="location">
      <DecorImage name="plum-corner" className="-right-[6%] -top-1 w-[40%]" />
      <SectionHeading eyebrow="Location" title="오시는 길" />
      <Reveal className="mb-8 text-center">
        <p className="font-serif text-[19px] text-ink">{venue.name}</p>
        <p className="mt-1 text-[14px] text-ink-soft">{[venue.floor, venue.hall].filter(Boolean).join(' ')}</p>
      </Reveal>

      {tabs.length > 1 && (
        <Reveal>
          <div role="tablist" aria-label="지도 보기" onKeyDown={onTabKeyDown} className="relative mb-4 flex border-b border-hanji-deep">
            {tabs.map((t) => {
              const isOn = t.key === tab;
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  id={`${baseId}-tab-${t.key}`}
                  role="tab"
                  type="button"
                  aria-selected={isOn}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={isOn ? 0 : -1}
                  onClick={() => changeTab(t.key)}
                  className={cn('relative flex min-h-12 flex-1 items-center justify-center gap-1.5 text-[14px] transition', isOn ? 'text-crimson' : 'text-ink-soft')}
                >
                  <Icon size={16} strokeWidth={1.5} />
                  {t.label}
                  {isOn && <motion.span layoutId={`${baseId}-underline`} className="absolute inset-x-3 -bottom-px h-0.5 bg-crimson" />}
                </button>
              );
            })}
          </div>
        </Reveal>
      )}

      <Reveal>
        <div ref={mapWrapRef} className="scroll-mt-6">
          <KakaoMap venue={venue} places={places} selected={selected} onSelect={setSelected} />
        </div>
      </Reveal>

      <div id={`${baseId}-panel`} role={tabs.length > 1 ? 'tabpanel' : undefined} aria-labelledby={tabs.length > 1 ? `${baseId}-tab-${tab}` : undefined}>
        {tab === 'venue' ? (
          <>
            <Reveal className="mt-4 flex gap-2">
              <MapAppButton label="카카오맵" color="#FAE100" onClick={openKakao} />
              <MapAppButton label="네이버지도" color="#03C75A" onClick={openNaver} />
              <MapAppButton label="티맵" color="#E8344E" onClick={openTmap} />
            </Reveal>
            <p className="mt-2 text-center text-[11px] text-ink-soft">현재 위치에서 예식장까지 각 지도 앱의 길찾기로 연결됩니다</p>

            <Reveal className="mt-8 divide-y divide-hanji-deep border-y border-hanji-deep">
              <AddressRow label="도로명" value={venue.roadAddress} onCopy={() => copy(venue.roadAddress)} />
              <AddressRow label="지번" value={venue.jibunAddress} onCopy={() => copy(venue.jibunAddress)} />
              {venue.tel && (
                <div className="flex items-center gap-3 py-3">
                  <span className="w-12 shrink-0 text-[12px] text-ink-soft">전화</span>
                  <a href={telHref(venue.tel)} className="flex min-h-9 flex-1 items-center gap-1.5 text-[14px] text-ink underline decoration-gold/50 underline-offset-4">
                    <Phone size={14} strokeWidth={1.5} className="text-pine" />
                    {venue.tel}
                  </a>
                </div>
              )}
            </Reveal>
          </>
        ) : (
          <div className="mt-3">
            <SelectedPlace place={selected != null ? lists[tab][selected] : undefined} index={selected} />
            <p className="mb-4 mt-5 text-center font-serif text-[14px] leading-relaxed text-ink-soft">
              {tab === 'attractions' ? '김해까지 걸음하신 김에 둘러보시기 좋은 곳' : '예식장 가까이에서 식사하시기 좋은 곳'}
            </p>
            <PlaceList places={lists[tab]} selected={selected} onSelect={selectPlace} />
            <p className="mt-3 text-center text-[11px] leading-relaxed text-ink-soft">
              거리는 예식장 기준 직선거리이며, 영업시간·휴무는 방문 전 확인해 주세요.
              {nearby?.source && (
                <>
                  <br />
                  출처:{' '}
                  <a href={nearby.source.url} target="_blank" rel="noopener noreferrer" className="underline decoration-gold/50 underline-offset-2">
                    {nearby.source.label}
                  </a>
                </>
              )}
            </p>
          </div>
        )}
      </div>
    </Section>
  );
}
