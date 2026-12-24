import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ai-outline' | 'accent' | 'inverse' | 'danger' | 'ghost' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner, disables the button and sets aria-busy. */
  loading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const base =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-colors duration-150 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ' +
  'disabled:cursor-not-allowed [&_svg]:shrink-0';

const variants: Record<ButtonVariant, string> = {
  // "Generate Course", "Continue", "Publish"
  primary: 'bg-primary text-white hover:bg-primary-hover disabled:bg-disabled disabled:hover:bg-disabled',
  // "Cancel", "Save Draft"
  secondary: 'bg-white text-fg-body border border-border font-medium hover:bg-surface-page disabled:text-fg-disabled disabled:hover:bg-white',
  // "Generate with AI" inline helpers
  soft: 'bg-primary-soft text-primary-strong font-medium hover:bg-primary-soft-hover disabled:opacity-60',
  // "Enhance with AI" — secondary AI action next to a primary
  'ai-outline': 'bg-white text-primary border border-primary hover:bg-primary-soft disabled:opacity-60',
  // "Resume Editing" — orange-700: white text on orange-500 is only 2.8:1
  accent: 'bg-accent-strong text-white shadow-sm hover:bg-accent-strong-hover hover:shadow-md disabled:bg-disabled disabled:shadow-none',
  // "Create New Course" on the blue hero
  inverse: 'bg-white text-blue-700 shadow-lg hover:bg-gray-50 hover:shadow-xl disabled:opacity-60',
  danger: 'bg-danger text-white hover:bg-danger-strong disabled:bg-disabled',
  ghost: 'bg-transparent text-fg-body font-medium hover:bg-surface-muted disabled:opacity-50',
  // "View All →"
  link: 'bg-transparent text-blue-600 font-medium hover:text-blue-700 hover:underline underline-offset-4 disabled:opacity-50 !px-0 !h-auto',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px] rounded-[7px] [&_svg]:size-3.5',
  md: 'h-10 px-5 text-[13px] rounded-[9px] [&_svg]:size-3.5',
  lg: 'h-12 px-6 text-[15px] rounded-xl [&_svg]:size-5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, loadingText, leftIcon, rightIcon, fullWidth, className, children, disabled, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : leftIcon}
      {loading && loadingText ? loadingText : children}
      {!loading && rightIcon}
    </button>
  );
});
