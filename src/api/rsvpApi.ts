import { env } from '../config/env';
import { mockRsvpApi } from '../mocks/rsvpMock';
import type { RsvpRequest, RsvpResponse } from '../types/api';
import { request } from './apiClient';

export interface RsvpApi {
  /** 실제 서버로 전송되는지 여부 (UI 에서 Mock 안내 표시용) */
  readonly isMock: boolean;
  create(payload: RsvpRequest): Promise<RsvpResponse>;
  update(id: string, payload: RsvpRequest, editToken?: string): Promise<RsvpResponse>;
}

const httpRsvpApi: RsvpApi = {
  isMock: false,
  create: (payload) => request<RsvpResponse>('/api/v1/wedding/rsvp', { method: 'POST', body: payload }),
  update: (id, payload, editToken) =>
    request<RsvpResponse>(`/api/v1/wedding/rsvp/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload,
      headers: editToken ? { 'X-Rsvp-Edit-Token': editToken } : undefined,
    }),
};

/** 환경변수(VITE_USE_MOCK_API)로 구현체를 선택. 컴포넌트는 이 객체만 사용한다. */
export const rsvpApi: RsvpApi = env.useMockRsvp ? mockRsvpApi : httpRsvpApi;
