import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { shadow } from '../tokens/tokens.ts';

/**
 * tailwind-merge must know the custom shadow tokens; otherwise it reads `shadow-focus` as a
 * shadow *colour* and keeps a conflicting `shadow-sm`. Colour tokens need no registration.
 */
const twMerge = extendTailwindMerge({
  extend: { theme: { shadow: Object.keys(shadow) } },
});

/** Merge class names; later Tailwind classes win over earlier conflicting ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
