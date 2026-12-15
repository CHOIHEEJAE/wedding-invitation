import { useSyncExternalStore } from 'react';
import { request } from '../api/apiClient';
import { env } from '../config/env';
import type { MenuItem } from '../config/menu';

/**
 * 관리자에서 넣은 식사 메인 메뉴 목록. (/api/v1/wedding/menu)
 * 처음엔 빈 목록 → 응답이 오면 다시 그린다. 실패하거나 Mock 모드면 빈 목록(섹션 숨김).
 */
const EMPTY: MenuItem[] = [];
let current: MenuItem[] = EMPTY;
const listeners = new Set<() => void>();
let started = false;

function start() {
  if (started || env.useMockApi) return;
  started = true;
  request<{ items: MenuItem[] }>('/api/v1/wedding/menu')
    .then(({ items }) => {
      current = Array.isArray(items) ? items : EMPTY;
      listeners.forEach((l) => l());
    })
    .catch(() => {
      /* 섹션 숨김 */
    });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMenu(): MenuItem[] {
  return useSyncExternalStore(subscribe, () => current, () => current);
}
