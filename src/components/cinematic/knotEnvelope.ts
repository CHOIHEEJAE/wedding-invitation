/**
 * 매듭 봉투 오프닝의 기하 계산.
 * 왼쪽 플랩이 오른쪽 위로 겹쳐지고, 플랩 가장자리를 따라 꼬인 밧줄이 흐르며
 * 가운데에서 두 고리가 엮인 매듭(원형 다이컷)이 된다.
 * 화면 크기(W×H)를 받아 실제 픽셀 좌표로 계산해 원이 찌그러지지 않게 한다.
 */

type Pt = { x: number; y: number };
export type RopeBead = { x: number; y: number; angle: number };

export type KnotEnvelopeGeometry = {
  /** 플랩 외곽(클립) 경로 */
  flapPath: string;
  /** 밧줄 중심선(그림자용 굵은 선) */
  ropePaths: string[];
  /** 밧줄의 꼬임 알갱이 — 아래에서 위 순서로 그린다 */
  beads: RopeBead[];
  rope: number;
  knot: { cx: number; cy: number; r: number };
};

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

/** 점들을 일정 간격(step)으로 다시 뽑아 진행 방향 각도와 함께 돌려준다 */
function resample(points: Pt[], step: number): RopeBead[] {
  const out: RopeBead[] = [];
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len === 0) continue;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    let d = carry;
    while (d <= len) {
      out.push({ x: a.x + (dx * d) / len, y: a.y + (dy * d) / len, angle });
      d += step;
    }
    carry = d - len;
  }
  return out;
}

function cubicPoints(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 160): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => cubic(p0, p1, p2, p3, i / n));
}

function arcPoints(c: Pt, r: number, from: number, to: number, n = 140): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return { x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) };
  });
}

const f = (n: number) => n.toFixed(1);

/**
 * W×H 세로 좌표계에서 계산한다(밧줄이 위→아래로 흐름).
 * 가로 봉투는 이 결과를 -90° 돌려서 그린다(W=봉투 높이, H=봉투 너비).
 */
export function knotEnvelopeGeometry(
  W: number,
  H: number,
  size: { rope: number; knotRadius: number },
): KnotEnvelopeGeometry {
  const rope = size.rope;
  const R = size.knotRadius;
  const xTop = W * 0.37;
  const xBot = W * 0.35;
  const cx = W * 0.4;
  const cy = H * 0.45;

  // 원형 다이컷이 플랩 가장자리와 만나는 위·아래 지점
  const aIn = (-118 * Math.PI) / 180;
  const aOut = (118 * Math.PI) / 180;
  const entry = { x: cx + R * Math.cos(aIn), y: cy + R * Math.sin(aIn) };
  const exit = { x: cx + R * Math.cos(aOut), y: cy + R * Math.sin(aOut) };

  // 플랩 외곽: 위 곡선 → 매듭 원을 오른쪽으로 크게 돌아 → 아래 곡선(물결)
  const up1 = { x: xTop + W * 0.01, y: H * 0.2 };
  const up2 = { x: entry.x - W * 0.035, y: entry.y - H * 0.12 };
  const lo1 = { x: exit.x - W * 0.035, y: exit.y + H * 0.13 };
  const lo2 = { x: xBot - W * 0.075, y: H * 0.8 };
  const flapPath = [
    `M-2 -2 L${f(xTop)} -2`,
    `C${f(up1.x)} ${f(up1.y)} ${f(up2.x)} ${f(up2.y)} ${f(entry.x)} ${f(entry.y)}`,
    `A${f(R)} ${f(R)} 0 1 1 ${f(exit.x)} ${f(exit.y)}`,
    `C${f(lo1.x)} ${f(lo1.y)} ${f(lo2.x)} ${f(lo2.y)} ${f(xBot)} ${f(H + 2)}`,
    `L-2 ${f(H + 2)} Z`,
  ].join(' ');

  // 밧줄은 가장자리 바로 안쪽(왼쪽)을 따라 흐른다
  const inset = rope * 0.62;
  const big = { c: { x: cx - R * 0.13, y: cy - R * 0.12 }, r: R * 0.64 };
  const small = { c: { x: cx + R * 0.3, y: cy + R * 0.32 }, r: R * 0.37 };

  const onBig = (p: Pt) => {
    const a = Math.atan2(p.y - big.c.y, p.x - big.c.x);
    return { x: big.c.x + big.r * Math.cos(a), y: big.c.y + big.r * Math.sin(a) };
  };
  const ropeTop = { x: xTop - inset, y: -rope };
  const ropeIn = onBig(entry);
  const ropeOut = onBig(exit);
  const ropeBot = { x: xBot - inset, y: H + rope };

  const upperCtrl = [
    { x: up1.x - inset, y: up1.y },
    { x: up2.x - inset * 0.8, y: up2.y },
  ];
  const lowerCtrl = [
    { x: lo1.x - inset * 0.8, y: lo1.y },
    { x: lo2.x - inset, y: lo2.y },
  ];
  const upper = cubicPoints(ropeTop, upperCtrl[0], upperCtrl[1], ropeIn);
  const lower = cubicPoints(ropeOut, lowerCtrl[0], lowerCtrl[1], ropeBot);

  const step = rope * 0.4;
  const full = Math.PI * 2;
  const bigLoop = arcPoints(big.c, big.r, -Math.PI / 2, -Math.PI / 2 + full);
  const smallLoop = arcPoints(small.c, small.r, -Math.PI / 2, -Math.PI / 2 + full, 100);

  // 두 고리가 엇갈리는 곳: 한 번은 큰 고리가 위, 한 번은 작은 고리가 위로 보이게
  const d = Math.hypot(small.c.x - big.c.x, small.c.y - big.c.y);
  const along = (big.r * big.r - small.r * small.r + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, big.r * big.r - along * along));
  const ux = (small.c.x - big.c.x) / d;
  const uy = (small.c.y - big.c.y) / d;
  const mid = { x: big.c.x + ux * along, y: big.c.y + uy * along };
  const cross = { x: mid.x + uy * h, y: mid.y - ux * h };
  const crossAngle = Math.atan2(cross.y - big.c.y, cross.x - big.c.x);
  const overBig = arcPoints(big.c, big.r, crossAngle - 0.42, crossAngle + 0.42, 40);

  const beads = [
    ...resample(upper, step),
    ...resample(lower, step),
    ...resample(bigLoop, step),
    ...resample(smallLoop, step),
    ...resample(overBig, step),
  ];

  const pathOf = (pts: Pt[]) => 'M' + pts.map((p) => `${f(p.x)} ${f(p.y)}`).join(' L');
  const ropePaths = [
    pathOf(upper),
    pathOf(lower),
    `M${f(big.c.x + big.r)} ${f(big.c.y)} a${f(big.r)} ${f(big.r)} 0 1 0 ${f(-2 * big.r)} 0 a${f(big.r)} ${f(big.r)} 0 1 0 ${f(2 * big.r)} 0`,
    `M${f(small.c.x + small.r)} ${f(small.c.y)} a${f(small.r)} ${f(small.r)} 0 1 0 ${f(-2 * small.r)} 0 a${f(small.r)} ${f(small.r)} 0 1 0 ${f(2 * small.r)} 0`,
  ];

  return { flapPath, ropePaths, beads, rope, knot: { cx, cy, r: R } };
}
