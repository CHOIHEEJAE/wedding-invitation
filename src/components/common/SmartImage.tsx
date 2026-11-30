import { useState, type ImgHTMLAttributes } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { asset } from '../../utils/asset';
import { cn } from '../../utils/cn';

interface SmartImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  /** public 기준 경로 */
  src: string;
  priority?: boolean;
}

/**
 * - 기본 lazy loading, priority 이면 eager + fetchpriority=high
 * - 로딩 중 한지색 배경, 로드 후 부드럽게 표시
 * - 파일 누락/오류 시 대체 이미지로 교체
 */
export function SmartImage({ src, priority, className, alt = '', onLoad, ...rest }: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      src={failed ? asset(weddingConfig.fallbackImage) : asset(src)}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      {...(priority ? { fetchPriority: 'high' as const } : {})}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={cn('bg-hanji-deep transition-opacity duration-700', loaded ? 'opacity-100' : 'opacity-0', className)}
      draggable={false}
      {...rest}
    />
  );
}
