import { describe, expect, it, vi } from 'vitest';
import { mockGuestbookApi } from './guestbookMock';
import { mockRsvpApi } from './rsvpMock';

vi.mock('./mockUtils', async (orig) => ({ ...(await orig<typeof import('./mockUtils')>()), simulateNetwork: () => Promise.resolve() }));

const req = { side: 'bride' as const, name: '테스트', attending: true, companionCount: 1, totalCount: 2, meal: 'yes' as const };

describe('mock api', () => {
  it('RSVP 등록 후 editToken 으로만 수정 가능', async () => {
    const saved = await mockRsvpApi.create(req);
    expect(saved.id).toBeTruthy();
    await expect(mockRsvpApi.update(saved.id, req, 'wrong')).rejects.toMatchObject({ status: 403 });
    const updated = await mockRsvpApi.update(saved.id, { ...req, attending: false, companionCount: 0, totalCount: 0, meal: null }, saved.editToken);
    expect(updated.attending).toBe(false);
    expect(await mockRsvpApi.listMine()).toEqual([updated]);
  });
  it('방명록 페이지네이션 + 등록', async () => {
    const p0 = await mockGuestbookApi.list({ page: 0, size: 4 });
    expect(p0.items).toHaveLength(4);
    expect(p0.hasNext).toBe(true);
    const created = await mockGuestbookApi.create({ name: 'a', message: 'b', password: 'pw12' });
    const again = await mockGuestbookApi.list({ page: 0, size: 4 });
    expect(again.items[0].id).toBe(created.id);
    await expect(mockGuestbookApi.remove(created.id, 'wrong')).rejects.toThrow('비밀번호');
    await mockGuestbookApi.remove(created.id, 'pw12');
    const after = await mockGuestbookApi.list({ page: 0, size: 4 });
    expect(after.items[0].id).not.toBe(created.id);
  });
});
