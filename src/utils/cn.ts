/** 조건부 className 결합 (외부 의존성 없이) */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
