import type { ReactNode } from 'react';
import { cn } from '@/design-system';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

/** Radio group drawn as segmented buttons (Price Type, Discount Type…). Arrow keys via native radios. */
export function Segmented<T extends string>({
  name, value, onChange, options, label, className,
}: { name: string; value: T; onChange: (v: T) => void; options: SegmentedOption<T>[]; label: string; className?: string }) {
  return (
    <fieldset className={cn('m-0 min-w-0 border-0 p-0', className)}>
      <legend className="mb-1.5 p-0 text-[13px] font-semibold text-fg-body">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={o.value}
              className={cn(
                'relative flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3.5 text-[13px] font-semibold transition-colors',
                'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-1',
                checked ? 'border-primary bg-primary-soft text-primary-strong' : 'border-gray-300 bg-white text-fg-body hover:bg-surface-page',
                o.disabled && 'cursor-not-allowed opacity-50',
                '[&_svg]:size-4',
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                disabled={o.disabled}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              {o.icon}
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
