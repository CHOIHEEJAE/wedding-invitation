import type { ReactNode } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import type { DecorationAssets } from '../../types/wedding';
import { asset } from '../../utils/asset';

interface DecorProps {
  name: keyof DecorationAssets;
  /** 설정에 이미지가 없을 때 사용할 내장 SVG */
  fallback: ReactNode;
  className?: string;
}

/**
 * 디자인 리소스 교체 지점.
 * wedding.config.ts 의 decorations[name] 에 이미지 경로를 넣으면 내장 SVG 대신 해당 이미지를 렌더링한다.
 */
export function Decor({ name, fallback, className }: DecorProps) {
  const src = weddingConfig.decorations[name];
  if (!src) return <>{fallback}</>;
  return <img src={asset(src)} alt="" aria-hidden="true" className={className} loading="lazy" decoding="async" draggable={false} />;
}
