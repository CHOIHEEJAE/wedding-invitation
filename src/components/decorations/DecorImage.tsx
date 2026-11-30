import { memo, useState, type CSSProperties } from 'react';
import { decorationAssets, type DecorationName } from '../../config/decoration.config';
import { asset } from '../../utils/asset';
import { cn } from '../../utils/cn';

interface DecorImageProps {
  name: DecorationName;
  /** 위치·크기 (Tailwind). 부모는 relative + isolate 여야 한다 */
  className?: string;
  /** width: 너비 기준(기본) / height: 높이 기준 — 좌우 투명 여백이 큰 매듭·등불은 높이 기준이 안정적 */
  sizing?: 'width' | 'height';
  /** 좌우/상하 반전 (원본 방향을 다른 모서리에 재사용) */
  flip?: 'x' | 'y' | 'xy';
  /** 첫 화면(오프닝) 장식은 즉시 로딩 */
  eager?: boolean;
  /** 장식을 콘텐츠 뒤(-z-10)가 아닌 위에 둘 때 false */
  behind?: boolean;
  style?: CSSProperties;
  imgClassName?: string;
}

const FLIP = { x: '-scale-x-100', y: '-scale-y-100', xy: '-scale-100' } as const;

/**
 * 전통 장식 이미지 레이어
 * - 독립 레이어: position:absolute, pointer-events:none, aria-hidden, alt="" → 버튼·입력창·지도 조작을 방해하지 않는다
 * - WebP 우선(<picture>), WebP 로딩 실패 시 PNG, 둘 다 실패하면 레이어 자체를 숨긴다(빈 박스·깨진 아이콘 방지)
 * - width/height 속성으로 원본 비율 유지 + 레이아웃 이동 방지, 화면 밖은 지연 로딩
 */
export const DecorImage = memo(function DecorImage({
  name,
  className,
  sizing = 'width',
  flip,
  eager,
  behind = true,
  style,
  imgClassName,
}: DecorImageProps) {
  const a = decorationAssets[name];
  const [stage, setStage] = useState<'webp' | 'png' | 'failed'>('webp');
  if (stage === 'failed') return null;

  return (
    <picture
      aria-hidden="true"
      data-decor={name}
      className={cn('pointer-events-none absolute block select-none', behind && '-z-10', className)}
      style={style}
    >
      {stage === 'webp' && <source type="image/webp" srcSet={asset(a.src)} />}
      <img
        src={asset(a.fallback)}
        alt=""
        width={a.width}
        height={a.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        onError={() => setStage((s) => (s === 'webp' ? 'png' : 'failed'))}
        className={cn('block max-w-none', sizing === 'width' ? 'h-auto w-full' : 'h-full w-auto', flip && FLIP[flip], imgClassName)}
      />
    </picture>
  );
});

/**
 * 카드 네 모서리 창살 장식 (개별 분리본 사용).
 * 가변 높이 카드에서도 왜곡이 없도록 금빛 프레임 이미지 대신 모서리 + CSS 선 조합을 쓴다.
 */
export function LatticeCorners({ size = 'clamp(40px, 13vw, 60px)', inset = '-2px' }: { size?: string; inset?: string }) {
  const s: CSSProperties = { width: size };
  return (
    <>
      <DecorImage name="lattice-tl" style={{ ...s, top: inset, left: inset }} />
      <DecorImage name="lattice-tr" style={{ ...s, top: inset, right: inset }} />
      <DecorImage name="lattice-bl" style={{ ...s, bottom: inset, left: inset }} />
      <DecorImage name="lattice-br" style={{ ...s, bottom: inset, right: inset }} />
    </>
  );
}
