import { ApiError } from '../api/apiClient';
import { env } from '../config/env';

export const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 네트워크 지연 + (설정 시) 임의 실패를 흉내낸다 */
export async function simulateNetwork(ms = 700): Promise<void> {
  await delay(ms);
  if (env.mockFailRate > 0 && Math.random() < env.mockFailRate) {
    throw new ApiError(503, { code: 'MOCK_FAILURE', message: '[Mock] 일시적인 오류가 발생했습니다. 다시 시도해 주세요.' });
  }
}

export const mockId = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
