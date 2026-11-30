import { describe, expect, it } from 'vitest';
import { distanceMeters, formatDistance } from './geo';

describe('geo', () => {
  it('수로왕릉 ↔ 한옥체험관 직선거리는 수십~수백 m', () => {
    const d = distanceMeters({ lat: 35.23436439519247, lng: 128.87668576969804 }, { lat: 35.2348804668681, lng: 128.877205222353 });
    expect(d).toBeGreaterThan(50);
    expect(d).toBeLessThan(150);
  });
  it('formatDistance', () => {
    expect(formatDistance(12)).toBe('50m');
    expect(formatDistance(349)).toBe('350m');
    expect(formatDistance(1240)).toBe('1.2km');
  });
});
