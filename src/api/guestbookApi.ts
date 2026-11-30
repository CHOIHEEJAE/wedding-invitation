import { env } from '../config/env';
import { mockGuestbookApi } from '../mocks/guestbookMock';
import type { GuestbookCreateRequest, GuestbookEntry, GuestbookListParams, PageResponse } from '../types/api';
import { request } from './apiClient';

export interface GuestbookApi {
  readonly isMock: boolean;
  list(params: GuestbookListParams, signal?: AbortSignal): Promise<PageResponse<GuestbookEntry>>;
  create(payload: GuestbookCreateRequest): Promise<GuestbookEntry>;
  // 추후 관리 기능: remove(id, password) → DELETE /api/v1/wedding/guestbook/{id}
}

const httpGuestbookApi: GuestbookApi = {
  isMock: false,
  list: (params, signal) =>
    request<PageResponse<GuestbookEntry>>('/api/v1/wedding/guestbook', { query: { page: params.page, size: params.size }, signal }),
  create: (payload) => request<GuestbookEntry>('/api/v1/wedding/guestbook', { method: 'POST', body: payload }),
};

export const guestbookApi: GuestbookApi = env.useMockGuestbook ? mockGuestbookApi : httpGuestbookApi;
