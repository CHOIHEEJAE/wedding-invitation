import { ApiError } from '../api/apiClient';
import type { GuestbookApi } from '../api/guestbookApi';
import type { GuestbookEntry } from '../types/api';
import { mockId, simulateNetwork } from './mockUtils';

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

/** 샘플 방명록 (Mock 전용) */
const entries: GuestbookEntry[] = [
  { id: 'g7', name: '샘플 하객', message: '두 분의 앞날에 늘 봄날 같은 행복이 가득하길 바랍니다. 결혼 진심으로 축하해요!', createdAt: daysAgo(1) },
  { id: 'g6', name: '대학 동기', message: '드디어 결혼하는구나! 예식장에서 꼭 보자 🎉', createdAt: daysAgo(2) },
  { id: 'g5', name: '회사 선배', message: '항상 서로 아끼고 배려하는 모습 보기 좋았어요. 축하합니다.', createdAt: daysAgo(3) },
  { id: 'g4', name: '오랜 친구', message: '세상에서 제일 예쁜 신부, 세상에서 제일 듬직한 신랑!\n행복하게 잘 살아~', createdAt: daysAgo(5) },
  { id: 'g3', name: '사촌 동생', message: '형, 누나 결혼 축하해요. 맛있는 거 많이 먹으러 갈게요!', createdAt: daysAgo(6) },
  { id: 'g2', name: '동호회', message: '두 분 정말 잘 어울려요. 백년해로하세요.', createdAt: daysAgo(8) },
  { id: 'g1', name: '이웃', message: '좋은 날 축하드립니다.', createdAt: daysAgo(10) },
];

const passwords = new Map<string, string>();

export const mockGuestbookApi: GuestbookApi = {
  isMock: true,
  async list({ page, size }) {
    await simulateNetwork(500);
    const start = page * size;
    return {
      items: entries.slice(start, start + size),
      page,
      size,
      totalElements: entries.length,
      hasNext: start + size < entries.length,
    };
  },
  async create(payload) {
    await simulateNetwork();
    const entry: GuestbookEntry = { id: mockId('gb'), name: payload.name, message: payload.message, createdAt: new Date().toISOString() };
    entries.unshift(entry);
    passwords.set(entry.id, payload.password);
    return entry;
  },
  async remove(id, password) {
    await simulateNetwork();
    // 샘플 글은 비밀번호 1234 로 삭제 가능
    if ((passwords.get(id) ?? '1234') !== password || !entries.some((e) => e.id === id)) {
      throw new ApiError(403, { code: 'FORBIDDEN', message: '비밀번호가 일치하지 않습니다.' });
    }
    entries.splice(entries.findIndex((e) => e.id === id), 1);
  },
};
