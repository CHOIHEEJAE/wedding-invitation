import { useSyncExternalStore } from 'react';
import { request } from '../api/apiClient';
import { env } from '../config/env';
import { applyContent, normalizeContent } from '../config/siteContent';
import { weddingConfig } from '../config/wedding.config';
import type { WeddingConfig } from '../types/wedding';

/**
 * 관리자 페이지에서 고친 연락처·계좌·셔틀을 반영한 설정.
 * 처음엔 wedding.config.ts 값으로 그리고, /api/v1/wedding/content 응답이 오면 바꿔 그린다.
 * API 가 실패하거나 Mock 모드면 설정 파일 값 그대로. (재배포 없이 값이 바뀌는 부분만 이 훅을 쓴다)
 */
let current: WeddingConfig = weddingConfig;
const listeners = new Set<() => void>();
let started = false;

function start() {
  if (started || env.useMockApi) return;
  started = true;
  request<{ content: unknown }>('/api/v1/wedding/content')
    .then(({ content }) => {
      current = applyContent(weddingConfig, normalizeContent(weddingConfig, content));
      listeners.forEach((l) => l());
    })
    .catch(() => {
      /* 설정 파일 값 유지 */
    });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useWeddingConfig(): WeddingConfig {
  return useSyncExternalStore(subscribe, () => current, () => current);
}
