import { env } from '../config/env';
import { mockGuestbookApi } from '../mocks/guestbookMock';
import type { GuestbookCreateRequest, GuestbookDeleteRequest, GuestbookEntry, GuestbookListParams, PageResponse } from '../types/api';
import { request } from './apiClient';

export interface GuestbookApi {
  readonly isMock: boolean;
  list(params: GuestbookListParams, signal?: AbortSignal): Promise<PageResponse<GuestbookEntry>>;
  create(payload: GuestbookCreateRequest): Promise<GuestbookEntry>;
  /** 작성 때 정한 비밀번호가 맞을 때만 삭제 */
  remove(id: string, password: string): Promise<void>;
}

const httpGuestbookApi: GuestbookApi = {
  isMock: false,
  list: (params, signal) =>
    request<PageResponse<GuestbookEntry>>('/api/v1/wedding/guestbook', { query: { page: params.page, size: params.size }, signal }),
  create: (payload) => request<GuestbookEntry>('/api/v1/wedding/guestbook', { method: 'POST', body: payload }),
  remove: async (id, password) => {
    const body: GuestbookDeleteRequest = { password };
    await request<{ id: string }>(`/api/v1/wedding/guestbook/${encodeURIComponent(id)}`, { method: 'DELETE', body });
  },
};

export const guestbookApi: GuestbookApi = env.useMockGuestbook ? mockGuestbookApi : httpGuestbookApi;
