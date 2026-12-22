import { ApiError } from '../api/apiClient';
import type { RsvpApi } from '../api/rsvpApi';
import type { RsvpRequest, RsvpResponse } from '../types/api';
import { mockId, simulateNetwork } from './mockUtils';

/**
 * RSVP Mock — 메모리에만 저장되며 새로고침하면 사라진다. 실제로 전달되지 않는다.
 * (개인정보를 localStorage 에 남기지 않기 위해 의도적으로 영속화하지 않음)
 */
const store = new Map<string, RsvpResponse>();

export const mockRsvpApi: RsvpApi = {
  isMock: true,
  async listMine() {
    await simulateNetwork();
    return [...store.values()];
  },
  async create(payload: RsvpRequest) {
    await simulateNetwork();
    const now = new Date().toISOString();
    const saved: RsvpResponse = { ...payload, id: mockId('rsvp'), editToken: mockId('tok'), createdAt: now, updatedAt: now };
    store.set(saved.id, saved);
    if (import.meta.env.DEV) console.info('[Mock RSVP] created', saved);
    return saved;
  },
  async update(id, payload, editToken) {
    await simulateNetwork();
    const prev = store.get(id);
    if (!prev) throw new ApiError(404, { code: 'RSVP_NOT_FOUND', message: '응답을 찾을 수 없습니다.' });
    if (prev.editToken !== editToken) throw new ApiError(403, { code: 'FORBIDDEN', message: '수정 권한이 없습니다.' });
    const saved: RsvpResponse = { ...prev, ...payload, updatedAt: new Date().toISOString() };
    store.set(id, saved);
    if (import.meta.env.DEV) console.info('[Mock RSVP] updated', saved);
    return saved;
  },
};

export const __mockRsvpStore = store;
