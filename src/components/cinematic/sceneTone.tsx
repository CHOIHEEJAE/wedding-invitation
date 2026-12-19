import { createContext, useContext, type ReactNode } from 'react';

/**
 * 흰색 → 낮 → 따뜻한 베이지 → 황혼으로 이어지는 섹션 배경 색 램프.
 * 각 섹션은 램프 위의 [from, to] 구간을 받아 위→아래 그라데이션으로 칠한다.
 * 섹션 N 의 아래 색 = 섹션 N+1 의 위 색 이므로 섹션을 켜고 꺼도 이음새 없이 이어진다.
 * 색은 고정 한지 배경 위에 반투명으로 얹혀 한지 결이 비친다. (스크롤 중 재계산 없음 → 비용 0)
 */
const RAMP: [number, [number, number, number]][] = [
  [0, [255, 255, 255]], // 오프닝 직후: 흰색에서 시작
  [0.12, [245, 238, 223]], // 아침 한지
  [0.25, [241, 229, 209]], // 따뜻한 베이지
  [0.5, [237, 217, 197]], // 오후 금빛
  [0.72, [231, 202, 190]], // 노을 살구
  [1, [204, 170, 170]], // 해 질 녘 장밋빛 (밤 전환이 이어받을 수 있도록 미리 짙어진다)
];

const ALPHA = 0.86;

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

/** 램프 끝(황혼 시작) 색 — 낮→밤 전환 장면이 이어받는다 */
export const DUSK_START = rampColor(1, 1);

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
