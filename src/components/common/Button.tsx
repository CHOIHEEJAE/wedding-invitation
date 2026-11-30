import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

type Variant = 'primary' | 'outline' | 'ghost' | 'pine' | 'night' | 'kakao';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
  block?: boolean;
  loading?: boolean;
}

const variants: Record<Variant, string> = {
  primary: 'bg-crimson text-hanji-light shadow-[0_6px_18px_-8px_rgba(145,61,64,0.7)] hover:bg-[#7f3437]',
  pine: 'bg-pine text-hanji-light hover:bg-[#1c312a]',
  outline: 'border border-gold/70 bg-hanji-light/70 text-ink hover:bg-hanji-light',
  ghost: 'text-ink-soft hover:bg-hanji-deep/50',
  night: 'border border-gold/50 bg-white/5 text-hanji-light hover:bg-white/10',
  kakao: 'bg-[#FEE500] text-[#191919] hover:bg-[#f5dc00]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'outline', icon, block, loading, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex min-h-12 select-none items-center justify-center gap-2 rounded-full px-5 text-[14px] font-medium tracking-[0.02em] transition duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
        variants[variant],
        block && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
});

/** <a> 형태의 버튼 (tel:, sms:, 외부 링크) */
export function LinkButton({
  href,
  variant = 'outline',
  icon,
  children,
  className,
  external,
  ...rest
}: { href: string; variant?: Variant; icon?: ReactNode; children: ReactNode; className?: string; external?: boolean } & Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  'href'
>) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        'inline-flex min-h-12 select-none items-center justify-center gap-2 rounded-full px-5 text-[14px] font-medium transition duration-200 active:scale-[0.97]',
        variants[variant],
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </a>
  );
}
