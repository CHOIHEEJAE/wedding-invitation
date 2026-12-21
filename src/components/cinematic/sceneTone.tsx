import { createContext, useContext, type ReactNode } from 'react';

/**
 * 흰색 → 분홍으로만 이어지는 섹션 배경 색 램프 (보라·남색 없음).
 * 각 섹션은 램프 위의 [from, to] 구간을 받아 위→아래 그라데이션으로 칠한다.
 * 섹션 N 의 아래 색 = 섹션 N+1 의 위 색 이므로 섹션을 켜고 꺼도 이음새 없이 이어진다.
 * 색은 고정 한지 배경 위에 반투명으로 얹혀 한지 결이 비친다. (스크롤 중 재계산 없음 → 비용 0)
 */
const RAMP: [number, [number, number, number]][] = [
  [0, [255, 255, 255]], // 오프닝 직후: 흰색에서 시작
  [0.2, [253, 243, 244]], // 아주 옅은 분홍
  [0.5, [250, 230, 234]], // 연분홍
  [0.8, [246, 216, 223]], // 벚꽃 분홍
  [1, [242, 204, 214]], // 짙은 연분홍 (엔딩 분홍이 이어받는다)
];

// 한지 결이 살짝만 비치도록 (베이지가 섞여 분홍이 탁해지지 않게)
const ALPHA = 0.93;

export function rampColor(t: number, alpha = ALPHA): string {
  const x = Math.min(1, Math.max(0, t));
  let i = 0;
  while (i < RAMP.length - 2 && x > RAMP[i + 1][0]) i++;
  const [t0, c0] = RAMP[i];
  const [t1, c1] = RAMP[i + 1];
  const k = (x - t0) / (t1 - t0 || 1);
  const c = c0.map((v, j) => Math.round(v + (c1[j] - v) * k));
  return `rgb(${c[0]} ${c[1]} ${c[2]} / ${alpha})`;
}

/** 엔딩 배경 분홍 — 전환 장면 끝 색 = 엔딩 시작 색 */
export const ENDING_PINK = '#efc4cf';

export interface SceneTone {
  from: number;
  to: number;
}

export const SceneToneContext = createContext<SceneTone | null>(null);

export function SceneToneProvider({ tone, children }: { tone: SceneTone; children: ReactNode }) {
  return <SceneToneContext.Provider value={tone}>{children}</SceneToneContext.Provider>;
}

export function useSceneBackground(): string | undefined {
  const tone = useContext(SceneToneContext);
  if (!tone) return undefined;
  return `linear-gradient(to bottom, ${rampColor(tone.from)}, ${rampColor(tone.to)})`;
}
