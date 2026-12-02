import { describe, expect, it } from 'vitest';
import { detectPlatform, kakaoMapLinks, kakaoTransitLink, naverMapLinks, tmapLinks } from './mapLinks';

const t = { name: '예원당 웨딩홀', lat: 37.5759, lng: 126.9768 };

describe('map links', () => {
  it('카카오맵 길찾기 링크', () => {
    expect(kakaoMapLinks(t).route).toBe(`https://map.kakao.com/link/to/${encodeURIComponent(t.name)},37.5759,126.9768`);
  });
  it('카카오맵 대중교통 길찾기 링크: 출발지 → 도착지', () => {
    const from = { name: '부산역', lat: 35.1151, lng: 129.0422 };
    expect(kakaoTransitLink(from, t)).toBe(
      `https://map.kakao.com/link/by/traffic/${encodeURIComponent('부산역')},35.1151,129.0422/${encodeURIComponent(t.name)},37.5759,126.9768`,
    );
  });
  it('네이버지도 앱 스킴은 목적지 좌표 포함', () => {
    const { app } = naverMapLinks(t, 'test');
    expect(app).toContain('dlat=37.5759');
    expect(app).toContain('dlng=126.9768');
  });
  it('티맵: goalx=경도, goaly=위도', () => {
    expect(tmapLinks(t).app).toContain('goalx=126.9768&goaly=37.5759');
  });
  it('좌표가 없으면 각 앱의 장소 검색으로 연결', () => {
    const n = { name: '김해 한옥 체험관' };
    const q = encodeURIComponent(n.name);
    expect(kakaoMapLinks(n).route).toBe(`https://map.kakao.com/link/search/${q}`);
    expect(naverMapLinks(n, 'test').app).toBe(`nmap://search?query=${q}&appname=test`);
    expect(tmapLinks(n).app).toBe(`tmap://search?name=${q}`);
  });
  it('플랫폼 감지', () => {
    expect(detectPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe('ios');
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 14; SM-S918N)')).toBe('android');
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('desktop');
  });
});
