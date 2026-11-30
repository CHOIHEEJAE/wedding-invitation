import { Copy, Phone } from 'lucide-react';
import { weddingConfig } from '../../config/wedding.config';
import { copyText } from '../../utils/clipboard';
import { detectPlatform, kakaoMapLinks, naverMapLinks, openAppWithFallback, tmapLinks } from '../../utils/mapLinks';
import { telHref } from '../../utils/phone';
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

/** SECTION 09. 오시는 길 */
export function LocationSection() {
  const { venue } = weddingConfig;
  const toast = useToast();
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

      <Reveal>
        <KakaoMap venue={venue} />
      </Reveal>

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
    </Section>
  );
}
