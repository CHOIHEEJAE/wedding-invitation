import { cn } from '../../utils/cn';

/** 금빛 모서리 장식 (구름무늬 단순화). position 으로 네 모서리 배치 */
export function GoldCorner({ className, position = 'tl' }: { className?: string; position?: 'tl' | 'tr' | 'bl' | 'br' }) {
  const rot = { tl: '', tr: '-scale-x-100', bl: '-scale-y-100', br: '-scale-100' }[position];
  return (
    <svg viewBox="0 0 48 48" className={cn('h-10 w-10', rot, className)} fill="none" stroke="#B69B71" strokeWidth="1" aria-hidden="true">
      <path d="M2 46 V2 H46" />
      <path d="M7 46 V7 H46" strokeOpacity="0.6" />
      <path d="M12 20 C 12 14, 20 12, 22 17 C 24 22, 17 24, 16 20" />
      <path d="M20 12 C 26 10, 30 16, 26 19" strokeOpacity="0.7" />
    </svg>
  );
}
