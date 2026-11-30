/**
 * ─────────────────────────────────────────────────────────────
 *  전통 장식 에셋 공통 설정 (public/images/decorations/manifest.json 과 동일)
 *
 *  - src(WebP)를 우선 사용하고, WebP 로딩 실패 시 fallback(PNG)으로 자동 전환된다.
 *  - 같은 파일명으로 이미지를 교체하면 코드 수정 없이 반영된다.
 *  - width/height 는 원본 비율(레이아웃 이동 방지)에만 쓰인다. 비율이 다른 파일로 교체하면 여기 값만 갱신.
 *  - manifest.json 과 값이 어긋나면 단위 테스트(decoration.config.test.ts)가 실패한다.
 * ─────────────────────────────────────────────────────────────
 */

export interface DecorationAsset {
  src: string;
  fallback: string;
  width: number;
  height: number;
  transparent: boolean;
  description: string;
}

const D = 'images/decorations';

const entry = (name: string, width: number, height: number, description: string, transparent = true): DecorationAsset => ({
  src: `${D}/${name}.webp`,
  fallback: `${D}/${name}.png`,
  width,
  height,
  transparent,
  description,
});

export const decorationAssets = {
  'plum-corner': entry('plum-corner', 1254, 1254, '매화 가지'),
  'hanok-eaves': entry('hanok-eaves', 1448, 1086, '한옥 처마'),
  'lattice-corners': entry('lattice-corners', 1254, 1254, '창살 모서리'),
  'lattice-tl': entry('lattice-tl', 627, 612, '개별 창살 모서리 tl'),
  'lattice-tr': entry('lattice-tr', 627, 610, '개별 창살 모서리 tr'),
  'lattice-bl': entry('lattice-bl', 627, 610, '개별 창살 모서리 bl'),
  'lattice-br': entry('lattice-br', 627, 627, '개별 창살 모서리 br'),
  'maedeup-knot': entry('maedeup-knot', 1086, 1448, '전통 매듭'),
  lanterns: entry('lanterns', 1122, 1402, '등불'),
  'ink-footer': entry('ink-footer', 2172, 724, '산수화'),
  'gold-frame': entry('gold-frame', 941, 1672, '금빛 프레임'),
  'hanji-bg': entry('hanji-bg', 1086, 1448, '한지 배경', false),
} satisfies Record<string, DecorationAsset>;

export type DecorationName = keyof typeof decorationAssets;
